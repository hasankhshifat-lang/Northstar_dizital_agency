// KhaiKhai Dhaka public votes API (D1 binding DB). A vote = name + 1–5 stars + written review; no sign-in, no phone number.
// Limits (same as the site rules): 5 votes per device per Dhaka day, one vote per item per device per 24 h,
// edits only within 30 min with the edit key returned at posting, and at most IP_DAY_MAX votes per network per day.
const DAY_MAX = 5, IP_DAY_MAX = 30, ITEM_GAP = 24 * 3600e3, EDIT_WIN = 30 * 60e3, MIN_TXT = 15, MAX_TXT = 600;
const TAGS = ['Juicy', 'Crispy', 'Spicy', 'Cheesy', 'Big portion', 'Value for money', 'Hot on arrival', 'Good packaging', 'Late delivery', 'Too oily'];
const json = (o, s, h) => new Response(JSON.stringify(o), { status: s || 200, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, h || {}) });
const fail = (msg, s) => json({ error: msg }, s || 400);
const dhakaDay = (t) => new Date(t + 6 * 3600e3).toISOString().slice(0, 10);
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f​-‏‪-‮]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const cleanText = (s) => String(s == null ? '' : s).replace(/[\u0000-\u0009\u000b-\u001f\u007f​-‏‪-‮]/g, '').replace(/\n{3,}/g, '\n\n').trim();
const LINK = /https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|xyz|io|me|bd|info|link|ly)\b/i;
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
const deviceOf = (req) => { const d = req.headers.get('x-kk-device') || ''; return /^[a-zA-Z0-9-]{16,64}$/.test(d) ? d : ''; };
async function body(req, max) { const raw = await req.text(); if (raw.length > max) throw fail('too large', 413); try { return JSON.parse(raw); } catch (e) { throw fail('bad json'); } }
function checkReview(b) {
  const rating = Number(b.rating); if (!(Number.isInteger(rating) && rating >= 1 && rating <= 5)) return [null, 'Star rating দিন (1–5)।'];
  const text = cleanText(b.text).slice(0, MAX_TXT); if (text.length < MIN_TXT) return [null, 'Review অন্তত ' + MIN_TXT + ' অক্ষরের লিখুন।'];
  if (LINK.test(text)) return [null, 'Review-এ website link দেওয়া যাবে না।'];
  const tags = Array.isArray(b.tags) ? b.tags.filter((t) => TAGS.includes(t)).slice(0, TAGS.length) : [];
  return [{ rating, text, tags }, null];
}
const pub = (r) => ({ id: r.id, itemId: r.item, user: r.name, rating: r.rating, text: r.text, tags: JSON.parse(r.tags || '[]'), at: r.at, edited: r.edited, helpful: r.helpful || 0 });

