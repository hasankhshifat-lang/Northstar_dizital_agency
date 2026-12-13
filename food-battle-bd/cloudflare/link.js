// KhaiKhai "paste a link" helper: GET /api/link?u=<url>
// Reads ONE public page the visitor pasted (like a link preview) and returns only its title words:
// <title>, og:title and schema.org names. Nothing is stored, no reviews are copied.
// The browser then matches those words EXACTLY against the dishes on KhaiKhai (see linkPage in index.html).
const json = (o, s, h) => new Response(JSON.stringify(o), { status: s || 200, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, h || {}) });
const MAX_BYTES = 400000;
const ent = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
const tidy = (s) => ent(String(s || '')).replace(/\s+/g, ' ').trim().slice(0, 300);

function okUrl(u) {
  let x; try { x = new URL(u); } catch (e) { return null; }
  if (!/^https?:$/.test(x.protocol) || x.username || x.password || (x.port && !['80', '443'].includes(x.port))) return null;
  const h = x.hostname.toLowerCase();
  // hostnames only: no IP addresses, no local or internal names
  if (!h.includes('.') || /^[\d.]+$/.test(h) || h.includes(':') || /(^|\.)(localhost|local|internal|lan|home|corp)$/.test(h)) return null;
  // Google pages are never fetched (their reviews may not be copied; we link to Google Maps instead)
  if (/(^|\.)google\.[a-z.]+$|(^|\.)goo\.gl$|(^|\.)g\.page$/.test(h)) return { google: true };
  return x;
}

function words(html) {
  const out = [];
  const t = html.match(/<title[^>]*>([\s\S]{0,400}?)<\/title>/i); if (t) out.push(tidy(t[1]));
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0], k = (tag.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i) || [])[1], c = (tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i) || [])[1];
    if (k && c && /^(og:title|twitter:title|product:name)$/i.test(k)) out.push(tidy(c)); // titles only: descriptions name too many things
  }
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = (o, d) => { if (!o || d > 6 || out.length > 60) return; if (Array.isArray(o)) return o.forEach((x) => walk(x, d + 1));
        if (typeof o === 'object') { const ty = [].concat(o['@type'] || []).join(' '); if (o.name && /Product|MenuItem|Offer|Restaurant|FoodEstablishment|WebPage/i.test(ty)) out.push(tidy(o.name)); Object.values(o).forEach((v) => walk(v, d + 1)); } };
      walk(JSON.parse(m[1]), 0);
    } catch (e) { /* bad JSON-LD: skip */ }
  }
  return [...new Set(out.filter(Boolean))].slice(0, 40);
}

export async function linkApi(request) {
  if (request.method !== 'GET') return json({ error: 'GET only' }, 405);
  const u = new URL(request.url).searchParams.get('u') || '';
  if (u.length > 1000) return json({ error: 'Link is too long' }, 400);
  const x = okUrl(u.trim());
  if (!x) return json({ error: 'এটা কোনো খাবারের website-এর link মনে হচ্ছে না।' }, 400);
  if (x.google) return json({ url: u, google: true, words: [] });
  const cache = caches.default, key = new Request('https://kk-link.cache/' + encodeURIComponent(x.toString()));
  const hit = await cache.match(key); if (hit) return hit;
  let res;
  try {
    res = await fetch(x.toString(), { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (compatible; KhaiKhaiLinkPreview/1.0)', accept: 'text/html,application/xhtml+xml' }, signal: AbortSignal.timeout(6000), cf: { cacheTtl: 3600 } });
  } catch (e) { return json({ url: u, host: x.hostname, words: [], fetched: false, why: 'The site did not answer.' }); }
  const type = res.headers.get('content-type') || '';
  if (!res.ok || !/html/i.test(type)) return json({ url: u, host: x.hostname, words: [], fetched: false, why: 'The site answered ' + res.status + '.' });
  // read at most MAX_BYTES of the page
  const reader = res.body.getReader(); let got = 0; const parts = [];
  while (got < MAX_BYTES) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; }
  try { reader.cancel(); } catch (e) {}
  const buf = new Uint8Array(Math.min(got, MAX_BYTES)); let o = 0; for (const p of parts) { const n = Math.min(p.length, buf.length - o); buf.set(p.subarray(0, n), o); o += n; if (o >= buf.length) break; }
  const html = new TextDecoder('utf-8', { fatal: false }).decode(buf);
  const out = json({ url: u, host: x.hostname, finalUrl: res.url, words: words(html), fetched: true }, 200, { 'cache-control': 'public, max-age=3600' });
  await cache.put(key, out.clone());
  return out;
}
