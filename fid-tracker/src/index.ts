import { all, one, run } from "./db";
import { ISMM_STATUSES } from "./parsers";
import * as S from "./services";
import { clearCookie, makeSession, passwordOk, readSession, sessionCookie } from "./auth";
import { placeText, searchWords, searchable, wordsWhere } from "./search";
import { ismmTest, ismmFaultRows, ismmFaultText, withSession } from "./ismm";
import { closeInfo, closeStep } from "./ismmClose";
import { ismmStage, queueRefreshFor, reconcileFromIndex, refreshStep, scanToday, lastTodayScan, syncIsmm, trackIsmmFault } from "./ismmSync";
import * as R from "./reminders";
import { isRunMinute } from "./reminders";
import * as SR from "./shiftReport";
import { indexRows, statusLabel } from "./ismmIndex";
import { VIEW_MSG, viewAllowed, viewEmpty, viewerResponse } from "./viewer";
import { alertsState, pushAll, pushIfNew } from "./push";
// Bundled files (wrangler rules: .html/.js/.webmanifest as text, .png as data)
// @ts-ignore
import PAGE from "../public/index.html";
// @ts-ignore
import LOGIN from "../public/login.html";
// @ts-ignore
import SHARE from "../public/share.html";
// @ts-ignore
import SW from "../public/sw.txt";
import { lowReport, type LowScope, type LowItem, type LowUse } from "./storeLow";
import { lookupCode, identifyPhoto } from "./storeLookup";
import { planImport, IMPORT_MAX_ROWS, type ImportMode, type StoreItem } from "./storeImport";
// @ts-ignore
import SCAN_JS from "../public/scan.txt"; // barcode decoder for the Store scanner, built from web/scan.js (npm run build:scan)
// @ts-ignore
import EXPORT_JS from "../public/export.txt"; // Excel + PDF maker, built from web/export.js (npm run build:export) // service worker source, bundled as text (a .js import would be bundled as code)
// @ts-ignore
import EXCELJS from "../public/exceljs.txt"; // ExcelJS 4.4.0 (MIT) browser build, loaded by /export.js only when an Excel file is made
// @ts-ignore
import MANIFEST from "../public/manifest.webmanifest";
// @ts-ignore
import ICON192 from "../public/icon-192.png";
// @ts-ignore
import ICON512 from "../public/icon-512.png";
import { slaStatus, slaKey } from "./sla";
import { fmtLocal, fromLocal, localParts, minutesBetween, nowIso, setOffset, shiftFor, shiftWindow, type Shift } from "./time";

type Env = S.Env;
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const err = (msg: string, status = 400) => json({ detail: msg }, status);
const clean = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "") || null;

const loginOff = (env: Env) => env.LOGIN_REQUIRED === "off";
const viewMode = (env: Env) => env.LOGIN_REQUIRED === "view"; // visitors browse, the team signs in to make changes (src/viewer.ts)
const VISITOR = "Visitor";

/** Name shown in the fault history. With login off it is the name the device chose (just a label, not a check). */
function deviceName(req: Request): string {
  let n = req.headers.get("x-user-name") ?? "";
  try { n = decodeURIComponent(n); } catch { n = ""; }
  n = n.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 40);
  return n || "Team";
}

async function sessionUser(req: Request, env: Env): Promise<string | null> {
  if (env.APP_PASSWORD) { const u = await readSession(req.headers.get("cookie"), env.APP_PASSWORD); if (u) return u; }
  if (loginOff(env)) return deviceName(req); // open by direct link (owner, 2026-12-08)
  if (viewMode(env)) return null; // no session = visitor, handled in handle()
  if (!env.APP_PASSWORD) return env.ALLOW_NO_AUTH === "1" ? "local" : null; // fail closed in production
  return null;
}

const PUBLIC_FILES: Record<string, [unknown, string]> = {
  "/sw.js": [SW, "text/javascript"],
  "/export.js": [EXPORT_JS, "text/javascript"],
  "/xlsxw.js": [EXCELJS, "text/javascript"],
  "/scan.js": [SCAN_JS, "text/javascript"],
  "/manifest.webmanifest": [MANIFEST, "application/manifest+json"],
  "/icon-192.png": [ICON192, "image/png"],
  "/icon-512.png": [ICON512, "image/png"],
};
/** Site version: a hash of the page, scripts and service worker, so every deploy that changes them gets a new one.
 *  The page carries it (__APP_VERSION__) and the ⟳ button compares it with /api/version to load updates. */
let APP_VERSION = "";
function appVersion(): string {
  if (APP_VERSION) return APP_VERSION;
  let h = 0x811c9dc5;
  for (const part of [PAGE, EXPORT_JS, SCAN_JS, SW, SHARE] as string[])
    for (let i = 0; i < part.length; i++) { h ^= part.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (APP_VERSION = (h >>> 0).toString(36));
}
let PAGE_V = "";
const pageHtml = () => PAGE_V ||= (PAGE as string).replaceAll("__APP_VERSION__", appVersion());
const html = (body: string, extra: Record<string, string> = {}) =>
  new Response(body, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...extra } });

/** "2026-12-10T18:00" (local, from a datetime-local input) or ISO with offset -> UTC ISO. */
function parseInputDate(v: unknown): string | null {
  if (!v || typeof v !== "string") return null;
  if (/[zZ]|[+-]\d{2}:?\d{2}$/.test(v)) return new Date(v).toISOString();
  const m = v.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
  return m ? fromLocal(+m[1], +m[2], +m[3], +m[4], +m[5]) : null;
}

/** Exact FID search: re-read that one fault's current ISMM status (e.g. cancelled since it was last indexed).
 * One small read-only ISMM request (a 3-day window around its created date), at most once per 10 min per FID. */
async function refreshOneFromIsmm(env: Env, digits: string) {
  if (env.ISMM_SYNC === "off" || !env.ISMM_EMAIL) return;
  const x = await one<any>(env.DB, "SELECT ismm_id, fault_number, site_fault_number, created_at, seen_at FROM ismm_faults WHERE fault_number=? OR site_fault_number LIKE ? ORDER BY (fault_number=?) DESC LIMIT 1",
    `FID${digits}`, `%FID${digits}`, `FID${digits}`);
  if (!x?.created_at || (x.seen_at && Date.now() - Date.parse(x.seen_at) < 10 * 60e3)) return;
  const local = (d: number) => new Date(Date.parse(x.created_at) + 8 * 3600e3 + d * 86400e3).toISOString().slice(0, 10);
  try {
    await withSession(env, async (jar, base) => {
      const page = await ismmFaultRows(env, jar, base, 0, 100, 7, undefined, "", { sd: local(-1), ed: local(1) });
      const rows = page.rows.filter((r) => Number(r.id) === Number(x.ismm_id));
      if (rows.length) await indexRows(env, rows);
    });
    const row = await one<any>(env.DB, "SELECT status_code, cancel_flag, work_completed_at FROM ismm_faults WHERE ismm_id=?", x.ismm_id);
    const f = await one<S.Fault>(env.DB, "SELECT * FROM faults WHERE fault_number=?", x.fault_number);
    const st = row ? ismmStage(row.status_code, row.cancel_flag) : null;
    if (f && S.isLive(f) && st && (f.ismm_status ?? "") !== st)
      await S.setIsmmStatus(env, f, st, "search", undefined, st === "Work Completed" ? row.work_completed_at : null);
  } catch (e) { console.log(`search refresh FID${digits}: ${(e as Error).message}`); }
}

/** FID search: tracked faults (open or closed) + the ISMM index. By any part of the number (FID107600, MHA-ICA1-FID14511),
 * or by place, trade and words in any order (src/search.ts); `trade` limits a word search to one ISMM trade. Open FIDs first. */
async function searchFaults(env: Env, q: string, trade = "") {
  q = q.trim().slice(0, 80); trade = trade.trim().slice(0, 60);
  const digits = q.replace(/^.*?fid\s*(?:number:?)?\s*/i, "").replace(/\D/g, "");
  const numeric = /^\s*(mha-ica1-)?\s*(fid)?\s*[-:]?\s*\d+\s*$/i.test(q) && digits.length >= 2;
  const words = numeric ? [] : searchWords(q);
  if (!numeric && !trade && (q.length < 2 || !words.length)) return { query: q, results: [], total: 0 };
  const like = `%${digits.slice(0, 20)}%`, MAX = 60;
  if (numeric && digits.length >= 4) await refreshOneFromIsmm(env, digits);
  const now = nowIso();
  const DONE_IX = "(COALESCE(i.status_code,'') IN ('work_completed','user_acknowledged','cancelled','canceled','closed','cancel_fault_approved') OR COALESCE(i.cancel_flag,'') LIKE 'approv%')";
  const hay = (alias: string, cols: string[]) => searchable(cols.map((c) => (c.includes(".") ? c : `${alias}.${c}`)));
  const tw = wordsWhere("hay", words);
  const byTrade = trade ? " AND trade = ?" : "", targs = trade ? [...tw.args, trade] : tw.args;
  const tracked = numeric
    ? await all<any>(env.DB, "SELECT *, COUNT(*) OVER () AS n_all FROM faults WHERE fault_number LIKE ? OR site_fault_number LIKE ? ORDER BY created_at DESC LIMIT 30", like, like)
    : await all<any>(env.DB, `SELECT *, COUNT(*) OVER () AS n_all FROM (SELECT f.*, ${hay("f", ["location", "location_remarks", "trade", "category", "fault_type", "description", "contractor", "handover_note", "i.location"])} AS hay
        FROM faults f LEFT JOIN ismm_faults i ON i.fault_number = f.fault_number) WHERE ${tw.sql}${byTrade}
        ORDER BY CASE closure_status WHEN 'CLOSED' THEN 2 WHEN 'UNTRACKED' THEN 1 ELSE 0 END, created_at DESC LIMIT ${MAX}`, ...targs);
  // ISMM history: only FIDs the tracker does not have, so a tracked FID never shows as "Not tracked"
  const idx = numeric
    ? await all<any>(env.DB, "SELECT i.*, COUNT(*) OVER () AS n_all FROM ismm_faults i WHERE (i.fault_number LIKE ? OR i.site_fault_number LIKE ?) AND NOT EXISTS (SELECT 1 FROM faults f WHERE f.fault_number = i.fault_number) ORDER BY i.created_at DESC LIMIT 40", like, like)
    : await all<any>(env.DB, `SELECT *, COUNT(*) OVER () AS n_all FROM (SELECT i.*, ${DONE_IX} AS done, ${hay("i", ["location", "trade", "category", "fault_type", "description"])} AS hay
        FROM ismm_faults i WHERE NOT EXISTS (SELECT 1 FROM faults f WHERE f.fault_number = i.fault_number)) WHERE ${tw.sql}${byTrade}
        ORDER BY done, created_at DESC LIMIT ${MAX}`, ...targs);
  const exact = (a: string | null | undefined) => !!a && numeric && (a.endsWith(`FID${digits}`) || a === `FID${digits}`);
  const finished = (st: string | null) => ["Work Completed", "Closed", "Cancelled"].includes(st ?? "");
  const results = [
    ...tracked.map((f) => { const o = faultOut(f, now); return { kind: "tracked", id: f.id, ismm_id: f.ismm_id, fault_number: f.fault_number, site_fault_number: f.site_fault_number,
      ismm_status: f.ismm_status || "-", tracker: f.closure_status === S.UNTRACKED ? "Not tracked" : f.closure_status === "CLOSED" ? `Closed (${o.sla_status})` : `${o.sla_status.replace("_", " ")} · ${f.work_status}`,
      sla_status: o.sla_status, priority: f.priority, location: placeText(f.location, f.location_remarks), trade: f.trade || null, category: f.category || null, description: f.description, created_at: f.created_at,
      contractor: f.contractor ?? null, handover_note: f.handover_note ?? null,
      rank: f.closure_status === "CLOSED" || finished(f.ismm_status) ? 2 : f.closure_status === S.UNTRACKED ? 1 : 0,
      exact: exact(f.fault_number) || exact(f.site_fault_number) }; }),
    ...idx.map((x) => ({ kind: "ismm", id: null, ismm_id: x.ismm_id, fault_number: x.fault_number, site_fault_number: x.site_fault_number,
      ismm_status: statusLabel(x.status_code, x.cancel_flag), tracker: "Not tracked", sla_status: null, priority: x.priority, location: placeText(x.location), trade: x.trade || null, category: x.category || null, description: x.description,
      created_at: x.created_at, rank: finished(ismmStage(x.status_code, x.cancel_flag)) ? 2 : 1, exact: exact(x.fault_number) || exact(x.site_fault_number) })),
  ].sort((a, b) => Number(b.exact) - Number(a.exact) || (numeric ? 0 : a.rank - b.rank || String(b.created_at).localeCompare(String(a.created_at)))).slice(0, numeric ? 40 : MAX);
  const total = (tracked[0]?.n_all ?? 0) + (idx[0]?.n_all ?? 0);
  // an ISMM Fault Number (6+ digits) we have never seen: look it up live
  if (numeric && digits.length >= 6 && !results.some((x) => x.exact)) results.unshift({ kind: "lookup", id: null, ismm_id: Number(digits), fault_number: `FID${digits}`,
    site_fault_number: null, ismm_status: "?", tracker: "Look up in ISMM", sla_status: null, priority: null, location: null, trade: null, category: null, description: null, created_at: null, rank: 0, exact: true });
  const last = await one<{ value: string }>(env.DB, "SELECT value FROM settings WHERE key='ismm_backfill_until'");
  return { query: q, trade, words: !numeric, results, total, index_from: last?.value ?? null };
}

/** Latest alerts, with the fault's current contractor. ?contractor=DS filters by it; "-" = alerts with no contractor
 * (general alerts and faults without one). */
async function notifications(env: Env, url: URL) {
  const limit = Math.min(Number(url.searchParams.get("limit")) || 50, 200);
  const con = (url.searchParams.get("contractor") ?? "").trim();
  const base = "SELECT n.*, f.contractor FROM notifications n LEFT JOIN faults f ON f.id = n.fault_id";
  if (!con) return all(env.DB, `${base} ORDER BY n.id DESC LIMIT ?`, limit);
  if (con === "-") return all(env.DB, `${base} WHERE COALESCE(f.contractor,'') = '' ORDER BY n.id DESC LIMIT ?`, limit);
  return all(env.DB, `${base} WHERE upper(f.contractor) = upper(?) ORDER BY n.id DESC LIMIT ?`, con, limit);
}

