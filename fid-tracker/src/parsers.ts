// Reads ISMM fault notifications and technician report forms.

export type IsmmBlock = Record<string, string | number | undefined> & { fault_number: string };

const FIELD_MAP: Record<string, string> = {
  "fault number": "fault_number", "site fault number": "site_fault_number",
  "trade": "trade", "category": "category", "trade category": "category",
  "type": "fault_type", "type of fault": "fault_type", "fault type": "fault_type",
  "impact": "impact", "description": "description", "reported by": "reported_by",
  "created date": "created_date", "created": "created_date", "location": "location",
  "location remarks": "location_remarks", "end user name": "end_user_name",
  "end user priority": "priority_raw", "priority": "priority_raw", "end user contact number": "end_user_contact",
};
const KV = /^([A-Za-z][A-Za-z ]{1,40}?)\s+-\s?(.*)$/;
const URL_RE = /https?:\/\/\S+\/fault\/(\d+)\S*/i;
const CONTINUE = new Set(["description", "location_remarks", "fault_type"]);
const clean = (v: string) => (v.trim() === "-" ? "" : v.trim());

/** Split pasted ISMM text (one or many faults, either ISMM layout) into fields. */
export function parseIsmmBlocks(text: string): IsmmBlock[] {
  const blocks: Record<string, string | number | undefined>[] = [];
  let cur: Record<string, string | number | undefined> | null = null;
  let last: string | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || /^-+$/.test(line)) { last = null; continue; }
    const url = line.match(URL_RE);
    if (url) {
      if (cur) { cur.ismm_url = url[0]; cur.ismm_id = Number(url[1]); }
      last = null;
      continue;
    }
    const m = line.match(KV);
    const key = m ? FIELD_MAP[m[1].trim().toLowerCase()] : undefined;
    if (key && m) {
      if (key === "fault_number") { cur = {}; blocks.push(cur); }
      if (!cur) continue;
      cur[key] = clean(m[2]);
      last = key;
    } else if (cur) {
      if (last && CONTINUE.has(last) && !line.includes(" > ")) {
        cur[last] = `${cur[last] ?? ""} ${line}`.trim();
      } else if (!cur.location) {
        cur.location = line; // unlabeled site path, e.g. "MHA ICA - Tuas Checkpoint > A6 Cargo Zone"
        last = null;
      }
    }
  }
  const out: IsmmBlock[] = [];
  for (const b of blocks) {
    const fn = String(b.fault_number ?? "").replace(/\s+/g, "").toUpperCase();
    if (!fn) continue;
    b.fault_number = fn;
    if (b.ismm_id === undefined) { const d = fn.replace(/\D/g, ""); b.ismm_id = d ? Number(d) : undefined; }
    if (b.site_fault_number) b.site_fault_number = String(b.site_fault_number).replace(/\s+/g, "").toUpperCase();
    out.push(b as IsmmBlock);
  }
  return out;
}

/** Returns [URGENT|NORMAL, needsReview]. Unknown -> URGENT (earlier reminders) + review flag. */
export function classifyPriority(raw: string | undefined): ["URGENT" | "NORMAL", boolean] {
  const t = (raw ?? "").toLowerCase();
  if (t.includes("normal") || /priority\s*[34]\b/.test(t)) return ["NORMAL", false];
  if (/urgent|emergency|critical|high/.test(t) || /priority\s*[12]\b/.test(t)) return ["URGENT", false];
  return ["URGENT", true];
}

