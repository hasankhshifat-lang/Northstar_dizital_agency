import { describe, expect, it } from "vitest";
import { hidePeople, hideText, namePattern, viewAllowed, viewEmpty } from "../src/viewer";

describe("visitors are view only", () => {
  it("refuses every change", () => {
    for (const m of ["POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]) for (const p of ["/api/faults/1", "/api/store", "/api/alerts/state", "/api/roster", "/api/ismm/sync"]) expect(viewAllowed(m, p)).toBe(false);
  });
  it("allows browsing and refuses what is not listed", () => {
    for (const p of ["/api/me", "/api/faults", "/api/faults/12", "/api/search", "/api/store", "/api/store/3/photo", "/api/export", "/api/ismm/fault/107600"]) expect(viewAllowed("GET", p)).toBe(true);
    for (const p of ["/api/review", "/api/push/devices", "/api/store/lookup", "/api/media/1", "/api/status", "/api/close/recent", "/api/new-thing", "/api/faults/1/media"]) expect(viewAllowed("GET", p)).toBe(false);
    expect(viewEmpty("GET", "/api/review")).toBe(true); expect(viewEmpty("POST", "/api/review")).toBe(false);
  });
});
describe("people are hidden", () => {
  const re = namePattern(["Jane Testperson", "user", "ICA", "Tan A.B.", null]);
  it("empties person fields, also nested", () => {
    const o = hidePeople({ reported_by: "X", list: [{ end_user_name: "Y", end_user_contact: "80000001", updated_by: "Z", actor: "Q", trade: "ACMV" }], call_centre_tel: "60000000" }, re);
    expect(o).toEqual({ reported_by: null, list: [{ end_user_name: null, end_user_contact: null, updated_by: null, actor: null, trade: "ACMV" }], call_centre_tel: null });
  });
  it("takes names, phones and emails out of texts", () => {
    expect(hideText("Call jane testperson 9123 4567 or +65 81234567, a.b@c.com", re)).toBe("Call (hidden) (hidden) or (hidden), (hidden)");
    expect(hideText("inform Mr Lee when done", re)).not.toMatch(/Lee/);
    expect(hideText("Reported By - Somebody New\nLocation - Level 2", re)).toBe("Reported By - (hidden)\nLocation - Level 2");
  });
  it("keeps FIDs, dates, barcodes and ordinary words", () => {
    const s = "MHA-ICA1-FID14628 due 2026-12-28T04:30:00.000Z at A6, pls call user at Level 4";
    expect(hideText(s, re)).toBe(s);
    expect(hidePeople({ code: "88801234", trade: "Jane Testperson", created_at: "2026-12-28" }, re)).toEqual({ code: "88801234", trade: "Jane Testperson", created_at: "2026-12-28" });
  });
});
