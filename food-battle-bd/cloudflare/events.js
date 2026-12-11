// Site counters: POST /api/ev from the app (navigator.sendBeacon). Stored as daily totals in D1 (tables ev, act in schema.sql).
// Kept: event name, page address, traffic source, a random visitor id made by the browser. Never: IP, name, location, cookies.
const EVENTS = new Set(['view', 'compare', 'vote', 'fp', 'share']);
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|curl|wget|python|node-fetch/i;
export async function eventsApi(request, env) {
  const ok = new Response(null, { status: 204 });
  if (request.method !== 'POST') return new Response('POST only', { status: 405 });
  if (!env.DB || BOT.test(request.headers.get('user-agent') || '')) return ok;
  const raw = await request.text(); if (raw.length > 1000) return ok;
  let b; try { b = JSON.parse(raw); } catch (e) { return ok; }
  const e = String(b.e || ''), v = String(b.v || '');
  if (!EVENTS.has(e) || !/^[a-zA-Z0-9-]{8,40}$/.test(v)) return ok;
  const clean = (s, n) => String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9/._-]/g, '').slice(0, n);
  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
  // page key: the address without its readable name ("item/d12", "rank/burger", "area/dhanmondi/burger")
  const parts = clean(b.p, 120).split('/').filter(Boolean);
  const page = parts.slice(0, parts[0] === 'area' ? 3 : 2).join('/') || 'home';
  const add = (event, k) => env.DB.prepare('INSERT INTO ev (day, event, k, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT (day, event, k) DO UPDATE SET n = n + 1').bind(day, event, k || '-');
  const seen = (kind) => env.DB.prepare('INSERT OR IGNORE INTO act (day, vid, kind) VALUES (?1, ?2, ?3)').bind(day, v, kind);
  const q = [];
  if (e === 'view') { q.push(add('view', page), seen('visit')); if (b.s) q.push(add('src', clean(b.s, 60))); }
  else if (e === 'compare') q.push(add('compare', page), seen('compare'));
  else if (e === 'vote') q.push(add('vote', clean(b.x, 20)), seen('vote'));
  else q.push(add(e, clean(b.x, 60) || page));
  try { await env.DB.batch(q); } catch (err) { console.error('ev', err.message); }
  return ok;
}
