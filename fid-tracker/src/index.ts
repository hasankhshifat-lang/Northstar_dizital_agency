import { all, one, run } from "./db";
import { ISMM_STATUSES } from "./parsers";
import * as S from "./services";
// @ts-ignore - bundled as text by the wrangler rule
import PAGE from "../public/index.html";
import { slaStatus } from "./sla";
import { fromLocal, localParts, minutesBetween, nowIso, setOffset, shiftFor, shiftWindow, type Shift } from "./time";

type Env = S.Env;
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const err = (msg: string, status = 400) => json({ detail: msg }, status);

/** Basic auth: any user name (used as the actor in the timeline) + the shared APP_PASSWORD secret. */
function authUser(req: Request, env: Env): string | null {
  if (!env.APP_PASSWORD) return env.ALLOW_NO_AUTH === "1" ? "local" : null; // fail closed in production
  const h = req.headers.get("authorization") ?? "";
  if (!h.startsWith("Basic ")) return null;
  let decoded = "";
  try { decoded = atob(h.slice(6)); } catch { return null; }
  const i = decoded.indexOf(":");
  const user = decoded.slice(0, i), pass = decoded.slice(i + 1);
  const a = new TextEncoder().encode(pass), b = new TextEncoder().encode(env.APP_PASSWORD);
  if (a.length !== b.length) return null;
  let diff = 0;
  for (let k = 0; k < a.length; k++) diff |= a[k] ^ b[k];
  return diff === 0 ? (user || "user") : null;
}

/** "2026-12-10T18:00" (local, from a datetime-local input) or ISO with offset -> UTC ISO. */
function parseInputDate(v: unknown): string | null {
  if (!v || typeof v !== "string") return null;
  if (/[zZ]|[+-]\d{2}:?\d{2}$/.test(v)) return new Date(v).toISOString();
  const m = v.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
  return m ? fromLocal(+m[1], +m[2], +m[3], +m[4], +m[5]) : null;
}

function faultOut(f: S.Fault, now: string) {
  return {
    ...f, priority_needs_review: !!f.priority_needs_review, last_report: f.last_report ? JSON.parse(f.last_report) : null,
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

async function api(req: Request, env: Env, url: URL, user: string): Promise<Response> {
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
    const rows = await all<S.Fault>(db, `SELECT * FROM faults ${openOnly ? "WHERE closure_status != 'CLOSED'" : ""} ORDER BY active_deadline`);
    return json(rows.map((f) => faultOut(f, now)));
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
      if (b.work_status) await S.applyUpdate(env, f, b.note || `Work status set to ${b.work_status}`, b.work_status, "USER", user);
      else if (b.note) await S.applyUpdate(env, f, b.note, null, "USER", user);
      if (b.ismm_status) await S.setIsmmStatus(env, (await S.getFault(db, f.id))!, b.ismm_status, user);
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
    return json({ id: await S.requestEot(env, f, parseInputDate(b.requested_until), b.reason ?? null, user) });
  }
  if ((r = p.match(/^\/api\/eot\/(\d+)\/decision$/)) && m === "POST") {
    const b = await req.json<any>();
    try {
      const fid = await S.decideEot(env, +r[1], !!b.approved, parseInputDate(b.approved_until), user);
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
    const open = (await all<S.Fault>(db, "SELECT * FROM faults WHERE closure_status != 'CLOSED'")).map((f) => faultOut(f, now));
    const cur = shiftFor(now), win = shiftWindow(cur.date, cur.shift);
    const lp = localParts(now);
    const count = (fn: (f: any) => boolean) => open.filter(fn).length;
    return json({
      now, shift: { date: cur.date, shift: cur.shift, team: await S.teamOnDuty(db, now), ends: win.end },
      open: open.length, urgent: count((f) => f.priority === "URGENT"), normal: count((f) => f.priority === "NORMAL"),
      overdue: count((f) => f.sla_status === "OVERDUE"), due_soon: count((f) => f.sla_status === "DUE_SOON"),
      ready_to_close: count((f) => f.closure_status === "READY"), eot: count((f) => f.eot_status === "REQUESTED" || f.eot_status === "APPROVED"),
      new_today: (await one(db, "SELECT COUNT(*) n FROM faults WHERE created_at >= ?", fromLocal(lp.y, lp.mo, lp.d)))?.n ?? 0,
      needs_review: (await one(db, "SELECT COUNT(*) n FROM inbound_messages WHERE needs_review=1"))?.n ?? 0,
      ismm_statuses: ISMM_STATUSES,
    });
  }
  if (p === "/api/notifications" && m === "GET")
    return json(await all(db, "SELECT * FROM notifications ORDER BY id DESC LIMIT ?", Number(url.searchParams.get("limit") ?? 50)));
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
  if (p === "/api/health") return json({ ok: true, time: nowIso() });
  return err("not found", 404);
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    setOffset(Number(env.TZ_OFFSET_MINUTES ?? 480));
    const url = new URL(req.url);
    if (url.pathname === "/api/health") return json({ ok: true, time: nowIso() });
    const user = authUser(req, env);
    if (!user) return new Response("Login required", { status: 401, headers: { "www-authenticate": 'Basic realm="FID Tracker", charset="UTF-8"' } });
    if (url.pathname.startsWith("/api/")) {
      try { return await api(req, env, url, user); } catch (e) { console.error(e); return err(`Server error: ${(e as Error).message}`, 500); }
    }
    if (url.pathname === "/" || url.pathname === "/index.html")
      return new Response(PAGE as string, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
    return err("not found", 404);
  },
  async scheduled(_c: ScheduledController, env: Env, ctx: ExecutionContext) {
    setOffset(Number(env.TZ_OFFSET_MINUTES ?? 480));
    ctx.waitUntil(S.processDueEvents(env).then((n) => { if (n) console.log(`processed ${n} reminder event(s)`); }));
  },
} satisfies ExportedHandler<Env>;
