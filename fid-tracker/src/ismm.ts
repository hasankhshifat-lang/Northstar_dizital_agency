// ISMM website connector (Laravel login: GET /login for the CSRF token + cookies, POST email/password).
// Step 1 (now): log in and save a private snapshot of the fault list so the reader can be written for the real page.
// Step 2 (next): read new faults and status changes on a schedule.
import type { Env } from "./services";

type Jar = Map<string, string>;
function store(jar: Jar, res: Response) {
  for (const c of res.headers.getSetCookie?.() ?? []) {
    const [pair] = c.split(";");
    const i = pair.indexOf("=");
    if (i > 0) jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
  }
}
const cookieHeader = (jar: Jar) => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
const UA = "Mozilla/5.0 (FID-Tracker; maintenance job tracking)";

export async function ismmLogin(env: Env): Promise<{ jar: Jar; base: string }> {
  if (!env.ISMM_EMAIL || !env.ISMM_PASSWORD) throw new Error("ISMM login not set: add the ISMM_EMAIL and ISMM_PASSWORD secrets in Cloudflare.");
  const base = (env.ISMM_APP_URL ?? "https://ismm-midland.sg/app").replace(/\/$/, "");
  const jar: Jar = new Map();
  const page = await fetch(`${base}/login`, { headers: { "user-agent": UA }, redirect: "manual" });
  store(jar, page);
  const html = await page.text();
  const token = html.match(/name="_token"\s+value="([^"]+)"/)?.[1] ?? html.match(/name="csrf-token"\s+content="([^"]+)"/)?.[1];
  if (!token) throw new Error(`ISMM login page changed (no security token found, HTTP ${page.status}).`);
  const res = await fetch(`${base}/login`, {
    method: "POST", redirect: "manual",
    headers: { "user-agent": UA, "content-type": "application/x-www-form-urlencoded", cookie: cookieHeader(jar), referer: `${base}/login` },
    body: new URLSearchParams({ _token: token, email: env.ISMM_EMAIL, password: env.ISMM_PASSWORD }),
  });
  store(jar, res);
  const loc = res.headers.get("location") ?? "";
  if (res.status !== 302 || /\/login\b/.test(loc)) {
    if (/two|otp|verify/i.test(loc)) throw new Error("ISMM asks for an extra verification step (OTP). The tracker will not bypass it; tell Claude what ISMM shows.");
    throw new Error(`ISMM login failed (HTTP ${res.status}${loc ? `, sent back to ${loc}` : ""}). Check the email and password secrets.`);
  }
  return { jar, base };
}

/** Log in, open the given page, save a private snapshot in R2, report what was found. Nothing is changed in ISMM. */
export async function ismmTest(env: Env, path = "/fault") {
  const { jar, base } = await ismmLogin(env);
  const url = path.startsWith("http") ? path : `${base}${path.startsWith("/") ? "" : "/"}${path}`;
  if (!url.startsWith(base)) throw new Error("Only ISMM pages can be opened.");
  const res = await fetch(url, { headers: { "user-agent": UA, cookie: cookieHeader(jar) }, redirect: "manual" });
  const html = await res.text();
  const key = `ismm-snapshots/${new Date().toISOString().replace(/[:.]/g, "-")}.html`;
  await env.MEDIA.put(key, html, { httpMetadata: { contentType: "text/html" } });
  const ids = [...new Set([...html.matchAll(/\/fault\/(\d{4,8})/g)].map((m) => m[1]))];
  return { ok: res.status === 200, status: res.status, url, bytes: html.length, fault_ids_found: ids.slice(0, 50), fault_ids_count: ids.length,
    title: html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() ?? null, snapshot: key };
}
