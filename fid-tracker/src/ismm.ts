// ISMM website connector (Laravel login: GET /login for the CSRF token + cookies, POST email/password).
// Step 1 (now): log in and save a private snapshot of the fault list so the reader can be written for the real page.
// Step 2 (next): read new faults and status changes on a schedule.
import type { Env } from "./services";

type Jar = Map<string, string>;
export class SessionExpired extends Error { constructor() { super("ISMM session expired"); } }
function store(jar: Jar, res: Response) {
  for (const c of res.headers.getSetCookie?.() ?? []) {
    const [pair] = c.split(";");
    const i = pair.indexOf("=");
    if (i > 0) jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
  }
}
const cookieHeader = (jar: Jar) => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
const UA = "Mozilla/5.0 (FID-Tracker; maintenance job tracking)";

const baseOf = (env: Env) => (env.ISMM_APP_URL ?? "https://ismm-midland.sg/app").replace(/\/$/, "");
async function setting(env: Env, key: string) {
  return (await env.DB.prepare("SELECT value FROM settings WHERE key=?").bind(key).first<{ value: string }>())?.value ?? null;
}
export async function putSetting(env: Env, key: string, value: string) {
  await env.DB.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(key, value).run();
}

/** The saved ISMM session if there is one, else a fresh login (saved for next time). ISMM limits logins, so we log in rarely. */
export async function ismmSession(env: Env, fresh = false): Promise<{ jar: Jar; base: string }> {
  const base = baseOf(env);
  if (!fresh) {
    const saved = await setting(env, "ismm_session");
    if (saved) return { jar: new Map(JSON.parse(saved)), base };
  }
  const until = Number(await setting(env, "ismm_login_wait_until") ?? 0);
  if (Date.now() < until) throw new Error(`ISMM asked us to slow down; next login attempt after ${new Date(until).toISOString()}.`);
  try {
    const s = await ismmLogin(env);
    await putSetting(env, "ismm_session", JSON.stringify([...s.jar]));
    return s;
  } catch (e) {
    // back off: 15 min after a rate limit, 30 min after a rejected login (avoid locking the account)
    const msg = (e as Error).message;
    const wait = /429/.test(msg) ? 15 : /failed|OTP/.test(msg) ? 30 : 5;
    await putSetting(env, "ismm_login_wait_until", String(Date.now() + wait * 60e3));
    throw e;
  }
}
const saveJar = (env: Env, jar: Jar) => putSetting(env, "ismm_session", JSON.stringify([...jar]));

export async function ismmLogin(env: Env): Promise<{ jar: Jar; base: string }> {
  if (!env.ISMM_EMAIL || !env.ISMM_PASSWORD) throw new Error("ISMM login not set: add the ISMM_EMAIL and ISMM_PASSWORD secrets in Cloudflare.");
  const base = baseOf(env);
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
  if (res.status === 429) throw new Error("ISMM login refused for now (HTTP 429, too many logins). The tracker waits and tries later.");
  if (res.status !== 302 || /\/login\b/.test(loc)) {
    if (/two|otp|verify/i.test(loc)) throw new Error("ISMM asks for an extra verification step (OTP). The tracker will not bypass it; tell Claude what ISMM shows.");
    throw new Error(`ISMM login failed (HTTP ${res.status}${loc ? `, sent back to ${loc}` : ""}). Check the email and password secrets.`);
  }
  return { jar, base };
}