function faultOut(f: S.Fault, now: string) {
  return {
    ...f, priority_needs_review: !!f.priority_needs_review, critical: slaKey(f.priority, f.priority_raw) === "CRITICAL", last_report: f.last_report ? JSON.parse(f.last_report) : null,
    seconds_left: Math.round(minutesBetween(now, f.active_deadline) * 60), sla_status: slaStatus(f as any, now),
  };
}

async function faultDetail(env: Env, f: S.Fault) {
  const now = nowIso();
  return {
    ...faultOut(f, now),
    closing_text: S.closingText(f),
    timeline: await all(env.DB, "SELECT at, source, kind, text, actor FROM fault_events WHERE fault_id=? ORDER BY at, id", f.id),
    eots: await all(env.DB, "SELECT * FROM eot_requests WHERE fault_id=? ORDER BY id", f.id),
    media: await all(env.DB, "SELECT id, kind, filename, size, uploaded_at FROM media WHERE fault_id=? ORDER BY id", f.id),
  };
}


// Manual fault tracker (owner 2026-12-08)
const MANUAL_START = ["Pending", "EOT", "Done, not closed", "Needs review"];
const MANUAL_DONE = ["Work completed", "Cancelled", "Closed"];
const MANUAL_ALL = [...MANUAL_START, "Work started", ...MANUAL_DONE];
/** "14527", "fid 14527", "MHA-ICA1-FID14527" -> "FID14527" */
function manualFid(v: unknown): string | null {
  const t = String(v ?? "").toUpperCase();
  const d = (t.includes("FID") ? t.split("FID").pop()! : t).replace(/\D/g, "");
  return d && d.length <= 9 ? `FID${Number(d)}` : null;
}
/** Adds what ISMM and the main tracker know about the FID (read only). */
/** Close-FID PIN (owner 2026-12-14): a Cloudflare secret the owner sets. 5 wrong tries lock it for 15 minutes. Returns an error or null. */
async function closePin(env: Env, pin: string): Promise<string | null> {
  if (!env.CLOSE_PIN) return "Closing FIDs in ISMM is switched off until the owner sets a PIN (CLOSE_PIN secret in Cloudflare).";
  const st = JSON.parse((await one<{ value: string }>(env.DB, "SELECT value FROM settings WHERE key='close_pin_fail'"))?.value ?? '{"n":0,"until":0}');
  if (Date.now() < st.until) return `Too many wrong PINs. Try again after ${new Date(st.until).toLocaleTimeString("en-SG", { timeZone: "Asia/Singapore", hour: "2-digit", minute: "2-digit" })}.`;
  const a = new TextEncoder().encode(pin), b = new TextEncoder().encode(env.CLOSE_PIN);
  let diff = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  const n = diff ? st.n + 1 : 0;
  await run(env.DB, "INSERT INTO settings (key, value) VALUES ('close_pin_fail', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
    JSON.stringify({ n: n >= 5 ? 0 : n, until: n >= 5 ? Date.now() + 15 * 60e3 : 0 }));
  return diff ? (n >= 5 ? "Wrong PIN 5 times: locked for 15 minutes." : "Wrong PIN.") : null;
}

// The sign-in page is public: 10 wrong passwords from one address within 15 minutes lock that address for the rest of them.
const LOGIN_WINDOW = 15 * 60e3;
async function loginFails(env: Env): Promise<Record<string, { n: number; at: number }>> {
  const m = JSON.parse((await one<{ value: string }>(env.DB, "SELECT value FROM settings WHERE key='login_fails'"))?.value ?? "{}");
  for (const k of Object.keys(m)) if (Date.now() - m[k].at > LOGIN_WINDOW) delete m[k];
  return m;
}
const loginLocked = async (env: Env, ip: string) => ((await loginFails(env))[ip]?.n ?? 0) >= 10;
async function loginFail(env: Env, ip: string) {
  const m = await loginFails(env); m[ip] = { n: (m[ip]?.n ?? 0) + 1, at: m[ip]?.at ?? Date.now() };
  await run(env.DB, "INSERT INTO settings (key, value) VALUES ('login_fails', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", JSON.stringify(m));
}

async function manualInfo(db: D1Database, x: any) {
  const n = x.fid.replace(/\D/g, "");
  const ix = await one<any>(db, "SELECT site_fault_number, status_code, cancel_flag, location, trade, category, fault_type, description, created_at FROM ismm_faults WHERE site_fault_number LIKE ? ORDER BY created_at DESC LIMIT 1", `%-FID${n}`);
  const f = await one<any>(db, "SELECT id, closure_status FROM faults WHERE site_fault_number LIKE ? ORDER BY id DESC LIMIT 1", `%-FID${n}`);
  return { ...x, ismm: ix ? { site: ix.site_fault_number, status: statusLabel(ix.status_code, ix.cancel_flag), location: ix.location, trade: ix.trade, category: ix.category, fault_type: ix.fault_type, raised: ix.created_at } : null,
    not_ours: S.approvalExcluded({ trade: ix?.trade, category: ix?.category, fault_type: ix?.fault_type, description: ix?.description, text: [x.item, x.note, x.report_note].filter(Boolean).join(" ") }),
    tracker_id: f?.id ?? null, tracker_status: f?.closure_status ?? null,
    // owner 2026-12-18: a completed FID leaves the Pending approval list (ISMM Work Completed / Closed / Cancelled, or the
    // tracker has it done: closed, or "Done, not closed")
    completed: ["Work Completed", "Closed", "Cancelled"].includes(ismmStage(ix?.status_code, ix?.cancel_flag) ?? "") || f?.closure_status === "CLOSED" || f?.closure_status === "READY" };
}

/** Live check of one FID in ISMM (read only). Known FIDs are re-read if the copy is older than 10 minutes; unknown ones
 * trigger a read of the last 7 days (new faults since the last sync). Returns the ISMM row or why it couldn't check. */
async function ismmVerify(env: Env, n: string): Promise<{ row: any | null; error: string | null }> {
  const find = () => one<any>(env.DB, "SELECT * FROM ismm_faults WHERE site_fault_number LIKE ? ORDER BY created_at DESC LIMIT 1", `%-FID${n}`);
  const ismmOn = env.ISMM_SYNC !== "off" && !!env.ISMM_EMAIL;
  let row = await find();
  if (row) { if (ismmOn) await refreshOneFromIsmm(env, n); return { row: (await find()) ?? row, error: null }; }
  if (!ismmOn) return { row: null, error: "The ISMM connection is off, so the FID can't be checked." };
  try {
    await withSession(env, async (jar, base) => {
      for (let start = 0; start < 300; start += 100) {
        if (start) await new Promise((res) => setTimeout(res, 1500));
        const page = await ismmFaultRows(env, jar, base, start, 100, 7);
        await indexRows(env, page.rows);
        if (start + 100 >= page.total || !page.rows.length) break;
      }
    });
  } catch (e) { return { row: null, error: `Could not reach ISMM: ${(e as Error).message.slice(0, 120)}` }; }
  row = await find();
  return { row, error: null };
}
/** Where the status picked in the manual tracker contradicts ISMM. Empty = no contradiction. */
function manualConflicts(status: string, row: any): string[] {
  const stage = ismmStage(row.status_code, row.cancel_flag), label = statusLabel(row.status_code, row.cancel_flag);
  const done = stage === "Work Completed" || stage === "Closed";
  const when = row.work_completed_at ? ` on ${fmtLocal(row.work_completed_at)}` : "";
  const out: string[] = [];
  if (stage === "Cancelled" && status !== "Cancelled") out.push(`It is Cancelled in ISMM, but you picked "${status}".`);
  if (done && ["Pending", "EOT", "Work started"].includes(status)) out.push(`It is already Work Completed in ISMM${when}, but you picked "${status}".`);
  if (["Done, not closed", "Work completed", "Closed"].includes(status) && !done && stage !== "Cancelled") out.push(`You picked "${status}", but ISMM still shows it as ${label} (not completed).`);
  if (status === "Cancelled" && stage !== "Cancelled") out.push(`You picked "Cancelled", but it is not cancelled in ISMM (ISMM: ${label}).`);
  return out;
}
const ismmBrief = (row: any) => ({ site: row.site_fault_number, status: statusLabel(row.status_code, row.cancel_flag), location: row.location,
  trade: row.trade, fault_type: row.fault_type, raised: row.created_at, completed: row.work_completed_at });

// ---- Overview page (owner 2026-12-08): every tracking result in one place + the growth points bar ----
/** Singapore date (YYYY-MM-DD) of an ISO time. */
const sgDate = (iso: string) => new Date(Date.parse(iso) + 8 * 3600e3).toISOString().slice(0, 10);
/** Growth points 0-100: jobs completed in the last 30 days against jobs overdue right now. More completions raise
 * it, more overdue jobs lower it. Both zero = 100. */
/** last ISMM update for the home page: when, ok or the error, and the next run (checks run when UTC minute % every == 2) */
async function ismmLast(db: D1Database, env: Env) {
  const every = S.ismmEvery(env), on = env.ISMM_SYNC !== "off" && !!env.ISMM_EMAIL;
  const v = await one<{ value: string }>(db, "SELECT value FROM settings WHERE key='ismm_last_sync'");
  const l = v ? JSON.parse(v.value) : null, nowMin = Math.floor(Date.now() / 60e3);
  const next = every ? new Date(((Math.floor((nowMin - 2) / every) + 1) * every + 2) * 60e3).toISOString() : null;
  return { on, every_min: every, next_at: on && every ? next : null, last: l ? { at: l.at, ok: !!l.ok, error: l.ok ? null : String(l.error ?? "").slice(0, 160),
    seen: l.seen ?? null, created: l.created?.length ?? 0, status_changes: l.status_changes?.length ?? 0 } : null };
}
const growthPoints = (completed: number, overdue: number) => completed + overdue ? Math.round(100 * completed / (completed + overdue)) : 100;
async function overviewData(env: Env) {
  const db = env.DB, now = nowIso(), nowMs = Date.parse(now);
  const open: any[] = (await all<S.Fault>(db, `SELECT * FROM faults WHERE ${S.LIVE_SQL}`)).map((f) => faultOut(f, now));
  const since60 = new Date(nowMs - 60 * 86400e3).toISOString();
  // completed = closed in ISMM as Work Completed / Closed; cancellations are counted apart (not a completed job)
  const closedAll = await all<any>(db, "SELECT contractor, priority, trade, created_at, closed_at, active_deadline, ismm_status FROM faults WHERE closure_status='CLOSED' AND closed_at >= ?", since60);
  const closed = closedAll.filter((c) => c.ismm_status !== "Cancelled");
  const cancelled30 = closedAll.filter((c) => c.ismm_status === "Cancelled" && c.closed_at >= new Date(nowMs - 30 * 86400e3).toISOString()).length;
  const ago = (d: number) => new Date(nowMs - d * 86400e3).toISOString();
  const today = sgDate(now), todayStart = fromLocal(...(today.split("-").map(Number) as [number, number, number]));
  const inWin = (c: any, from: string) => c.closed_at >= from;
  const met = (c: any) => c.closed_at <= c.active_deadline;
  const done = (from: string) => { const x = closed.filter((c) => inWin(c, from)); return { n: x.length, met: x.filter(met).length, late: x.filter((c) => !met(c)).length }; };
  const overdue = open.filter((f) => f.sla_status === "OVERDUE");
  const c30 = done(ago(30));
  const points = growthPoints(c30.n, overdue.length);
  // previous 30 days' completions, for a "last month" comparison of the completed side
  const prev30 = closed.filter((c) => c.closed_at >= ago(60) && c.closed_at < ago(30)).length;
  // daily history of the points (one value per Singapore day, kept 90 days)
  const hk = await one<{ value: string }>(db, "SELECT value FROM settings WHERE key='growth_history'");
  const hist: Record<string, number> = hk ? JSON.parse(hk.value) : {};
  hist[today] = points;
  const keep = Object.keys(hist).sort().slice(-90), hist2: Record<string, number> = {}; for (const k of keep) hist2[k] = hist[k];
  await run(db, "INSERT INTO settings (key, value) VALUES ('growth_history', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", JSON.stringify(hist2));
  const days = Object.keys(hist2).sort(), yesterday = days.filter((d) => d < today).pop();
  // per contractor
  const cons: Record<string, any> = {};
  const C = (k: string | null) => (cons[k || "No contractor"] ??= { name: k || "No contractor", open: 0, overdue: 0, due_soon: 0, on_track: 0, eot: 0, done30: 0, met30: 0 });
  for (const f of open) { const c = C(f.contractor); c.open++; c[f.sla_status === "OVERDUE" ? "overdue" : f.sla_status === "DUE_SOON" ? "due_soon" : "on_track"]++;
    if (f.eot_status === "REQUESTED" || f.eot_status === "APPROVED") c.eot++; }
  for (const x of closed.filter((c) => inWin(c, ago(30)))) { const c = C(x.contractor); c.done30++; if (met(x)) c.met30++; }
  const contractors = Object.values(cons).map((c: any) => ({ ...c, points: growthPoints(c.done30, c.overdue) })).sort((a: any, b: any) => b.open + b.done30 - (a.open + a.done30));
  // last 14 days: raised vs completed (on time / late)
  const raisedRows = await all<any>(db, "SELECT created_at FROM faults WHERE closure_status != 'UNTRACKED' AND created_at >= ?", ago(15));
  const daily = [];
  for (let i = 13; i >= 0; i--) {
    const d = sgDate(new Date(nowMs - i * 86400e3).toISOString());
    const cd = closed.filter((c) => sgDate(c.closed_at) === d);
    daily.push({ date: d, raised: raisedRows.filter((r) => sgDate(r.created_at) === d).length, done_met: cd.filter(met).length, done_late: cd.filter((c) => !met(c)).length });
  }
  // how long the overdue jobs are past their deadline
  const ageB = [["Under 1 day", 1], ["1-3 days", 3], ["3-7 days", 7], ["1-4 weeks", 30], ["Over a month", Infinity]] as const;
  const ages = ageB.map(([label]) => ({ label, n: 0 }));
  for (const f of overdue) { const d = (nowMs - Date.parse(f.active_deadline)) / 86400e3; ages[ageB.findIndex(([, max]) => d < max)].n++; }
  const by = (key: "priority" | "trade") => { const m: Record<string, { name: string; open: number; overdue: number }> = {};
    for (const f of open) { const k = (f as any)[key] || "-"; m[k] ??= { name: k, open: 0, overdue: 0 }; m[k].open++; if (f.sla_status === "OVERDUE") m[k].overdue++; }
    return Object.values(m).sort((a, b) => b.open - a.open); };
  const manual = await all<any>(db, "SELECT status, COUNT(*) n FROM manual_faults GROUP BY status");
  const sr = await one<any>(db, "SELECT id, shift_date, shift, submitted_by, submitted_at, checked FROM shift_reports ORDER BY id DESC LIMIT 1");
  const src = sr ? JSON.parse(sr.checked ?? "{}").counts ?? {} : null;
  const oldest = overdue.slice().sort((a, b) => a.active_deadline.localeCompare(b.active_deadline)).slice(0, 5)
    .map((f) => ({ id: f.id, fid: f.site_fault_number || f.fault_number, contractor: f.contractor, location: f.location_remarks || f.location, deadline: f.active_deadline, priority: f.priority }));
  return {
    now, today,
    points: { value: points, completed30: c30.n, overdue: overdue.length, yesterday: yesterday ? hist2[yesterday] : null, history: days.map((d) => ({ date: d, points: hist2[d] })), prev30 },
    open: { total: open.length, overdue: overdue.length, due_soon: open.filter((f) => f.sla_status === "DUE_SOON").length, on_track: open.filter((f) => f.sla_status === "ON_TRACK").length,
      urgent: open.filter((f) => f.priority === "URGENT").length, eot: open.filter((f) => f.eot_status === "REQUESTED" || f.eot_status === "APPROVED").length,
      ready: open.filter((f) => f.closure_status === "READY").length },
    completed: { today: done(todayStart), week: done(ago(7)), month: c30, cancelled30 },
    contractors, daily, ages, priority: by("priority"), trades: by("trade").slice(0, 8), oldest,
    manual: manual.reduce((o: any, r: any) => (o[r.status] = r.n, o), {}),
    approvals: await (async () => { // pending approval for replacement (owner 2026-12-12)
      const rows = await replList(db), by: Record<string, number> = {};
      for (const x of rows) by[x.stage] = (by[x.stage] ?? 0) + 1;
      const pend = rows.filter((x) => REPL_OPEN.includes(x.stage)), q = pend.map((x) => x.waiting_days).filter((v) => v !== null && v !== undefined) as number[];
      const oldest = pend.filter((x) => x.waiting_days !== null).sort((a, b) => b.waiting_days - a.waiting_days)[0];
      return { pending: pend.length, approved: by[REPL_APPROVED] ?? 0, by_stage: by, stages: REPL_ALL,
        quoted_over_30: q.filter((v) => v > 30).length, oldest_quote_days: q.length ? Math.max(...q) : null,
        avg_wait_days: q.length ? Math.round(q.reduce((a, b) => a + b, 0) / q.length) : null, oldest_fid: oldest?.fid ?? null,
        waits: pend.map((x) => ({ fid: x.fid, days: x.waiting_days, from: x.waiting_from })).sort((a, b) => (b.days ?? -1) - (a.days ?? -1)),
        warnings: pend.filter((x) => /Cancelled|Work Completed|Closed/i.test(x.ismm?.status ?? "")).length };
    })(),
    shift_report: sr ? { id: sr.id, date: sr.shift_date, shift: sr.shift, by: sr.submitted_by, at: sr.submitted_at, fids: src.fids ?? 0, problems: (src.errors ?? 0) + (src.warnings ?? 0) } : null,
  };
}

