// Pre-render KhaiKhai for search engines and link previews. Run by scripts/build_site.sh after dist/ is copied.
// It opens the built app in headless Chromium, visits every page through the app's own router and saves:
//   dist/pages/<address>.html  the app shell with that page's content, title, description, canonical link, share tags, schema.org data
//   dist/og/*.jpg              1200x630 share pictures for items, battles and the home page (cached in .og-cache/ by content)
//   dist/_places.json          branch list for the Google reviews endpoint (/api/greviews)
//   dist/_redirects.json       short addresses (/item/d12) -> readable ones (/item/d12/naga-drums-chillox-dhanmondi)
//   dist/sitemap.xml, dist/robots.txt
// The app then takes over in the browser, so visitors get the same live page (votes included) as before.
import { createRequire } from 'module';
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIST = path.join(ROOT, 'dist');
const CACHE = path.join(ROOT, '.og-cache');
const ORIGIN = (process.argv[2] || 'https://khaikhai-dhaka.khshifat5.workers.dev').replace(/\/$/, '');
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', jpg: 'image/jpeg', svg: 'image/svg+xml', png: 'image/png' };

// Local server: files from dist/, the app shell for page addresses, no votes API (pages are rendered without live votes).
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname.startsWith('/api/')) { res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('no api'); }
  let f = path.join(DIST, decodeURIComponent(u.pathname));
  if (!f.startsWith(DIST)) { res.writeHead(403); return res.end(); }
  if (!path.extname(f) || !fs.existsSync(f)) { if (path.extname(f)) { res.writeHead(404); return res.end(); } f = path.join(DIST, 'index.html'); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const LOCAL = 'http://127.0.0.1:' + server.address().port;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(LOCAL + '/', { waitUntil: 'networkidle' });

// Every address the app has, built from the same data and battle rules the app uses.
const routes = await page.evaluate(() => {
  const r = ['', 'battles', 'rank', 'map', 'near', 'about', 'owners'];
  FB.categories.forEach((c) => { if (FB.list({ cat: c.id }).length) r.push('rank/' + c.id); });
  FB.data.items.forEach((i) => r.push('item/' + i.id));
  FB.restaurants.forEach((x) => r.push('r/' + x.id));
  FB.categories.forEach((c) => pairs(c).forEach(([a, b]) => r.push('battle/' + a.id + '-' + b.id)));
  // area pages last: they set the app's area filter
  FB.areas.forEach((a) => {
    if (FB.list({ area: a.id }).length >= AREA_MIN) r.push('area/' + aslug(a.id));
    FB.categories.forEach((c) => { if (FB.list({ area: a.id, cat: c.id }).length >= AREA_MIN) r.push('area/' + aslug(a.id) + '/' + c.id); });
  });
  return r;
});

const shell = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const fill = (html, id, inner) => html.replace(new RegExp('(<(\\w+)[^>]*\\bid="' + id + '"[^>]*>)(</\\2>)'), (m, open, tag, close) => open + inner + close);
function pageHtml(r) {
  const m = r.meta;
  let h = shell
    .replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(m.title) + '</title>')
    .replace(/(<meta name="description" content=")[^"]*(")/, '$1' + esc(m.desc) + '$2')
    .replace(/(<link rel="canonical" href=")[^"]*(")/, '$1' + esc(m.url) + '$2')
    .replace(/(<meta name="robots" content=")[^"]*(")/, '$1' + (m.index ? 'index,follow' : 'noindex,follow') + '$2')
    .replace(/(<meta property="og:title" content=")[^"]*(")/, '$1' + esc(m.title) + '$2')
    .replace(/(<meta property="og:description" content=")[^"]*(")/, '$1' + esc(m.desc) + '$2')
    .replace(/(<meta property="og:url" content=")[^"]*(")/, '$1' + esc(m.url) + '$2')
    .replace(/(<meta property="og:image" content=")[^"]*(")/, '$1' + esc(m.image) + '$2')
    .replace('</head>', '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': m.ld }).replace(/</g, '\\u003c') + '</script>\n</head>');
  for (const [id, inner] of Object.entries(r.parts)) h = fill(h, id, inner);
  if (!h.includes(r.parts.main.slice(0, 60))) throw new Error('main content not placed for ' + r.route);
  return h;
}

const done = new Map(), redirects = {}, sitemap = [];
for (const route of routes) {
  const r = await page.evaluate(async (route) => {
    go.focus = false; go.nav(route);
    await new Promise((ok) => setTimeout(ok, 0)); // let the link rewriter run
    const get = (id) => { const el = document.getElementById(id); return el ? el.innerHTML : ''; };
    return { route, now: go.route(), meta: KK_META(go.route()), parts: { main: get('main'), rnav: get('rnav'), rfoot: get('rfoot'), side: get('side'), tabs: get('tabs'), abar: get('abar') } };
  }, route);
  // the app makes image addresses absolute from wherever it runs: point them at the site, not this local server
  for (const k of Object.keys(r.parts)) r.parts[k] = r.parts[k].split(LOCAL).join('');
  r.meta = JSON.parse(JSON.stringify(r.meta).split(LOCAL).join(ORIGIN));
  const p = r.meta.path;
  if (done.has(p)) continue; // e.g. two routes that land on the same canonical page
  if (/#\//.test(r.parts.main)) throw new Error('hash link left in ' + route);
  if (r.meta.title.startsWith('Not found')) throw new Error('route renders Not found: ' + route);
  done.set(p, r);
  const file = path.join(DIST, 'pages', (p || 'index') + '.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, pageHtml(r));
  if (route !== p && route.split('/').length === 2 && /^(item|battle)\//.test(route)) redirects['/' + route] = '/' + p;
  if (r.meta.index) sitemap.push(r.meta.url);
}
fs.writeFileSync(path.join(DIST, '_redirects.json'), JSON.stringify(redirects));
// Branches the Google reviews endpoint may look up (worker reads it from KV; the browser can only name a branch id, never a free query).
const places = await page.evaluate(() => Object.fromEntries(FB.restaurants.map((r) => [r.id, { brand: r.name, q: r.name + ', ' + r.loc + ', ' + r.area + ', Dhaka', geo: r.geo }])));
fs.writeFileSync(path.join(DIST, '_places.json'), JSON.stringify(places));

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sitemap.map((u) => '  <url><loc>' + esc(u) + '</loc><lastmod>' + today + '</lastmod></url>').join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(DIST, 'robots.txt'), 'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /me\nDisallow: /link\n\nSitemap: ' + ORIGIN + '/sitemap.xml\n');

// ---------- share pictures (1200x630) ----------
const cards = await page.evaluate(() => {
  const pr = (it) => (it.price.unit === 'from' ? 'from ' : '') + '৳' + FB.num(it.price.tk);
  const it = (i) => ({ name: i.name, rest: i.restaurant.name, area: i.restaurant.area, img: i.img, price: pr(i), unit: i.price.unit === 'from' ? '' : i.price.unit, rank: FB.rankOf(i.id), cat: i.category.name, g: i.gR.toFixed(1), n: FB.num(i.gN) });
  const out = [{ file: 'default', kind: 'home', s: FB.stats(), img: FB.list({ cat: 'burger' })[0].img, img2: FB.list({ cat: 'kacchi' })[0].img }];
  FB.data.items.forEach((i) => out.push({ file: 'item-' + i.id, kind: 'item', a: it(FB.item(i.id)) }));
  FB.categories.forEach((c) => pairs(c).forEach(([a, b]) => out.push({ file: 'battle-' + a.id + '-' + b.id, kind: 'battle', cat: c.name, a: it(a), b: it(b) })));
  return out;
});
const fontCss = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Hind+Siliguri:wght@600;700&display=block';
const CSS = `*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;font-family:'Plus Jakarta Sans','Hind Siliguri',sans-serif;background:#0f766e;color:#fff}
.logo{display:flex;align-items:center;gap:14px}.logo i{width:60px;height:60px;border-radius:18px;background:#fbbf24;color:#0f766e;display:grid;place-items:center;font:700 30px 'Hind Siliguri';font-style:normal}
.logo b{font:700 34px 'Hind Siliguri';line-height:1}.logo small{display:block;font-size:17px;font-weight:600;opacity:.85;margin-top:4px}
.ph{position:absolute;object-fit:cover}.cap{position:absolute;font-size:14px;font-weight:600;background:rgba(0,0,0,.55);padding:4px 10px;border-radius:8px}
.pill{display:inline-block;background:#fbbf24;color:#10201d;font-weight:800;font-size:24px;padding:8px 18px;border-radius:999px}
.nm{font-weight:800;line-height:1.08;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pr{color:#fbbf24;font-weight:800}.mu{opacity:.88;font-weight:600}.url{position:absolute;font-size:20px;font-weight:700;opacity:.9}`;
const itemCard = (c) => `<img class="ph" src="${c.a.img}" style="left:0;top:0;width:560px;height:630px"><span class="cap" style="left:16px;bottom:16px">Representative photo</span>
<div style="position:absolute;left:600px;top:44px;right:48px;bottom:40px;display:flex;flex-direction:column;gap:18px">
<div class="logo"><i>খা</i><span><b>খাইখাই</b><small>KhaiKhai · Dhaka</small></span></div>
<span><span class="pill">#${c.a.rank} ${esc(c.a.cat)} in Dhaka</span></span>
<div class="nm" style="font-size:58px">${esc(c.a.name)}</div>
<div class="mu" style="font-size:28px">${esc(c.a.rest)} · ${esc(c.a.area)}</div>
<div><span class="pr" style="font-size:64px">${esc(c.a.price)}</span> <span class="mu" style="font-size:24px">${esc(c.a.unit)}</span></div>
<div class="mu" style="font-size:22px;margin-top:auto">Branch Google rating ★ ${c.a.g} · ${c.a.n} reviews</div></div>`;
const half = (x, left) => `<img class="ph" src="${x.img}" style="left:${left}px;top:0;width:600px;height:360px">
<div style="position:absolute;left:${left + 36}px;top:384px;width:528px"><div class="nm" style="font-size:38px">${esc(x.name)}</div>
<div class="mu" style="font-size:22px;margin-top:8px">${esc(x.rest)} · #${x.rank} in Dhaka</div><div class="pr" style="font-size:44px;margin-top:8px">${esc(x.price)}</div></div>`;
const battleCard = (c) => half(c.a, 0) + half(c.b, 600) + `<div style="position:absolute;left:540px;top:120px;width:120px;height:120px;border-radius:50%;background:#dc2626;border:6px solid #fff;display:grid;place-items:center;font-weight:800;font-size:44px">VS</div>
<div style="position:absolute;left:0;right:0;top:0;padding:18px 24px;display:flex;justify-content:space-between;background:linear-gradient(rgba(0,0,0,.6),transparent)"><span class="pill" style="font-size:22px">${esc(c.cat)} battle · ${esc(c.a.area)}</span><span class="cap" style="position:static">Representative photos</span></div>
<div style="position:absolute;left:599px;top:376px;width:2px;height:230px;background:rgba(255,255,255,.35)"></div>`;
const homeCard = (c) => `<img class="ph" src="${c.img}" style="right:0;top:0;width:420px;height:315px"><img class="ph" src="${c.img2}" style="right:0;top:315px;width:420px;height:315px">
<div style="position:absolute;left:64px;top:60px;width:680px;display:flex;flex-direction:column;gap:26px"><div class="logo"><i>খা</i><span><b>খাইখাই</b><small>KhaiKhai · Dhaka</small></span></div>
<div style="font:700 60px/1.15 'Hind Siliguri'">অর্ডারের আগে<br>KhaiKhai দেখে নিন</div>
<div class="mu" style="font-size:30px;line-height:1.3">Same dish, many restaurants: real prices, ratings and foodie votes, side by side.</div>
<div style="font-size:26px;font-weight:800;color:#fbbf24">${c.s.items} dishes · ${c.s.restaurants} branches · ${c.s.areas} areas</div></div>`;
fs.mkdirSync(path.join(DIST, 'og'), { recursive: true }); fs.mkdirSync(CACHE, { recursive: true });
const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
let made = 0;
for (const c of cards) {
  const body = (c.kind === 'item' ? itemCard(c) : c.kind === 'battle' ? battleCard(c) : homeCard(c)).split(LOCAL).join('');
  // the cache key covers the card text and the photo files it shows
  const photos = [...body.matchAll(/src="(\/[^"]+)"/g)].map((m) => crypto.createHash('sha1').update(fs.readFileSync(path.join(DIST, decodeURIComponent(m[1])))).digest('hex')).join(',');
  const html = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fontCss}"><style>${CSS}</style></head><body>${body}</body></html>`;
  const key = crypto.createHash('sha1').update(html + photos).digest('hex').slice(0, 16);
  const cached = path.join(CACHE, c.file + '-' + key + '.jpg');
  if (!fs.existsSync(cached)) {
    await og.goto(LOCAL + '/__og__.html').catch(() => {});
    await og.setContent(html.replace(/src="\//g, 'src="' + LOCAL + '/'), { waitUntil: 'networkidle' });
    await og.evaluate(() => document.fonts.ready);
    await og.screenshot({ path: cached, type: 'jpeg', quality: 82 });
    fs.readdirSync(CACHE).filter((f) => f.startsWith(c.file + '-') && f !== path.basename(cached)).forEach((f) => fs.unlinkSync(path.join(CACHE, f)));
    made++;
  }
  fs.copyFileSync(cached, path.join(DIST, 'og', c.file + '.jpg'));
}

await browser.close(); server.close();
if (errors.length) { console.error('page errors:', errors); process.exit(1); }
const missing = [...done.values()].map((r) => r.meta.img).filter((f) => !fs.existsSync(path.join(DIST, f)));
if (missing.length) { console.error('share pictures missing:', [...new Set(missing)]); process.exit(1); }
console.log(`prerendered ${done.size} pages (${sitemap.length} in sitemap), ${Object.keys(redirects).length} redirects, ${cards.length} share pictures (${made} new)`);