/** Open an ISMM page with the session (follows up to 4 redirects, stays on the ISMM site). */
export async function ismmGet(jar: Jar, base: string, path: string, xhr = false) {
  let url = path.startsWith("http") ? path : `${base}${path.startsWith("/") ? "" : "/"}${path}`;
  const origin = new URL(base).origin;
  for (let i = 0; i < 5; i++) {
    if (new URL(url).origin !== origin) throw new Error("Only ISMM pages can be opened.");
    const res = await fetch(url, { headers: { "user-agent": UA, cookie: cookieHeader(jar), accept: xhr ? "application/json, text/javascript, */*; q=0.01" : "text/html,application/json",
      ...(xhr ? { "x-requested-with": "XMLHttpRequest", referer: `${base}/faults` } : {}) }, redirect: "manual" });
    store(jar, res);
    const loc = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && loc) {
      url = new URL(loc, url).toString();
      if (/\/login(\?|$)/.test(new URL(url).pathname)) throw new SessionExpired();
      continue;
    }
    return { res, url, body: await res.text() };
  }
  throw new Error("Too many redirects");
}

/** Run fn with the saved session; if ISMM says it expired, log in once and retry. Saves updated cookies. */
export async function withSession<T>(env: Env, fn: (jar: Jar, base: string) => Promise<T>): Promise<T> {
  let s = await ismmSession(env);
  try { const r = await fn(s.jar, s.base); await saveJar(env, s.jar); return r; }
  catch (e) {
    if (!(e instanceof SessionExpired)) throw e;
    s = await ismmSession(env, true);
    const r = await fn(s.jar, s.base); await saveJar(env, s.jar); return r;
  }
}

/** Log in, open one page, save a private snapshot in R2, report what was found. Nothing is changed in ISMM. */
export async function ismmTest(env: Env, path = "/") {
  const { res, url, body: html } = await withSession(env, (jar, base) => ismmGet(jar, base, path));
  const key = `ismm-snapshots/${new Date().toISOString().replace(/[:.]/g, "-")}.html`;
  await env.MEDIA.put(key, html, { httpMetadata: { contentType: res.headers.get("content-type") ?? "text/html" } });
  const ids = [...new Set([...html.matchAll(/\/fault\/(\d{4,8})/g)].map((m) => m[1]))];
  const origin = new URL(baseOf(env)).origin;
  const links = [...new Set([...html.matchAll(/(?:href|action|data-url|url)\s*[=:]\s*["']([^"'#]+)["']/gi)]
    .map((m) => { try { const u = new URL(m[1].replace(/&amp;/g, "&"), url); return u.origin === origin ? u.pathname + u.search : null; } catch { return null; } })
    .filter((x): x is string => !!x && !/\.(css|js|png|jpe?g|svg|ico|woff2?)(\?|$)/i.test(x)))].slice(0, 80);
  return { ok: res.status === 200, status: res.status, url, bytes: html.length, title: html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() ?? null,
    fault_ids_count: ids.length, fault_ids_found: ids.slice(0, 30), links, snapshot: key };
}

// Same columns, in the same order, as ISMM's own Faults page sends.
const DT_COLUMNS: [string, string][] = [["id", "action"], ["fault_number", "fault_number"], ["latest_status", "status"], ["site_fault_number", "site_fault_number"], ["user_ref_id", "user_ref_id"], ["trade", "trade"], ["type.name", "type"], ["category.name", "cat"], ["severity.name", "sev"], ["description", "description"], ["detail_locations", "st"], ["detail_locations", "bl"], ["detail_locations", "fl"], ["detail_locations", "rm"], ["cancel_fault_request_date", "cfd"], ["cancel_fault_flag", "cff"], ["created_at", "ca"], ["responded_date", "resd"], ["site_visited_date", "svd"], ["ra_acknowledged_date", "rad"], ["work_started_date", "wsd"], ["work_started_user", "wsc"], ["work_completed_date", "wcd"], ["site_visited_date", "response_time"], ["site_visited_date", "recovery_time"], ["work_completed_user.name", "wcun"], ["comment", "act_taken"], ["other_trades_required_date", "otrd"], ["cost_cap_exceed_date", "cosd"], ["cost_adjustment_approval_status", "caas"], ["assistance_requested_date", "ard"], ["parent_fault.site_fault_number", "f_num_ref"], ["end_user_name", "eun"], ["created_user.name", "cu"]];
const DT_FILTERS = ["stat", "ls", "lb", "lf", "sd", "ed", "wc_sd", "wc_ed", "prog_sd", "prog_ed", "cat", "tp", "cc_stat", "resp_t", "pub", "inca", "inty", "type_id", "priority_type", "has_adhoc", "rating"];

