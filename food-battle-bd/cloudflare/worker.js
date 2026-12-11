import { votesApi } from './votes.js';
// KhaiKhai Dhaka: serves the built site (dist/) from Workers KV. Files are uploaded by scripts/deploy_cloudflare.py.
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', txt: 'text/plain; charset=utf-8', ico: 'image/x-icon' };
// Restaurant owners' listing requests: saved privately in KV under _req/ (never served; read with scripts/owner_requests.py).
async function ownerRequest(request, env) {
  const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json' } });
  if (request.method !== 'POST') return json({ error: 'POST only' }, 405);
  const raw = await request.text();
  if (raw.length > 6000) return json({ error: 'too large' }, 413);
  let b; try { b = JSON.parse(raw); } catch (e) { return json({ error: 'bad json' }, 400); }
  const f = (k, n) => String(b[k] == null ? '' : b[k]).slice(0, n).trim();
  const r = { plan: f('plan', 20), branch: f('branch', 60), restaurant: f('restaurant', 120), area: f('area', 60), address: f('address', 200),
    items: f('items', 3000), owner: f('owner', 120), phone: f('phone', 20), payment: f('payment', 20) };
  if (!r.restaurant || !r.items || !/^(?:\+?88)?01[3-9]\d{8}$/.test(r.phone.replace(/[\s-]/g, ''))) return json({ error: 'restaurant, items and a BD mobile number are needed' }, 400);
  const at = new Date().toISOString();
  await env.SITE.put('_req/' + at + '-' + crypto.randomUUID().slice(0, 8), JSON.stringify(Object.assign({ at, country: (request.cf && request.cf.country) || '' }, r)));
  return json({ ok: true });
}

// Visitor reports on reviews and copyright/trademark requests (what = 'copyright'): saved privately in KV under _report/.
async function userReport(request, env) {
  const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json' } });
  if (request.method !== 'POST') return json({ error: 'POST only' }, 405);
  const raw = await request.text();
  if (raw.length > 3000) return json({ error: 'too large' }, 413);
  let b; try { b = JSON.parse(raw); } catch (e) { return json({ error: 'bad json' }, 400); }
  const f = (k, n) => String(b[k] == null ? '' : b[k]).slice(0, n).trim();
  const at = new Date().toISOString();
  await env.SITE.put('_report/' + at + '-' + crypto.randomUUID().slice(0, 8), JSON.stringify({ at, what: f('what', 30), id: f('id', 300), reason: f('reason', 80), contact: f('contact', 120), detail: f('detail', 1500), page: f('page', 200) }));
  return json({ ok: true });
}

export default {
  async fetch(request, env, ctx) {
    const url0 = new URL(request.url);
    if (url0.pathname === '/api/owner-request') return ownerRequest(request, env);
    if (url0.pathname === '/api/report') return userReport(request, env);
    if (url0.pathname === '/api/votes' || url0.pathname.startsWith('/api/votes/')) return votesApi(request, env, ctx, url0.pathname);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    const url = new URL(request.url);
    let path = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    if (path === '' || path.endsWith('/')) path += 'index.html';
    if (path.startsWith('_')) return new Response('Not found', { status: 404 });
    const cache = caches.default;
    const hit = await cache.match(request);
    if (hit) return hit;
    let body = await env.SITE.get(path, 'arrayBuffer');
    if (body === null) { if (path.includes('.')) return new Response('Not found', { status: 404 }); path = 'index.html'; body = await env.SITE.get(path, 'arrayBuffer'); }
    const ext = path.split('.').pop().toLowerCase();
    const isPage = ext === 'html' || ext === 'js' || ext === 'css';
    const res = new Response(request.method === 'HEAD' ? null : body, { headers: {
      'content-type': TYPES[ext] || 'application/octet-stream',
      'cache-control': isPage ? 'public, max-age=300' : 'public, max-age=86400',
      'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' } });
    if (request.method === 'GET') ctx.waitUntil(cache.put(request, res.clone()));
    return res;
  }
};
