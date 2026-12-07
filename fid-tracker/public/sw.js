// FID Tracker service worker: push alerts + receiving WhatsApp shares (Android).
const STATE = "fid-state", SHARE = "fid-share";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

async function getLastId() {
  const r = await (await caches.open(STATE)).match("/last-id");
  return r ? Number(await r.text()) : 0;
}
async function setLastId(id) { await (await caches.open(STATE)).put("/last-id", new Response(String(id))); }

self.addEventListener("message", (e) => { if (e.data && e.data.lastSeenId) e.waitUntil(setLastId(e.data.lastSeenId)); });

self.addEventListener("push", (event) => {
  event.waitUntil((async () => {
    try {
      const res = await fetch("/api/notifications?limit=20", { credentials: "include" });
      if (!res.ok) throw new Error("login");
      const list = await res.json();
      const last = await getLastId();
      const fresh = list.filter((n) => n.id > last).reverse();
      if (!fresh.length) return;
      await setLastId(fresh[fresh.length - 1].id);
      const show = fresh.length > 4 ? fresh.filter((n) => n.level === "ALERT").slice(-3) : fresh;
      for (const n of show) {
        await self.registration.showNotification(n.level === "ALERT" ? "FID ALERT" : n.level === "WARN" ? "FID reminder" : "FID Tracker", {
          body: n.message, tag: "fid-" + n.id, icon: "/icon-192.png", badge: "/icon-192.png",
          requireInteraction: n.level === "ALERT", vibrate: n.level === "ALERT" ? [300, 100, 300, 100, 300] : [200],
          data: { faultId: n.fault_id },
        });
      }
      if (fresh.length > show.length)
        await self.registration.showNotification("FID Tracker", { body: `${fresh.length} new alerts - open the tracker`, tag: "fid-summary", icon: "/icon-192.png" });
    } catch {
      await self.registration.showNotification("FID Tracker", { body: "New alert - open the tracker (you may need to log in again).", tag: "fid-generic", icon: "/icon-192.png" });
    }
  })());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data && event.notification.data.faultId ? `/?fault=${event.notification.data.faultId}` : "/";
  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of wins) { if ("focus" in w) { w.navigate(url); return w.focus(); } }
    return self.clients.openWindow(url);
  })());
});

// Android "Share" from WhatsApp -> keep the text and photos, then open /share to send them.
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method === "POST" && url.pathname === "/share-target") {
    event.respondWith((async () => {
      const form = await event.request.formData();
      const cache = await caches.open(SHARE);
      for (const k of await cache.keys()) await cache.delete(k);
      const text = [form.get("title"), form.get("text"), form.get("url")].filter(Boolean).join("\n");
      await cache.put("/shared/text", new Response(text));
      let i = 0;
      for (const f of form.getAll("files")) {
        if (typeof f === "string") continue;
        await cache.put(`/shared/file/${i++}`, new Response(f, { headers: { "content-type": f.type || "application/octet-stream", "x-name": encodeURIComponent(f.name || `file${i}`) } }));
      }
      return Response.redirect("/share", 303);
    })());
  }
});
