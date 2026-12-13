// "Close FID" (owner 2026-12-14): takes a FID from where it is in ISMM to Work Completed, the way a person would on the
// Fault Detail page: RA Conducted -> Work Started -> every picture (Add Picture) -> Work Completed with the action taken.
// Every step re-reads the page first and acts only if the FID is at the expected stage, then re-reads it to confirm.
// Nothing else in ISMM is changed. Never opens /logout, never touches login/OTP beyond the normal saved session.
import { ismmGet, ismmPostForm, withSession } from "./ismm";
import type { Env } from "./services";

type Jar = Map<string, string>;
export type Stage = "not_on_site" | "ra" | "start" | "complete" | "done";
export interface PageInfo { ismm_id: number; site_fid: string | null; fault_number: string | null; description: string | null; location: string | null;
  stage: Stage; images: number; ra_rows: number; token: string | null; comments: string }

const strip = (h: string) => h.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, " ");
const btnOn = (html: string, action: string) => {
  const m = html.match(new RegExp(`<div class="([^"]*)"[^>]*data-action="[^"]*/fault/${action}/\\d+\\s*"`));
  return !!m && !/\bdisabled\b/.test(m[1]);
};

export function readPage(html: string, ismmId: number): PageInfo {
  // the most advanced button ISMM offers right now (an earlier one may stay enabled)
  const stage: Stage = btnOn(html, "work_completed") ? "complete" : btnOn(html, "work_started") ? "start" : btnOn(html, "ra_acknowledged") ? "ra"
    : btnOn(html, "site_reached") || btnOn(html, "fault_responded") ? "not_on_site" : "done";
  const text = strip(html);
  const raForm = html.slice(html.indexOf('id="form-fault-ra-acknowledged"'), html.indexOf("</form>", html.indexOf('id="form-fault-ra-acknowledged"')));
  return {
    ismm_id: ismmId,
    site_fid: text.match(/\b[A-Z0-9]+-[A-Z0-9]+-FID\d+\b/)?.[0] ?? null,
    fault_number: text.match(/\bFID\d{5,}\b/)?.[0] ?? null,
    description: null, location: null, stage,
    images: new Set([...html.matchAll(new RegExp(`/file/show/([0-9a-f-]+\\.(?:jpe?g|png|gif))/fault/${ismmId}`, "gi"))].map((m) => m[1].toLowerCase())).size,
    ra_rows: (raForm.match(/class="[^"]*ra-check/g) ?? []).length,
    token: html.match(/name="_token"\s+value="([^"]+)"/)?.[1] ?? null,
    comments: text,
  };
}

async function readText(jar: Jar, base: string, id: number) {
  const { body } = await ismmGet(jar, base, `/fault/show_text/${id}`, true);
  const t = body.split("\n").map((l) => l.trim());
  const get = (k: string) => t.find((l) => l.startsWith(k + " - "))?.slice(k.length + 3).trim() ?? null;
  return { site_fid: get("Site Fault Number"), fault_number: get("Fault Number"), description: get("Description"), location: get("Location"),
    location_remarks: get("Location Remarks") };
}

/** Current state of one fault in ISMM (read only). */
export async function closeInfo(env: Env, ismmId: number) {
  return withSession(env, async (jar, base) => {
    const { res, body } = await ismmGet(jar, base, `/fault/${ismmId}`);
    if (res.status !== 200) throw new Error(`ISMM fault page: HTTP ${res.status}`);
    const p = readPage(body, ismmId), t = await readText(jar, base, ismmId);
    const { comments, token, ...rest } = p;
    return { ...rest, site_fid: t.site_fid ?? p.site_fid, fault_number: t.fault_number ?? p.fault_number, description: t.description,
      location: [t.location, t.location_remarks].filter(Boolean).join(" · ") || null };
  });
}

const NEXT: Record<string, Stage> = { ra: "start", start: "complete" };
const fail = (msg: string) => { throw new Error(msg); };
const errText = (body: string) => { try { const j = JSON.parse(body); return String(Object.values(j.errors ?? {})[0] ?? j.message ?? j.error ?? body).slice(0, 200); } catch { return body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 160); } };

