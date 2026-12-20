// Records the live site chapter by chapter, in a real browser on a virtual screen, timed to the narration.
// Nothing is saved: no Save / Submit / Close / stock buttons are pressed.
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs');
const ROOT = __dirname + '/..';
const words = JSON.parse(fs.readFileSync(ROOT + '/vo/words.json')).words;
const CH = JSON.parse(fs.readFileSync(ROOT + '/vo/chapters.json'));
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
// time (s, relative to chapter start) of the first word of `phrase` inside chapter c
function W(c, phrase) {
  const a = CH.starts[c], b = CH.starts[c + 1] ?? 1e9, ps = phrase.split(/\s+/).map(norm);
  for (let i = 0; i < words.length; i++) { if (words[i].start < a - 0.05 || words[i].start >= b) continue;
    if (ps.every((p, j) => words[i + j] && norm(words[i + j].word).startsWith(p))) return words[i].start - a; }
  throw new Error(`word not found in chapter ${c}: ${phrase}`);
}
const dur = c => (CH.starts[c + 1] ?? CH.end + 2.5) - CH.starts[c];

(async () => {
  const ctx = await chromium.launchPersistentContext('/tmp/claude-0/s/612901589107/scratchpad/chprof2', { headless: false, viewport: null, acceptDownloads: true,
    args: ['--kiosk', '--force-device-scale-factor=1.5', '--window-size=1920,1080', '--window-position=0,0', '--disable-infobars', '--hide-scrollbars', '--no-first-run'] });
  const p = ctx.pages()[0] || await ctx.newPage();
  await p.route(/ismm-midland/, r => r.abort());
  // safety net: block every write to the live site from this browser
  await p.route('**/api/**', r => r.request().method() === 'GET' ? r.continue() : r.fulfill({ status: 403, body: '{"detail":"blocked during recording"}' }));
  await p.addInitScript({ path: __dirname + '/inject.js' });
  await p.goto('https://tcp.mysamplewebsites.com/', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
  const quiet = () => p.evaluate(() => { try { rmpClose() } catch {} });
  await quiet();
  let mx = 960, my = 600; await p.mouse.move(mx, my);
  let t0 = 0, log = [];
  const now = () => (Date.now() - t0) / 1000;
  const until = async T => { const w = T - now(); if (w > 0) await p.waitForTimeout(w * 1000); };
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  async function moveTo(x, y, d = 0.6) { const n = Math.max(8, Math.round(d * 60)), sx = mx, sy = my;
    for (let i = 1; i <= n; i++) { const k = ease(i / n); await p.mouse.move(sx + (x - sx) * k, sy + (y - sy) * k); await p.waitForTimeout(d * 1000 / n); } mx = x; my = y; }
  async function box(sel) { const l = typeof sel === 'string' ? p.locator(sel + ' >> visible=true').first() : sel.locator('visible=true').first(); await l.scrollIntoViewIfNeeded().catch(() => {}); const b = await l.boundingBox(); if (!b) throw new Error('no box ' + sel); return b; }
  const focus = (b, z) => log.push({ t: now(), kind: 'focus', box: b, z });
  const wide = () => log.push({ t: now(), kind: 'wide' });
  // hover / click an element so the action lands at time T (cursor travel starts `d` earlier)
  async function hover(sel, T, { d = 0.7, z, dx = 0.5, dy = 0.5, cam = true } = {}) {
    await until(T - d); const b = await box(sel); if (cam) focus(b, z);
    await moveTo(b.x + b.width * dx, b.y + b.height * dy, d); return b; }
  async function click(sel, T, o = {}) { await hover(sel, T, o); await p.mouse.down(); await p.waitForTimeout(70); await p.mouse.up(); }
  async function type(text, cps = 14) { for (const ch of text) { await p.keyboard.type(ch); await p.waitForTimeout(1000 / cps + Math.random() * 30); } }
  async function chapter(c, fn) {
    if (only && !only.includes(c)) return;
    const file = `${__dirname}/ch${String(c).padStart(2, '0')}.mp4`; log = [];
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'x11grab', '-draw_mouse', '0', '-framerate', '25', '-video_size', '2880x1620', '-i', process.env.DISPLAY,
      '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '14', '-pix_fmt', 'yuv420p', file]);
    await p.waitForTimeout(1200);
    await p.evaluate(() => { const s = document.getElementById('__sync'); s.style.background = '#ff00ff'; setTimeout(() => s.style.background = 'transparent', 300); });
    t0 = Date.now();
    await fn(c);
    await until(dur(c) + 0.6);
    ff.stdin.write('q'); await new Promise(r => ff.on('close', r));
    fs.writeFileSync(file.replace('.mp4', '.json'), JSON.stringify({ chapter: c, dur: dur(c), log }, null, 1));
    console.log('recorded chapter', c, dur(c).toFixed(1) + 's');
  }
  const side = id => `#${id}`;

  // 00 Welcome: the home screen at rest
  await chapter(0, async c => {
    wide(); await hover('.hello h2, .hello', W(c, 'TCP'), { d: 1.2, cam: false });
    await hover(`div.card[onclick="cardClick('OVERDUE')"]`, W(c, 'follows'), { d: 1.6, cam: false, dy: 0.3 });
    await hover('tr.row', W(c, 'you can open'), { d: 1.4, cam: false, dx: 0.4 });
  });
  // 01 Home: shift header, tiles, filters, search
  await chapter(1, async c => {
    await hover('.hello', W(c, 'at the top'), { d: 0.8, dx: 0.3, dy: 0.35 });
    await hover(`div.card[onclick="cardClick('ALL')"]`, W(c, 'each tile'), { d: 0.8 });
    await click(`div.card[onclick="cardClick('OVERDUE')"]`, W(c, 'overdue'), { d: 0.8 });
    await hover('table:has(tr.row)', W(c, 'list shows'), { d: 0.7, dy: 0.15 });
    await click(`div.card[onclick="cardClick('ALL')"]`, W(c, 'open again'), { d: 0.8 });
    wide();
    await click('#q', W(c, 'type its number'), { d: 0.8, dx: 0.2, z: 1.6 });
    await until(W(c, 'search box') - 0.4); await type('14719', 8);
  });
  // 02 A FID's details (nothing is saved)
  await chapter(2, async c => {
    await p.locator('.sres .hit').first().waitFor({ timeout: 8000 }); await click('.sres .hit', W(c, 'click any fault'), { d: 0.7 });
    await p.waitForTimeout(1500);
    await hover(p.locator('#dlgBody dt', { hasText: 'Deadline' }), W(c, 'deadline'), { d: 0.7, dx: 2.5 });
    await hover(p.locator('#dlgBody dt', { hasText: 'Contractor' }), W(c, 'contractor'), { d: 0.7, dx: 2.5 });
    await hover(p.locator('#dlgBody dt', { hasText: 'ISMM progress' }), W(c, 'latest status'), { d: 0.7, dx: 3 });
    await hover('#ws', W(c, 'update the work status'), { d: 0.8 });
    await hover('#eotUntil', W(c, 'request an extension'), { d: 0.9 });
    await p.locator('#dlgBody').evaluate(e => e.closest('dialog').scrollTo({ top: 0, behavior: 'smooth' })).catch(() => {});
    await hover(p.locator('#dlgBody a', { hasText: 'Open in ISMM web' }).first(), W(c, 'open the fault'), { d: 1.0 });
  });
  // 03 Reminders
  await chapter(3, async c => {
    await p.evaluate(() => dlg.close()); await p.fill('#q', ''); await p.evaluate(() => { try { render() } catch {} });
    wide(); await click(side('sideRem'), W(c, 'reminders tab'), { d: 0.8, cam: false });
    await hover('#rmList', W(c, 'lists the open'), { d: 0.8, dy: 0.2 });
    await hover('#rmRules', W(c, 'normal faults'), { d: 0.9, dy: 0.3 });
    await hover('#rmRules', W(c, 'faults in eot'), { d: 0.6, dy: 0.5, cam: false });
    await hover('#rmDigest', W(c, 'a summary'), { d: 0.8, dy: 0.3 });
    wide(); await hover('#page-reminders .hello', W(c, 'pop up'), { d: 0.9, cam: false });
  });
  // 04 Shift tech report (not submitted)
  await chapter(4, async c => {
    wide(); await click(side('sideShift'), W(c, 'at the end'), { d: 0.8, cam: false });
    await click('#srText', W(c, 'paste your report'), { d: 0.7, z: 1.5 });
    await p.locator('#srText').fill('');
    await type('20/12/2026 PM Shift\nCompleted FID:\n14719\n\nFollow up FID:\n14628 Pending materials', 40);
    await hover('#srBtn', W(c, 'submit and check'), { d: 0.7 });
    await hover('#srList', W(c, 'checks every'), { d: 0.9, dy: 0.15 });
    await hover(p.locator('#srList .sr-row, #srList > div').first(), W(c, 'shows any mismatch'), { d: 0.8, dx: 0.85 });
  });
  // 05 Pending approval
  await chapter(5, async c => {
    wide(); await click(side('sideApprovals'), W(c, 'replacement items'), { d: 0.7, cam: false });
    await hover('#page-approvals .hello', W(c, 'quotation'), { d: 0.8, dy: 0.6 });
    await hover('#page-approvals section:nth-of-type(2)', W(c, 'read from'), { d: 0.8, dy: 0.2 });
    await hover('#apSort', W(c, 'sort them'), { d: 0.8 });
    const opts = await p.locator('#apSort option').allTextContents(); const lw = opts.find(o => /long|wait|oldest/i.test(o));
    if (lw) await p.selectOption('#apSort', { label: lw });
  });
  // 06 Close FID (not run)
  await chapter(6, async c => {
    wide(); await click(side('sideClose'), W(c, 'when a job'), { d: 0.7, cam: false });
    await click('#clFid', W(c, 'enter the'), { d: 0.7, z: 1.5 }); await type('14719', 10);
    await click('#clAction', W(c, 'action taken'), { d: 0.6 }); await type('Replaced faulty lamp. Tested OK.', 22);
    await hover('#clPics', W(c, 'choose all'), { d: 0.6 });
    await hover('#clPin', W(c, 'with the pin'), { d: 0.7 });
    await hover('#clSteps', W(c, 'completes every'), { d: 0.9, dy: 0.3 });
  });
  // 07 Store (no stock moved)
  await chapter(7, async c => {
    wide(); await click(side('sideStore'), W(c, 'the store'), { d: 0.7, cam: false });
    await click('#stQ', W(c, 'search for'), { d: 0.7, z: 1.5 }); await type('LED', 6);
    await hover(p.locator('#page-store button', { hasText: 'Scan' }).first(), W(c, 'press scan'), { d: 0.6 });
    await p.fill('#stQ', ''); await p.locator('#stQ').dispatchEvent('input');
    await hover(p.locator('#stList button', { hasText: '−' }).first(), W(c, 'press minus'), { d: 0.8 });
    await hover(p.locator('#stList button', { hasText: '+' }).first(), W(c, 'and plus'), { d: 0.5, cam: false });
    await click(p.locator('#stTabs button', { hasText: 'Low stock' }).first(), W(c, 'reorder level'), { d: 0.8 });
    await hover('#stList', W(c, 'everyone gets'), { d: 0.8, dy: 0.2 });
  });
  // 08 Export
  await chapter(8, async c => {
    wide(); await click(side('sideExport'), W(c, 'on the export'), { d: 0.7, cam: false });
    for (const [v, word] of [['report', 'fid report'], ['list', 'fid list'], ['stock', 'stock in'], ['inv', 'inventory list'], ['low', 'low stock']])
      await click(`input[name=exKind][value=${v}] + span`, W(c, word), { d: 0.55, z: 1.45 });
    await hover('#exPreview', W(c, 'check the preview'), { d: 0.7, dy: 0.15 });
    await click('#exPdf', W(c, 'download it'), { d: 0.8 });
  });
  // 09 Overview
  await chapter(9, async c => {
    wide(); await click(side('sideOverview'), W(c, 'supervisors'), { d: 0.7, cam: false });
    await p.waitForTimeout(800);
    await hover('#page-overview .pagebody > *:first-child', W(c, 'growth points'), { d: 0.8, dy: 0.3 });
    await hover(p.locator('#page-overview table.ctable'), W(c, 'open and overdue'), { d: 0.9, dy: 0.3, dx: 0.3 });
    await hover(p.locator('#page-overview').getByText('On time (30 days)', { exact: true }), W(c, 'completed on time'), { d: 0.9 });
  });
  // 10 Refresh, alerts, goodbye
  await chapter(10, async c => {
    wide(); await click(side('sideHome'), W(c, 'finally'), { d: 0.6, cam: false });
    await p.evaluate(() => scrollTo(0, 0)); await p.locator('#refreshBtn').waitFor({ state: 'visible', timeout: 6000 }).catch(async e => { console.log('refresh hidden', await p.evaluate(() => [location.hash, document.querySelector('#refreshBtn')?.getBoundingClientRect().toJSON(), getComputedStyle(document.querySelector('#refreshBtn')).display])); });
    await click('#refreshBtn', W(c, 'refresh button'), { d: 0.8, z: 1.7 });
    await click('#menuBtn', W(c, 'turn on alerts'), { d: 0.6 });
    await hover(p.locator('.menu-pop button', { hasText: 'alerts' }).first(), W(c, 'menu'), { d: 0.6 });
    await until(W(c, "that's") ); wide();
  });
  await ctx.close();
})().catch(e => { console.error(e); process.exit(1); });