export type Ref = { site?: string; digits: string };
const SITE_REF = /\b([A-Z0-9]+(?:-[A-Z0-9]+)*-FID)\s*-?\s*(\d{3,7})\b/gi;
const FID_REF = /(?<![A-Z0-9-])FID\s*(?:no\.?|number|num|#)?\s*[-:#.]?\s*(\d{3,7})\b/gi;

export function extractFaultRefs(text: string): Ref[] {
  const refs: Ref[] = [];
  const seen = new Set<string>();
  const spans: [number, number][] = [];
  for (const m of text.matchAll(SITE_REF)) {
    const site = `${m[1].toUpperCase()}${m[2]}`;
    spans.push([m.index!, m.index! + m[0].length]);
    if (!seen.has(site)) { seen.add(site); refs.push({ site, digits: m[2] }); }
  }
  for (const m of text.matchAll(FID_REF)) {
    if (spans.some(([a, b]) => m.index! >= a && m.index! < b)) continue;
    if (!seen.has(m[1])) { seen.add(m[1]); refs.push({ digits: m[1] }); }
  }
  return refs;
}

export type WorkStatus = "IN_PROGRESS" | "PENDING_MATERIAL" | "PENDING_SMM_APPROVAL" | "EOT_NEEDED" | "COMPLETED";
const STATUS_RULES: [WorkStatus, RegExp][] = [
  ["PENDING_MATERIAL", /(?:pending|waiting|await\w*)\b[\w ]{0,30}?\b(?:materials?|parts?|spares?|stock|delivery)\b|spare (?:part )?(?:not available|unavailable)|need(?:s)? (?:to )?(?:order|replace(?:ment)?)/],
  ["PENDING_SMM_APPROVAL", /(?:pending|waiting|await\w*)\b[\w ]{0,20}?\bapprov\w*/], // owner 2026-12-17: replaces "pending access"
  ["EOT_NEEDED", /\beot\b|extension of time/],
  ["COMPLETED", /\b(?:clear(?:ed)?\s+(?:the\s+|tha\s+)?chok\w*|unchok\w*|back to normal|completed?|done|rectified|fixed|resolved|replaced and tested|tested (?:ok|working|successfully)|working (?:normally|fine|ok)|job (?:done|completed?))\b/],
  ["IN_PROGRESS", /\b(?:attended|responded|on site|checking|checked|inspect(?:ed|ion)?|in progress|troubleshoot\w*|work(?:ing)? on)\b/],
];
const STATUS_FIELD = /status\s*[:\-]\s*([A-Za-z _]+)/i;

export function detectStatus(text: string): [WorkStatus | null, "high" | "low" | "none"] {
  const f = text.match(STATUS_FIELD);
  if (f) {
    const v = f[1].trim().toUpperCase().replace(/ /g, "_");
    for (const st of ["PENDING_MATERIAL", "PENDING_SMM_APPROVAL", "EOT_NEEDED", "COMPLETED", "IN_PROGRESS"] as WorkStatus[]) {
      if (v.startsWith(st) || (st === "EOT_NEEDED" && v.includes("EOT"))) return [st, "high"];
    }
  }
  const t = text.toLowerCase();
  for (const [st, re] of STATUS_RULES) if (re.test(t)) return [st, "low"];
  return [null, "none"];
}

// ---------- technician report form ----------
// FID Number: 14526 / Location / Completion Date: 07/12/26 / Trade / Description / Action Taken / Remark: Job complete|pending|need eot
const REPORT_FIELDS: Record<string, string> = {
  "fid number": "fid", "fid no": "fid", "fid": "fid", "fault number": "fid",
  "location": "location", "completion date": "completion_date", "date": "completion_date",
  "trade": "trade", "description": "description", "action taken": "action_taken", "action": "action_taken",
  "remark": "remark", "remarks": "remark", "status": "remark",
};
const REPORT_KV = /^([A-Za-z][A-Za-z .]{1,25}?)\s*[:\-]\s*(.*)$/;
const REMARK_OPTIONS: [WorkStatus, RegExp][] = [
  ["EOT_NEEDED", /\b(?:need\s*eot|eot)\b/],
  ["PENDING_MATERIAL", /\bpending\b/],
  ["COMPLETED", /\b(?:job\s*)?(?:complete[d]?|done)\b/],
];
export type TechReport = {
  fid_raw: string; ref: string | null; status: WorkStatus | null; status_note: string | null;
  location?: string; completion_date?: string; trade?: string; description?: string; action_taken?: string; remark?: string;
};

export function parseTechReports(text: string): TechReport[] {
  const reports: Record<string, string>[] = [];
  let cur: Record<string, string> | null = null;
  let last: string | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(REPORT_KV);
    const key = m ? REPORT_FIELDS[m[1].trim().toLowerCase().replace(/\.$/, "")] : undefined;
    if (key === "fid" && m) { cur = { fid_raw: m[2].trim() }; reports.push(cur); last = null; }
    else if (key && m && cur) { cur[key] = m[2].trim(); last = key; }
    else if (cur && last && ["description", "action_taken", "remark", "location"].includes(last)) cur[last] = `${cur[last]} ${line}`.trim();
  }
  return reports.map((r) => {
    const refs = extractFaultRefs(/^\s*\d{3,7}\s*$/.test(r.fid_raw) ? `FID ${r.fid_raw}` : r.fid_raw);
    const ref = refs.length ? refs[0].site ?? refs[0].digits : null;
    const [status, status_note] = remarkStatus(r.remark ?? "", r.action_taken ?? "");
    return { ...r, fid_raw: r.fid_raw, ref, status, status_note } as TechReport;
  });
}

export function remarkStatus(remark: string, action: string): [WorkStatus | null, string | null] {
  const t = remark.toLowerCase();
  const hits = REMARK_OPTIONS.filter(([, re]) => re.test(t)).map(([s]) => s);
  if (hits.length === 1) return [hits[0], null];
  const note = hits.length > 1 ? "remark still lists all options (job complete/pending/need eot)"
    : !t.trim() ? "no remark" : `remark not understood: ${remark}`;
  const [guess] = detectStatus(action);
  return [guess, note + (guess ? `; guessed ${guess} from Action Taken` : "")];
}

// ---------- ISMM statuses: Acknowledged -> Responded on Site -> RA Conducted -> Work Started -> Work Completed ----------
export const ISMM_STATUSES = ["Acknowledged", "Responded on Site", "RA Conducted", "Work Started", "Work Completed"] as const;
export const ISMM_CLOSED = new Set(["Work Completed", "Closed", "Cancelled"]);

export function normaliseIsmmStatus(text: string): string {
  const t = text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  if (/^(fault )?a(c)?knowledg/.test(t)) return "Acknowledged";
  if (/respond|on\s*-?\s*site/.test(t)) return "Responded on Site";
  if (/^ra\b|risk assessment/.test(t)) return "RA Conducted";
  if (/work\s*start|^start/.test(t)) return "Work Started";
  if (/work\s*complet|^complet/.test(t)) return "Work Completed";
  if (/^clos/.test(t)) return "Closed";
  if (/^cancel/.test(t)) return "Cancelled";
  return text.trim();
}
