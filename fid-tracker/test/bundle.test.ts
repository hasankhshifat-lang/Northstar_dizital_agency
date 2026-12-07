// @ts-nocheck  (node-only test file)
// The service worker must be shipped as text: a .js import would be bundled as code and served as "[object Object]".
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("bundled files", () => {
  it("service worker source is plain text with a push handler and parses as JavaScript", () => {
    const src = readFileSync(new URL("../public/sw.txt", import.meta.url), "utf8");
    expect(src).toContain('addEventListener("push"');
    expect(() => new Function(src)).not.toThrow();
  });
  it("wrangler bundles .txt as Text and index.ts imports the .txt", () => {
    expect(readFileSync(new URL("../wrangler.toml", import.meta.url), "utf8")).toMatch(/type = "Text"[\s\S]*\*\*\/\*\.txt/);
    expect(readFileSync(new URL("../src/index.ts", import.meta.url), "utf8")).toContain('from "../public/sw.txt"');
  });
});