// ---- Export (owner 2026-12-08): FID list / report by job status, made into Excel or PDF in the browser ----
const EXPORT_GROUPS = ["OPEN", "OVERDUE", "DUE_SOON", "ON_TRACK", "URGENT", "EOT", "READY", "COMPLETED", "CANCELLED", "UNTRACKED"];
function trackerState(f: any): string {
  if (f.closure_status === S.UNTRACKED) return "Not tracked";
  if (f.closure_status === "CLOSED") return f.ismm_status === "Cancelled" ? "Cancelled" : f.sla_status === "MET" ? "Completed on time" : "Completed late";
  if (f.closure_status === "READY") return "Done in ISMM, not closed";
  return f.sla_status === "OVERDUE" ? "Overdue" : f.sla_status === "DUE_SOON" ? "Due soon" : "On track";
}
function exportMatch(f: any, g: string): boolean {
  const live = f.closure_status !== "CLOSED" && f.closure_status !== S.UNTRACKED;
  switch (g) {
    case "OPEN": return live;
    case "OVERDUE": case "DUE_SOON": case "ON_TRACK": return live && f.sla_status === g;
    case "URGENT": return live && f.priority === "URGENT";
    case "EOT": return live && (f.eot_status === "REQUESTED" || f.eot_status === "APPROVED");
    case "READY": return f.closure_status === "READY";
    case "COMPLETED": return f.closure_status === "CLOSED" && f.ismm_status !== "Cancelled";
    case "CANCELLED": return f.closure_status === "CLOSED" && f.ismm_status === "Cancelled";
    case "UNTRACKED": return f.closure_status === S.UNTRACKED;
  }
  return false;
}
async function exportData(env: Env, url: URL) {
  const db = env.DB, now = nowIso(), q = url.searchParams;
  const groups = (q.get("st") ?? "").split(",").filter((g) => EXPORT_GROUPS.includes(g));
  const mst = (q.get("mst") ?? "").split(",").filter((x) => MANUAL_ALL.includes(x));
  const ast = (q.get("ast") ?? "").split(",").filter((x) => REPL_ALL.includes(x));
  const con = (q.get("contractor") ?? "").trim(), from = q.get("from") ?? "", to = q.get("to") ?? "";
  const conOk = (c: string | null) => !con || (con === "-" ? !(c ?? "").trim() : (c ?? "").trim().toUpperCase() === con.toUpperCase());
  const dayOk = (iso: string | null) => { if (!iso) return !from && !to; const d = sgDate(iso); return (!from || d >= from) && (!to || d <= to); };
  const all_ = groups.length ? (await all<S.Fault>(db, "SELECT * FROM faults")).map((f) => faultOut(f, now) as any) : [];
  const faults = all_.filter((f) => groups.some((g) => exportMatch(f, g)) && conOk(f.contractor) && dayOk(f.created_at))
    .sort((a, b) => { const la = a.closure_status === "CLOSED" || a.closure_status === S.UNTRACKED, lb = b.closure_status === "CLOSED" || b.closure_status === S.UNTRACKED;
      return la !== lb ? (la ? 1 : -1) : la ? String(b.closed_at ?? b.created_at).localeCompare(String(a.closed_at ?? a.created_at)) : a.active_deadline.localeCompare(b.active_deadline); })
    .map((f) => ({ fid: f.site_fault_number || f.fault_number, ismm_no: f.fault_number, state: trackerState(f), priority: f.priority, trade: f.trade, fault_type: f.fault_type || f.category,
      location: f.location_remarks || f.location, description: f.description, contractor: f.contractor, raised: f.created_at, deadline: f.active_deadline,
      left_min: f.closure_status === "CLOSED" || f.closure_status === S.UNTRACKED ? null : Math.round(f.seconds_left / 60),
      ismm_status: f.ismm_status, work_status: f.work_status, eot: f.eot_status, closed_at: f.closed_at, note: f.handover_note }));
  const manualRows = mst.length ? await all<any>(db, "SELECT * FROM manual_faults ORDER BY updated_at DESC") : [];
  const manual = [];
  for (const x of manualRows.filter((m) => mst.includes(m.status) && conOk(m.contractor) && dayOk(m.created_at))) {
    const i = await manualInfo(db, x);
    manual.push({ fid: x.fid, status: x.status, contractor: x.contractor, note: x.note, ismm_status: i.ismm?.status ?? "Not in ISMM", location: i.ismm?.location ?? null,
      added: x.created_at, added_by: x.created_by, updated: x.updated_at, updated_by: x.updated_by });
  }
  // pending approval for replacement (owner 2026-12-11): contractor filter applies, the raised dates don't
  const approvals = ast.length ? (await replList(db)).filter((x) => ast.includes(x.stage) && conOk(x.contractor))
    .sort((a, b) => String(b.waiting_since || b.created_at || "").slice(0, 10).localeCompare(String(a.waiting_since || a.created_at || "").slice(0, 10))
      || Number(b.fid.replace(/\D/g, "")) - Number(a.fid.replace(/\D/g, ""))) // newest to older, then latest FID
    .map((x) => ({ fid: x.fid, stage: x.stage, item: x.item ?? null, contractor: x.contractor ?? null, note: x.note ?? null,
      report_note: x.report_note ?? x.latest_report?.report_note ?? null, quote_date: x.quote_date ?? null, waiting_days: x.waiting_days, waiting_from: x.waiting_from, waiting_since: x.waiting_since,
      ismm_status: x.ismm?.status ?? "Not in ISMM", location: x.ismm?.location ?? null,
      source: x.source === "manual" ? `Added by ${x.created_by ?? "-"}` : x.report?.form ? "Technician report" : `Shift tech report ${x.report?.date ?? ""} ${(x.report?.shift ?? "").toLowerCase()}`.trim(),
      updated: x.updated_at ?? x.report?.at ?? null, also_completed: !!x.also_completed })) : [];
  return { generated: now, filters: { groups, manual_statuses: mst, approval_stages: ast, contractor: con || null, from: from || null, to: to || null }, faults, manual, approvals,
    summary: q.get("report") === "1" ? await overviewData(env) : null };
}

