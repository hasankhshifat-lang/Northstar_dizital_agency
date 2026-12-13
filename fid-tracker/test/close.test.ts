import { describe, expect, it } from "vitest";
import { readPage } from "../src/ismmClose";
const btn = (a: string, on: boolean) => `<div class="btn btn-sm ${on ? "btn-primary x" : "btn-default disabled"}" data-action="https://ismm-midland.sg/app/fault/${a}/5 " data-token="t">${a}</div>`;
const page = (on: string[]) => ["site_reached", "ra_acknowledged", "work_started", "work_completed"].map((a) => btn(a, on.includes(a))).join("") +
  `<input type="hidden" name="_token" value="tok"> MHA-ICA1-FID14628 <a href="/app/file/show/aa-bb.jpg/fault/5">x</a><a href="/app/file/show/cc.JPG/fault/5">y</a><a href="/app/file/show/aa-bb.jpg/fault/5">dup</a>`;
describe("close FID: reading the ISMM page", () => {
  it("finds the stage from the most advanced enabled button", () => {
    expect(readPage(page(["ra_acknowledged"]), 5).stage).toBe("ra");
    expect(readPage(page(["ra_acknowledged", "work_started"]), 5).stage).toBe("start");
    expect(readPage(page(["work_completed"]), 5).stage).toBe("complete");
    expect(readPage(page(["site_reached"]), 5).stage).toBe("not_on_site");
    expect(readPage(page([]), 5).stage).toBe("done");
  });
  it("counts distinct pictures and reads the token and FID", () => {
    const p = readPage(page(["ra_acknowledged"]), 5);
    expect(p.images).toBe(2); expect(p.token).toBe("tok"); expect(p.site_fid).toBe("MHA-ICA1-FID14628");
  });
});
