/* Food Battle BD — shared prototype engine (data, ranking, photo verification, storage).
   Used by all four UI concepts. Everything here is SAMPLE DATA: fictional restaurants,
   fictional reviewers, demo vote counts. The real product replaces this with an API. */
(function () {
  const IMG = (n) => new URL('../shared/img/' + n + '.jpg', document.baseURI).href;

  const D = window.FB_DATA || null; // real-data mode (KhaiKhai Dhaka): no sample votes or reviews
  let cities = ['Dhaka', 'Chattogram', 'Sylhet'];
  let areas = ['Dhanmondi', 'Gulshan', 'Banani', 'Mirpur', 'Uttara', 'Mohammadpur', 'Bashundhara', 'GEC Circle', 'Zindabazar'];

  let categories = [
    { id: 'burger', name: 'Burger', bn: 'বার্গার' },
    { id: 'pizza', name: 'Pizza', bn: 'পিৎজা' },
    { id: 'fried-chicken', name: 'Fried Chicken', bn: 'ফ্রাইড চিকেন' },
    { id: 'fries', name: 'Fries', bn: 'ফ্রাইস' },
    { id: 'shawarma', name: 'Shawarma & Wraps', bn: 'শাওয়ারমা' },
    { id: 'momo', name: 'Momo', bn: 'মোমো' },
    { id: 'pasta', name: 'Pasta', bn: 'পাস্তা' }
  ];

  let restaurants = [
    { id: 'patty-lab', name: 'Patty Lab', area: 'Dhanmondi', city: 'Dhaka', since: 2021, eta: '25–35 min', open: '12pm–2am', verified: true },
    { id: 'smoke-bun', name: 'Smoke & Bun', area: 'Gulshan', city: 'Dhaka', since: 2019, eta: '30–45 min', open: '11am–11pm', verified: true },
    { id: 'burger-bhai', name: 'Burger Bhai', area: 'Mirpur', city: 'Dhaka', since: 2022, eta: '20–30 min', open: '1pm–1am', verified: false },
    { id: 'crust-club', name: 'Crust Club', area: 'Banani', city: 'Dhaka', since: 2018, eta: '35–50 min', open: '12pm–12am', verified: true },
    { id: 'grill-mama', name: 'Grill Mama', area: 'Uttara', city: 'Dhaka', since: 2020, eta: '25–40 min', open: '12pm–11pm', verified: true },
    { id: 'crispy-kitchen', name: 'Crispy Kitchen', area: 'Mohammadpur', city: 'Dhaka', since: 2017, eta: '20–35 min', open: '11am–12am', verified: false },
    { id: 'dough-bros', name: 'Dough Bros', area: 'Bashundhara', city: 'Dhaka', since: 2023, eta: '30–45 min', open: '4pm–2am', verified: true },
    { id: 'momo-station', name: 'Momo Station', area: 'Dhanmondi', city: 'Dhaka', since: 2020, eta: '20–30 min', open: '3pm–11pm', verified: true },
    { id: 'wrap-republic', name: 'Wrap Republic', area: 'Banani', city: 'Dhaka', since: 2021, eta: '25–35 min', open: '12pm–1am', verified: false },
    { id: 'pasta-para', name: 'Pasta Para', area: 'Gulshan', city: 'Dhaka', since: 2019, eta: '35–45 min', open: '12pm–11pm', verified: true },
    { id: 'port-city-bites', name: 'Port City Bites', area: 'GEC Circle', city: 'Chattogram', since: 2020, eta: '25–40 min', open: '12pm–12am', verified: true },
    { id: 'tea-town-grill', name: 'Tea Town Grill', area: 'Zindabazar', city: 'Sylhet', since: 2022, eta: '20–35 min', open: '1pm–11pm', verified: false }
  ];

  // votes = photo-verified votes. rating = average of those voters' 1–5 stars.
  let items = [
    { id: 'b1', cat: 'burger', rid: 'smoke-bun', name: 'Smoky Double Cheese', price: 590, img: IMG('burger1'), votes: 2841, rating: 4.7, trend: 12, tags: ['Juicy', 'Big portion', 'Cheesy'] },
    { id: 'b2', cat: 'burger', rid: 'patty-lab', name: 'Lab Classic Smash', price: 420, img: IMG('burger4'), votes: 2610, rating: 4.6, trend: 18, tags: ['Value', 'Crispy edges'] },
    { id: 'b3', cat: 'burger', rid: 'burger-bhai', name: 'Bhai Special Beef', price: 350, img: IMG('burger3'), votes: 1975, rating: 4.4, trend: 31, tags: ['Spicy', 'Value'] },
    { id: 'b4', cat: 'burger', rid: 'grill-mama', name: 'Mama Twin Stack', price: 520, img: IMG('burger2'), votes: 1402, rating: 4.3, trend: -4, tags: ['Big portion'] },
    { id: 'p1', cat: 'pizza', rid: 'crust-club', name: 'Naga Margherita', price: 890, img: IMG('pizza3'), votes: 2210, rating: 4.6, trend: 9, tags: ['Thin crust', 'Spicy'] },
    { id: 'p2', cat: 'pizza', rid: 'dough-bros', name: 'Beef Pepperoni Feast', price: 1050, img: IMG('pizza2'), votes: 1890, rating: 4.5, trend: 22, tags: ['Cheesy', 'Big portion'] },
    { id: 'p3', cat: 'pizza', rid: 'port-city-bites', name: 'Chatgaiya Kala Bhuna Pizza', price: 950, img: IMG('pizza1'), votes: 1320, rating: 4.4, trend: 40, tags: ['Local twist', 'Spicy'] },
    { id: 'c1', cat: 'fried-chicken', rid: 'crispy-kitchen', name: '6-pc Crispy Bucket', price: 650, img: IMG('chicken1'), votes: 2455, rating: 4.5, trend: 6, tags: ['Crunchy', 'Value'] },
    { id: 'c2', cat: 'fried-chicken', rid: 'grill-mama', name: 'Hot Wings Box', price: 480, img: IMG('chicken2'), votes: 1760, rating: 4.4, trend: 15, tags: ['Spicy', 'Juicy'] },
    { id: 'c3', cat: 'fried-chicken', rid: 'tea-town-grill', name: 'Sylheti Shatkora Fried Chicken', price: 520, img: IMG('chicken3'), votes: 980, rating: 4.6, trend: 55, tags: ['Local twist', 'Crunchy'] },
    { id: 'f1', cat: 'fries', rid: 'patty-lab', name: 'Loaded Cheese Fries', price: 280, img: IMG('fries1'), votes: 1540, rating: 4.4, trend: 3, tags: ['Cheesy', 'Shareable'] },
    { id: 'f2', cat: 'fries', rid: 'burger-bhai', name: 'Masala Peri Fries', price: 180, img: IMG('fries2'), votes: 1610, rating: 4.3, trend: 11, tags: ['Spicy', 'Value'] },
    { id: 's1', cat: 'shawarma', rid: 'wrap-republic', name: 'Chicken Garlic Shawarma', price: 260, img: IMG('wrap2'), votes: 2105, rating: 4.5, trend: 8, tags: ['Garlicky', 'Value'] },
    { id: 's2', cat: 'shawarma', rid: 'smoke-bun', name: 'Beef Smoky Wrap', price: 340, img: IMG('wrap1'), votes: 1188, rating: 4.3, trend: -2, tags: ['Smoky'] },
    { id: 'm1', cat: 'momo', rid: 'momo-station', name: 'Steamed Chicken Momo (10)', price: 220, img: IMG('momo1'), votes: 1930, rating: 4.6, trend: 14, tags: ['Juicy', 'Value'] },
    { id: 'm2', cat: 'momo', rid: 'dough-bros', name: 'Fried Jhol Momo', price: 260, img: IMG('momo2'), votes: 1240, rating: 4.4, trend: 20, tags: ['Spicy', 'Saucy'] },
    { id: 'pa1', cat: 'pasta', rid: 'pasta-para', name: 'Creamy Chicken Penne', price: 480, img: IMG('pasta1'), votes: 1310, rating: 4.5, trend: 5, tags: ['Creamy', 'Big portion'] },
    { id: 'pa2', cat: 'pasta', rid: 'crust-club', name: 'Prawn Arrabbiata', price: 620, img: IMG('pasta2'), votes: 870, rating: 4.4, trend: 17, tags: ['Spicy', 'Seafood'] }
  ];

  const names = ['Nabila R.', 'Tanvir H.', 'Sadia K.', 'Rafi A.', 'Mehjabin S.', 'Arif M.', 'Tasnim J.', 'Sakib U.', 'Farhana I.', 'Imran C.', 'Lamia N.', 'Zarif T.'];
  const lines = [
    'Arrived hot in 28 minutes, patty still juicy. Worth every taka.',
    'Portion was bigger than I expected. Sauce was a bit too sweet for me.',
    'Ekdom perfect for a late night craving. Packaging kept it crispy.',
    'Good, but last time it was better. Bun got a little soggy in delivery.',
    'Best one in my area honestly. Ordered three times this month.',
    'Spice level is real, not fake spicy. Loved it with the dip.',
    'Value for money is great. Would order again for the group.',
    'Taste 10/10, delivery took 50 min though.'
  ];
  const ago = ['2h ago', '5h ago', 'Yesterday', '2 days ago', '3 days ago', 'Last week'];

  function seedReviews(it, k) {
    const out = [];
    for (let i = 0; i < 4; i++) {
      const n = (k * 3 + i * 5) % names.length;
      out.push({
        id: it.id + '-r' + i, itemId: it.id, user: names[n], rating: Math.max(3, Math.round(it.rating - (i === 3 ? 1 : 0))),
        text: lines[(k + i * 3) % lines.length], photo: it.img, when: ago[(k + i) % ago.length],
        verified: true, helpful: 40 - i * 9 + k, via: i % 2 ? 'Delivery' : 'Takeaway', mine: false
      });
    }
    return out;
  }
  if (D) { cities = D.cities; areas = D.areas; categories = D.categories; restaurants = D.restaurants; items = D.items.map((i) => Object.assign({ votes: 0, trend: 0, price: 0 }, i)); }
  // Starting score from Google (Bayesian average: few reviews pull toward the city mean of 4.0).
  const gScore = (r) => r && r.g ? Math.round(((r.n * r.g + 300 * 4.0) / (r.n + 300)) * 1000) / 1000 : 0;
  const primary = {}; if (D) items.forEach((i) => { if (!primary[i.rid]) primary[i.rid] = i.cat; });
  const seeded = {};
  if (!D) items.forEach((it, k) => (seeded[it.id] = seedReviews(it, k)));

  // ---------- storage ----------
  const KEY = (D && D.key) || 'fbbd:v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  let st = Object.assign({ votes: {}, reviews: [], hashes: [], user: null, lang: 'en', helpful: {} }, load());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { console.warn('storage full', e); } };

  // ---------- data access ----------
  const itemVotes = (it) => it.votes + (st.votes[it.id] || 0);
  const itemRating = (it) => {
    const mine = st.reviews.filter((r) => r.itemId === it.id);
    if (!mine.length) return it.rating;
    const sum = it.rating * it.votes + mine.reduce((a, r) => a + r.rating, 0);
    return Math.round((sum / (it.votes + mine.length)) * 10) / 10;
  };
  const decorate = (it) => {
    const r = restaurants.find((x) => x.id === it.rid);
    const mine = st.reviews.filter((x) => x.itemId === it.id);
    return Object.assign({}, it, {
      votes: itemVotes(it), rating: D ? r.g : itemRating(it), score: D ? Math.round((gScore(r) - (primary[r.id] === it.cat ? 0 : 0.2)) * 1000) / 1000 : it.rating, signature: D ? primary[r.id] === it.cat : true,
      community: mine.length ? Math.round(mine.reduce((a, x) => a + x.rating, 0) / mine.length * 10) / 10 : null,
      restaurant: r, category: categories.find((c) => c.id === it.cat)
    });
  };

  function list(f) {
    f = f || {};
    let arr = items.map(decorate);
    if (f.cat && f.cat !== 'all') arr = arr.filter((i) => i.cat === f.cat);
    if (f.area && f.area !== 'all') arr = arr.filter((i) => i.restaurant.area === f.area);
    if (f.city && f.city !== 'all') arr = arr.filter((i) => i.restaurant.city === f.city);
    if (f.tier) arr = arr.filter((i) => i.restaurant.tier <= f.tier);
    if (f.rid) arr = arr.filter((i) => i.rid === f.rid);
    if (f.maxPrice) arr = arr.filter((i) => i.price <= f.maxPrice);
    if (f.q) {
      const q = f.q.toLowerCase();
      arr = arr.filter((i) => (i.name + ' ' + i.restaurant.name + ' ' + i.category.name + ' ' + i.restaurant.area).toLowerCase().includes(q));
    }
    const sort = f.sort || 'votes';
    arr.sort((a, b) => sort === 'rating' ? b.rating - a.rating || b.votes - a.votes || b.restaurant.n - a.restaurant.n
      : sort === 'reviews' ? b.restaurant.n - a.restaurant.n
      : sort === 'trending' ? b.trend - a.trend
      : sort === 'price' ? (D ? a.restaurant.tier - b.restaurant.tier || b.score - a.score : a.price - b.price)
      : b.votes - a.votes || b.score - a.score || a.id.localeCompare(b.id));
    return arr;
  }
  // Official rank inside a category = most photo-verified votes (owner's rule), rating breaks ties.
  function rankOf(id) {
    const it = items.find((i) => i.id === id);
    return list({ cat: it.cat }).findIndex((i) => i.id === id) + 1;
  }
  const item = (id) => { const it = items.find((i) => i.id === id); return it ? decorate(it) : null; };
  const restaurant = (id) => restaurants.find((r) => r.id === id);
  const itemsOf = (rid) => list().filter((i) => i.rid === rid);
  const reviews = (itemId) => st.reviews.filter((r) => r.itemId === itemId).concat(seeded[itemId] || [])
    .map((r) => Object.assign({}, r, { helpful: r.helpful + (st.helpful[r.id] ? 1 : 0), helpedByMe: !!st.helpful[r.id] }));
  const allReviews = () => st.reviews.concat(...Object.values(seeded));
  const recentPhotos = (n) => {
    const mine = st.reviews.map((r) => ({ photo: r.photo, item: item(r.itemId), user: r.user, when: r.when }));
    const base = D ? [] : items.map((it, k) => ({ photo: it.img, item: decorate(it), user: names[k % names.length], when: ago[k % ago.length] }));
    return mine.concat(base).slice(0, n || 12);
  };

  // Head-to-head battles: the top two (or a chosen pair) in each category.
  function battles() {
    return categories.map((c) => {
      const l = list({ cat: c.id });
      if (l.length < 2) return null;
      const a = l[0], b = l[1];
      const total = a.votes + b.votes;
      return { id: c.id, category: c, a, b, total, pctA: total ? Math.round((a.votes / total) * 100) : 50, endsIn: ((c.id.length * 7) % 23 + 2) + 'h', round: 'Week 50' };
    }).filter(Boolean);
  }
  const battle = (id) => battles().find((b) => b.id === id);

  const stats = () => {
    const v = items.reduce((a, i) => a + itemVotes(i), 0);
    const g = restaurants.reduce((a, r) => a + (r.n || 0), 0);
    return { votes: v, photos: v, items: items.length, restaurants: restaurants.length, areas: areas.length, cities: cities.length, googleReviews: g, brands: new Set(restaurants.map((r) => r.name)).size };
  };

  // ---------- photo verification (client-side pre-checks; the server repeats them) ----------
  function hasExif(buf) {
    const v = new DataView(buf);
    if (v.byteLength < 4 || v.getUint16(0) !== 0xffd8) return false; // not JPEG
    let o = 2;
    while (o + 4 < v.byteLength) {
      const marker = v.getUint16(o); const len = v.getUint16(o + 2);
      if (marker === 0xffe1 && v.getUint32(o + 4) === 0x45786966) return true; // "Exif"
      if ((marker & 0xff00) !== 0xff00 || len < 2) break;
      o += 2 + len;
    }
    return false;
  }
  async function sha256(buf) {
    if (!(window.crypto && crypto.subtle)) return String(buf.byteLength);
    const h = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(h)).map((x) => x.toString(16).padStart(2, '0')).join('');
  }
  function dims(url) {
    return new Promise((res) => { const im = new Image(); im.onload = () => res({ w: im.naturalWidth, h: im.naturalHeight, im }); im.onerror = () => res(null); im.src = url; });
  }
  function thumb(im, max) {
    const s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.72);
  }

  /* Returns { ok, checks:[{label, status:'pass'|'warn'|'fail', note}], dataUrl, hash }.
     fail = vote blocked; warn = allowed but sent to the moderation queue. */
  async function verifyPhoto(file) {
    const checks = [];
    const add = (label, status, note) => checks.push({ label, status, note });
    const okType = /^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type) || /\.(jpe?g|png|webp|heic)$/i.test(file.name);
    add('Real image file', okType ? 'pass' : 'fail', okType ? (file.type || 'image') : 'Only JPG, PNG, WEBP or HEIC photos');
    if (!okType) return { ok: false, checks };
    const sizeOk = file.size > 40 * 1024 && file.size < 15 * 1024 * 1024;
    add('File size', sizeOk ? 'pass' : 'fail', sizeOk ? (file.size / 1024 / 1024).toFixed(1) + ' MB' : 'Too small (likely a downloaded thumbnail) or over 15 MB');
    const buf = await file.arrayBuffer();
    const hash = await sha256(buf);
    const dup = st.hashes.includes(hash);
    add('Not used before', dup ? 'fail' : 'pass', dup ? 'This exact photo was already used for a vote' : 'Unique photo');
    const url = URL.createObjectURL(file);
    const d = await dims(url);
    if (!d) { add('Photo opens', 'fail', 'Could not read this image'); return { ok: false, checks }; }
    const resOk = Math.min(d.w, d.h) >= 480;
    add('Resolution', resOk ? 'pass' : 'fail', d.w + '×' + d.h + (resOk ? '' : ' — needs at least 480 px on the short side'));
    const exif = hasExif(buf);
    const ageDays = (Date.now() - file.lastModified) / 86400000;
    add('Camera data', exif ? 'pass' : 'warn', exif ? 'Camera metadata found' : 'No camera metadata — a moderator will review it');
    add('Taken recently', ageDays <= 14 ? 'pass' : 'warn', ageDays <= 14 ? 'Within the last 14 days' : 'Older than 14 days — a moderator will review it');
    const ratio = Math.max(d.w, d.h) / Math.min(d.w, d.h);
    const screenshot = /png/i.test(file.type) && !exif && ratio > 2.0;
    add('Not a screenshot', screenshot ? 'fail' : 'pass', screenshot ? 'Looks like a phone screenshot — take a photo of the food' : 'Looks like a camera photo');
    const ok = checks.every((c) => c.status !== 'fail');
    return { ok, checks, dataUrl: ok ? thumb(d.im, 520) : null, hash, preview: url };
  }

  // ---------- auth (demo: any BD mobile number, code 123456) ----------
  const bdPhone = (p) => /^(?:\+?88)?01[3-9]\d{8}$/.test(String(p).replace(/[\s-]/g, ''));
  function login(phone, name) { st.user = { phone, name: name || 'You', joined: new Date().toISOString().slice(0, 10) }; save(); emit(); }
  function logout() { st.user = null; save(); emit(); }

  // ---------- voting ----------
  function castVote({ itemId, rating, text, tags, via, photo }) {
    if (!st.user) throw new Error('Sign in first');
    if (!photo || !photo.dataUrl) throw new Error('A real photo is required to vote');
    const already = st.reviews.find((r) => r.itemId === itemId);
    if (already) throw new Error('You already voted for this item. One vote per item per person.');
    st.votes[itemId] = (st.votes[itemId] || 0) + 1;
    st.hashes.push(photo.hash);
    const pending = photo.checks.some((c) => c.status === 'warn');
    const r = { id: 'mine-' + Date.now(), itemId, user: st.user.name, rating, text: text || '', tags: tags || [], via: via || 'Delivery', photo: photo.dataUrl, when: 'Just now', verified: !pending, pending, helpful: 0, mine: true };
    st.reviews.unshift(r); save(); emit();
    return r;
  }
  const myVotes = () => st.reviews.filter((r) => r.mine).map((r) => Object.assign({ item: item(r.itemId) }, r));
  const hasVoted = (id) => st.reviews.some((r) => r.itemId === id);
  function toggleHelpful(rid) { st.helpful[rid] = !st.helpful[rid]; save(); emit(); }
  function resetDemo() { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); }

  // ---------- language ----------
  const dict = {
    home: ['Home', 'হোম'], battles: ['Battles', 'লড়াই'], rankings: ['Rankings', 'র‍্যাংকিং'], restaurants: ['Restaurants', 'রেস্টুরেন্ট'],
    vote: ['Vote with photo', 'ছবি দিয়ে ভোট'], signin: ['Sign in', 'সাইন ইন'], search: ['Search burger, pizza, restaurant…', 'বার্গার, পিৎজা, রেস্টুরেন্ট খুঁজুন…'],
    votes: ['votes', 'ভোট'], reviews: ['Reviews', 'রিভিউ'], profile: ['My votes', 'আমার ভোট'], add: ['Add restaurant', 'রেস্টুরেন্ট যোগ']
  };
  const t = (k) => (dict[k] ? dict[k][st.lang === 'bn' ? 1 : 0] : k);
  function setLang(l) { st.lang = l; save(); emit(); }

  // ---------- helpers ----------
  const bnDigits = (s) => String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
  const num = (n) => { const s = Number(n).toLocaleString('en-IN'); return st.lang === 'bn' ? bnDigits(s) : s; };
  const tk = (n) => '৳' + num(n);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const subs = [];
  const on = (fn) => subs.push(fn);
  const emit = () => subs.forEach((fn) => fn());

  window.FB = {
    cities, areas, categories, data: D, gScore, restaurants, list, item, restaurant, itemsOf, reviews, allReviews, recentPhotos,
    battles, battle, rankOf, stats, verifyPhoto, bdPhone, login, logout, castVote, myVotes, hasVoted, toggleHelpful,
    resetDemo, t, setLang, num, tk, esc, on,
    get user() { return st.user; }, get lang() { return st.lang; }
  };
})();
