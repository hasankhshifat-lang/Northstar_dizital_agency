import { describe, it, expect } from "vitest";
import { placeText, searchWords, wordsWhere } from "../src/search";

// the same rule as the SQL: a pattern "% x%" on the padded, cleaned text
const hit = (q: string, text: string) => {
  const t = ` ${text.toLowerCase().replace(/[>\/\-,.():#\n\r]/g, " ").replace(/ +/g, " ")} `;
  return searchWords(q).every((alts) => alts.some((a) => t.includes(` ${a}`)));
};

describe("FID search by place and trade", () => {
  it("needs every word, in any order", () => {
    const f = "MHA ICA - Tuas Checkpoint > Admin Block Level 4 male toilet Plumbing and Sanitary Flush Button";
    expect(hit("plumbing toilet admin", f)).toBe(true);
    expect(hit("toilet plumbing", f)).toBe(true);
    expect(hit("electrical toilet", f)).toBe(false);
  });
  it("knows the short forms", () => {
    expect(hit("arrival car barrier", "A1 Car Zone Security Vehicle Barrier System")).toBe(true);
    expect(hit("dep cargo", "Departure Cargo Booth 10")).toBe(true);
    expect(hit("aircon", "ACMV HVAC - FCU")).toBe(true);
    expect(hit("L4 toilet", "Admin Block > Level 4 toilet")).toBe(true);
    expect(hit("level 4", "Admin East Wing > 4 ACMV")).toBe(true);
    expect(hit("level 4", "Admin Block > Level 14")).toBe(false);
  });
  it("does not mix up look-alikes", () => {
    expect(hit("car", "Departure Cargo")).toBe(false);
    expect(hit("arr", "Vehicle Barrier System")).toBe(false);
    expect(hit("booth 1", "Booth 10")).toBe(false);
  });
  it("finds plurals and half-typed words", () => {
    expect(hit("lights", "Lighting")).toBe(true);
    expect(hit("plum", "Plumbing and Sanitary")).toBe(true);
  });
  it("stays inside the database limits", () => {
    const w = wordsWhere("t", searchWords("arrival arrival arrival arrival arrival arrival " + "x".repeat(200)));
    expect(w.args.length).toBeLessThan(90);
    expect(Math.max(...w.args.map((a) => a.length))).toBeLessThan(50);
  });
  it("shows area and spot together", () => {
    expect(placeText("MHA ICA - Tuas Checkpoint > Departure Cargo", "Booth 10")).toBe("Departure Cargo · Booth 10");
    expect(placeText("MHA ICA - Tuas Checkpoint", "K9 Office")).toBe("K9 Office");
    expect(placeText("MHA ICA - Tuas Checkpoint", "")).toBe("MHA ICA - Tuas Checkpoint");
  });
});