// ---- Pending approval for replacement (owner 2026-12-11): from the shift tech reports + added by hand ----
const REPL_OPEN = ["Need replacement", "Pending quotation", "Pending PO / approval"];
const REPL_APPROVED = "Approved / PO received";
const REPL_DONE = ["Replaced", "Rejected", "Cancelled"];
const REPL_ALL = [...REPL_OPEN, REPL_APPROVED, ...REPL_DONE];
/** Which approval stage a technician's note describes, or null when it isn't about a replacement / approval. */
function replStage(note: string): string | null {
  const t = note.toLowerCase();
  const waitingApproval = /(?:pending|waiting|await\w*)\s+(?:for\s+)?(?:the\s+)?(?:smm\s+|client\s+|ica\s+|po\s+)?(?:po\b|approv)/.test(t);
  if ((/\bpo\s+(?:received|issued|approved)|\bunder\s+po\b|\bapproved\b/.test(t)) && !waitingApproval) return REPL_APPROVED;
  if (/pending\s+(?:for\s+)?quot|quot\w*\s+(?:pending|not\s+(?:yet\s+)?submitted)|need\s+(?:a\s+)?quot|to\s+submit\s+quot/.test(t)) return "Pending quotation";
  // "pending for smm approval", "need approval from SMM", "QP report sent to SMM, waiting for QP recommendation"… (owner 2026-12-12)
  if (waitingApproval || /quot\w*\s+submitted|\bpending\s+po\b|po\s+approval|smm\s+approv|approv\w*\s+(?:from|by)\s+smm|need(?:s|ed)?\s+(?:smm\s+)?approv|(?:sent|submitted)\s+to\s+smm.{0,40}?(?:waiting|pending|await)/.test(t)) return "Pending PO / approval";
  if (/need(?:s)?\s+(?:to\s+)?(?:be\s+)?replac|replacement|to\s+be\s+replaced|require(?:s|d)?\s+(?:to\s+)?replac/.test(t)) return "Need replacement";
  return null;
}
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
/** "Quotation submitted on 19th October 2026" -> 2026-10-19 */
function quoteDate(note: string): string | null {
  const m = note.match(/quot\w*\s+submitted\s+(?:on\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,})\w*\s+(\d{4})/i);
  if (!m) return null; const mo = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()); if (mo < 0) return null;
  return `${m[3]}-${String(mo + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}
/** Latest mention of every FID in the last shift tech reports; the ones about a replacement or approval. */
async function replFromReports(db: D1Database) {
  // the latest shift tech report is the current list (owner 2026-12-12): a FID that dropped out of it isn't listed from reports
  const reps = await all<any>(db, "SELECT id, shift_date, shift, submitted_at, submitted_by, parsed FROM shift_reports ORDER BY id DESC LIMIT 1");
  const seen = new Set<string>(), out: any[] = [], doneInReport = new Set<string>();
  for (const r of reps) {
    const p = JSON.parse(r.parsed ?? "{}"), byN = new Map<string, any[]>();
    for (const it of p.items ?? []) { if (!byN.has(it.n)) byN.set(it.n, []); byN.get(it.n)!.push(it); }
    for (const [n, items] of byN) {
      const fid = `FID${n}`; if (seen.has(fid)) continue; seen.add(fid);
      // owner 2026-12-18: a FID in the Completed list counts as completed, even if it is also under follow-up / pending
      if (items.some((x) => x.list === "completed")) doneInReport.add(fid);
      const it = items.find((x) => x.list !== "completed" && replStage(`${x.note} ${x.line}`));
      if (!it) continue;
      out.push({ fid, stage: replStage(`${it.note} ${it.line}`), contractor: it.contractor, trade: it.trade, report_note: it.note || it.line, quote_date: quoteDate(it.line),
        eot: it.eot?.text ?? null, also_completed: items.some((x) => x.list === "completed"),
        report: { id: r.id, date: r.shift_date, shift: r.shift, at: r.submitted_at, by: r.submitted_by } });
    }
  }
  // technician report forms on tracked faults (Remark / Action taken)
  const tr = await all<any>(db, `SELECT site_fault_number, fault_number, contractor, last_report, updated_at FROM faults WHERE last_report IS NOT NULL AND ${S.LIVE_SQL}`);
  for (const f of tr) {
    const lr = JSON.parse(f.last_report), txt = [lr.remark, lr.action_taken].filter(Boolean).join(" · ");
    const fid = manualFid(f.site_fault_number || f.fault_number); if (!fid || seen.has(fid)) continue;
    const stage = txt ? replStage(txt) : null; if (!stage) continue; seen.add(fid);
    out.push({ fid, stage, contractor: f.contractor, trade: lr.trade ?? null, report_note: txt, quote_date: quoteDate(txt), eot: null, report: { form: true, at: f.updated_at } });
  }
  return Object.assign(out, { doneInReport });
}
/** Pending approval list. Completed FIDs (owner 2026-12-18) are left out, or with withCompleted kept and marked
 * `completed_reason` for the Completed tab. */
async function replList(db: D1Database, withCompleted = false) {
  const rows = await all<any>(db, "SELECT * FROM replacement_approvals ORDER BY updated_at DESC LIMIT 500");
  const auto = await replFromReports(db), doneInReport = auto.doneInReport, autoBy = new Map(auto.map((a) => [a.fid, a]));
  const out: any[] = [];
  for (const x of rows) { const a = autoBy.get(x.fid); out.push({ ...(await manualInfo(db, x)), source: "manual", latest_report: a ?? null, quote_date: a?.quote_date ?? null }); }
  const have = new Set(rows.map((x) => x.fid));
  for (const a of auto) if (!have.has(a.fid)) out.push({ ...(await manualInfo(db, { fid: a.fid })), ...a, source: "report", id: null });
  const today = Date.parse(nowIso());
  // waiting since (owner 2026-12-12): the quotation date in the report, else the first shift tech report that had it waiting
  // for approval (any report so far), else the day it was added by hand
  const first = new Map<string, string>();
  for (const r of await all<any>(db, "SELECT shift_date, submitted_at, parsed FROM shift_reports ORDER BY id")) {
    const day = r.shift_date || sgDate(r.submitted_at);
    for (const it of JSON.parse(r.parsed ?? "{}").items ?? []) {
      const fid = `FID${it.n}`; if (first.has(fid) || it.list === "completed") continue;
      if (replStage(`${it.note} ${it.line}`)) first.set(fid, day);
    }
  }
  const days = (d: string) => Math.max(0, Math.floor((today - Date.parse(d + "T00:00:00+08:00")) / 86400e3));
  for (const o of out) {
    const since = o.quote_date ? ["quote", o.quote_date] : first.has(o.fid) ? ["report", first.get(o.fid)!] : o.created_at ? ["added", sgDate(o.created_at)] : null;
    o.waiting_from = since?.[0] ?? null; o.waiting_since = since?.[1] ?? null; o.waiting_days = since ? days(since[1]) : null;
  }
  // owner 2026-12-13: mobile crash barrier, lift and CCTV FIDs never show here (manual or from reports)
  for (const o of out) o.completed_reason = doneInReport.has(o.fid) ? "Listed under Completed in the technician report"
    : o.completed ? (o.tracker_status === "READY" ? "Done in the tracker, not closed in ISMM yet" : o.tracker_status === "CLOSED" && !o.ismm ? "Closed in the tracker" : `ISMM: ${o.ismm?.status ?? "completed"}`) : null;
  return out.filter((o) => !o.not_ours && (withCompleted || !o.completed_reason) && !S.approvalExcluded({ text: [o.report_note, o.latest_report?.report_note].filter(Boolean).join(" ") }));
}
async function api(req: Request, env: Env, url: URL, user: string, viewer = false): Promise<Response> {
  const db = env.DB, p = url.pathname, m = req.method;
  let r: RegExpMatchArray | null;

  if (p === "/api/ingest/ismm" && m === "POST") {
    const body = await req.json<any>();
    const res = await S.ingestIsmmText(env, String(body.text ?? ""));
    if (!res.created.length && !res.updated.length && !(await import("./parsers")).parseIsmmBlocks(String(body.text ?? "")).length)
      return err("No ISMM fault found in the text (needs a 'Fault Number - FID...' line).", 422);
    return json(res);
  }
  if (p === "/api/ingest/message" && m === "POST") {
    const form = await req.formData();
    const text = String(form.get("text") ?? "");
    const files = form.getAll("files").filter((x): x is File => typeof x !== "string" && !!(x as File).name);
    if (!text.trim() && !files.length) return err("Send the report text and/or photos.", 422);
    try {
      const msg = await S.ingestMessage(env, text, String(form.get("sender") || user), "PASTE", files);
      return json({ id: msg.id, matched_fault_ids: JSON.parse(msg.matched_fault_ids ?? "[]"), status: msg.detected_status,
        reports: msg.reports ? JSON.parse(msg.reports).length : 0, files: files.length, needs_review: !!msg.needs_review, review_reason: msg.review_reason });
    } catch (e) { return err((e as Error).message, 413); }
  }
  if (p === "/api/faults" && m === "GET") {
    const now = nowIso();
    const openOnly = url.searchParams.get("open_only") !== "false";
    // ?since=ISO: every tracked fault raised since then, open or closed (the "New today" list, owner 2026-12-08)
    const since = url.searchParams.get("since");
    const rows = since
      ? await all<S.Fault>(db, "SELECT * FROM faults WHERE created_at >= ? AND closure_status != 'UNTRACKED' ORDER BY created_at DESC", since)
      : await all<S.Fault>(db, `SELECT * FROM faults ${openOnly ? "WHERE " + S.LIVE_SQL : ""} ORDER BY active_deadline`);
    return json(rows.map((f) => faultOut(f, now)));
  }
  if (p === "/api/search" && m === "GET") return json(await searchFaults(env, url.searchParams.get("q") ?? "", url.searchParams.get("trade") ?? ""));
  if ((r = p.match(/^\/api\/ismm\/fault\/(\d+)$/)) && m === "GET") {
    const row = await one<any>(db, "SELECT * FROM ismm_faults WHERE ismm_id=?", +r[1]);
    let text: string | null = null, error: string | null = null;
    if (viewer) error = "Full fault text: team sign-in only."; // a visitor never makes the tracker call ISMM
    else try { text = await withSession(env, (jar, base) => ismmFaultText(jar, base, +r![1])); } catch (e) { error = (e as Error).message; }
    if (!row && !text) return err(error ?? "Not found in ISMM", 404);
    const tracked = await one<any>(db, "SELECT id FROM faults WHERE ismm_id=? OR fault_number=?", +r[1], `FID${r[1]}`);
    return json({ index: row ? { ...row, status: statusLabel(row.status_code, row.cancel_flag) } : null, text, error, tracked_id: tracked?.id ?? null });
  }
  if ((r = p.match(/^\/api\/ismm\/fault\/(\d+)\/track$/)) && m === "POST") {
    try { return json(await trackIsmmFault(env, +r[1])); } catch (e) { return err((e as Error).message, 502); }
  }
  if ((r = p.match(/^\/api\/faults\/(\d+)$/))) {
    const f = await S.getFault(db, +r[1]);
    if (!f) return err("fault not found", 404);
    if (m === "GET") return json(await faultDetail(env, f));
    if (m === "PATCH") {
      const b = await req.json<any>();
      if (b.assigned_team !== undefined && b.assigned_team !== null) {
        await run(db, "UPDATE faults SET assigned_team=? WHERE id=?", b.assigned_team || null, f.id);
        await S.event(db, f.id, "USER", "ASSIGNED", `Assigned to team ${b.assigned_team || "-"}`, user);
      }
      if (b.track === false) await S.untrack(env, f, user, "removed by user");
      if (b.track === true) await S.retrack(env, f, user);
      // clean(): module level
      if (b.contractor !== undefined && clean(b.contractor, 40) !== (f.contractor ?? null)) {
        await run(db, "UPDATE faults SET contractor=? WHERE id=?", clean(b.contractor, 40), f.id);
        await S.event(db, f.id, "USER", "CONTRACTOR", `Contractor: ${f.contractor || "-"} -> ${clean(b.contractor, 40) || "-"}`, user);
      }
      if (b.handover_note !== undefined && clean(b.handover_note, 500) !== (f.handover_note ?? null)) {
        await run(db, "UPDATE faults SET handover_note=?, handover_at=? WHERE id=?", clean(b.handover_note, 500), nowIso(), f.id);
        await S.event(db, f.id, "USER", "HANDOVER_NOTE", `Handover note: ${clean(b.handover_note, 500) || "(cleared)"}`, user);
      }
      const details = clean(b.note, 1000);
      if (b.work_status && b.work_status !== f.work_status)
        await S.applyUpdate(env, f, `Work status: ${f.work_status} -> ${b.work_status}${details ? `. Details: ${details}` : ""}`, b.work_status, "USER", user);
      else if (details && !(b.ismm_status && b.ismm_status !== f.ismm_status)) await S.applyUpdate(env, f, details, null, "USER", user);
      if (b.ismm_status && b.ismm_status !== f.ismm_status)
        await S.setIsmmStatus(env, (await S.getFault(db, f.id))!, b.ismm_status, user, undefined, undefined, { details });
      return json(await faultDetail(env, (await S.getFault(db, f.id))!));
    }
  }
  if ((r = p.match(/^\/api\/faults\/(\d+)\/media$/)) && m === "POST") {
    const f = await S.getFault(db, +r[1]);
    if (!f) return err("fault not found", 404);
    const files = (await req.formData()).getAll("files").filter((x): x is File => typeof x !== "string");
    try { for (const file of files) await S.saveMedia(env, file, { fault_id: f.id }); } catch (e) { return err((e as Error).message, 413); }
    await S.event(db, f.id, "USER", "MEDIA", `${files.length} file(s) uploaded`, user);
    return json(await faultDetail(env, f));
  }
  if ((r = p.match(/^\/api\/faults\/(\d+)\/eot$/)) && m === "POST") {
    const f = await S.getFault(db, +r[1]);
    if (!f) return err("fault not found", 404);
    const b = await req.json<any>();
    try {
      await S.requestEot(env, f, parseInputDate(b.requested_until), b.reason || null, user, parseInputDate(b.approved_until), b.details || null);
      return json(await faultDetail(env, (await S.getFault(db, f.id))!));
    } catch (e) { return err((e as Error).message, 422); }
  }
  if ((r = p.match(/^\/api\/eot\/(\d+)\/(change|cancel)$/)) && m === "POST") {
    const b = await req.json<any>();
    try {
      const fid = r[2] === "change" ? await S.changeEot(env, +r[1], parseInputDate(b.approved_until), b.details || null, user)
        : await S.cancelEot(env, +r[1], b.details || null, user);
      return json(await faultDetail(env, (await S.getFault(db, fid))!));
    } catch (e) { return err((e as Error).message, 422); }
  }
  if ((r = p.match(/^\/api\/eot\/(\d+)\/decision$/)) && m === "POST") {
    const b = await req.json<any>();
    try {
      const fid = await S.decideEot(env, +r[1], !!b.approved, parseInputDate(b.approved_until), user, undefined, b.details || null);
      return json(await faultDetail(env, (await S.getFault(db, fid))!));
    } catch (e) { return err((e as Error).message, 422); }
  }
  if ((r = p.match(/^\/api\/media\/(\d+)$/)) && m === "GET") {
    const row = await one(db, "SELECT * FROM media WHERE id=?", +r[1]);
    const obj = row && (await env.MEDIA.get(row.r2_key));
    if (!obj) return err("not found", 404);
    return new Response(obj.body, { headers: { "content-type": row.content_type || "application/octet-stream",
      "content-disposition": `inline; filename="${String(row.filename).replace(/"/g, "")}"`, "cache-control": "private, max-age=86400" } });
  }
  if ((r = p.match(/^\/api\/media\/(\d+)\/assign$/)) && m === "POST") {
    const fid = Number(url.searchParams.get("fault_id"));
    const f = await S.getFault(db, fid);
    if (!f) return err("fault not found", 404);
    await run(db, "UPDATE media SET fault_id=? WHERE id=?", fid, +r[1]);
    await S.event(db, fid, "USER", "MEDIA", "Photo assigned from review list", user);
    return json({ ok: true });
  }
  if (p === "/api/dashboard" && m === "GET") {
    const now = nowIso();
    // ?contractor=DS counts only that contractor's faults; "-" = faults with no contractor (owner 2026-12-08)
    const con = (url.searchParams.get("contractor") ?? "").trim();
    const conSql = !con ? "" : con === "-" ? " AND COALESCE(contractor,'') = ''" : " AND upper(contractor) = upper(?)";
    const conArgs = con && con !== "-" ? [con] : [];
    const open = (await all<S.Fault>(db, `SELECT * FROM faults WHERE ${S.LIVE_SQL}${conSql}`, ...conArgs)).map((f) => faultOut(f, now));
    const cur = shiftFor(now), win = shiftWindow(cur.date, cur.shift);
    const lp = localParts(now);
    const count = (fn: (f: any) => boolean) => open.filter(fn).length;
    return json({
      now, shift: { date: cur.date, shift: cur.shift, team: await S.teamOnDuty(db, now), ends: win.end },
      open: open.length, urgent: count((f) => f.priority === "URGENT"), normal: count((f) => f.priority === "NORMAL"),
      overdue: count((f) => f.sla_status === "OVERDUE"), due_soon: count((f) => f.sla_status === "DUE_SOON"),
      ready_to_close: count((f) => f.closure_status === "READY"), eot: count((f) => f.eot_status === "REQUESTED" || f.eot_status === "APPROVED"),
      new_today: (await one(db, `SELECT COUNT(*) n FROM faults WHERE created_at >= ? AND closure_status != 'UNTRACKED'${conSql}`, fromLocal(lp.y, lp.mo, lp.d), ...conArgs))?.n ?? 0,
      today_from: fromLocal(lp.y, lp.mo, lp.d),
      contractor: con || null,
      needs_review: (await one(db, "SELECT COUNT(*) n FROM inbound_messages WHERE needs_review=1"))?.n ?? 0,
      ismm_statuses: ISMM_STATUSES,
      ismm: await ismmLast(db, env),
      alerts: await alertsState(db),
    });
  }
  if (p === "/api/overview" && m === "GET") return json(await overviewData(env));
  if (p === "/api/export" && m === "GET") return json(await exportData(env, url));
  if (p === "/api/notifications" && m === "GET") return json(await notifications(env, url));
  if (p === "/api/review" && m === "GET") {
    const rows = await all(db, "SELECT * FROM inbound_messages WHERE needs_review=1 ORDER BY id DESC LIMIT 100");
    for (const x of rows) x.unassigned_media = await all(db, "SELECT id, kind, filename FROM media WHERE message_id=? AND fault_id IS NULL", x.id);
    return json(rows);
  }
  if ((r = p.match(/^\/api\/review\/(\d+)\/resolve$/)) && m === "POST") {
    await run(db, "UPDATE inbound_messages SET needs_review=0 WHERE id=?", +r[1]);
    return json({ ok: true });
  }
  if (p === "/api/roster" && m === "GET") {
    const from = url.searchParams.get("from") ?? shiftFor(nowIso()).date;
    return json(await all(db, "SELECT * FROM roster WHERE shift_date >= ? ORDER BY shift_date, shift LIMIT 60", from));
  }
  if (p === "/api/roster" && m === "PUT") {
    const b = await req.json<any>();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.shift_date ?? "") || !["DAY", "NIGHT"].includes(b.shift) || !["A", "B", "C"].includes(b.team))
      return err("Need shift_date YYYY-MM-DD, shift DAY/NIGHT and team A/B/C.", 422);
    await run(db, "INSERT INTO roster (shift_date, shift, team, set_by, set_at) VALUES (?,?,?,?,?) ON CONFLICT(shift_date, shift) DO UPDATE SET team=excluded.team, set_by=excluded.set_by, set_at=excluded.set_at",
      b.shift_date, b.shift as Shift, b.team, user, nowIso());
    return json({ ok: true });
  }
  if (p === "/api/me") return json({ user, viewer, login_required: env.LOGIN_REQUIRED !== "off", vapid_public_key: env.VAPID_PUBLIC_KEY ?? null,
    call_centre_tel: (await one<{ value: string }>(db, "SELECT value FROM settings WHERE key='call_centre_tel'"))?.value ?? null }); // kept in the database, not in git
  if (p === "/api/push/subscribe" && m === "POST") {
    const b = await req.json<any>();
    if (!b?.endpoint || !/^https:\/\//.test(b.endpoint)) return err("bad subscription", 422);
    await run(db, "INSERT INTO push_subscriptions (endpoint, user_name, user_agent, created_at) VALUES (?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET user_name=excluded.user_name, failures=0",
      b.endpoint, user, (req.headers.get("user-agent") ?? "").slice(0, 200), nowIso());
    return json({ ok: true });
  }
  if (p === "/api/push/unsubscribe" && m === "POST") {
    const b = await req.json<any>();
    await run(db, "DELETE FROM push_subscriptions WHERE endpoint=?", b?.endpoint ?? "");
    return json({ ok: true });
  }
  if (p === "/api/push/test" && m === "POST") {
    if (!env.VAPID_PRIVATE_JWK) return err("Push keys are not set up on the server.", 500);
    await S.notify(db, `Test alert sent by ${user} at ${fmtLocal(nowIso())}. If this shows on your phone, alerts work on that device.`, "ALERT", null);
    const latest = (await one<{ id: number }>(db, "SELECT MAX(id) id FROM notifications"))?.id ?? 0;
    await run(db, "INSERT INTO settings (key, value) VALUES ('last_pushed_id', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", String(latest));
    const results = await pushAll(env, true);
    return json({ devices: results.length, accepted: results.filter((r) => r.ok).length, results });
  }
  if (p === "/api/alerts/state" && m === "GET") return json(await alertsState(db));
  if (p === "/api/alerts/state" && m === "PUT") {
    const b = await req.json<any>().catch(() => ({}));
    const hours: Record<string, number> = { "1h": 1, "8h": 8, "12h": 12, "24h": 24 };
    const mode = String(b?.mode ?? "");
    if (mode !== "on" && mode !== "off" && !hours[mode]) return err("mode must be on, off, 1h, 8h, 12h or 24h", 422);
    const until = mode === "on" ? "" : mode === "off" ? "forever" : new Date(Date.now() + hours[mode] * 3600e3).toISOString();
    await S.putSettingDb(env, "alerts_off_until", until);
    // keep pushes from re-sending everything saved while off
    const latest = (await one<{ id: number }>(db, "SELECT MAX(id) id FROM notifications"))?.id ?? 0;
    await S.putSettingDb(env, "last_pushed_id", String(latest));
    await S.notify(db, mode === "on" ? `Alerts turned ON by ${user}.`
      : `Alerts turned OFF by ${user}${until === "forever" ? " until someone turns them on" : ` until ${fmtLocal(until)}`}. Alerts are still saved in this list.`, "INFO", null);
    await S.putSettingDb(env, "last_pushed_id", String((await one<{ id: number }>(db, "SELECT MAX(id) id FROM notifications"))?.id ?? latest));
    return json(await alertsState(db));
  }
  if (p === "/api/push/devices" && m === "GET")
    return json(await all(db, "SELECT id, user_name, user_agent, created_at, last_ok_at, failures FROM push_subscriptions ORDER BY id DESC"));
  if (p === "/api/ismm/rows" && m === "POST") {
    const b = (await req.json().catch(() => ({}))) as any;
    try { return json(await withSession(env, (jar, base) => ismmFaultRows(env, jar, base, 0, 10, Number(b.days) || 2, b.type || "assigned_to_me", String(b.search ?? "")))); } catch (e) { return err((e as Error).message, 502); }
  }
  // ---- end-of-shift reports (owner 2026-12-08) ----
  if (p === "/api/shift-reports" && m === "GET") {
    const rows = await all<any>(db, "SELECT id, shift_date, shift, submitted_at, submitted_by, checked, checked_at, deep_pending FROM shift_reports ORDER BY id DESC LIMIT 30");
    return json(rows.map((r) => { const c = JSON.parse(r.checked ?? "{}"); return { ...r, checked: undefined, counts: c.counts ?? null }; }));
  }
  if (p === "/api/shift-reports" && m === "POST") {
    const b = await req.json<any>().catch(() => ({}));
    const text = String(b.text ?? "").slice(0, 30000);
    if (!/\d{4,6}/.test(text)) return err("Paste the shift tech report first (no FID numbers found).", 400);
    const ismmOn = env.ISMM_SYNC !== "off" && !!env.ISMM_EMAIL;
    let live: string | null = null;
    if (ismmOn) { // quick read-only look at the last 7 days in ISMM, so recent FIDs are current
      try {
        await withSession(env, async (jar, base) => {
          for (let start = 0; start < 300; start += 100) {
            if (start) await new Promise((res) => setTimeout(res, 1500));
            const page = await ismmFaultRows(env, jar, base, start, 100, 7);
            await indexRows(env, page.rows);
            if (start + 100 >= page.total || !page.rows.length) break;
          }
        });
        await reconcileFromIndex(env);
      } catch (e) { live = (e as Error).message.slice(0, 120); }
    }
    const by = clean(b.by, 60) ?? user ?? null;
    const res = await SR.saveReport(env, text, by);
    // older FIDs: re-read from ISMM in the background, then this report is checked again
    const week = new Date(Date.now() - 7 * 86400e3).toISOString();
    const old: string[] = [];
    for (const n of new Set(res.parsed.items.map((i) => i.n))) {
      const x = await one<any>(db, "SELECT created_at FROM ismm_faults WHERE site_fault_number LIKE ?", `%-FID${n}`);
      if (x?.created_at && x.created_at < week) old.push(x.created_at);
    }
    const queued = ismmOn ? await queueRefreshFor(env, old) : 0;
    if (old.length && ismmOn) await run(db, "UPDATE shift_reports SET deep_pending=1 WHERE id=?", res.id);
    const c = res.checked.counts, n = c.errors + c.warnings;
    await S.notify(db, `${SR.reportTag(res.parsed, nowIso())} submitted${by ? ` by ${by}` : ""}: ${c.fids} FIDs, ${n ? `${n} problem${n === 1 ? "" : "s"} found` : "all match ISMM"}.`, c.errors ? "WARN" : "INFO", null);
    return json({ id: res.id, live_error: live, deep_windows: queued, deep_faults: old.length });
  }
  // adjust tracking to the newest report (owner 2026-12-22): GET = what would change, POST = do it, /undo = put it back
  if (p === "/api/shift-reports/adjust" && m === "GET") return json({ plan: await SR.trackingPlan(env), last: await SR.lastAdjust(env) });
  if ((p === "/api/shift-reports/adjust" || p === "/api/shift-reports/adjust/undo") && m === "POST") {
    const b = await req.json<any>().catch(() => ({})), by = clean(b.by, 60) ?? user ?? null;
    try {
      if (p.endsWith("/undo")) return json(await SR.undoAdjust(env, by));
      if (!Number.isInteger(b.report_id) || !Array.isArray(b.stop)) return err("report_id and stop are needed", 400);
      const res = await SR.adjustTracking(env, b.report_id, b.stop.map(Number), by);
      if (res.started) await reconcileFromIndex(env); // FIDs tracked again: bring their ISMM status up to date
      return json(res);
    } catch (e) { return err((e as Error).message, 409); }
  }
  if ((r = p.match(/^\/api\/shift-reports\/(\d+)$/)) && m === "GET") {
    const x = await one<any>(db, "SELECT * FROM shift_reports WHERE id=?", +r[1]);
    if (!x) return err("Not found", 404);
    return json({ ...x, parsed: JSON.parse(x.parsed ?? "null"), checked: JSON.parse(x.checked ?? "null") });
  }
  if ((r = p.match(/^\/api\/shift-reports\/(\d+)\/recheck$/)) && m === "POST") {
    const x = await one<any>(db, "SELECT * FROM shift_reports WHERE id=?", +r[1]);
    if (!x) return err("Not found", 404);
    const old = JSON.parse(x.checked ?? "{}"), c = await SR.checkShiftReport(env, JSON.parse(x.parsed));
    await run(db, "UPDATE shift_reports SET checked=?, checked_at=? WHERE id=?", JSON.stringify({ ...c, notes_updated: old.notes_updated ?? [], deep_done: old.deep_done }), c.at, x.id);
    return json({ ok: true });
  }
  // ---- Store inventory (owner 2026-12-20) ----
  if (p === "/api/store" && m === "GET") {
    const items = await all<any>(db, "SELECT * FROM store_items WHERE archived=0 ORDER BY (qty <= min_qty) DESC, category, name");
    const moves = await all<any>(db, "SELECT mv.*, it.name, it.unit FROM store_moves mv JOIN store_items it ON it.id = mv.item_id ORDER BY mv.id DESC LIMIT 40");
    return json({ items, moves });
  }
  // stock in/out report for the Export page (owner 2026-12-20): opening, in, out, counts, closing per item + every movement
  // Reminders tab (owner 2026-12-20): open FIDs by deadline, reminder times, the 12-hourly summary and the urgent ISMM check
  if (p === "/api/reminders" && m === "GET") return json(await R.remindersData(env));
  if (p === "/api/store/low" && m === "GET") { // low stock report: ?scope=low|out|soon&days=30&category=
    const scope = (["low", "out", "soon"].includes(url.searchParams.get("scope") ?? "") ? url.searchParams.get("scope") : "low") as LowScope;
    const days = [7, 14, 30, 60, 90].includes(+(url.searchParams.get("days") ?? "")) ? +url.searchParams.get("days")! : 30;
    const cat = url.searchParams.get("category") || null, since = new Date(Date.now() - days * 86400e3).toISOString();
    const items = await all<LowItem>(db, `SELECT id, name, code, category, unit, qty, min_qty, location, photo_at FROM store_items WHERE archived=0 ${cat ? "AND category=?" : ""}`, ...(cat ? [cat] : []));
    const use = await all<LowUse>(db, `SELECT item_id, -SUM(CASE WHEN kind='OUT' AND at>=? THEN delta ELSE 0 END) AS used,
        MAX(CASE WHEN kind='OUT' THEN at END) AS last_out, MAX(CASE WHEN kind='IN' THEN at END) AS last_in FROM store_moves GROUP BY item_id`, since);
    const rows = lowReport(items, use, scope, days);
    return json({ generated: nowIso(), filters: { scope, days, category: cat }, total_items: items.length, rows });
  }
  if (p === "/api/store/report" && m === "GET") {
    const day = (v: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
    const from = day(url.searchParams.get("from")), to = day(url.searchParams.get("to"));
    const a = from ? new Date(`${from}T00:00:00+08:00`).toISOString() : "0000";
    const z = to ? new Date(new Date(`${to}T00:00:00+08:00`).getTime() + 86400e3).toISOString() : "9999";
    if (a >= z) return err("The 'from' date is after the 'to' date.");
    const kinds = (url.searchParams.get("kinds") ?? "IN,OUT,COUNT").split(",").filter((k) => ["IN", "OUT", "COUNT", "NEW"].includes(k));
    const cat = url.searchParams.get("category") || null;
    const items = await all<any>(db, `SELECT * FROM store_items WHERE (archived=0 OR id IN (SELECT item_id FROM store_moves WHERE at>=? AND at<?)) ${cat ? "AND category=?" : ""} ORDER BY category, name`, a, z, ...(cat ? [cat] : []));
    const rows: any[] = [];
    for (const it of items) {
      const before = await one<any>(db, "SELECT qty_after FROM store_moves WHERE item_id=? AND at<? ORDER BY id DESC LIMIT 1", it.id, a);
      const end = await one<any>(db, "SELECT qty_after FROM store_moves WHERE item_id=? AND at<? ORDER BY id DESC LIMIT 1", it.id, z);
      const sums = await one<any>(db, `SELECT SUM(CASE WHEN kind='IN' THEN delta ELSE 0 END) i, SUM(CASE WHEN kind='OUT' THEN -delta ELSE 0 END) o,
        SUM(CASE WHEN kind='COUNT' THEN delta ELSE 0 END) c, SUM(CASE WHEN kind='NEW' THEN delta ELSE 0 END) n, COUNT(*) k FROM store_moves WHERE item_id=? AND at>=? AND at<?`, it.id, a, z);
      if (it.archived && !sums?.k) continue;
      rows.push({ id: it.id, photo_at: it.photo_at, name: it.name, code: it.code, category: it.category, unit: it.unit, location: it.location, min_qty: it.min_qty, archived: !!it.archived,
        opening: before?.qty_after ?? 0, added: sums?.n ?? 0, in: sums?.i ?? 0, out: sums?.o ?? 0, count_adj: sums?.c ?? 0, closing: end?.qty_after ?? 0, now: it.qty });
    }
    const ids = rows.map((r) => r.id);
    const moves = ids.length && kinds.length ? await all<any>(db, `SELECT mv.*, it.name, it.code, it.category, it.unit FROM store_moves mv JOIN store_items it ON it.id=mv.item_id
      WHERE mv.at>=? AND mv.at<? AND mv.kind IN (${kinds.map(() => "?").join(",")}) AND mv.item_id IN (${ids.map(() => "?").join(",")}) ORDER BY mv.at, mv.id`, a, z, ...kinds, ...ids) : [];
    return json({ generated: nowIso(), filters: { from, to, kinds, category: cat }, items: rows, moves });
  }
  const num = (v: unknown) => { const n = typeof v === "number" ? v : parseFloat(String(v ?? "")); return Number.isFinite(n) ? Math.round(n * 100) / 100 : null; };
  if (p === "/api/store" && m === "POST") {
    const b = await req.json<any>().catch(() => ({}));
    const name = clean(b.name, 120); if (!name) return err("Type the item name.");
    const qty = num(b.qty) ?? 0, min = num(b.min_qty) ?? 0;
    if (qty < 0 || min < 0) return err("Quantities can't be negative.");
    const dup = await one<any>(db, "SELECT id FROM store_items WHERE archived=0 AND lower(name)=lower(?) AND COALESCE(lower(code),'')=COALESCE(lower(?),'')", name, clean(b.code, 40));
    if (dup) return err(`${name} is already in the store list. Use + / − on it instead.`, 409);
    const codeOwner = clean(b.code, 40) ? await one<any>(db, "SELECT name FROM store_items WHERE archived=0 AND lower(code)=lower(?)", clean(b.code, 40)) : null;
    if (codeOwner) return err(`Code ${clean(b.code, 40)} is already on ${codeOwner.name}. One code per item, so a scan finds one item.`, 409);
    const at = nowIso();
    const res = await db.prepare("INSERT INTO store_items (name, code, category, unit, qty, min_qty, location, note, created_at, created_by, updated_at, updated_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(name, clean(b.code, 40), clean(b.category, 40), clean(b.unit, 20) ?? "pcs", qty, min, clean(b.location, 60), clean(b.note, 300), at, user, at, user).run();
    const id = Number(res.meta.last_row_id);
    await run(db, "INSERT INTO store_moves (item_id, delta, qty_after, kind, note, at, by) VALUES (?,?,?,?,?,?,?)", id, qty, qty, "NEW", "Added to the store list", at, user);
    return json({ id });
  }
  if (p === "/api/store/lookup" && m === "GET") { // details for a scanned barcode / QR code (new product)
    const code = (url.searchParams.get("code") ?? "").trim();
    if (!code) return err("No code.");
    return json(await lookupCode(code, fetch, { braveKey: env.BRAVE_API_KEY, ai: env.AI }));
  }
  if (p === "/api/store/identify" && m === "POST") { // photo of a product: AI reads it in the background, only the details come back (nothing stored)
    const type = (req.headers.get("content-type") ?? "").split(";")[0];
    if (!/^image\/(jpeg|png|webp)$/.test(type)) return err("Send a JPEG, PNG or WebP photo.");
    const bytes = new Uint8Array(await req.arrayBuffer());
    if (!bytes.length || bytes.length > 5 * 1024 * 1024) return err("The photo must be under 5 MB.");
    return json(await identifyPhoto(env.AI, bytes, type));
  }
  if (p === "/api/store/import" && m === "POST") { // bulk import from Excel/CSV: {rows, mode, commit}; without commit it only previews
    const b = await req.json<any>().catch(() => ({}));
    const rows = Array.isArray(b.rows) ? b.rows : null, mode = ["count", "receive", "details"].includes(b.mode) ? b.mode as ImportMode : null;
    if (!rows || !mode) return err("Send rows and a mode.");
    if (rows.length > IMPORT_MAX_ROWS) return err(`At most ${IMPORT_MAX_ROWS} rows at a time; split the file.`);
    const existing = await all<StoreItem>(db, "SELECT id, name, code, category, unit, qty, min_qty, location, note FROM store_items WHERE archived=0");
    const plan = planImport(rows, existing, mode);
    const count = (a: string) => plan.filter(x => x.action === a).length;
    const totals = { add: count("add"), update: count("update"), same: count("same"), error: count("error"), skip: count("skip") };
    if (!b.commit) return json({ plan, totals });
    const todo = plan.filter(x => x.action === "add" || x.action === "update"), at = nowIso();
    if (!todo.length) return json({ plan, totals, written: 0 });
    const note = clean(b.file, 80) ? `Import from ${clean(b.file, 80)}` : "Import";
    const st: D1PreparedStatement[] = [];
    for (const x of todo) {
      const v = x.set!;
      if (x.action === "add") {
        st.push(db.prepare("INSERT INTO store_items (name, code, category, unit, qty, min_qty, location, note, created_at, created_by, updated_at, updated_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
          .bind(v.name, v.code, v.category, v.unit, x.qty, v.min_qty, v.location, v.note, at, user, at, user));
        st.push(db.prepare("INSERT INTO store_moves (item_id, delta, qty_after, kind, note, at, by) VALUES (last_insert_rowid(),?,?,?,?,?,?)").bind(x.qty, x.qty, "NEW", note, at, user));
      } else {
        st.push(db.prepare("UPDATE store_items SET name=?, code=?, category=?, unit=?, min_qty=?, location=?, note=?, qty=?, updated_at=?, updated_by=? WHERE id=?")
          .bind(v.name, v.code, v.category, v.unit, v.min_qty, v.location, v.note, x.qty, at, user, x.id));
        if (x.kind && x.delta) st.push(db.prepare("INSERT INTO store_moves (item_id, delta, qty_after, kind, note, at, by) VALUES (?,?,?,?,?,?,?)").bind(x.id, x.delta, x.qty, x.kind, note, at, user));
        if (x.changes.some(c => !c.startsWith("stock "))) st.push(db.prepare("INSERT INTO store_moves (item_id, delta, qty_after, kind, note, at, by) VALUES (?,?,?,?,?,?,?)")
          .bind(x.id, 0, x.qty, "EDIT", `${note}: ${x.changes.filter(c => !c.startsWith("stock ")).join(", ")}`.slice(0, 300), at, user));
      }
    }
    // one batch = one transaction: the import is written whole or not at all
    await db.batch(st);
    await S.notify(db, `Store import by ${user}: ${totals.add} added, ${totals.update} updated${totals.error ? `, ${totals.error} rows skipped with problems` : ""}.`, "INFO", null);
    return json({ plan, totals, written: todo.length });
  }
  // item picture (owner 2026-12-20): the phone sends a full picture (≤1280 px) and a small one (≤240 px) for the list and the exports
  if ((r = p.match(/^\/api\/store\/(\d+)\/photo$/)) && m === "GET") {
    const x = await one<any>(db, "SELECT photo_key FROM store_items WHERE id=?", +r[1]);
    const key = x?.photo_key ? (url.searchParams.get("size") === "thumb" ? x.photo_key.replace(/\.jpg$/, "-t.jpg") : x.photo_key) : null;
    const obj = key && (await env.MEDIA.get(key));
    if (!obj) return err("No picture", 404);
    return new Response(obj.body, { headers: { "content-type": obj.httpMetadata?.contentType || "image/jpeg", "cache-control": "private, max-age=2592000, immutable" } });
  }
  if ((r = p.match(/^\/api\/store\/(\d+)\/photo$/)) && (m === "POST" || m === "DELETE")) {
    const x = await one<any>(db, "SELECT id, qty, photo_key FROM store_items WHERE id=? AND archived=0", +r[1]);
    if (!x) return err("Not found", 404);
    const at = nowIso(), oldKeys = x.photo_key ? [x.photo_key, x.photo_key.replace(/\.jpg$/, "-t.jpg")] : [];
    if (m === "DELETE") {
      await run(db, "UPDATE store_items SET photo_key=NULL, photo_at=NULL, updated_at=?, updated_by=? WHERE id=?", at, user, x.id);
      if (oldKeys.length) await env.MEDIA.delete(oldKeys);
      await run(db, "INSERT INTO store_moves (item_id, delta, qty_after, kind, note, at, by) VALUES (?,?,?,?,?,?,?)", x.id, 0, x.qty, "EDIT", "Picture removed", at, user);
      return json({ ok: true });
    }
    const fd = await req.formData().catch(() => null);
    const full = fd?.get("photo"), thumb = fd?.get("thumb");
    const okImg = (f: unknown, max: number): f is File => !!f && typeof f !== "string" && /^image\/(jpeg|png|webp)$/.test((f as File).type) && (f as File).size > 0 && (f as File).size <= max;
    if (!okImg(full, 5 * 1024 * 1024) || !okImg(thumb, 512 * 1024)) return err("Send a JPEG, PNG or WebP picture under 5 MB.");
    const key = `store/${x.id}/${Date.now()}.jpg`;
    await env.MEDIA.put(key, await full.arrayBuffer(), { httpMetadata: { contentType: full.type } });
    await env.MEDIA.put(key.replace(/\.jpg$/, "-t.jpg"), await thumb.arrayBuffer(), { httpMetadata: { contentType: thumb.type } });
    await run(db, "UPDATE store_items SET photo_key=?, photo_at=?, updated_at=?, updated_by=? WHERE id=?", key, at, at, user, x.id);
    if (oldKeys.length) await env.MEDIA.delete(oldKeys);
    await run(db, "INSERT INTO store_moves (item_id, delta, qty_after, kind, note, at, by) VALUES (?,?,?,?,?,?,?)", x.id, 0, x.qty, "EDIT", oldKeys.length ? "Picture changed" : "Picture added", at, user);
    return json({ ok: true, photo_at: at });
  }
  if ((r = p.match(/^\/api\/store\/(\d+)(\/move)?$/)) && m === "POST") {
    const x = await one<any>(db, "SELECT * FROM store_items WHERE id=? AND archived=0", +r[1]);
    if (!x) return err("Not found", 404);
    const b = await req.json<any>().catch(() => ({})), at = nowIso();
    if (r[2]) { // stock movement: IN (received), OUT (used), COUNT (stock count sets the quantity)
      const kind = ["IN", "OUT", "COUNT"].includes(b.kind) ? b.kind : null, n = num(b.qty);
      if (!kind || n === null || n < 0 || (kind !== "COUNT" && n === 0)) return err("Type a quantity.");
      const after = kind === "IN" ? x.qty + n : kind === "OUT" ? x.qty - n : n;
      if (after < 0) return err(`Only ${x.qty} ${x.unit} in the store.`);
      const fid = clean(b.fid, 30) ? (manualFid(b.fid) ?? clean(b.fid, 30)) : null;
      await run(db, "UPDATE store_items SET qty=?, updated_at=?, updated_by=? WHERE id=?", after, at, user, x.id);
      await run(db, "INSERT INTO store_moves (item_id, delta, qty_after, kind, fid, note, at, by) VALUES (?,?,?,?,?,?,?,?)", x.id, Math.round((after - x.qty) * 100) / 100, after, kind, fid, clean(b.note, 300), at, user);
      // owner 2026-12-20: low stock alert (pop-up on Home + push) when an item becomes low or runs out
      const isLow = (q: number) => q <= x.min_qty && (x.min_qty > 0 || q <= 0);
      if (after <= 0 && x.qty > 0) await S.notify(db, `Store: ${x.name} is OUT OF STOCK (0 ${x.unit} left${x.min_qty > 0 ? `, reorder level ${x.min_qty}` : ""}).`, "ALERT", null, "LOW_STOCK");
      else if (isLow(after) && !isLow(x.qty)) await S.notify(db, `Store: ${x.name} is low (${after} ${x.unit} left, reorder level ${x.min_qty}).`, "WARN", null, "LOW_STOCK");
      return json({ ok: true, qty: after });
    }
    if (b.archive === true) { await run(db, "UPDATE store_items SET archived=1, updated_at=?, updated_by=? WHERE id=?", at, user, x.id);
      await run(db, "INSERT INTO store_moves (item_id, delta, qty_after, kind, note, at, by) VALUES (?,?,?,?,?,?,?)", x.id, 0, x.qty, "EDIT", "Removed from the store list", at, user);
      return json({ ok: true }); }
    const v = { name: clean(b.name, 120) ?? x.name, code: b.code === undefined ? x.code : clean(b.code, 40), category: b.category === undefined ? x.category : clean(b.category, 40),
      unit: clean(b.unit, 20) ?? x.unit, min_qty: num(b.min_qty) ?? x.min_qty, location: b.location === undefined ? x.location : clean(b.location, 60), note: b.note === undefined ? x.note : clean(b.note, 300) };
    if (v.min_qty < 0) return err("Reorder level can't be negative.");
    const codeOwner = v.code ? await one<any>(db, "SELECT name FROM store_items WHERE archived=0 AND id<>? AND lower(code)=lower(?)", x.id, v.code) : null;
    if (codeOwner) return err(`Code ${v.code} is already on ${codeOwner.name}. One code per item, so a scan finds one item.`, 409);
    await run(db, "UPDATE store_items SET name=?, code=?, category=?, unit=?, min_qty=?, location=?, note=?, updated_at=?, updated_by=? WHERE id=?", v.name, v.code, v.category, v.unit, v.min_qty, v.location, v.note, at, user, x.id);
    await run(db, "INSERT INTO store_moves (item_id, delta, qty_after, kind, note, at, by) VALUES (?,?,?,?,?,?,?)", x.id, 0, x.qty, "EDIT", "Details edited", at, user);
    return json({ ok: true });
  }
  // ---- Pending approval for replacement (owner 2026-12-11) ----
  if (p === "/api/approvals" && m === "GET") return json({ stages: { open: REPL_OPEN, approved: REPL_APPROVED, done: REPL_DONE }, rows: await replList(db, true) });
  if (p === "/api/approvals" && m === "POST") {
    const b = await req.json<any>().catch(() => ({}));
    const fid = manualFid(b.fid), stage = clean(b.stage, 40);
    if (!fid) return err("Type a fault number, e.g. 14527 or FID14527.");
    if (!stage || !REPL_ALL.includes(stage)) return err("Pick a stage.");
    const dup = await one<any>(db, `SELECT id FROM replacement_approvals WHERE fid=? AND stage NOT IN (${REPL_DONE.map(() => "?").join(",")})`, fid, ...REPL_DONE);
    if (dup) return json({ kind: "duplicate", detail: `${fid} is already in the pending approval list.`, id: dup.id }, 409);
    const n = fid.replace(/\D/g, ""), v = await ismmVerify(env, n);
    if (v.error) return json({ kind: "unchecked", fid, detail: `${fid} was not added: ${v.error}` }, 503);
    if (!v.row) { const near = await SR.nearMatch(env, n);
      return json({ kind: "not_found", fid, detail: `${fid} does not exist in ISMM, so it was not added.`, suggestion: near, suggestion_fid: near ? near.split(" ")[0] : null }, 422); }
    const notOurs = S.approvalExcluded({ trade: v.row.trade, category: v.row.category, fault_type: v.row.fault_type, description: v.row.description, text: [b.item, b.note].filter(Boolean).join(" ") });
    if (notOurs) return json({ kind: "not_ours", fid, detail: notOurs === "mobile crash barrier"
      ? `${fid} is a mobile crash barrier fault (${v.row.category ?? "ISMM"}). The mobile crash barrier system is not under us, so it is not added to the pending approval list.`
      : `${fid} is a ${notOurs} fault (${v.row.category ?? "ISMM"}). ${notOurs === "CCTV" ? "CCTV" : notOurs[0].toUpperCase() + notOurs.slice(1)} FIDs are kept out of the pending approval list, so it was not added.` }, 422);
    const at = nowIso(), rn = clean(b.report_note, 1000);
    const res = await db.prepare("INSERT INTO replacement_approvals (fid, stage, item, contractor, note, report_note, created_at, created_by, updated_at, updated_by) VALUES (?,?,?,?,?,?,?,?,?,?)")
      .bind(fid, stage, clean(b.item, 200), clean(b.contractor, 40), clean(b.note, 1000), rn, at, user, at, user).run();
    const id = Number(res.meta.last_row_id);
    await run(db, "INSERT INTO replacement_approval_events (approval_id, at, by, stage, note) VALUES (?,?,?,?,?)", id, at, user, stage,
      `${rn ? "Taken from the shift tech report" : "Added by hand"} · Checked in ISMM: ${v.row.site_fault_number}, ${statusLabel(v.row.status_code, v.row.cancel_flag)}.${clean(b.note, 1000) ? " " + clean(b.note, 1000) : ""}`);
    return json({ id, ismm: ismmBrief(v.row) });
  }
  if ((r = p.match(/^\/api\/approvals\/(\d+)$/))) {
    const x = await one<any>(db, "SELECT * FROM replacement_approvals WHERE id=?", +r[1]);
    if (!x) return err("Not found", 404);
    if (m === "GET") {
      const ev = await all<any>(db, "SELECT at, by, stage, note FROM replacement_approval_events WHERE approval_id=? ORDER BY id DESC", x.id);
      const a = (await replFromReports(db)).find((y) => y.fid === x.fid) ?? null;
      return json({ ...(await manualInfo(db, x)), latest_report: a, events: ev });
    }
    if (m === "POST") {
      const b = await req.json<any>().catch(() => ({}));
      const stage = clean(b.stage, 40) ?? x.stage, note = clean(b.note, 1000);
      if (!REPL_ALL.includes(stage)) return err("Unknown stage.");
      const item = b.item === undefined ? x.item : clean(b.item, 200), con = b.contractor === undefined ? x.contractor : clean(b.contractor, 40);
      if (stage === x.stage && !note && item === x.item && con === x.contractor) return err("Nothing changed.");
      const at = nowIso();
      await run(db, "UPDATE replacement_approvals SET stage=?, item=?, contractor=?, note=COALESCE(?, note), updated_at=?, updated_by=? WHERE id=?", stage, item, con, note, at, user, x.id);
      const what = [stage !== x.stage ? `${x.stage} → ${stage}` : null, item !== x.item ? `Item: ${item ?? "none"}` : null, con !== x.contractor ? `Contractor: ${con ?? "none"}` : null, note].filter(Boolean).join(" · ");
      await run(db, "INSERT INTO replacement_approval_events (approval_id, at, by, stage, note) VALUES (?,?,?,?,?)", x.id, at, user, stage, what);
      return json({ ok: true });
    }
  }
  // ---- Manual fault tracker (owner 2026-12-08) ----
  if (p === "/api/manual" && m === "GET") {
    const rows = await all<any>(db, "SELECT * FROM manual_faults ORDER BY updated_at DESC LIMIT 500");
    return json(await Promise.all(rows.map((x) => manualInfo(db, x))));
  }
  if (p === "/api/manual" && m === "POST") {
    const b = await req.json<any>().catch(() => ({}));
    const fid = manualFid(b.fid), status = clean(b.status, 30);
    if (!fid) return err("Type a fault number, e.g. 14527 or FID14527.");
    if (!status || !MANUAL_START.includes(status)) return err("Pick a status.");
    const dup = await one<any>(db, `SELECT id FROM manual_faults WHERE fid=? AND status NOT IN (${MANUAL_DONE.map(() => "?").join(",")})`, fid, ...MANUAL_DONE);
    if (dup) return json({ kind: "duplicate", detail: `${fid} is already added (Add FID).`, id: dup.id }, 409);
    // must exist in ISMM (owner 2026-12-08): never added without it
    const n = fid.replace(/\D/g, ""), v = await ismmVerify(env, n);
    if (v.error) return json({ kind: "unchecked", fid, detail: `${fid} was not added: ${v.error}` }, 503);
    if (!v.row) { const near = await SR.nearMatch(env, n);
      return json({ kind: "not_found", fid, detail: `${fid} does not exist in ISMM, so it was not added.`, suggestion: near, suggestion_fid: near ? near.split(" ")[0] : null }, 422); }
    const conflicts = manualConflicts(status, v.row);
    if (conflicts.length && !b.force) return json({ kind: "conflict", fid, detail: `The status contradicts ISMM.`, conflicts, ismm: ismmBrief(v.row) }, 409);
    const at = nowIso(), con = clean(b.contractor, 40), note = clean(b.note, 1000);
    const res = await db.prepare("INSERT INTO manual_faults (fid, status, contractor, note, created_at, created_by, updated_at, updated_by) VALUES (?,?,?,?,?,?,?,?)")
      .bind(fid, status, con, note, at, user, at, user).run();
    const id = Number(res.meta.last_row_id);
    const verified = `Checked in ISMM: ${v.row.site_fault_number}, ${statusLabel(v.row.status_code, v.row.cancel_flag)}.`;
    const forced = conflicts.length ? ` Added although it contradicts ISMM: ${conflicts.join(" ")}` : "";
    await run(db, "INSERT INTO manual_fault_events (manual_id, at, by, status, note) VALUES (?,?,?,?,?)", id, at, user, status, `${note ?? "Added (Add FID)"} · ${verified}${forced}`);
    return json({ id, ismm: ismmBrief(v.row), forced: conflicts });
  }
  if ((r = p.match(/^\/api\/manual\/(\d+)$/))) {
    const x = await one<any>(db, "SELECT * FROM manual_faults WHERE id=?", +r[1]);
    if (!x) return err("Not found", 404);
    if (m === "GET") {
      const ev = await all<any>(db, "SELECT at, by, status, note FROM manual_fault_events WHERE manual_id=? ORDER BY id DESC", x.id);
      return json({ ...(await manualInfo(db, x)), events: ev });
    }
    if (m === "POST") {
      const b = await req.json<any>().catch(() => ({}));
      const status = clean(b.status, 30) ?? x.status, note = clean(b.note, 1000);
      if (!MANUAL_ALL.includes(status)) return err("Unknown status.");
      const con = b.contractor === undefined ? x.contractor : clean(b.contractor, 40);
      if (status === x.status && !note && con === x.contractor) return err("Nothing changed.");
      let forced: string[] = [];
      if (status !== x.status) {
        const v = await ismmVerify(env, x.fid.replace(/\D/g, ""));
        const conflicts = v.row ? manualConflicts(status, v.row) : [];
        if (conflicts.length && !b.force) return json({ kind: "conflict", fid: x.fid, detail: "The new status contradicts ISMM.", conflicts, ismm: ismmBrief(v.row) }, 409);
        forced = conflicts;
      }
      const at = nowIso();
      await run(db, "UPDATE manual_faults SET status=?, contractor=?, note=COALESCE(?, note), updated_at=?, updated_by=? WHERE id=?", status, con, note, at, user, x.id);
      const what = [status !== x.status ? `${x.status} → ${status}` : null, con !== x.contractor ? `Contractor: ${con ?? "none"}` : null, note,
        forced.length ? `Saved although it contradicts ISMM: ${forced.join(" ")}` : null].filter(Boolean).join(" · ");
      await run(db, "INSERT INTO manual_fault_events (manual_id, at, by, status, note) VALUES (?,?,?,?,?)", x.id, at, user, status, what);
      return json({ ok: true });
    }
  }
  if (p === "/api/status" && m === "GET") return json(await health(env));
  if (p === "/api/ismm/sync" && m === "POST") {
    // gentle on ISMM: several people pressing Sync now within 2 minutes get the last good result
    const v = await one<{ value: string }>(db, "SELECT value FROM settings WHERE key='ismm_last_sync'"), l = v ? JSON.parse(v.value) : null;
    if (l?.ok && Date.now() - Date.parse(l.at) < 2 * 60e3) return json({ ...l, cached: true });
    return json(await syncIsmm(env));
  }
  // ---- Close FID in ISMM (owner 2026-12-14) ----
  if (p === "/api/close/check" && m === "POST") { // read only: where the FID is in ISMM
    const b = await req.json<any>().catch(() => ({}));
    const n = String(b.fid ?? "").replace(/\D/g, "");
    if (n.length < 4) return err("Type the FID number, e.g. 14628.");
    if (env.ISMM_SYNC === "off" || !env.ISMM_EMAIL) return err("The ISMM connection is off.", 503);
    const v = await ismmVerify(env, n);
    if (v.error) return err(v.error, 503);
    if (!v.row) return err(`FID${n} was not found in ISMM.`, 404);
    try { return json({ ...(await closeInfo(env, Number(v.row.ismm_id))), pin_set: !!env.CLOSE_PIN }); }
    catch (e) { return err((e as Error).message, 502); }
  }
  if (p === "/api/close/start" && m === "POST") {
    const b = await req.json<any>().catch(() => ({}));
    const pinErr = await closePin(env, String(b.pin ?? "")); if (pinErr) return err(pinErr, 403);
    const action = clean(b.action, 2000), total = Math.max(0, Math.min(40, Number(b.photos_total) || 0)), site = String(b.site_fid ?? "").trim().toUpperCase();
    if (!action) return err("Write the action taken first.");
    if (!total) return err("Add the completion pictures first.");
    if (!/^[A-Z0-9]+-[A-Z0-9]+-FID\d+$/.test(site)) return err("Check the FID first.");
    let info; try { info = await closeInfo(env, Number(b.ismm_id)); } catch (e) { return err((e as Error).message, 502); }
    if ((info.site_fid ?? "").toUpperCase() !== site) return err(`Safety stop: ISMM fault ${b.ismm_id} is ${info.site_fid}, not ${site}.`, 409);
    if (info.stage === "done") return err(`${site} is already past Work Completed in ISMM.`, 409);
    if (info.stage === "not_on_site") return err(`${site} is not marked "Responded on Site" in ISMM yet. Do that in ISMM first.`, 409);
    if (info.ra_rows && info.stage === "ra") return err(`${site} has Risk Assessments listed in ISMM to choose from. Do RA Conducted in ISMM yourself first.`, 409);
    const at = nowIso();
    const res = await db.prepare("INSERT INTO ismm_closures (site_fid, ismm_id, action_taken, photos_total, status, steps, started_at, started_by) VALUES (?,?,?,?, 'running', ?, ?, ?)")
      .bind(site, info.ismm_id, action, total, JSON.stringify([{ at, step: "check", result: { stage: info.stage, images: info.images } }]), at, user).run();
    return json({ id: Number(res.meta.last_row_id), stage: info.stage, images: info.images });
  }
  if ((r = p.match(/^\/api\/close\/(\d+)\/step$/)) && m === "POST") {
    const form = await req.formData();
    const pinErr = await closePin(env, String(form.get("pin") ?? "")); if (pinErr) return err(pinErr, 403);
    const c = await one<any>(db, "SELECT * FROM ismm_closures WHERE id=?", +r[1]);
    if (!c) return err("Not found", 404);
    if (c.status !== "running") return err(`This close was already ${c.status}. Start again.`, 409);
    const step = String(form.get("step")) as "ra" | "start" | "photo" | "complete";
    if (!["ra", "start", "photo", "complete"].includes(step)) return err("Unknown step.");
    const steps = JSON.parse(c.steps), start = steps[0]?.result ?? {};
    const photo = form.get("photo"); const file = photo && typeof photo !== "string" ? photo as File : undefined;
    if (step === "photo" && (!file || !/^image\/(jpeg|png|gif)$/.test(file.type))) return err("Pictures must be JPG, PNG or GIF (no videos).");
    if (step === "complete" && c.photos_done < c.photos_total) return err(`Only ${c.photos_done} of ${c.photos_total} pictures are in ISMM. Not pressing Work Completed.`, 409);
    const log = async (result: any, status = "running", error: string | null = null, extra = "") => {
      steps.push({ at: nowIso(), step, result: result ?? { error } });
      await run(db, `UPDATE ismm_closures SET steps=?, status=?, error=?${extra}${status !== "running" ? ", finished_at=?" : ""} WHERE id=?`,
        ...[JSON.stringify(steps), status, error, ...(status !== "running" ? [nowIso()] : []), c.id]);
    };
    try {
      const out: any = await closeStep(env, c.ismm_id, c.site_fid, step, { comment: step === "complete" ? c.action_taken : "", photo: file,
        images_before: step === "complete" ? (start.images ?? 0) + c.photos_total : undefined });
      if (step === "photo") {
        if (file) await env.MEDIA.put(`closures/${c.id}/${c.photos_done + 1}-${(file.name || "photo.jpg").replace(/[^\w.-]/g, "_")}`, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
        await log(out, "running", null, ", photos_done=photos_done+1");
      } else await log(out, step === "complete" ? "done" : "running");
      if (step === "complete") { // keep the tracker in step with ISMM
        const n = c.site_fid.replace(/^.*FID/, "");
        await refreshOneFromIsmm(env, n).catch(() => {});
        const f = await S.findFault(db, c.site_fid);
        if (f) { if ((f.ismm_status ?? "") !== "Work Completed") await S.setIsmmStatus(env, f, "Work Completed", user);
          await S.event(db, f.id, "USER", "ISMM_CLOSE", `Closed in ISMM from the tracker: Work Completed with ${c.photos_total} picture(s). Action taken: ${c.action_taken}`, user); }
      }
      return json({ ...out, photos_done: c.photos_done + (step === "photo" ? 1 : 0), photos_total: c.photos_total });
    } catch (e) {
      const msg = (e as Error).message;
      await log(null, "failed", msg);
      return err(msg, 502);
    }
  }
  if (p === "/api/close/recent" && m === "GET")
    return json(await all<any>(db, "SELECT id, site_fid, status, photos_total, photos_done, error, started_at, started_by, finished_at FROM ismm_closures ORDER BY id DESC LIMIT 20"));
  if (p === "/api/ismm/today" && m === "GET") return json(await lastTodayScan(env)); // last result only, no ISMM call
  if (p === "/api/ismm/today" && m === "POST") { // "New today" clicked: add today's untracked FIDs from ISMM (add-only)
    if (env.ISMM_SYNC === "off" || !env.ISMM_EMAIL) return json({ ok: false, error: "The ISMM connection is off." });
    const since = String(url.searchParams.get("since") ?? "");
    if (!/^\d{4}-\d{2}-\d{2}T/.test(since)) return err("since must be an ISO time");
    return json(await scanToday(env, since));
  }
  if (p === "/api/ismm/status" && m === "GET") {
    const v = await one<{ value: string }>(db, "SELECT value FROM settings WHERE key='ismm_last_sync'");
    const rq = await one<{ value: string }>(db, "SELECT value FROM settings WHERE key='ismm_refresh_queue'");
    const rl = await one<{ value: string }>(db, "SELECT value FROM settings WHERE key='ismm_refresh_last'");
    return json({ enabled: env.ISMM_SYNC !== "off", every_minutes: S.ismmEvery(env), last: v ? JSON.parse(v.value) : null,
      older: rq ? { running: true, windows_left: JSON.parse(rq.value).windows.length } : rl ? { running: false, ...JSON.parse(rl.value) } : null });
  }
  if (p === "/api/ismm/test" && m === "POST") {
    const b = await req.json<any>().catch(() => ({}));
    // owner 2026-12-14: this page probe needs the Close-FID PIN (the tracker has no login), and never opens logout
    const pinErr = await closePin(env, String(req.headers.get("x-close-pin") ?? b.pin ?? ""));
    if (pinErr) return err(pinErr, 403);
    if (/logout/i.test(String(b.path ?? ""))) return err("Not allowed.", 403);
    try { return json(await ismmTest(env, b.path || "/")); } catch (e) { return err((e as Error).message, 502); }
  }
  return err("not found", 404);
}

// Security headers on every response (review 2026-12-16): no framing, no MIME sniffing, no referrer leaks to other
// sites, HTTPS only, and kept out of search engines (the tracker is reached by direct link).
const SEC_HEADERS: Record<string, string> = {
  "x-content-type-options": "nosniff", "x-frame-options": "DENY", "referrer-policy": "same-origin",
  "strict-transport-security": "max-age=31536000", "x-robots-tag": "noindex, nofollow",
  "permissions-policy": "camera=(self), microphone=(), geolocation=()", "content-security-policy": "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
};
function secure(res: Response) {
  if (res.status === 101) return res;
  const r = new Response(res.body, res);
  for (const [k, v] of Object.entries(SEC_HEADERS)) if (!r.headers.has(k)) r.headers.set(k, v);
  return r;
}
async function health(env: Env) { // System status (Settings): database, ISMM link, reminders
  const t0 = Date.now(); const out: Record<string, any> = { ok: true, time: nowIso() };
  try {
    const rows = await env.DB.prepare("SELECT key, value FROM settings WHERE key IN ('ismm_last_sync','cron_last')").all<{ key: string; value: string }>();
    out.db_ms = Date.now() - t0;
    const m = Object.fromEntries((rows.results ?? []).map((r) => [r.key, r.value]));
    if (m.ismm_last_sync) { const v = JSON.parse(m.ismm_last_sync); out.ismm = { at: v.at, ok: !!v.ok, error: v.error ?? null }; }
    out.cron_last = m.cron_last ?? null;
    out.cron_ok = !!m.cron_last && Date.now() - Date.parse(m.cron_last) < 5 * 60e3;
    out.open = (await env.DB.prepare(`SELECT COUNT(*) n FROM faults WHERE ${S.LIVE_SQL}`).first<{ n: number }>().catch(() => null))?.n ?? null;
  } catch (e) { out.ok = false; out.db_error = (e as Error).message; }
  out.ismm_link = env.ISMM_SYNC !== "off" && !!env.ISMM_EMAIL;
  out.login = env.LOGIN_REQUIRED !== "off"; out.close_pin = !!env.CLOSE_PIN; out.push = !!env.VAPID_PUBLIC_KEY;
  return out;
}

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return secure(await handle(req, env, ctx));
  },
  async scheduled(_c: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(env.DB.prepare("INSERT INTO settings (key, value) VALUES ('cron_last', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(nowIso()).run().catch(() => {}));
    return scheduledRun(_c, env, ctx);
  },
};

async function handle(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    setOffset(Number(env.TZ_OFFSET_MINUTES ?? 480));
    const url = new URL(req.url), p = url.pathname;
    if (p === "/api/health") return json({ ok: true, time: nowIso() }); // public liveness probe (no details)
    if (p === "/api/version") return json({ v: appVersion() }); // the ⟳ button checks this for site updates
    if (p === "/robots.txt") return new Response("User-agent: *\nDisallow: /\n", { headers: { "content-type": "text/plain" } });
    if (env.MODE === "redirect" && env.REDIRECT_TO) {
      // Old address. Phones that installed the app here keep getting full alerts (their service worker reads
      // /api/notifications from this origin) until they move; everything else goes to the new address.
      if (p === "/sw.js") return new Response(SW as string, { headers: { "content-type": "text/javascript", "cache-control": "no-cache" } });
      if (p === "/api/notifications" && req.method === "GET") {
        return json(await notifications(env, url));
      }
      return new Response(null, { status: 301, headers: { location: env.REDIRECT_TO.replace(/\/$/, "") + p + url.search } });
    }
    // Android app (owner 2026-12-25, source in android/): this file proves the app and the site belong together, so it opens full screen
    if (p === "/.well-known/assetlinks.json") return json([{ relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app",
      package_name: "com.mysamplewebsites.tcp", sha256_cert_fingerprints: ["55:EF:46:29:B5:DE:23:28:A8:A1:7E:AA:CB:C5:A7:6D:42:E1:4C:A9:3F:4C:3D:04:10:E3:90:56:84:7B:38:B5"] } }]);
    if (p === "/app.apk") {
      const apk = await env.MEDIA.get("app/tcp-fid-tracker.apk");
      return apk ? new Response(apk.body, { headers: { "content-type": "application/vnd.android.package-archive", "content-length": String(apk.size),
        "content-disposition": 'attachment; filename="tcp-fid-tracker.apk"', "cache-control": "no-cache" } }) : err("not found", 404);
    }
    const file = PUBLIC_FILES[p];
    if (file) return new Response(file[0] as BodyInit, { headers: { "content-type": file[1], "cache-control": p === "/sw.js" ? "no-cache" : "public, max-age=86400" } });
    if (loginOff(env) && (p === "/login" || p === "/logout"))
      return new Response(null, { status: 302, headers: { location: url.searchParams.get("next") === "/share" ? "/share" : "/", ...(p === "/logout" ? { "set-cookie": clearCookie } : {}) } });
    if (p === "/login") return html(LOGIN as string);
    if (p === "/api/login" && req.method === "POST") {
      const b = await req.json<any>().catch(() => ({}));
      const name = String(b.name ?? "").trim().slice(0, 60);
      const ip = req.headers.get("cf-connecting-ip") ?? "local";
      if (await loginLocked(env, ip)) return err("Too many wrong passwords. Try again in 15 minutes.", 429);
      if (!env.APP_PASSWORD || !name || !passwordOk(String(b.password ?? ""), env.APP_PASSWORD)) {
        await loginFail(env, ip);
        await new Promise((r) => setTimeout(r, 800)); // slow down guessing
        return err("Wrong name or password.", 401);
      }
      return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json", "set-cookie": sessionCookie(await makeSession(name, env.APP_PASSWORD)) } });
    }
    if (p === "/logout") return new Response(null, { status: 302, headers: { location: viewMode(env) ? "/" : "/login", "set-cookie": clearCookie } });
    const user = await sessionUser(req, env);
    if (!user && viewMode(env)) {
      if (p === "/share") return new Response(null, { status: 302, headers: { location: "/login?next=/share" } });
      if (p === "/" || p === "/index.html") return html(pageHtml());
      if (!p.startsWith("/api/")) return err("not found", 404);
      if (viewEmpty(req.method, p)) return json([]);
      if (!viewAllowed(req.method, p)) return err(VIEW_MSG, 403);
      try { return await viewerResponse(env.DB, await api(req, env, url, VISITOR, true)); }
      catch (e) { console.error(e); return err("Could not load this. Try again.", 500); }
    }
    if (!user) return p.startsWith("/api/") ? err("Login required", 401) : new Response(null, { status: 302, headers: { location: "/login" } });
    if (p.startsWith("/api/")) {
      try {
        const res = await api(req, env, url, user);
        if (req.method !== "GET") ctx.waitUntil(pushIfNew(env));
        return res;
      } catch (e) { console.error(e); return err(`Server error: ${(e as Error).message}`, 500); }
    }
    if (p === "/" || p === "/index.html") return html(pageHtml());
    if (p === "/share") return html(SHARE as string);
    return err("not found", 404);
}

async function scheduledRun(_c: ScheduledController, env: Env, ctx: ExecutionContext) {
    setOffset(Number(env.TZ_OFFSET_MINUTES ?? 480));
    const minute = new Date(_c.scheduledTime).getUTCMinutes();
    if (minute === 17) ctx.waitUntil((async () => { // removes the old Google Lens photo copies (no longer made since 2026-12-20)
      const old = Date.now() - 24 * 3600e3, l = await env.MEDIA.list({ prefix: "lens/", limit: 500 });
      const del = l.objects.filter((o) => o.uploaded.getTime() < old).map((o) => o.key);
      if (del.length) await env.MEDIA.delete(del);
    })().catch((e) => console.error("lens cleanup", e)));
    const owner = (await env.DB.prepare("SELECT value FROM settings WHERE key='ismm_sync_owner'").first<{ value: string }>())?.value;
    if (env.MODE === "redirect") {
      // Old address: only reads ISMM, and only until the new address has the ISMM secrets (then it takes over).
      if (owner !== "main" && env.ISMM_SYNC !== "off" && env.ISMM_EMAIL && minute % 5 === 2)
        ctx.waitUntil(syncIsmm(env).then((r) => console.log(`ISMM sync (old address): ${r.ok ? "ok" : r.error}`)));
      return;
    }
    if (env.ISMM_EMAIL && owner !== "main")
      await env.DB.prepare("INSERT INTO settings (key, value) VALUES ('ismm_sync_owner', 'main') ON CONFLICT(key) DO UPDATE SET value='main'").run();
    // Timed ISMM check every ISMM_SYNC_EVERY_MIN minutes; 0 = none (owner 2026-12-28: stopped, on demand only)
    const every = S.ismmEvery(env);
    const syncMinute = every > 0 && Math.floor(_c.scheduledTime / 60000) % every === 2;
    const ismmOn = env.ISMM_SYNC !== "off" && !!env.ISMM_EMAIL;
    // The older tracked FIDs queued by a sync or a shift report are read a few pages a minute right after it. No separate urgent-FID scan (owner 2026-12-20: stopped).
    const t = _c.scheduledTime;
    const ismm = ismmOn && syncMinute
      ? syncIsmm(env).then((r) => console.log(`ISMM sync: ${r.ok ? "ok" : r.error} seen=${r.seen} new=${r.created.length} status=${r.status_changes.length}`))
      : ismmOn // other minutes: read the queued older FIDs a few pages at a time
        ? refreshStep(env).then(async (r) => { if (r) console.log(`ISMM ${r}`); if (!r || r.startsWith("refresh done")) await SR.recheckPending(env); })
        : Promise.resolve();
    // Reminders (owner 2026-12-20): checked every minute, so each one goes out at its time: EOT deadlines 2 days, 1 day, 12 h,
    // 6 h before; normal FIDs 1 day, 12 h, 6 h before; urgent FIDs not reminded. A deadline summary every 12 h (08:10 and 20:10 SGT). New-alert pushes every minute.
    const digest = isRunMinute(t, R.SCHEDULE.digestEvery, R.SCHEDULE.digestAt);
    ctx.waitUntil(ismm.then(() => S.replanReminders(env)).then((n) => { if (n) console.log(`reminders re-planned: ${n} event(s)`); return S.processDueEvents(env); })
      .then(async (n) => { if (n) console.log(`processed ${n} reminder event(s)`); if (digest) await R.sendDigest(env); await pushIfNew(env); })
      .catch((e) => console.log(`reminders: ${(e as Error).message}`)));
    // growth points history: one value per day even when nobody opens the Overview page (hourly, at :40)
    if (minute === 40) ctx.waitUntil(overviewData(env).then(() => undefined, (e) => console.log(`overview snapshot: ${(e as Error).message}`)));
}
