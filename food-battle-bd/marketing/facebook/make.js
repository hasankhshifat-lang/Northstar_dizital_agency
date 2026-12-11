// Facebook Page images for KhaiKhai, rendered from HTML with Playwright (run: node marketing/facebook/make.js from food-battle-bd/).
// Brand: teal #0f766e, mango #fbbf24, ink #10201d; Hind Siliguri (Bangla) + Plus Jakarta Sans. Photos: shared/img (Unsplash License).
// Cover 1640x924: Facebook shows the middle band (about 1640x624) on desktop and nearly all of it on phones, so all text stays inside y 170-754.
const { chromium } = require('playwright');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const img = (f) => 'data:image/jpeg;base64,' + require('fs').readFileSync(path.join(ROOT, 'shared/img', f)).toString('base64');
const FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Hind+Siliguri:wght@600;700&display=block">';
const BASE = `*{box-sizing:border-box;margin:0}body{overflow:hidden;font-family:'Plus Jakarta Sans','Hind Siliguri',sans-serif;background:#0f766e;color:#fff}
.mark{border-radius:28%;background:#fbbf24;color:#0f766e;display:grid;place-items:center;font-family:'Hind Siliguri';font-weight:700}
.ph{position:absolute;object-fit:cover}.bn{font-family:'Hind Siliguri';font-weight:700}`;
const files = {
  'profile-720.png': [720, 720, `<div style="width:720px;height:720px;display:grid;place-items:center;background:#0f766e">
    <div class="mark" style="width:430px;height:430px;font-size:250px;line-height:1;padding-top:30px">খা</div></div>`],
  'cover-a-photos-1640x924.png': [1640, 924, `
    <img class="ph" src="${img('burger6.jpg')}" style="left:820px;top:0;width:420px;height:924px">
    <img class="ph" src="${img('biryani1.jpg')}" style="left:1240px;top:0;width:400px;height:462px">
    <img class="ph" src="${img('pizza3.jpg')}" style="left:1240px;top:462px;width:400px;height:462px">
    <div style="position:absolute;left:820px;top:0;width:24px;height:924px;background:linear-gradient(90deg,#0f766e,transparent)"></div>
    <div style="position:absolute;left:110px;top:190px;width:680px;display:flex;flex-direction:column;gap:28px">
      <div style="display:flex;align-items:center;gap:18px"><div class="mark" style="width:78px;height:78px;font-size:40px">খা</div>
        <div><div class="bn" style="font-size:44px;line-height:1">খাইখাই</div><div style="font-size:21px;font-weight:600;opacity:.88;margin-top:6px">KhaiKhai · Dhaka</div></div></div>
      <div class="bn" style="font-size:78px;line-height:1.12">অর্ডারের আগে<br>KhaiKhai দেখে নিন</div>
      <div style="font-size:30px;font-weight:600;line-height:1.35;opacity:.92">Same dish, many restaurants:<br>prices, ratings and foodie votes, side by side.</div>
      <div style="display:inline-flex;align-self:flex-start;background:#fbbf24;color:#10201d;font-weight:800;font-size:26px;padding:12px 24px;border-radius:999px">Battle of the Day · প্রতিদিন</div>
    </div>`],
  'cover-b-battle-1640x924.png': [1640, 924, `
    <img class="ph" src="${img('burger2.jpg')}" style="left:0;top:0;width:820px;height:924px">
    <img class="ph" src="${img('burger4.jpg')}" style="left:820px;top:0;width:820px;height:924px">
    <div style="position:absolute;inset:0;background:linear-gradient(rgba(16,32,29,.25),rgba(16,32,29,.78))"></div>
    <div style="position:absolute;left:740px;top:290px;width:160px;height:160px;border-radius:50%;background:#dc2626;border:8px solid #fff;display:grid;place-items:center;font-weight:800;font-size:60px">VS</div>
    <div style="position:absolute;left:0;right:0;top:500px;text-align:center">
      <div class="bn" style="font-size:84px;line-height:1.1;text-shadow:0 4px 24px rgba(0,0,0,.45)">কোনটা সেরা? আপনি ঠিক করুন</div>
      <div style="font-size:32px;font-weight:700;margin-top:14px;opacity:.95">Same dish · same area · two restaurants · real prices</div></div>
    <div style="position:absolute;left:110px;top:190px;display:flex;align-items:center;gap:16px"><div class="mark" style="width:72px;height:72px;font-size:38px">খা</div>
      <div class="bn" style="font-size:42px;text-shadow:0 2px 12px rgba(0,0,0,.5)">খাইখাই</div></div>`]
};
(async () => {
  const b = await chromium.launch();
  for (const [name, [w, h, body]] of Object.entries(files)) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(`<!doctype html><html><head><meta charset="utf-8">${FONT}<style>${BASE}body{width:${w}px;height:${h}px}</style></head><body>${body}</body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(__dirname, name) }); await p.close(); console.log('made', name);
  }
  await b.close();
})();
