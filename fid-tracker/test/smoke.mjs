// End-to-end check against a running worker: node test/smoke.mjs http://localhost:8787 [password]
import { readFileSync } from "node:fs";
const base = process.argv[2] ?? "http://localhost:8787";
let auth = {};
if (process.argv[3]) {
  const r = await fetch(base + "/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "smoke-test", password: process.argv[3] }) });
  if (!r.ok) { console.log("FAIL login", r.status); process.exit(1); }
  auth = { cookie: r.headers.get("set-cookie").split(";")[0] };
}
const src = readFileSync(new URL("./samples.ts", import.meta.url), "utf8");
const grab = (name) => { const m = src.match(new RegExp("export const " + name + " = `([\\s\\S]*?)`;")); return m[1]; };
const NORMAL_TWO = grab("NORMAL_TWO"), URGENT_APP = grab("URGENT_APP");
const FORM14527 = `FID Number: 14527\nLocation: Admin Block East Wing L1 male toilet\nCompletion Date: 07/12/26\nTrade: Plumbing\nDescription: WC sensor not working\nAction Taken: replaced sensor, tested ok\nRemark: Job complete`;
let failed = 0;
const ok = (cond, msg) => { console.log((cond ? "PASS " : "FAIL ") + msg); if (!cond) failed++; };
const j = async (path, opts = {}) => { const r = await fetch(base + path, { ...opts, headers: { ...auth, ...(opts.body && typeof opts.body === "string" ? { "content-type": "application/json" } : {}), ...(opts.headers ?? {}) } }); return [r.status, await r.json().catch(() => null)]; };

let [st, r] = await j("/api/ingest/ismm", { method: "POST", body: JSON.stringify({ text: NORMAL_TWO + "\n" + URGENT_APP }) });
ok(st === 200 && r.created.length === 3, `import 3 faults (${JSON.stringify(r)})`);
[st, r] = await j("/api/ingest/ismm", { method: "POST", body: JSON.stringify({ text: URGENT_APP }) });
ok(r.created.length === 0, "duplicate import ignored");
const [, faults] = await j("/api/faults");
const urgent = faults.find((f) => f.site_fault_number === "MHA-ICA1-FID14511");
ok(urgent.priority === "URGENT" && urgent.active_deadline === "2026-12-07T08:33:00.000Z", `urgent deadline 16:33 SGT (${urgent.active_deadline})`);
ok(urgent.location === "MHA ICA - Tuas Checkpoint > A6 Cargo Zone", "urgent location read from the unlabeled line");

// report form with a photo before the fault exists -> review, then relinks when imported
const fd = new FormData();
fd.append("text", FORM14527.replace("14527", "14526"));
fd.append("sender", "Team B");
fd.append("files", new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3])], { type: "image/jpeg" }), "after.jpg");
[st, r] = await j("/api/ingest/message", { method: "POST", body: fd });
ok(st === 200 && r.needs_review && /not in the tracker yet/.test(r.review_reason), "report for unknown FID14526 waits in review");
const late = NORMAL_TWO.split("\n\n")[1].replaceAll("FID107685", "FID107683").replace("FID14527", "FID14526").replace("/107685", "/107683");
await j("/api/ingest/ismm", { method: "POST", body: JSON.stringify({ text: late }) });
const [, f2] = await j("/api/faults");
const f14526 = f2.find((f) => f.site_fault_number === "MHA-ICA1-FID14526");
const [, d14526] = await j(`/api/faults/${f14526.id}`);
ok(d14526.closure_status === "READY" && d14526.media.length === 1, "relinked after import: ready to close, photo attached");
ok(d14526.closing_text.includes("Action taken: we clear") || d14526.closing_text.includes("Action taken:"), "closing text built");
const [mst] = [(await fetch(`${base}/api/media/${d14526.media[0].id}`, { headers: auth })).status];
ok(mst === 200, "photo served from R2");

// ISMM status flow + close
[st, r] = await j(`/api/faults/${urgent.id}`, { method: "PATCH", body: JSON.stringify({ ismm_status: "reapond onsite" }) });
ok(r.ismm_status === "Responded on Site" && r.work_status === "IN_PROGRESS", "ISMM status normalised, work in progress");
[st, r] = await j(`/api/faults/${f14526.id}`, { method: "PATCH", body: JSON.stringify({ ismm_status: "Work Completed" }) });
ok(r.closure_status === "CLOSED", "Work Completed closes the fault");

// EOT
const f14524 = f2.find((f) => f.site_fault_number === "MHA-ICA1-FID14524");
[st, r] = await j(`/api/faults/${f14524.id}/eot`, { method: "POST", body: JSON.stringify({ requested_until: "2026-12-12T18:00", reason: "pending material" }) });
[st, r] = await j(`/api/eot/${r.id}/decision`, { method: "POST", body: JSON.stringify({ approved: true }) });
ok(r.eot_status === "APPROVED" && r.active_deadline === "2026-12-12T10:00:00.000Z" && r.original_deadline !== r.active_deadline, "EOT approved moves the deadline");

// roster (manual)
[st] = await j("/api/roster", { method: "PUT", body: JSON.stringify({ shift_date: "2026-12-07", shift: "NIGHT", team: "B" }) });
const [, rost] = await j("/api/roster?from=2026-12-07");
ok(st === 200 && rost.some((x) => x.team === "B"), "roster saved");

// login / app files
ok((await fetch(base + "/manifest.webmanifest")).ok && (await fetch(base + "/sw.js")).ok, "app files public (manifest, service worker)");
{ const sw = await (await fetch(base + "/sw.js")).text(); let valid = true; try { new Function(sw); } catch { valid = false; }
  ok(valid && sw.includes('addEventListener("push"'), "service worker is real JavaScript with a push handler (not '[object Object]')"); }
const [, me] = await j("/api/me");
ok(!!me.vapid_public_key, "push key available");
[st] = await j("/api/push/subscribe", { method: "POST", body: JSON.stringify({ endpoint: "http://not-https" }) });
ok(st === 422, "bad push subscription refused");

// cron: urgent fault created 12:33 SGT is overdue now (real clock) -> OVERDUE alert
if (base.includes("localhost")) {
  await fetch(`${base}/__scheduled?cron=*+*+*+*+*`);
  await new Promise((res) => setTimeout(res, 1500));
  const [, notes] = await j("/api/notifications");
  ok(notes.some((n) => n.message.startsWith("OVERDUE MHA-ICA1-FID14511")), "cron sends the overdue alert");
}
const [, dash] = await j("/api/dashboard");
ok(dash.open === 3 && dash.overdue >= 1, `dashboard counts (${JSON.stringify({ open: dash.open, overdue: dash.overdue, ready: dash.ready_to_close })})`);
console.log(failed ? `${failed} FAILED` : "ALL PASSED");
process.exit(failed ? 1 : 0);
