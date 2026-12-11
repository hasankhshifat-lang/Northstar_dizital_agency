/* KhaiKhai Dhaka engine: real restaurants + Google ratings (data-dhaka.js) and on-platform text votes.
   Rules (owner, 10 Dec 2026):
   - Rankings start from Google ratings and review counts; KhaiKhai votes are counted separately and added on top.
   - A vote = voter's name + star rating + written review. No sign-in, no phone number (owner, 11 Dec 2026).
   - Votes are public: stored by the site's Worker (/api/votes, D1) and shown to every visitor.
   - One device: max 5 votes per day (Dhaka calendar day), each for a different item; one item once per 24 h (checked by the server too).
   - A review can be edited for 30 minutes after posting (the server gives this device an edit key).
   - Google rating + review count are updated once a day by scripts/update_google_counts.py (numbers only). */
(function () {
  const D = window.FB_DATA;
  const KEY = D.key || 'khaikhai-dhaka:v2';
  const DAY_MAX = 5, ITEM_GAP = 24 * 3600e3, EDIT_WIN = 30 * 60e3, MIN_TXT = 15;
  const LKEY = KEY + ':public';
  const load = () => { try { return JSON.parse(localStorage.getItem(LKEY)) || {}; } catch (e) { return {}; } };
  // This browser keeps only: a random device id, the voter's name, the edit keys of its own votes and its Helpful marks.
  let st = Object.assign({ device: '', name: '', mine: {}, helpful: {} }, load());
  if (!/^[a-zA-Z0-9-]{16,64}$/.test(st.device)) st.device = (crypto.randomUUID ? crypto.randomUUID() : 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
  let remote = []; let status = 'loading'; // loading | ok | off (no votes server, e.g. a preview copy of the site)
  const save = () => { try { localStorage.setItem(LKEY, JSON.stringify(st)); } catch (e) { console.warn('storage', e); } };
  const subs = []; const on = (f) => subs.push(f); const emit = () => subs.forEach((f) => f());

  const { areas, categories, restaurants } = D;
  const items = D.items;
  const primary = {}; items.forEach((i) => { if (!primary[i.rid]) primary[i.rid] = i.cat; });
  const R = (id) => restaurants.find((r) => r.id === id);

  // Ranking is by rating, not by how many reviews: more reviews doesn't mean more positive reviews.
  // Score = combined average rating (Google + KhaiKhai votes). Review count only breaks ties.
  // Items with fewer than MIN_REVIEWS reviews are listed after the ranked ones (too few to trust the average).
  const MIN_REVIEWS = 50;
  const rateScore = (n, avg) => (n >= MIN_REVIEWS ? 10 : 0) + avg;
  function decorate(it) {
    const r = R(it.rid); const pv = remote.filter((v) => v.itemId === it.id);
    const pN = pv.length, pR = pN ? pv.reduce((a, v) => a + v.rating, 0) / pN : 0;
    const N = r.n + pN, avg = N ? (r.n * r.g + pN * pR) / N : 0;
    const sig = primary[r.id] === it.cat;
    return Object.assign({}, it, { restaurant: r, category: categories.find((c) => c.id === it.cat), gN: r.n, gR: r.g, pN, pR: Math.round(pR * 10) / 10,
      total: N, avg: Math.round(avg * 100) / 100, signature: sig, score: rateScore(N, avg) - (sig ? 0 : 0.2) });
  }
  // Main ingredient of each dish, from its name. Used for battles and so that a search for "chicken burger" also finds Crispy King.
  const KIND = [['seafood', /prawn|shrimp|sea|fish|squid|calamari|hargao/i], ['mutton', /mutton|kacchi/i], ['beef', /beef|steak|pepperoni|smash burger|double the smash|whopper|herfy|double decker|papa/i], ['chicken', /chicken|wing|crispy king|broast|reshmi|tandoori|siu mai|momo/i]];
  const kindOf = (it) => (KIND.find(([, re]) => re.test(it.name)) || ['any'])[0];
  function list(f) {
    f = f || {};
    let a = items.map(decorate);
    if (f.cat && f.cat !== 'all') a = a.filter((i) => i.cat === f.cat);
    if (f.area && f.area !== 'all') a = a.filter((i) => i.restaurant.area === f.area);
    if (f.tier) a = a.filter((i) => i.restaurant.tier <= f.tier);
    if (f.q) {
      // Dish matches first ("chicken burger" = burgers made with chicken). If the search names a restaurant ("burger king"), show all its items.
      const q = f.q.toLowerCase().trim(), ws = q.split(/\s+/).filter(Boolean), all = (t) => ws.every((w) => t.toLowerCase().includes(w));
      const dishText = (i) => i.name + ' ' + kindOf(i) + ' ' + i.cat + ' ' + i.category.name;
      const full = a.filter((i) => all(dishText(i) + ' ' + i.restaurant.name + ' ' + i.restaurant.area + ' ' + i.restaurant.loc));
      const dish = full.filter((i) => all(dishText(i)));
      a = dish.length && !restaurants.some((r) => r.name.toLowerCase().includes(q)) ? dish : full;
    }
    const s = f.sort || 'rank';
    a.sort((x, y) => s === 'rating' ? y.gR - x.gR || y.gN - x.gN : s === 'reviews' ? y.total - x.total : s === 'votes' ? y.pN - x.pN || y.score - x.score
      : s === 'price' ? x.price.tk - y.price.tk || y.score - x.score : y.score - x.score || y.total - x.total || x.id.localeCompare(y.id));
    return a;
  }
  const item = (id) => { const i = items.find((x) => x.id === id); return i ? decorate(i) : null; };
  const rankOf = (id) => { const i = items.find((x) => x.id === id); return list({ cat: i.cat }).findIndex((x) => x.id === id) + 1; };
  const itemsOf = (rid) => list().filter((i) => i.rid === rid);
  // Near me: straight-line distance (km) from a point to every branch with a map pin. Position never leaves the browser.
  const km = (a, b) => { const t = Math.PI / 180, dl = (b[0] - a[0]) * t, dn = (b[1] - a[1]) * t;
    const h = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * t) * Math.cos(b[0] * t) * Math.sin(dn / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
  function near(pos, maxKm) {
    const all = list();
    return restaurants.filter((r) => r.geo).map((r) => ({ r, d: km(pos, r.geo), items: all.filter((i) => i.rid === r.id) }))
      .filter((x) => x.d <= maxKm).sort((x, y) => x.d - y.d);
  }
  const areaCentres = () => { const m = {}; restaurants.forEach((r) => { if (r.geo) (m[r.area] = m[r.area] || []).push(r.geo); });
    return Object.keys(m).sort().map((a) => [a, [m[a].reduce((s, g) => s + g[0], 0) / m[a].length, m[a].reduce((s, g) => s + g[1], 0) / m[a].length]]); };

  // ---- voter (name only) ----
  const bdPhone = (p) => /^(?:\+?88)?01[3-9]\d{8}$/.test(String(p).replace(/[\s-]/g, ''));
  function setName(n) { st.name = String(n || '').trim().slice(0, 40); save(); emit(); }

  // ---- votes (public, from the Worker API) ----
  const API = '/api/votes';
  const dhakaDay = (t) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
  const mineList = () => Object.keys(st.mine).map((id) => Object.assign({ id }, st.mine[id]));
  async function call(method, url, data) {
    let r; try { r = await fetch(url, { method, headers: { 'content-type': 'application/json', 'x-kk-device': st.device }, body: data ? JSON.stringify(data) : undefined }); }
    catch (e) { throw new Error('Internet connection নেই, আবার চেষ্টা করুন।'); }
    let j = {}; try { j = await r.json(); } catch (e) { if (r.ok) throw new Error('Server error, please try again.'); }
    if (!r.ok) { if (r.status === 404 && !j.error) { status = 'off'; throw new Error('Voting এখানে চালু নেই।'); } throw new Error(j.error || 'Server error, please try again.'); }
    return j;
  }
  const merge = (v) => { remote = [v].concat(remote.filter((x) => x.id !== v.id)); };
  async function refresh() {
    try {
      const r = await fetch(API, { headers: { accept: 'application/json' } });
      if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) throw new Error(r.status);
      const j = await r.json(); const fresh = j.votes || [];
      // keep own votes the 20-second server cache may not show yet
      const ids = new Set(fresh.map((v) => v.id)); remote.filter((v) => st.mine[v.id] && !ids.has(v.id) && Date.now() - v.at < 120e3).forEach((v) => fresh.unshift(v));
      remote = fresh; status = 'ok';
      Object.keys(st.mine).forEach((id) => { if (Date.now() - st.mine[id].at > 3 * ITEM_GAP) delete st.mine[id]; }); save();
    } catch (e) { if (status === 'loading') status = 'off'; }
    emit();
  }
  function quota() {
    const today = dhakaDay(Date.now());
    const used = mineList().filter((v) => dhakaDay(v.at) === today).length;
    return { used, left: Math.max(0, DAY_MAX - used), max: DAY_MAX };
  }
  function canVote(itemId) {
    if (status === 'off') return { ok: false, why: 'off' };
    const last = mineList().filter((v) => v.itemId === itemId).sort((a, b) => b.at - a.at)[0];
    if (last && Date.now() - last.at < ITEM_GAP) return { ok: false, why: 'item', next: last.at + ITEM_GAP };
    if (quota().left === 0) return { ok: false, why: 'day' };
    return { ok: true };
  }
  async function castVote({ itemId, name, rating, text, tags }) {
    const c = canVote(itemId);
    if (!c.ok) throw new Error(c.why === 'off' ? 'Voting এখানে চালু নেই।' : c.why === 'item' ? 'এই item-এ 24 ঘণ্টায় একবার vote দেওয়া যায়।' : 'আজকের 5টি vote দেওয়া শেষ। কাল আবার দিন।');
    name = String(name || '').trim(); if (name.length < 2) throw new Error('আপনার নাম লিখুন।');
    if (!(rating >= 1 && rating <= 5)) throw new Error('Star rating দিন (1–5)।');
    text = String(text || '').trim(); if (text.length < MIN_TXT) throw new Error('Review অন্তত ' + MIN_TXT + ' অক্ষরের লিখুন।');
    const j = await call('POST', API, { itemId, name, rating, text: text.slice(0, 600), tags: tags || [] });
    st.name = name; st.mine[j.vote.id] = { token: j.token, at: j.vote.at, itemId }; save(); merge(j.vote); emit(); return j.vote;
  }
  const editLeft = (v) => (st.mine[v.id] ? Math.max(0, v.at + EDIT_WIN - Date.now()) : 0);
  async function editVote(id, { rating, text, tags }) {
    const v = remote.find((x) => x.id === id); if (!v || !st.mine[id]) throw new Error('Review not found');
    if (!editLeft(v)) throw new Error('30 মিনিট পার হয়ে গেছে, এখন আর edit করা যাবে না।');
    text = String(text || '').trim(); if (text.length < MIN_TXT) throw new Error('Review অন্তত ' + MIN_TXT + ' অক্ষরের লিখুন।');
    const j = await call('PATCH', API + '/' + id, { token: st.mine[id].token, rating, text: text.slice(0, 600), tags: tags || v.tags });
    merge(Object.assign({}, v, j.vote)); emit(); return j.vote;
  }
  const view = (v) => Object.assign({}, v, { mine: !!st.mine[v.id], helpfulOn: !!st.helpful[v.id] });
  const votesFor = (itemId) => remote.filter((v) => v.itemId === itemId).map(view);
  const allVotes = () => remote.map(view);
  async function toggleHelpful(id) {
    const j = await call('POST', API + '/' + id + '/helpful');
    st.helpful[id] = j.on; if (!j.on) delete st.helpful[id]; save();
    const v = remote.find((x) => x.id === id); if (v) v.helpful = j.helpful; emit();
  }

  const stats = () => ({ restaurants: restaurants.length, items: items.length, areas: areas.length, brands: new Set(restaurants.map((r) => r.name)).size,
    googleReviews: restaurants.reduce((a, r) => a + r.n, 0), votes: remote.length });
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => Number(n).toLocaleString('en-IN');
  const ago = (t) => { const m = Math.round((Date.now() - t) / 60e3); return m < 1 ? 'Just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };

  window.FB = { data: D, kindOf, areas, categories, restaurants, list, item, rankOf, itemsOf, near, km, areaCentres, restaurant: (id) => R(id) || null, bdPhone, setName, refresh,
    quota, canVote, castVote, editVote, editLeft, votesFor, allVotes, myVotes: () => remote.filter((v) => st.mine[v.id]).map(view),
    toggleHelpful, stats, esc, num, ago, on, rules: { DAY_MAX, ITEM_GAP, EDIT_WIN, MIN_TXT },
    get user() { return st.name ? { name: st.name } : null; }, get status() { return status; }, lang: 'bn' };
  save(); refresh(); setInterval(() => { if (!document.hidden) refresh(); }, 60e3);
})();
