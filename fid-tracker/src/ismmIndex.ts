// Keeps the ismm_faults index (every FID seen in ISMM's fault list) for the FID search.
import type { Env } from "./services";
import { parseIsmmDate } from "./time";

export const STATUS_LABEL: Record<string, string> = {
  pending_site_survey: "Pending Site Survey", fault_responded: "Fault Acknowledged", site_reached: "Responded on Site",
  ra_acknowledged: "RA Conducted", work_started: "Work Started", work_completed: "Work Completed",
  quotation_needed: "Pending Quotation", ipa_requested: "IPA Requested", ipa_approved: "IPA Approved", ipa_rejected: "IPA Rejected",
  cancelled: "Cancelled", canceled: "Cancelled", closed: "Closed",
  cancel_fault_requested: "Cancel requested", cancel_fault_approved: "Cancelled (approved)", cancel_fault_rejected: "Cancel rejected",
  user_acknowledged: "Work Completed (user acknowledged)",
};
export const statusLabel = (code: string | null | undefined, cancelFlag?: string | null) => {
  if (/^approv/i.test(String(cancelFlag ?? ""))) return "Cancelled (approved)";
  const base = code ? STATUS_LABEL[code] ?? code.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) : "-";
  return /^request/i.test(String(cancelFlag ?? "")) && code !== "cancel_fault_requested" ? `${base} · cancel requested` : base;
};

const d = (v: unknown) => (typeof v === "string" && v ? parseIsmmDate(v) ?? null : null);
const name = (o: any) => (o && typeof o === "object" ? o.name ?? null : null);

function location(r: any): string | null {
  const l = Array.isArray(r.detail_locations) ? r.detail_locations[0] : null;
  if (!l) return null;
  return [name(l.building), name(l.floor), name(l.room)].filter(Boolean).join(" > ") || name(l.site);
}

/** Upsert ISMM fault-list rows into the index (one batch). */
export async function indexRows(env: Env, rows: Record<string, any>[]) {
  const now = new Date().toISOString();
  const stmts = rows.filter((r) => /^FID\d+$/i.test(String(r.fault_number ?? ""))).map((r) => {
    const done = (Array.isArray(r.comment) ? r.comment : []).filter((c: any) => c?.category === "work_completed").map((c: any) => c.comment).join(" / ");
    return env.DB.prepare(`INSERT INTO ismm_faults (ismm_id, fault_number, site_fault_number, status_code, priority, trade, category, fault_type, impact,
        description, location, created_at, acknowledged_at, responded_at, ra_at, work_started_at, work_completed_at, work_started_company, completed_by,
        action_taken, cancel_flag, seen_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(ismm_id) DO UPDATE SET site_fault_number=excluded.site_fault_number, status_code=excluded.status_code, priority=excluded.priority,
        trade=excluded.trade, category=excluded.category, fault_type=excluded.fault_type, impact=excluded.impact, description=excluded.description,
        location=excluded.location, created_at=excluded.created_at, acknowledged_at=excluded.acknowledged_at, responded_at=excluded.responded_at,
        ra_at=excluded.ra_at, work_started_at=excluded.work_started_at, work_completed_at=excluded.work_completed_at,
        work_started_company=excluded.work_started_company, completed_by=excluded.completed_by, action_taken=excluded.action_taken,
        cancel_flag=excluded.cancel_flag, seen_at=excluded.seen_at`).bind(
      Number(r.id), String(r.fault_number).toUpperCase(), r.site_fault_number ?? null, r.latest_status ?? null, name(r.end_user_rank),
      name(r.trade), name(r.type), name(r.category), name(r.severity), r.description ?? null, location(r),
      d(r.created_at), d(r.responded_date), d(r.site_visited_date), d(r.ra_acknowledged_date), d(r.work_started_date),
      d(r.work_completed_date), r.work_started_user?.company?.name ?? null, name(r.work_completed_user), done || null,
      r.cancel_fault_flag != null ? String(r.cancel_fault_flag) : null, now);
  });
  for (let i = 0; i < stmts.length; i += 50) await env.DB.batch(stmts.slice(i, i + 50));
  return stmts.length;
}
