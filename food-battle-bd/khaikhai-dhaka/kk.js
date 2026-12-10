/* KhaiKhai Dhaka engine: real restaurants + Google ratings (data-dhaka.js) and on-platform text votes.
   Rules (owner, 10 Dec 2026):
   - Rankings start from Google ratings and review counts; KhaiKhai votes are counted separately and added on top.
   - A vote = star rating + written review. No photo needed.
   - One user: max 5 votes per day (Dhaka calendar day), each for a different item; one item once per 24 h.
   - A review can be edited for 30 minutes after posting.
   - Google data is re-fetched twice a day (06:00 and 18:00 Dhaka) by the backend job; this prototype shows the last snapshot. */
(function () {
  const D = window.FB_DATA;
  const KEY = D.key || 'khaikhai-dhaka:v2';
  const DAY_MAX = 5, ITEM_GAP = 24 * 3600e3, EDIT_WIN = 30 * 60e3, MIN_TXT = 15;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  let st = Object.assign({ votes: [], user: null, helpful: {}, gbp: {} }, load());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { console.warn('storage', e); } };
  const subs = []; const on = (f) => subs.push(f); const emit = () => subs.forEach((f) => f());

  const { areas, categories, restaurants } = D;
  const items = D.items;
  const primary = {}; items.forEach((i) => { if (!primary[i.rid]) primary[i.rid] = i.cat; });
  const R = (id) => restaurants.find((r) => r.id === id);

  // Combined score: Google reviews + KhaiKhai votes, Bayesian-weighted (prior: 300 reviews at 4.0).
  const bayes = (n, avg) => (n * avg + 300 * 4.0) / (n + 300);
  function decorate(it) {
    const r = R(it.rid); const pv = st.votes.filter((v) => v.itemId === it.id);
    const pN = pv.length, pR = pN ? pv.reduce((a, v) => a + v.rating, 0) / pN : 0;
    const N = r.n + pN, avg = N ? (r.n * r.g + pN * pR) / N : 0;
    const sig = primary[r.id] === it.cat;
    return Object.assign({}, it, { restaurant: Object.assign({ gbp: st.gbp[r.id] || null }, r), category: categories.find((c) => c.id === it.cat), gN: r.n, gR: r.g, pN, pR: Math.round(pR * 10) / 10,
      total: N, avg: Math.round(avg * 100) / 100, signature: sig, score: bayes(N, avg) - (sig ? 0 : 0.2) });
  }
  function list(f) {
    f = f || {};
    let a = items.map(decorate);
    if (f.cat && f.cat !== 'all') a = a.filter((i) => i.cat === f.cat);
    if (f.area && f.area !== 'all') a = a.filter((i) => i.restaurant.area === f.area);
    if (f.tier) a = a.filter((i) => i.restaurant.tier <= f.tier);
    if (f.q) { const q = f.q.toLowerCase(); a = a.filter((i) => (i.name + ' ' + i.restaurant.name + ' ' + i.category.name + ' ' + i.restaurant.area + ' ' + i.restaurant.loc).toLowerCase().includes(q)); }
    const s = f.sort || 'rank';
    a.sort((x, y) => s === 'rating' ? y.gR - x.gR || y.gN - x.gN : s === 'reviews' ? y.total - x.total : s === 'votes' ? y.pN - x.pN || y.score - x.score
      : s === 'price' ? x.restaurant.tier - y.restaurant.tier || y.score - x.score : y.score - x.score || x.id.localeCompare(y.id));
    return a;
  }
  const item = (id) => { const i = items.find((x) => x.id === id); return i ? decorate(i) : null; };
  const rankOf = (id) => { const i = items.find((x) => x.id === id); return list({ cat: i.cat }).findIndex((x) => x.id === id) + 1; };
  const itemsOf = (rid) => list().filter((i) => i.rid === rid);

  // ---- users ----
  const bdPhone = (p) => /^(?:\+?88)?01[3-9]\d{8}$/.test(String(p).replace(/[\s-]/g, ''));
  function login(phone, name, avatar) { st.user = { phone, name, avatar: avatar || null }; save(); emit(); }
  function setAvatar(a) { if (st.user) { st.user.avatar = a; st.votes.forEach((v) => { if (v.mine) v.avatar = a; }); save(); emit(); } }
  function logout() { st.user = null; save(); emit(); }

  // ---- votes ----
  const dhakaDay = (t) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
  const mine = () => st.votes.filter((v) => v.mine);
  function quota() {
    const today = dhakaDay(Date.now());
    const used = mine().filter((v) => dhakaDay(v.at) === today).length;
    return { used, left: Math.max(0, DAY_MAX - used), max: DAY_MAX };
  }
  function canVote(itemId) {
    if (!st.user) return { ok: false, why: 'signin' };
    const last = mine().filter((v) => v.itemId === itemId).sort((a, b) => b.at - a.at)[0];
    if (last && Date.now() - last.at < ITEM_GAP) return { ok: false, why: 'item', next: last.at + ITEM_GAP };
    if (quota().left === 0) return { ok: false, why: 'day' };
    return { ok: true };
  }
  function castVote({ itemId, rating, text, tags }) {
    const c = canVote(itemId);
    if (!c.ok) throw new Error(c.why === 'signin' ? 'Sign in first' : c.why === 'item' ? 'এই item-এ 24 ঘণ্টায় একবার vote দেওয়া যায়।' : 'আজকের 5টি vote দেওয়া শেষ। কাল আবার দিন।');
    if (!(rating >= 1 && rating <= 5)) throw new Error('Rating দিন (1–5 star)।');
    text = String(text || '').trim();
    if (text.length < MIN_TXT) throw new Error('Review অন্তত ' + MIN_TXT + ' অক্ষরের লিখুন।');
    const v = { id: 'v' + Date.now(), itemId, rating, text: text.slice(0, 600), tags: tags || [], at: Date.now(), edited: null, mine: true, user: st.user.name, avatar: st.user.avatar };
    st.votes.unshift(v); save(); emit(); return v;
  }
  const editLeft = (v) => Math.max(0, v.at + EDIT_WIN - Date.now());
  function editVote(id, { rating, text, tags }) {
    const v = st.votes.find((x) => x.id === id && x.mine); if (!v) throw new Error('Review not found');
    if (!editLeft(v)) throw new Error('30 মিনিট পার হয়ে গেছে, এখন আর edit করা যাবে না।');
    text = String(text || '').trim(); if (text.length < MIN_TXT) throw new Error('Review অন্তত ' + MIN_TXT + ' অক্ষরের লিখুন।');
    Object.assign(v, { rating, text: text.slice(0, 600), tags: tags || v.tags, edited: Date.now() }); save(); emit(); return v;
  }
  const votesFor = (itemId) => st.votes.filter((v) => v.itemId === itemId).map((v) => Object.assign({ helpful: st.helpful[v.id] ? 1 : 0 }, v));
  const allVotes = () => st.votes.slice();
  const toggleHelpful = (id) => { st.helpful[id] = !st.helpful[id]; save(); emit(); };

  // Google Business Profile link (subscribed owners). Live site: OAuth consent by the owner, then the backend
  // reads averageRating + totalReviewCount from the Business Profile API at 06:00 and 18:00 Dhaka. Comments are not stored or shown.
  const gbp = (rid) => st.gbp[rid] || null;
  function connectGbp(rid, plan) { st.gbp[rid] = { plan, at: Date.now() }; save(); emit(); }
  const stats = () => ({ restaurants: restaurants.length, items: items.length, areas: areas.length, brands: new Set(restaurants.map((r) => r.name)).size,
    googleReviews: restaurants.reduce((a, r) => a + r.n, 0), votes: st.votes.length });
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => Number(n).toLocaleString('en-IN');
  const ago = (t) => { const m = Math.round((Date.now() - t) / 60e3); return m < 1 ? 'Just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
  function resetDemo() { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); }

  window.FB = { data: D, areas, categories, restaurants, list, item, rankOf, itemsOf, restaurant: (id) => { const r = R(id); return r ? Object.assign({ gbp: st.gbp[r.id] || null }, r) : null; }, gbp, connectGbp, bdPhone, login, logout, setAvatar,
    quota, canVote, castVote, editVote, editLeft, votesFor, allVotes, myVotes: () => mine().map((v) => Object.assign({ item: item(v.itemId) }, v)),
    toggleHelpful, stats, esc, num, ago, on, resetDemo, rules: { DAY_MAX, ITEM_GAP, EDIT_WIN, MIN_TXT },
    get user() { return st.user; }, lang: 'bn' };
})();