/** One page of the ISMM fault list (the same read-only request the Faults page makes), newest first. */
export async function ismmFaultRows(env: Env, jar: Jar, base: string, start = 0, length = 100, days = 7, type = "assigned_to_me", search = "",
  range?: { sd: string; ed: string }) {
  const q = new URLSearchParams({ draw: "1", start: String(start), length: String(length), "order[0][column]": "1", "order[0][dir]": "desc", "search[value]": search });
  DT_COLUMNS.forEach(([d, n], i) => {
    q.set(`columns[${i}][data]`, d);
    if (n !== d) q.set(`columns[${i}][name]`, n);
    if (i === 0) q.set(`columns[${i}][searchable]`, "false");
    q.set(`columns[${i}][orderable]`, "false");
  });
  for (const f of DT_FILTERS) q.set(f, "");
  const day = (d: number) => new Date(Date.now() + 8 * 3600e3 + d * 86400e3).toISOString().slice(0, 10);
  q.set("sd", range?.sd ?? day(-days));
  q.set("ed", range?.ed ?? day(1));
  q.delete("ls");
  for (const id of (env.ISMM_SITE_IDS ?? "175").split(",")) q.append("ls[]", id.trim());
  q.set("type", type);
  let { res, body } = await ismmGet(jar, base, `/datatable/faults?${q}`, true);
  if (res.status === 429) { // ISMM allows one 50/100-row request per second
    await new Promise((r) => setTimeout(r, 2500));
    ({ res, body } = await ismmGet(jar, base, `/datatable/faults?${q}`, true));
  }
  let data: any = null;
  try { data = JSON.parse(body); } catch { /* not JSON */ }
  if (res.status === 401 && /Unauthenticated/i.test(body)) throw new SessionExpired();
  if (res.status !== 200 || !data) throw new Error(`ISMM fault list answered HTTP ${res.status}${data ? "" : " (not JSON)"}: ${body.slice(0, 160)}`);
  return { total: Number(data.recordsFiltered ?? data.recordsTotal ?? 0), rows: (data.data ?? []) as Record<string, any>[] };
}

/** ISMM's own "Copy" text for one fault (same layout the team pastes). */
export async function ismmFaultText(jar: Jar, base: string, id: number) {
  const { res, body } = await ismmGet(jar, base, `/fault/show_text/${id}`, true);
  if (res.status !== 200) throw new Error(`ISMM fault ${id} text: HTTP ${res.status}`);
  return body.split("\n").map((l) => l.trimStart()).join("\n").trim();
}

/** Send one of ISMM's own fault forms, exactly as its Fault Detail page does (multipart, AJAX). Used only by the
 * "Close FID" feature (owner 2026-12-14), one step at a time, each checked before and after. */
export async function ismmPostForm(jar: Jar, base: string, path: string, form: FormData, referer: string) {
  const url = `${base}${path}`;
  if (new URL(url).origin !== new URL(base).origin) throw new Error("Only ISMM pages can be sent to.");
  const token = String(form.get("_token") ?? "");
  const res = await fetch(url, { method: "POST", body: form, redirect: "manual", headers: { "user-agent": UA, cookie: cookieHeader(jar),
    accept: "application/json, text/javascript, */*; q=0.01", "x-requested-with": "XMLHttpRequest", "x-csrf-token": token,
    referer, origin: new URL(base).origin } });
  store(jar, res);
  const loc = res.headers.get("location") ?? "";
  if (res.status >= 300 && res.status < 400 && /\/login(\?|$)/.test(new URL(loc, url).pathname)) throw new SessionExpired();
  const body = await res.text();
  return { status: res.status, body };
}
