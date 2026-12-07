import { describe, expect, it } from "vitest";
import { makeSession, readSession } from "../src/auth";

describe("session cookie", () => {
  it("round trip, wrong secret, tampering", async () => {
    const v = await makeSession("Ali (Team B)", "pw1");
    expect(await readSession(`x=1; fid=${v}`, "pw1")).toBe("Ali (Team B)");
    expect(await readSession(`fid=${v}`, "pw2")).toBeNull();
    const [n, exp, sig] = v.split(".");
    expect(await readSession(`fid=${n}.${Number(exp) + 999}.${sig}`, "pw1")).toBeNull();
    expect(await readSession(null, "pw1")).toBeNull();
  });
});
