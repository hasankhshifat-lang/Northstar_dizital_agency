// Web Push without payload (no encryption needed): the device's service worker wakes up and
// fetches the latest alerts itself. VAPID: ES256 JWT signed with WebCrypto.
import { all, one, run } from "./db";
import type { Env } from "./services";

const b64url = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf as ArrayBuffer))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const encJson = (o: unknown) => b64url(new TextEncoder().encode(JSON.stringify(o)));

async function vapidJwt(env: Env, audience: string) {
  const jwk = JSON.parse(env.VAPID_PRIVATE_JWK!);
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const unsigned = `${encJson({ typ: "JWT", alg: "ES256" })}.${encJson({ aud: audience, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: env.PUBLIC_URL ?? "https://fid-tracker.workers.dev" })}`;
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(unsigned));
  return `${unsigned}.${b64url(sig)}`;
}

/** The alert system switch (owner 2026-12-08). settings.alerts_off_until: absent/"" = on, "forever" = off until
 * turned on, an ISO time = off until then. While off, alerts are still saved in the list but not pushed or beeped. */
export async function alertsState(db: D1Database, now = new Date().toISOString()) {
  const v = (await one<{ value: string }>(db, "SELECT value FROM settings WHERE key='alerts_off_until'"))?.value ?? "";
  const off = v === "forever" || (!!v && v > now);
  return { on: !off, off_until: off ? v : null };
}

/** Wake every subscribed device if there are alerts newer than the last push. */
export async function pushIfNew(env: Env) {
  if (!env.VAPID_PRIVATE_JWK || !env.VAPID_PUBLIC_KEY) return 0;
  const db = env.DB;
  const latest = (await one<{ id: number }>(db, "SELECT MAX(id) id FROM notifications"))?.id ?? 0;
  const last = Number((await one<{ value: string }>(db, "SELECT value FROM settings WHERE key='last_pushed_id'"))?.value ?? 0);
  if (latest <= last) return 0;
  await run(db, "INSERT INTO settings (key, value) VALUES ('last_pushed_id', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", String(latest));
  if (!(await alertsState(db)).on) return 0; // switched off: skipped, and not sent later as a backlog
  const urgent = !!(await one(db, "SELECT id FROM notifications WHERE id > ? AND level != 'INFO' LIMIT 1", last));
  return (await pushAll(env, urgent)).filter((r) => r.ok).length;
}

export type PushResult = { id: number; user_name: string; device: string; service: string; ok: boolean; status: number | string };

/** Send an empty push to every subscribed device; report what each push service answered. */
export async function pushAll(env: Env, urgent: boolean): Promise<PushResult[]> {
  const db = env.DB;
  const out: PushResult[] = [];
  for (const s of await all(db, "SELECT * FROM push_subscriptions")) {
    const host = (() => { try { return new URL(s.endpoint).host; } catch { return "?"; } })();
    const service = /googleapis|android/.test(host) ? "Google (Android/Chrome)" : /mozilla/.test(host) ? "Mozilla (Firefox)" : /apple/.test(host) ? "Apple (iPhone/Safari)" : /windows|notify/.test(host) ? "Microsoft (Edge)" : host;
    const r0 = { id: s.id, user_name: s.user_name, device: String(s.user_agent ?? "").replace(/\(.*?\)/, "").slice(0, 60), service };
    try {
      const aud = new URL(s.endpoint).origin;
      const r = await fetch(s.endpoint, {
        method: "POST",
        headers: { TTL: "21600", Urgency: urgent ? "high" : "normal", Authorization: `vapid t=${await vapidJwt(env, aud)}, k=${env.VAPID_PUBLIC_KEY}`, "Content-Length": "0" },
      });
      out.push({ ...r0, ok: r.ok, status: r.status });
      if (r.status === 404 || r.status === 410) await run(db, "DELETE FROM push_subscriptions WHERE id=?", s.id);
      else if (r.ok) await run(db, "UPDATE push_subscriptions SET last_ok_at=?, failures=0 WHERE id=?", new Date().toISOString(), s.id);
      else await run(db, "UPDATE push_subscriptions SET failures=failures+1 WHERE id=?", s.id);
    } catch (e) {
      out.push({ ...r0, ok: false, status: (e as Error).message });
      await run(db, "UPDATE push_subscriptions SET failures=failures+1 WHERE id=?", s.id);
    }
  }
  return out;
}