export async function votesApi(request, env, ctx, path) {
  if (!env.DB) return fail('votes are not available', 503);
  try {
    const m = request.method, parts = path.split('/').filter(Boolean); // ['api','votes',id?,'helpful'?]
    // GET /api/votes: every visible vote, newest first. Cached at the edge for 20 s.
    if (parts.length === 2 && m === 'GET') {
      const cache = caches.default, key = new Request(new URL('/api/votes', request.url).toString());
      const hit = await cache.match(key); if (hit) return hit;
      const { results } = await env.DB.prepare('SELECT v.id, v.item, v.name, v.rating, v.text, v.tags, v.at, v.edited, (SELECT COUNT(*) FROM helpful h WHERE h.vote = v.id) AS helpful FROM votes v WHERE v.hidden = 0 ORDER BY v.at DESC LIMIT 5000').all();
      const res = json({ votes: results.map(pub), now: Date.now() }, 200, { 'cache-control': 'public, max-age=20' });
      ctx.waitUntil(cache.put(key, res.clone())); return res;
    }
    const device = deviceOf(request); if (!device) return fail('missing device id');
    // POST /api/votes: new vote.
    if (parts.length === 2 && m === 'POST') {
      const b = await body(request, 4000);
      const item = clean(b.itemId, 40); if (!/^[a-z0-9-]{1,40}$/.test(item)) return fail('unknown item');
      const name = clean(b.name, 40); if (name.length < 2) return fail('আপনার নাম লিখুন।'); if (LINK.test(name)) return fail('নামে website link দেওয়া যাবে না।');
      const [rv, err] = checkReview(b); if (err) return fail(err);
      const now = Date.now(), day = dhakaDay(now);
      const ip = request.headers.get('cf-connecting-ip') || ''; const ipday = await sha('kk-ip|' + ip + '|' + day);
      const [a, c, d] = await env.DB.batch([
        env.DB.prepare('SELECT COUNT(*) AS n FROM votes WHERE device = ? AND day = ?').bind(device, day),
        env.DB.prepare('SELECT COUNT(*) AS n FROM votes WHERE ipday = ?').bind(ipday),
        env.DB.prepare('SELECT MAX(at) AS t FROM votes WHERE device = ? AND item = ?').bind(device, item)]);
      if (a.results[0].n >= DAY_MAX) return fail('আজকের ' + DAY_MAX + 'টি vote দেওয়া শেষ। কাল আবার দিন।', 429);
      if (c.results[0].n >= IP_DAY_MAX) return fail('এই network থেকে আজ অনেক vote এসেছে। কাল আবার চেষ্টা করুন।', 429);
      if (d.results[0].t && now - d.results[0].t < ITEM_GAP) return fail('এই item-এ 24 ঘণ্টায় একবার vote দেওয়া যায়।', 429);
      const id = 'v' + now.toString(36) + crypto.randomUUID().slice(0, 6), token = crypto.randomUUID();
      await env.DB.prepare('INSERT INTO votes (id, item, name, rating, text, tags, at, day, device, ipday, token) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(id, item, name, rv.rating, rv.text, JSON.stringify(rv.tags), now, day, device, ipday, await sha(token)).run();
      return json({ vote: pub({ id, item, name, rating: rv.rating, text: rv.text, tags: JSON.stringify(rv.tags), at: now, edited: null }), token }, 201);
    }
    const id = parts[2] || ''; if (!/^v[a-z0-9-]{4,40}$/.test(id)) return fail('not found', 404);
    // PATCH /api/votes/<id>: edit within 30 minutes with the edit key.
    if (parts.length === 3 && m === 'PATCH') {
      const b = await body(request, 4000); const [rv, err] = checkReview(b); if (err) return fail(err);
      const row = await env.DB.prepare('SELECT at, token, device, item, name FROM votes WHERE id = ? AND hidden = 0').bind(id).first();
      if (!row || row.device !== device || row.token !== await sha(String(b.token || ''))) return fail('Review not found', 404);
      if (Date.now() - row.at > EDIT_WIN) return fail('30 মিনিট পার হয়ে গেছে, এখন আর edit করা যাবে না।', 403);
      const now = Date.now();
      await env.DB.prepare('UPDATE votes SET rating = ?, text = ?, tags = ?, edited = ? WHERE id = ?').bind(rv.rating, rv.text, JSON.stringify(rv.tags), now, id).run();
      return json({ vote: pub({ id, item: row.item, name: row.name, rating: rv.rating, text: rv.text, tags: JSON.stringify(rv.tags), at: row.at, edited: now }) });
    }
    // POST /api/votes/<id>/helpful: toggle "Helpful" for this device.
    if (parts.length === 4 && parts[3] === 'helpful' && m === 'POST') {
      const ex = await env.DB.prepare('SELECT 1 AS x FROM helpful WHERE vote = ? AND device = ?').bind(id, device).first();
      if (ex) await env.DB.prepare('DELETE FROM helpful WHERE vote = ? AND device = ?').bind(id, device).run();
      else { const v = await env.DB.prepare('SELECT 1 AS x FROM votes WHERE id = ? AND hidden = 0').bind(id).first(); if (!v) return fail('not found', 404);
        await env.DB.prepare('INSERT OR IGNORE INTO helpful (vote, device) VALUES (?, ?)').bind(id, device).run(); }
      const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM helpful WHERE vote = ?').bind(id).first();
      return json({ helpful: n.n, on: !ex });
    }
    return fail('not found', 404);
  } catch (e) { if (e instanceof Response) return e; console.error('votes', e && e.stack || e); return fail('Server error, please try again.', 500); }
}
