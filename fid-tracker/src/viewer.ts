// View only for visitors (owner 2027-01-01): LOGIN_REQUIRED = "view". Anyone can open and browse the tracker; changes, names
// and phone numbers need the team sign-in. Enforced here on the server, whatever the page shows.
import { all } from "./db";

/** What a visitor may read. Anything not listed is refused, so a new endpoint stays closed until it is added here. */
const VIEW_PATHS = [/^\/api\/(me|faults|search|dashboard|overview|export|notifications|roster|reminders|store|approvals|manual|shift-reports)$/,
  /^\/api\/(faults|approvals|manual|shift-reports|store)\/\d+$/, /^\/api\/approvals\/[\w-]+$/, /^\/api\/store\/(low|report)$/, /^\/api\/store\/\d+\/photo$/,
  /^\/api\/ismm\/(today|status|fault\/\d+)$/, /^\/api\/alerts\/state$/, /^\/api\/shift-reports\/adjust$/];
/** Lists the page asks for that only the team sees: a visitor gets an empty one. */
export const viewEmpty = (method: string, path: string) => method === "GET" && /^\/api\/(review|push\/devices|close\/recent)$/.test(path);
export const VIEW_MSG = "View only. Team members: sign in to make changes.";
export const viewAllowed = (method: string, path: string) => method === "GET" && VIEW_PATHS.some((re) => re.test(path));

// fields that hold a person (or a device): emptied for visitors
const PERSON = /^(reported_by|end_user_name|end_user_contact|actor|by|set_by|added_by|decided_by|sender|user|user_name|user_agent|call_centre_tel|completed_by|[a-z]+ed_by)$/;
// fixed lists and codes: a "name" found here is a coincidence (e.g. a reporter typed as "Public")
const FIXED = /^(trade|category|impact|contractor|status|stage|state|kind|code|unit|.*_(status|at|raw|url|number)|at|fid|photo_key)$/;
const PHONE = /(?<![\d-])(?:\+?65[ -]?)?[3689]\d{3}[ -]?\d{4}(?![\d-])/g, EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/g;
const TITLED = /\b(?:mr|mrs|ms|mdm|madam|sgt|insp|cpl|dr)\b\.?\s+[a-z][\w'-]*(?:\s+[A-Z][\w'-]*){0,3}/gi;
const LINES = /^([ \t]*(?:Reported By|End User Name|End User Contact(?: Number)?|Contact(?: Number)?) *[-:]).*$/gim;
const COMMON = /^(user|public|staff|officer|duty officer|team|ops|office|call cent(re|er).*|admin|security|building|cargo|toilet|room|system|fault|none|nil|n\/?a|other|others|visitor)$/i;

export function namePattern(names: (string | null)[]): RegExp | null {
  const list = [...new Set(names.map((n) => (n ?? "").trim()).filter((n) => n.length >= 4 && /[a-z]{3}/i.test(n) && !COMMON.test(n)))]
    .sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"));
  return list.length ? new RegExp(`(?<![\\p{L}\\p{N}])(?:${list.join("|")})(?![\\p{L}\\p{N}])`, "giu") : null;
}
export function hideText(s: string, names: RegExp | null): string {
  const t = s.replace(LINES, "$1 (hidden)").replace(EMAIL, "(hidden)").replace(PHONE, "(hidden)").replace(TITLED, "(hidden)");
  return names ? t.replace(names, "(hidden)") : t;
}
/** A copy of an API answer without people: person fields emptied, names, phone numbers and emails taken out of the texts. */
export function hidePeople(v: any, names: RegExp | null, key = ""): any {
  if (Array.isArray(v)) return v.map((x) => hidePeople(x, names, key));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, PERSON.test(k) ? null : hidePeople(x, names, k)]));
  if (typeof v !== "string") return v;
  return key === "code" ? v : hideText(v, FIXED.test(key) ? null : names);
}

let NAMES: { at: number; re: RegExp | null } | null = null;
async function knownNames(db: D1Database) {
  if (!NAMES || Date.now() - NAMES.at > 10 * 60e3) {
    // one query per column: D1 refuses a UNION of this many
    const cols = [["faults", "end_user_name"], ["faults", "reported_by"], ["ismm_faults", "completed_by"], ["fault_events", "actor"], ["shift_reports", "submitted_by"],
      ["store_moves", "by"], ["manual_faults", "created_by"], ["replacement_approvals", "created_by"]];
    const rows = (await Promise.all(cols.map(([t, c]) => all<{ n: string }>(db, `SELECT DISTINCT ${c} n FROM ${t}`)))).flat();
    NAMES = { at: Date.now(), re: namePattern(rows.map((r) => r.n)) };
  }
  return NAMES.re;
}
export async function viewerResponse(db: D1Database, res: Response): Promise<Response> {
  if (!/json/.test(res.headers.get("content-type") ?? "")) return res; // store item pictures
  return new Response(JSON.stringify(hidePeople(await res.json(), await knownNames(db))), { status: res.status, headers: res.headers });
}
