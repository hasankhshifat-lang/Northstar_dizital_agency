// Injected into the recording browser only (nothing on the live site changes).
(() => {
  const css = `
  *, *::before, *::after { cursor: none !important; }
  #__cur { position: fixed; left: 0; top: 0; width: 30px; height: 30px; z-index: 2147483647; pointer-events: none; transform: translate(-100px,-100px); transition: none; }
  #__cur svg { filter: drop-shadow(0 2px 3px rgba(0,0,0,.35)); }
  .__ring { position: fixed; z-index: 2147483646; pointer-events: none; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%;
    border: 3px solid rgba(255,122,61,.95); animation: __r .55s ease-out forwards; }
  @keyframes __r { from { transform: scale(.4); opacity: 1 } to { transform: scale(3.2); opacity: 0 } }
  #__sync { position: fixed; right: 0; bottom: 0; width: 6px; height: 6px; z-index: 2147483647; background: transparent; pointer-events: none; }
  .__priv { filter: blur(6px) !important; }`;
  const add = () => {
    if (document.getElementById("__cur")) return;
    const st = document.createElement("style"); st.textContent = css; document.documentElement.appendChild(st);
    const c = document.createElement("div"); c.id = "__cur";
    c.innerHTML = `<svg width="30" height="30" viewBox="0 0 24 24"><path d="M4 2 L4 19 L8.6 14.9 L11.6 21.6 L14.4 20.4 L11.5 13.8 L17.6 13.6 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    document.documentElement.appendChild(c);
    const s = document.createElement("div"); s.id = "__sync"; document.documentElement.appendChild(s);
    addEventListener("mousemove", e => { c.style.transform = `translate(${e.clientX - 4}px,${e.clientY - 2}px)`; }, true);
    addEventListener("mousedown", e => { const r = document.createElement("div"); r.className = "__ring"; r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px";
      document.documentElement.appendChild(r); setTimeout(() => r.remove(), 700); }, true);
    // privacy: blur reporter names / contact numbers and who submitted or added things
    const priv = () => {
      document.querySelectorAll("dt").forEach(dt => { if (/Reported by|Contact|Requested by/i.test(dt.textContent)) dt.nextElementSibling?.classList.add("__priv"); });
      document.querySelectorAll(".sr-main .muted, .ap-from, #srDetail p.muted, #dlgBody .gallery, #dlgBody .tl, #dlgBody .eot .muted").forEach(e => e.classList.add("__priv"));
    };
    new MutationObserver(priv).observe(document.documentElement, { childList: true, subtree: true }); priv();
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", add); else add();
})();
