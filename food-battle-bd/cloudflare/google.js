// KhaiDai: up to 5 Google reviews of one branch, live from Google's official Places API (New).  GET /api/greviews?rid=<branch id>
// - Needs the Worker secret GOOGLE_PLACES_KEY (Cloudflare dashboard → Workers → khaidai → Settings → Variables and Secrets).
// - Reviews are fetched only when a visitor opens them and are never stored (Google's terms); only the Google place id is kept
//   in KV (_place/<rid>), which the terms allow. Each review keeps its author name and link, as Google requires.
// - The browser can only name a branch id from dist/_places.json, so the key can't be used for other searches.
// - GP_DAY_MAX calls a day at most (cost guard), counted in the D1 ev table.
const GP_DAY_MAX = 33; // ~1,000 a month = Google's free monthly allowance for review lookups; raise only if you accept the cost
const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const dhakaDay = (t) => new Date(t + 6 * 3600e3).toISOString().slice(0, 10);
const norm = (t) => String(t || '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
let places = null, placesAt = 0;

async function placeId(env, rid, p) {
  const k = '_place/' + rid, have = await env.SITE.get(k);
  if (have) return have === '-' ? null : have;
  const body = { textQuery: p.q, maxResultCount: 3, languageCode: 'en', regionCode: 'BD' };
  if (p.geo) body.locationBias = { circle: { center: { latitude: p.geo[0], longitude: p.geo[1] }, radius: 1500 } };
  const r = await fetch('https://places.googleapis.com/v1/places:searchText', { method: 'POST', body: JSON.stringify(body),
    headers: { 'content-type': 'application/json', 'X-Goog-Api-Key': env.GOOGLE_PLACES_KEY, 'X-Goog-FieldMask': 'places.id,places.displayName' } });
  if (!r.ok) throw new Error('search ' + r.status + ' ' + (await r.text()).slice(0, 400));
  const j = await r.json();
  // only a place whose Google name contains the brand counts; otherwise we show nothing rather than another place's reviews
  const hit = (j.places || []).find((x) => norm(x.displayName && x.displayName.text).includes(norm(p.brand)));
  await env.SITE.put(k, hit ? hit.id : '-', hit ? {} : { expirationTtl: 7 * 86400 });
  return hit ? hit.id : null;
}

export async function googleReviewsApi(request, env) {
  if (request.method !== 'GET') return json({ error: 'GET only' }, 405);
  const rid = new URL(request.url).searchParams.get('rid') || '';
  if (!/^[a-z0-9-]{2,60}$/.test(rid)) return json({ error: 'unknown branch' }, 400);
  if (!env.GOOGLE_PLACES_KEY) return json({ off: true, why: 'Google reviews are not switched on yet.' });
  if (!places || Date.now() - placesAt > 300e3) { places = (await env.SITE.get('_places.json', 'json')) || {}; placesAt = Date.now(); }
  const p = places[rid]; if (!p) return json({ error: 'unknown branch' }, 404);
  const day = dhakaDay(Date.now());
  if (env.DB) {
    const n = await env.DB.prepare("SELECT COALESCE(SUM(n), 0) AS n FROM ev WHERE day = ? AND event = 'gplaces'").bind(day).first();
    if (n.n >= GP_DAY_MAX) return json({ off: true, why: 'Daily limit reached. Read them on Google Maps.' });
    await env.DB.prepare("INSERT INTO ev (day, event, k, n) VALUES (?, 'gplaces', ?, 1) ON CONFLICT (day, event, k) DO UPDATE SET n = n + 1").bind(day, rid).run();
  }
  try {
    const id = await placeId(env, rid, p);
    if (!id) return json({ off: true, why: 'Google place not found for this branch.' });
    const r = await fetch('https://places.googleapis.com/v1/places/' + encodeURIComponent(id) + '?languageCode=en', {
      headers: { 'X-Goog-Api-Key': env.GOOGLE_PLACES_KEY, 'X-Goog-FieldMask': 'displayName,rating,userRatingCount,googleMapsUri,reviews' } });
    if (!r.ok) throw new Error('details ' + r.status + ' ' + (await r.text()).slice(0, 400));
    const d = await r.json();
    const reviews = (d.reviews || []).slice(0, 5).map((v) => ({ rating: v.rating, when: v.relativePublishTimeDescription || '', text: (v.originalText || v.text || {}).text || '',
      author: (v.authorAttribution || {}).displayName || 'Google user', authorUri: (v.authorAttribution || {}).uri || '', uri: v.googleMapsUri || '' }));
    return json({ name: (d.displayName || {}).text || '', rating: d.rating || null, count: d.userRatingCount || 0, mapsUri: d.googleMapsUri || '', reviews });
  } catch (e) { console.error('greviews', e && e.message); return json({ off: true, why: 'Google did not answer. Read them on Google Maps.' }); }
}