/** One step. `expectSite` must match the ISMM page (double check it is the right FID) or nothing is sent. */
export async function closeStep(env: Env, ismmId: number, expectSite: string, step: "ra" | "start" | "photo" | "complete",
  opts: { comment?: string; photo?: File; images_before?: number }) {
  return withSession(env, async (jar, base) => {
    const ref = `${base}/fault/${ismmId}`;
    const load = async () => { const { res, body } = await ismmGet(jar, base, `/fault/${ismmId}`); if (res.status !== 200) fail(`ISMM fault page: HTTP ${res.status}`); return readPage(body, ismmId); };
    const t = await readText(jar, base, ismmId);
    if ((t.site_fid ?? "").toUpperCase() !== expectSite.toUpperCase()) fail(`Safety stop: ISMM fault ${ismmId} is ${t.site_fid ?? "unknown"}, not ${expectSite}. Nothing was sent.`);
    const before = await load();
    if (!before.token) fail("ISMM page has no security token; nothing was sent.");
    const form = new FormData();
    form.set("_token", before.token!); form.set("_method", "POST");
    if (step === "ra" || step === "start") {
      if (before.stage !== step) return { skipped: true, stage: before.stage, images: before.images }; // already past it
      if (step === "ra") {
        if (before.ra_rows) fail("This FID has Risk Assessments listed in ISMM to choose from. Do the RA step in ISMM yourself, then press Close the FID again.");
        form.set("comment", ""); form.set("ra_confirm", "1");
      } else form.set("comment", opts.comment ?? "");
      const r = await ismmPostForm(jar, base, `/fault/${step === "ra" ? "ra_acknowledged" : "work_started"}/${ismmId}`, form, ref);
      if (r.status >= 400) fail(`ISMM refused ${step === "ra" ? "RA Conducted" : "Work Started"}: ${errText(r.body)}`);
      const after = await load();
      if (after.stage === step) fail(`ISMM did not move past ${step === "ra" ? "RA Conducted" : "Work Started"} (HTTP ${r.status}). Check the FID in ISMM.`);
      return { skipped: false, stage: after.stage, images: after.images, expected: NEXT[step] };
    }
    if (step === "photo") {
      if (!opts.photo) fail("No picture given.");
      if (before.stage !== "complete") fail(`Pictures go in after Work Started; ISMM shows this FID at "${before.stage}".`);
      form.set("fault_id", String(ismmId));
      form.append("picture_attachment[]", opts.photo!, opts.photo!.name || "photo.jpg");
      const r = await ismmPostForm(jar, base, `/fault/add_images`, form, ref);
      if (r.status >= 400) fail(`ISMM refused the picture ${opts.photo!.name}: ${errText(r.body)}`);
      const after = await load();
      if (after.images < before.images + 1) fail(`Picture ${opts.photo!.name} did not appear in ISMM (pictures ${before.images} → ${after.images}). Stopped before Work Completed.`);
      return { skipped: false, stage: after.stage, images: after.images };
    }
    // complete
    const comment = (opts.comment ?? "").trim();
    if (!comment) fail("Action taken is empty.");
    if (before.stage !== "complete") fail(`ISMM shows this FID at "${before.stage}", not ready for Work Completed.`);
    if (opts.images_before !== undefined && before.images < opts.images_before) fail(`Picture count in ISMM (${before.images}) is lower than expected (${opts.images_before}). Stopped before Work Completed.`);
    form.set("comment", comment);
    const r = await ismmPostForm(jar, base, `/fault/work_completed/${ismmId}`, form, ref);
    if (r.status >= 400) fail(`ISMM refused Work Completed: ${errText(r.body)}`);
    const after = await load();
    if (after.stage === "complete") fail(`ISMM did not record Work Completed (HTTP ${r.status}). Check the FID in ISMM.`);
    const norm = (x: string) => x.replace(/\s+/g, " ").trim().toLowerCase();
    const written = norm(after.comments).includes(norm(comment).slice(0, 60));
    return { skipped: false, stage: after.stage, images: after.images, action_found: written };
  });
}
