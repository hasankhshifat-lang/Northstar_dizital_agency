/* Shared interaction layer: icons, router, toast, phone sign-in, and the 4-step
   "vote with a real photo" flow. Each concept themes it through CSS variables in ui.css. */
(function () {
  const { esc } = FB;

  // Icon paths from Lucide (https://lucide.dev), 24×24, stroke-based. Licence notice:
  // ISC License. Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT).
  // All other copyright (c) for Lucide are held by Lucide Contributors 2022.
  // Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby
  // granted, provided that the above copyright notice and this permission notice appear in all copies.
  // THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL
  // IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
  // INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN
  // AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
  // PERFORMANCE OF THIS SOFTWARE.
  const P = {
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
    star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>',
    thumb: '<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    swords: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6"/><path d="m16 16 4 4"/><path d="m19 21 2-2"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5"/><path d="m5 14 4 4"/><path d="m7 17-3 3"/><path d="m3 19 2 2"/>',
    chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    up: '<path d="m18 15-6-6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.83 0L6 21"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    menu: '<path d="M4 12h16"/><path d="M4 6h16"/><path d="M4 18h16"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    locate: '<path d="M2 12h3M19 12h3M12 2v3M12 19v3"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>',
  };
  const icon = (n, cls) => '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>';
  const stars = (r) => { let s = '<span class="stars" aria-label="' + r + ' out of 5">'; for (let i = 1; i <= 5; i++) s += '<span class="' + (i <= Math.round(r) ? 'on' : '') + '">' + icon('star') + '</span>'; return s + '</span>'; };

  // ---------- router ----------
  // Hash mode (#/item/d1) by default, so every copy of the site works from any folder.
  // Path mode (/item/d1/name), opt.path: real page links Google can index. The site's Worker serves a pre-rendered page
  // for each path; links written as "#/..." are rewritten to paths (opt.link may add a readable slug) and clicks stay in the app.
  function router(routes, mount, opt) {
    opt = opt || {};
    const P = !!opt.path;
    const cur = () => P ? location.pathname.replace(/^\/+/, '') + location.search : location.hash.replace(/^#\/?/, '');
    const go = () => {
      const h = cur() || '';
      const [path, qs] = h.split('?');
      const parts = path.split('/').filter(Boolean).map((x) => { try { return decodeURIComponent(x); } catch (e) { return x; } });
      const q = Object.fromEntries(new URLSearchParams(qs || ''));
      const fn = routes[parts[0] || ''] || routes['404'];
      mount.innerHTML = fn(parts.slice(1), q);
      mount.dispatchEvent(new CustomEvent('rendered', { bubbles: true, detail: { route: h } }));
      if (!go.keep) window.scrollTo(0, 0);
      go.keep = false;
      const mark = () => document.querySelectorAll('[data-nav]').forEach((a) => a.setAttribute('aria-current', a.dataset.nav === (parts[0] || '') ? 'page' : 'false'));
      mark(); setTimeout(mark, 0);
      const main = document.getElementById('main'); if (main && go.focus) main.focus({ preventScroll: true });
      go.focus = true;
    };
    go.route = cur; // current route without the leading "#/" or "/": "item/d1", "rank?sort=price"
    go.nav = (r) => { r = String(r).replace(/^[#/]+/, ''); if (P) { history.pushState(null, '', '/' + (opt.link ? opt.link(r) : r)); go(); } else location.hash = '#/' + r; };
    if (P) {
      // an old shared link like /#/item/d1 becomes /item/d1/name
      if (/^#\//.test(location.hash)) { const r = location.hash.slice(2); history.replaceState(null, '', '/' + (opt.link ? opt.link(r) : r)); }
      const fix = (root) => (root.querySelectorAll ? root : document).querySelectorAll('a[href^="#/"]').forEach((a) => { const r = a.getAttribute('href').slice(2); a.setAttribute('href', '/' + (opt.link ? opt.link(r) : r)); });
      new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) { if (n.matches('a[href^="#/"]')) fix(n.parentNode); else fix(n); } }))).observe(document.body, { childList: true, subtree: true });
      fix(document);
      document.addEventListener('click', (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = e.target.closest('a[href]'); if (!a || a.target || a.hasAttribute('download')) return;
        const u = new URL(a.href, location.href); if (u.origin !== location.origin) return;
        const first = u.pathname.split('/').filter(Boolean)[0] || '';
        if (!(first in routes) || /\.[a-z0-9]+$/i.test(u.pathname)) return;
        e.preventDefault(); if (u.pathname + u.search !== location.pathname + location.search) history.pushState(null, '', u.pathname + u.search); go();
      });
      window.addEventListener('popstate', () => { go.focus = false; go(); });
    } else window.addEventListener('hashchange', go);
    FB.on(() => { go.keep = true; go.focus = false; go(); });
    go();
    return go;
  }

  // ---------- toast ----------
  function toast(msg, kind) {
    let box = document.getElementById('fb-toasts');
    if (!box) { box = document.createElement('div'); box.id = 'fb-toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const el = document.createElement('div'); el.className = 'fb-toast ' + (kind || '');
    el.innerHTML = icon(kind === 'bad' ? 'alert' : 'check') + '<span>' + esc(msg) + '</span>';
    box.appendChild(el); setTimeout(() => el.classList.add('out'), 3200); setTimeout(() => el.remove(), 3600);
  }

  // ---------- modal shell ----------
  let lastFocus = null;
  function modal(html, opts) {
    close();
    lastFocus = document.activeElement;
    const wrap = document.createElement('div');
    wrap.className = 'fb-overlay'; wrap.id = 'fb-modal';
    wrap.innerHTML = '<div class="fb-modal" role="dialog" aria-modal="true" aria-labelledby="fb-mt">' +
      '<button class="fb-x" type="button" aria-label="Close">' + icon('x') + '</button>' + html + '</div>';
    document.body.appendChild(wrap); document.body.classList.add('fb-lock');
    wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('.fb-x')) close(); });
    wrap.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { // focus trap
        const f = [...wrap.querySelectorAll('button,input,textarea,select,a[href],[tabindex="0"]')].filter((x) => !x.disabled && x.offsetParent);
        if (!f.length) return; const a = f[0], b = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
      }
    });
    const first = wrap.querySelector('[autofocus]') || wrap.querySelector('input,button:not(.fb-x)');
    setTimeout(() => first && first.focus(), 30);
    if (opts && opts.onMount) opts.onMount(wrap);
    return wrap;
  }
  function close() {
    const m = document.getElementById('fb-modal'); if (!m) return;
    m.remove(); document.body.classList.remove('fb-lock'); if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  // ---------- sign in (phone OTP; demo code 123456) ----------
  function signIn(then) {
    const w = modal(
      '<p class="fb-kicker">' + icon('shield') + ' One person, one account</p>' +
      '<h2 id="fb-mt">Sign in with your phone</h2>' +
      '<p class="fb-sub">We send a one-time code by SMS. Votes are tied to a verified Bangladeshi mobile number so nobody can stuff the ballot.</p>' +
      '<form class="fb-form" id="fb-s1" novalidate>' +
      '<label for="fb-ph">Mobile number</label><div class="fb-phone"><span>+880</span><input id="fb-ph" inputmode="tel" autocomplete="tel" placeholder="1712 345678" required></div>' +
      '<p class="fb-err" id="fb-pe" role="alert"></p>' +
      '<button class="fb-btn" type="submit">Send code</button></form>' +
      '<form class="fb-form" id="fb-s2" hidden novalidate>' +
      '<label for="fb-otp">6-digit code</label><input id="fb-otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456">' +
      '<p class="fb-help">Demo: use <b>123456</b></p>' +
      '<label for="fb-nm">Display name</label><input id="fb-nm" autocomplete="nickname" placeholder="e.g. Nabila R.">' +
      '<p class="fb-err" id="fb-oe" role="alert"></p>' +
      '<button class="fb-btn" type="submit">Verify &amp; continue</button></form>'
    );
    let phone = '';
    w.querySelector('#fb-s1').addEventListener('submit', (e) => {
      e.preventDefault(); const v = w.querySelector('#fb-ph').value;
      if (!FB.bdPhone('0' + v.replace(/\D/g, '').replace(/^0/, '')) && !FB.bdPhone(v)) { w.querySelector('#fb-pe').textContent = 'Enter a valid Bangladeshi mobile number (e.g. 1712 345678).'; return; }
      phone = v; e.target.hidden = true; w.querySelector('#fb-s2').hidden = false; w.querySelector('#fb-otp').focus();
    });
    w.querySelector('#fb-s2').addEventListener('submit', (e) => {
      e.preventDefault();
      if (w.querySelector('#fb-otp').value.trim() !== '123456') { w.querySelector('#fb-oe').textContent = 'Wrong code. In this demo the code is 123456.'; return; }
      const nm = w.querySelector('#fb-nm').value.trim() || 'Food Fan';
      FB.login(phone, nm); close(); toast('Signed in as ' + nm); if (then) then();
    });
  }

  // ---------- vote with photo ----------
  const TAGS = ['Juicy', 'Crispy', 'Spicy', 'Cheesy', 'Big portion', 'Value', 'Hot on arrival', 'Good packaging', 'Late delivery', 'Too salty'];
  function vote(itemId, opts) {
    opts = opts || {};
    if (!FB.user) return signIn(() => vote(itemId, opts));
    if (!itemId) return pickItem(opts);
    if (FB.hasVoted(itemId)) { toast('You already voted for this item. One vote per item per person.', 'bad'); return; }
    const it = FB.item(itemId);
    const s = { photo: null, rating: 0, tags: [], via: 'Delivery' };
    const w = modal(
      '<div class="fb-steps" aria-hidden="true"><span class="on">Photo</span><span>Rate</span><span>Done</span></div>' +
      '<div class="fb-vhead"><img src="' + it.img + '" alt=""><div><p class="fb-kicker">' + esc(it.category.name) + ' · Rank #' + FB.rankOf(it.id) + '</p><h2 id="fb-mt">Vote for ' + esc(it.name) + '</h2><p class="fb-sub">' + esc(it.restaurant.name) + ' · ' + esc(it.restaurant.area) + '</p></div></div>' +
      '<section id="fb-p1">' +
      '<p class="fb-rule">' + icon('camera') + '<span><b>No photo, no vote.</b> Upload a photo you took of this item. Screenshots, downloaded or reused pictures are rejected.</span></p>' +
      '<label class="fb-drop" id="fb-drop"><input type="file" id="fb-file" accept="image/*" capture="environment"><span class="fb-drop-in">' + icon('upload') + '<b>Take or upload a photo</b><small>JPG, PNG, WEBP, HEIC · at least 480 px</small></span></label>' +
      '<div id="fb-checks" class="fb-checks" aria-live="polite"></div>' +
      '<div class="fb-row"><button class="fb-btn" id="fb-n1" type="button" disabled>Continue</button></div></section>' +
      '<section id="fb-p2" hidden>' +
      '<fieldset class="fb-rate"><legend>Your rating</legend><div role="radiogroup" aria-label="Rating">' +
      [1, 2, 3, 4, 5].map((n) => '<button type="button" role="radio" aria-checked="false" aria-label="' + n + ' star' + (n > 1 ? 's' : '') + '" data-r="' + n + '">' + icon('star') + '</button>').join('') +
      '</div></fieldset>' +
      '<fieldset class="fb-chips"><legend>What stood out? <small>(optional)</small></legend>' + TAGS.map((t) => '<button type="button" class="fb-chip" aria-pressed="false" data-t="' + t + '">' + t + '</button>').join('') + '</fieldset>' +
      '<fieldset class="fb-chips"><legend>How did you get it?</legend>' + ['Delivery', 'Takeaway', 'Dine-in'].map((t, i) => '<button type="button" class="fb-chip" aria-pressed="' + (i === 0) + '" data-v="' + t + '">' + t + '</button>').join('') + '</fieldset>' +
      '<label for="fb-txt">Short review <small>(optional, helps others)</small></label><textarea id="fb-txt" rows="3" maxlength="500" placeholder="Taste, portion, delivery time, packaging…"></textarea>' +
      '<p class="fb-help"><span id="fb-cnt">0</span>/500 · No phone numbers, links or abuse.</p>' +
      '<p class="fb-err" id="fb-ve" role="alert"></p>' +
      '<div class="fb-row"><button class="fb-btn ghost" id="fb-b2" type="button">Back</button><button class="fb-btn" id="fb-n2" type="button">Submit vote</button></div></section>' +
      '<section id="fb-p3" hidden></section>'
    );
    const $ = (q) => w.querySelector(q);
    const steps = w.querySelectorAll('.fb-steps span');
    const step = (n) => { ['#fb-p1', '#fb-p2', '#fb-p3'].forEach((id, i) => ($(id).hidden = i !== n - 1)); steps.forEach((x, i) => x.classList.toggle('on', i < n)); };
    const handle = async (file) => {
      if (!file) return;
      $('#fb-checks').innerHTML = '<p class="fb-help">Checking photo…</p>'; $('#fb-n1').disabled = true;
      const res = await FB.verifyPhoto(file);
      s.photo = res.ok ? res : null;
      $('#fb-drop').style.backgroundImage = res.preview ? 'url(' + res.preview + ')' : '';
      $('#fb-drop').classList.toggle('has', !!res.preview);
      $('#fb-checks').innerHTML = res.checks.map((c) => '<div class="fb-check ' + c.status + '">' + icon(c.status === 'pass' ? 'check' : c.status === 'warn' ? 'alert' : 'x') + '<span><b>' + esc(c.label) + '</b> ' + esc(c.note) + '</span></div>').join('') +
        (res.ok ? '' : '<p class="fb-err">This photo can\'t be used. Take a new photo of the food.</p>');
      $('#fb-n1').disabled = !res.ok;
    };
    $('#fb-file').addEventListener('change', (e) => handle(e.target.files[0]));
    const drop = $('#fb-drop');
    ['dragover', 'dragenter'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('over')));
    drop.addEventListener('drop', (e) => { e.preventDefault(); handle(e.dataTransfer.files[0]); });
    $('#fb-n1').addEventListener('click', () => { step(2); w.querySelector('[data-r]').focus(); });
    $('#fb-b2').addEventListener('click', () => step(1));
    w.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => {
      s.rating = +b.dataset.r; w.querySelectorAll('[data-r]').forEach((x) => { x.classList.toggle('on', +x.dataset.r <= s.rating); x.setAttribute('aria-checked', String(+x.dataset.r === s.rating)); });
    }));
    w.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on));
      s.tags = on ? s.tags.concat(b.dataset.t) : s.tags.filter((x) => x !== b.dataset.t);
    }));
    w.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { s.via = b.dataset.v; w.querySelectorAll('[data-v]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
    $('#fb-txt').addEventListener('input', (e) => ($('#fb-cnt').textContent = e.target.value.length));
    $('#fb-n2').addEventListener('click', () => {
      const text = $('#fb-txt').value.trim();
      if (!s.rating) { $('#fb-ve').textContent = 'Pick a star rating.'; return; }
      if (/(https?:\/\/|www\.|01[3-9]\d{8})/i.test(text)) { $('#fb-ve').textContent = 'Remove links and phone numbers from the review.'; return; }
      try {
        const r = FB.castVote({ itemId, rating: s.rating, text, tags: s.tags, via: s.via, photo: s.photo });
        const now = FB.item(itemId);
        $('#fb-p3').innerHTML = '<div class="fb-done">' + icon('trophy', 'big') + '<h3>Vote counted!</h3>' +
          '<p>' + esc(now.name) + ' now has <b>' + FB.num(now.votes) + '</b> verified votes and is <b>#' + FB.rankOf(itemId) + '</b> in ' + esc(now.category.name) + '.</p>' +
          (r.pending ? '<p class="fb-help">' + icon('alert') + ' Your photo goes to a quick moderator check before it shows publicly.</p>' : '') +
          '<div class="fb-row"><button class="fb-btn ghost" id="fb-sh" type="button">' + icon('share') + ' Share</button><button class="fb-btn" id="fb-ok" type="button">Done</button></div></div>';
        step(3);
        $('#fb-ok').addEventListener('click', () => { close(); opts.after && opts.after(); });
        $('#fb-sh').addEventListener('click', () => share(now.name + ' at ' + now.restaurant.name + ' is #' + FB.rankOf(itemId) + ' on Food Battle BD', location.href));
        $('#fb-ok').focus();
      } catch (err) { $('#fb-ve').textContent = err.message; }
    });
  }
  function pickItem(opts) {
    const w = modal('<h2 id="fb-mt">What did you eat?</h2><p class="fb-sub">Pick the item you have a photo of.</p>' +
      '<label class="fb-sr" for="fb-q">Search items</label><input id="fb-q" type="search" placeholder="Search item or restaurant" autofocus>' +
      '<ul class="fb-pick" id="fb-pl"></ul>');
    const draw = (q) => (w.querySelector('#fb-pl').innerHTML = FB.list({ q }).map((i) =>
      '<li><button type="button" data-id="' + i.id + '"><img src="' + i.img + '" alt=""><span><b>' + esc(i.name) + '</b><small>' + esc(i.restaurant.name) + ' · ' + esc(i.category.name) + '</small></span>' + (FB.hasVoted(i.id) ? '<em>Voted</em>' : icon('right')) + '</button></li>').join('') || '<li class="fb-help">No match. You can add it from “Add restaurant”.</li>');
    draw('');
    w.querySelector('#fb-q').addEventListener('input', (e) => draw(e.target.value));
    w.querySelector('#fb-pl').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) vote(b.dataset.id, opts); });
  }

  async function share(text, url) {
    try { if (navigator.share) { await navigator.share({ title: 'Food Battle BD', text, url }); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); toast('Link copied'); } catch (e) { toast('Copy failed', 'bad'); }
  }

  function report(what, id) {
    const w = modal('<h2 id="fb-mt">Report this ' + esc(what) + '</h2><p class="fb-sub">We review every report and remove anything that breaks the rules.</p>' +
      '<fieldset class="fb-chips" role="radiogroup"><legend>Reason</legend>' + ['Copied from another site', 'Wrong item or restaurant', 'Paid or fake review', 'Offensive', 'Other'].map((t, i) => '<button type="button" class="fb-chip" aria-pressed="' + (i === 0) + '">' + t + '</button>').join('') + '</fieldset>' +
      '<div class="fb-row"><button class="fb-btn" id="fb-rp" type="button">Send report</button></div>');
    w.querySelectorAll('.fb-chip').forEach((b) => b.addEventListener('click', () => w.querySelectorAll('.fb-chip').forEach((x) => x.setAttribute('aria-pressed', String(x === b)))));
    w.querySelector('#fb-rp').addEventListener('click', async (e) => {
      const btn = e.currentTarget, sel = w.querySelector('.fb-chip[aria-pressed="true"]'); btn.disabled = true;
      try {
        const r = await fetch('/api/report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ what: what, id: id || '', reason: sel ? sel.textContent : '', page: (location.pathname + location.hash).slice(0, 200) }) });
        if (!r.ok) throw new Error(r.status); close(); toast('Report sent. Thank you.');
      } catch (err) { btn.disabled = false; toast('Could not send the report. Please try again.', 'bad'); }
    });
  }

  function addRestaurant() {
    if (!FB.user) return signIn(addRestaurant);
    const w = modal('<h2 id="fb-mt">Add a restaurant or item</h2><p class="fb-sub">Suggest a delivery restaurant or a menu item that should be in the battles. Owners can claim their page after verification.</p>' +
      '<form class="fb-form" id="fb-ar" novalidate>' +
      '<label for="ar1">Restaurant name</label><input id="ar1" required>' +
      '<label for="ar2">Area</label><select id="ar2">' + FB.areas.map((a) => '<option>' + FB.esc(a.id || a) + '</option>').join('') + '</select>' +
      '<label for="ar3">Item name</label><input id="ar3" placeholder="e.g. Naga Chicken Burger" required>' +
      '<label for="ar4">Category</label><select id="ar4">' + FB.categories.map((c) => '<option>' + c.name + '</option>').join('') + '</select>' +
      '<label for="ar5">Price (৳)</label><input id="ar5" inputmode="numeric" placeholder="350">' +
      '<label class="fb-tick"><input type="checkbox" id="ar6"> I am the owner or manager (we will verify by trade licence)</label>' +
      '<p class="fb-err" id="ar-e" role="alert"></p>' +
      '<button class="fb-btn" type="submit">Send for review</button></form>');
    w.querySelector('#fb-ar').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!w.querySelector('#ar1').value.trim() || !w.querySelector('#ar3').value.trim()) { w.querySelector('#ar-e').textContent = 'Restaurant and item name are required.'; return; }
      close(); toast('Thanks! Our team will check and add it within 48 hours.');
    });
  }

  // Delegated actions so concept markup stays declarative: data-act="vote" data-id="b1"
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]'); if (!a) return;
    const act = a.dataset.act;
    if (act === 'vote') { e.preventDefault(); vote(a.dataset.id); }
    else if (act === 'signin') { e.preventDefault(); signIn(); }
    else if (act === 'signout') { e.preventDefault(); FB.logout(); toast('Signed out'); }
    else if (act === 'helpful') { e.preventDefault(); if (!FB.user) return signIn(); FB.toggleHelpful(a.dataset.id); }
    else if (act === 'report') { e.preventDefault(); report(a.dataset.what || 'photo', a.dataset.id); }
    else if (act === 'share') { e.preventDefault(); share(a.dataset.text || 'Food Battle BD', location.href); }
    else if (act === 'add') { e.preventDefault(); addRestaurant(); }
    else if (act === 'lang') { e.preventDefault(); FB.setLang(FB.lang === 'en' ? 'bn' : 'en'); }
    else if (act === 'reset') { e.preventDefault(); FB.resetDemo(); }
  });

  window.FBUI = { icon, stars, router, toast, modal, close, signIn, vote, share, report, addRestaurant };
})();
