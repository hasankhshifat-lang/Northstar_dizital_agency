import { votesApi } from './votes.js';
import { eventsApi } from './events.js';
import { linkApi } from './link.js';
import { googleReviewsApi } from './google.js';
// KhaiKhai Dhaka: serves the built site (dist/) from Workers KV. Files are uploaded by scripts/deploy_cloudflare.py.
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', txt: 'text/plain; charset=utf-8', ico: 'image/x-icon', xml: 'application/xml; charset=utf-8' };
let redirects = null, redirectsAt = 0; // /item/d12 -> /item/d12/readable-name, from dist/_redirects.json (written by scripts/prerender.mjs)
async function redirectFor(env, p) { if (!redirects || Date.now() - redirectsAt > 300e3) { redirects = (await env.SITE.get('_redirects.json', 'json')) || {}; redirectsAt = Date.now(); } return redirects[p] || null; }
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
    if (url0.pathname === '/api/ev') return eventsApi(request, env);
    if (url0.pathname === '/api/link') return linkApi(request);
    if (url0.pathname === '/api/greviews') return googleReviewsApi(request, env);
    if (url0.pathname === '/api/votes' || url0.pathname.startsWith('/api/votes/')) return votesApi(request, env, ctx, url0.pathname);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    const url = new URL(request.url);
    // Own domain: once env.CANONICAL_HOST is set (wrangler.jsonc vars), the workers.dev address forwards there.
    if (env.CANONICAL_HOST && url.hostname !== env.CANONICAL_HOST && url.hostname.endsWith('.workers.dev')) return Response.redirect('https://' + env.CANONICAL_HOST + url.pathname + url.search, 301);
    let path = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    if (path.startsWith('_')) return new Response('Not found', { status: 404 });
    if (path.length > 1 && path.endsWith('/') && !path.includes('.')) return Response.redirect(url.origin + '/' + path.replace(/\/+$/, '') + url.search, 301);
    const cache = caches.default;
    const hit = await cache.match(request);
    if (hit) return hit;
    let body = null, status = 200, extra = {};
    if (path === '' || path === 'index.html') { path = 'pages/index.html'; body = await env.SITE.get(path, 'arrayBuffer'); }
    else if (!/\.[a-z0-9]+$/i.test(path)) {
      // a page address: its pre-rendered HTML, a forward to its readable address, or the app shell as a 404
      body = await env.SITE.get('pages/' + path + '.html', 'arrayBuffer');
      if (body !== null) path = 'pages/' + path + '.html';
      else {
        const to = await redirectFor(env, '/' + path);
        if (to) return Response.redirect(url.origin + to + url.search, 301);
        // /me (a visitor's own votes) and /link (paste-a-link lookup) have no pre-rendered page; any other unknown address is a real 404
        status = path === 'me' || path === 'link' ? 200 : 404; path = 'index.html'; extra = { 'x-robots-tag': 'noindex' };
        body = await env.SITE.get(path, 'arrayBuffer');
      }
    } else body = await env.SITE.get(path, 'arrayBuffer');
    if (body === null) return new Response('Not found', { status: 404 });
    const ext = path.split('.').pop().toLowerCase();
    const isPage = ext === 'html' || ext === 'js' || ext === 'css' || ext === 'xml' || ext === 'txt';
    const res = new Response(request.method === 'HEAD' ? null : body, { status, headers: { ...extra,
      'content-type': TYPES[ext] || 'application/octet-stream',
      'cache-control': isPage ? 'public, max-age=300' : 'public, max-age=86400',
      'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' } });
    if (request.method === 'GET' && status === 200) ctx.waitUntil(cache.put(request, res.clone()));
    return res;
  }
};
