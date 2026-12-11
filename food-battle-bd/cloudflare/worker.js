// KhaiKhai Dhaka: serves the built site (dist/) from Workers KV. Files are uploaded by scripts/deploy_cloudflare.py.
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', txt: 'text/plain; charset=utf-8', ico: 'image/x-icon' };
export default {
  async fetch(request, env, ctx) {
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
