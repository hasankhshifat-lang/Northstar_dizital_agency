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
  const ctx = await chromium.launchPersistentContext('/tmp/claude-0/s/612901589107/scratchpad/chprof-' + require('path').basename(ROOT), { headless: false, viewport: null, acceptDownloads: true,
    args: ['--kiosk', '--force-device-scale-factor=1.5', '--window-size=1920,1080', '--window-position=0,0', '--disable-infobars', '--hide-scrollbars', '--no-first-run'] });
  const p = ctx.pages()[0] || await ctx.newPage();
  await p.route(/ismm-midland/, r => r.abort());
  // safety net: block every write to the live site from this browser
  await p.route('**/api/**', r => r.request().method() === 'GET' ? r.continue() : r.fulfill({ status: 403, body: '{"detail":"blocked during recording"}' }));
  // sample item pictures (rec/itempics, generated for the film) are shown in this browser only: the live site has none yet
  const PICS = __dirname + '/itempics/';
  const addPics = o => { if (Array.isArray(o)) o.forEach(addPics); else if (o && typeof o === 'object') {
    if (o.id && 'min_qty' in o && fs.existsSync(PICS + o.id + '.jpg')) o.photo_at = 'film'; Object.values(o).forEach(addPics); } };
  await p.route(/\/api\/store(\/low|\/report)?(\?.*)?$/, async r => { if (r.request().method() !== 'GET') return r.fulfill({ status: 403, body: '{}' });
    const res = await r.fetch(); const j = await res.json(); addPics(j); r.fulfill({ response: res, json: j }); });
  await p.route(/\/api\/store\/(\d+)\/photo/, r => { if (r.request().method() !== 'GET') return r.fulfill({ status: 403, body: '{}' });
    const m = r.request().url().match(/store\/(\d+)\/photo(\?size=thumb)?/); const f = PICS + m[1] + (m[2] ? '-t' : '') + '.jpg';
    fs.existsSync(f) ? r.fulfill({ path: f, contentType: 'image/jpeg' }) : r.fulfill({ status: 404, body: '' }); });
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

  // 00 One place for every fault: home at rest
  await chapter(0, async c => {
    wide(); await hover('.hello h2, .hello', W(c, 'every maintenance'), { d: 1.2, cam: false });
    await hover('tr.row', W(c, 'this is'), { d: 1.4, cam: false, dx: 0.4 });
    if (await p.locator('#ismmUp').isVisible()) await hover('#ismmUp', W(c, 'reads'), { d: 0.8, z: 1.5 });
    await hover('table:has(tr.row)', W(c, 'shows every'), { d: 0.8, dy: 0.15 });
    await hover('tr.row', W(c, 'time left'), { d: 0.6, dx: 0.85, cam: false });
  });
  // 01 Reminders: urgent hourly
  await chapter(1, async c => {
    wide(); await click(side('sideRem'), W(c, 'nothing slips'), { d: 0.6, cam: false });
    await hover(p.locator('#rmRules li', { hasText: 'Urgent' }).first(), W(c, 'urgent faults'), { d: 0.7, dx: 0.3 });
    await hover(p.locator('#rmRules li', { hasText: 'Urgent' }).first(), W(c, 'last thirty'), { d: 0.5, dx: 0.75, cam: false });
    wide(); await hover('#rmList', W(c, 'push alerts'), { d: 0.6, dy: 0.2, cam: false });
  });
  // 02 Handover and closing (nothing submitted)
  await chapter(2, async c => {
    wide(); await click(side('sideShift'), W(c, 'at handover'), { d: 0.6, cam: false });
    await hover('#srBtn', W(c, 'one click'), { d: 0.7, z: 1.5 });
    wide(); await click(side('sideClose'), W(c, 'finished jobs'), { d: 0.6, cam: false });
    await hover('#clSteps', W(c, 'step by step'), { d: 0.7, dy: 0.3 });
  });
  // 03 Store
  await chapter(3, async c => {
    wide(); await click(side('sideStore'), W(c, 'the store'), { d: 0.5, cam: false });
    await hover(p.locator('#stList .stpic').first(), W(c, 'pictures'), { d: 0.6, z: 1.4 });
    await hover(p.locator('#page-store button', { hasText: 'Scan' }).first(), W(c, 'barcode'), { d: 0.5 });
    await click(p.locator('#stTabs button', { hasText: 'Low stock' }).first(), W(c, 'low stock'), { d: 0.5, cam: false });
  });
  // 04 Reports and overview
  await chapter(4, async c => {
    wide(); await click(side('sideExport'), W(c, 'reports export'), { d: 0.6, cam: false });
    await hover('#exXlsx', W(c, 'excel'), { d: 0.6, z: 1.5 });
    await hover('#exPdf', W(c, 'pdf'), { d: 0.4, cam: false });
    wide(); await click(side('sideOverview'), W(c, 'the overview'), { d: 0.6, cam: false });
    await hover(p.locator('#page-overview table.ctable'), W(c, 'open'), { d: 0.7, dy: 0.3, dx: 0.3 });
    await hover(p.locator('#page-overview').getByText('On time (30 days)', { exact: true }), W(c, 'contractor'), { d: 0.7 });
  });
  // 05 On time: home, end card
  if (only) { await p.evaluate(() => goPage('#overview')); await p.waitForTimeout(2000); await p.evaluate(() => scrollTo(0, 500)); }
  await chapter(5, async c => {
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'smooth' })); await p.waitForTimeout(500);
    wide(); await click(side('sideHome'), W(c, 'one tracker'), { d: 0.6, cam: false });
    await p.evaluate(() => scrollTo(0, 0));
    await hover('.hello', W(c, 'every fault'), { d: 0.8, cam: false, dx: 0.6 });
  });
  await ctx.close();
})().catch(e => { console.error(e); process.exit(1); });
