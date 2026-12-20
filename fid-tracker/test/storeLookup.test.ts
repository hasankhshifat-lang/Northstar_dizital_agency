import { describe, expect, it } from "vitest";
import { codeKind, gtinOk, guessCategory, identifyPhoto, lookupCode, normaliseAi, parseAiJson, parsePage, parseQrText } from "../src/storeLookup";

const fake = (routes: Record<string, any>) => (async (u: string) => {
  const k = Object.keys(routes).find((x) => String(u).includes(x));
  if (!k) return new Response("nope", { status: 404 });
  const v = routes[k];
  return typeof v === "string" ? new Response(v, { headers: { "content-type": "text/html" } }) : new Response(JSON.stringify(v), { headers: { "content-type": "application/json" } });
}) as unknown as typeof fetch;

describe("store product lookup", () => {
  it("classifies codes", () => {
    expect(gtinOk("4006381333931")).toBe(true);
    expect(gtinOk("4006381333932")).toBe(false);
    expect(codeKind("4006381333931")).toBe("gtin");
    expect(codeKind("https://example.com/p/1")).toBe("url");
    expect(codeKind("TCP-00012")).toBe("code");
    expect(codeKind("Model: AB-12; Brand: Acme")).toBe("text");
  });
  it("guesses categories", () => {
    expect(guessCategory("Philips LED tube 18W T8")).toBe("Lighting");
    expect(guessCategory("Schneider MCB 2 pole 32A")).toBe("Electrical");
    expect(guessCategory("Ball valve 1/2 inch brass")).toBe("Plumbing");
  });
  it("reads a product page from a QR link", () => {
    const f = parsePage(`<html><head><title>x</title><meta property="og:title" content="Acme Door Closer DC-200 &amp; arm"><meta property="og:image" content="/i.jpg">
      <script type="application/ld+json">{"@type":"Product","name":"Acme Door Closer DC-200","brand":{"name":"Acme"},"mpn":"DC-200","description":"Hydraulic door closer"}</script></head></html>`, "https://shop.example.com/p");
    expect(f).toMatchObject({ found: true, name: "Acme Door Closer DC-200", brand: "Acme", model: "DC-200", category: "Doors & hardware", image: "https://shop.example.com/i.jpg" });
  });
  it("reads QR text lines", () => {
    expect(parseQrText("Brand: Acme\nModel: FCU-9\nDescription: Fan coil filter 600x600")).toMatchObject({ found: true, name: "Fan coil filter 600x600", brand: "Acme", model: "FCU-9", category: "ACMV" });
  });
  it("looks up a barcode, falling through databases", async () => {
    const f = await lookupCode("4006381333931", fake({ "upcitemdb": { code: "EXCEED_LIMIT" }, "openproductsfacts": { status: 0 },
      "openfoodfacts": { status: 1, product: { product_name: "Surface cleaner", brands: "Acme,Other", quantity: "1 L" } } }));
    expect(f).toMatchObject({ found: true, name: "Surface cleaner 1 L", brand: "Acme", source: "Open Food Facts" });
    expect((await lookupCode("4006381333931", fake({}))).found).toBe(false);
    expect((await lookupCode("http://127.0.0.1/admin", fake({}))).found).toBe(false);
  });
  it("normalises the photo reply", () => {
    const j = parseAiJson('Sure! {"name":"LED panel 600x600 40W","brand":"Philips","category":"lighting","unit":"PCS","barcode":"4006381333931","confidence":"High"}');
    expect(normaliseAi(j)).toMatchObject({ found: true, name: "LED panel 600x600 40W", category: "Lighting", unit: "pcs", barcode: "4006381333931", confidence: "high" });
    expect(normaliseAi(parseAiJson("no idea")).found).toBe(false);
  });
});

describe("lookup coverage", () => {
  it("retries UPCitemdb once when it says slow down", async () => {
    let n = 0;
    const f = await lookupCode("4006381333931", (async (u: string) => {
      if (String(u).includes("upcitemdb")) return new Response(JSON.stringify(n++ ? { items: [{ title: "Stabilo pens", brand: "Stabilo" }] } : { code: "TOO_FAST" }));
      return new Response("{}", { status: 404 });
    }) as unknown as typeof fetch);
    expect(f).toMatchObject({ found: true, name: "Stabilo pens", source: "UPCitemdb" }); expect(n).toBe(2);
  });
  it("tries the other form of a UPC/EAN and lists what was checked", async () => {
    const seen: string[] = [];
    const f = await lookupCode("036000291452", (async (u: string) => { seen.push(String(u));
      if (String(u).includes("openfoodfacts") && String(u).includes("/0036000291452.json")) return new Response(JSON.stringify({ status: 1, product: { product_name: "Tissue" } }));
      return new Response(JSON.stringify(String(u).includes("upcitemdb") ? { code: "EXCEED_LIMIT" } : { status: 0 }));
    }) as unknown as typeof fetch);
    expect(f).toMatchObject({ found: true, name: "Tissue", source: "Open Food Facts" });
    const miss = await lookupCode("036000291452", fake({ "upcitemdb": { code: "EXCEED_LIMIT" }, "facts": { status: 0 } }));
    expect(miss.tried).toEqual(["UPCitemdb (daily limit reached)", "Open Products Facts", "Open Food Facts", "Open Beauty Facts"]);
  });
  it("searches part numbers and keeps only results that carry the number", async () => {
    const items = { items: [{ title: "Some other breaker", model: "XYZ" }, { title: "Schneider Acti9 iC60N MCB 2P 16A", brand: "Schneider", model: "A9F74216" }] };
    expect(await lookupCode("A9F74216", fake({ "upcitemdb.com/prod/trial/search": items }))).toMatchObject({ found: true, name: "Schneider Acti9 iC60N MCB 2P 16A", model: "A9F74216", source: "UPCitemdb search" });
    expect((await lookupCode("A9F74216", fake({ "upcitemdb.com/prod/trial/search": { items: [{ title: "Unrelated", model: "B1" }] } }))).found).toBe(false);
  });
});

describe("photo reading with two models", () => {
  it("keeps the more certain reading and offers the other", async () => {
    const replies: Record<string, string> = {
      "@cf/meta/llama-4-scout-17b-16e-instruct": '{"name":"Food product can","confidence":"low"}',
      "@cf/mistralai/mistral-small-3.1-24b-instruct": '{"name":"Glade automatic spray refill Wild Berries 175 g","brand":"Glade","category":"Cleaning","confidence":"high"}',
    };
    const ai = { run: async (m: string) => ({ response: replies[m] ?? "" }) };
    const f = await identifyPhoto(ai, new Uint8Array([1]));
    expect(f).toMatchObject({ found: true, name: "Glade automatic spray refill Wild Berries 175 g", brand: "Glade", model_used: "@cf/mistralai/mistral-small-3.1-24b-instruct" });
    expect(f.alts?.[0].name).toBe("Food product can");
  });
  it("tries the third model only when both fail", async () => {
    const used: string[] = [];
    const ai = { run: async (m: string) => { used.push(m); if (m.includes("gemma")) return { response: '{"name":"Door hinge"}' }; throw new Error("busy"); } };
    expect(await identifyPhoto(ai, new Uint8Array([1]))).toMatchObject({ found: true, name: "Door hinge" });
    expect(used.length).toBe(3);
  });
});

describe("readers that disagree", () => {
  it("marks the answer unsure when the two models name different products", async () => {
    const replies: Record<string, string> = {
      "@cf/meta/llama-4-scout-17b-16e-instruct": '{"name":"Food product","confidence":"low"}',
      "@cf/mistralai/mistral-small-3.1-24b-instruct": '{"name":"Coffee","brand":"Tchibo","confidence":"high"}',
    };
    const f = await identifyPhoto({ run: async (m: string) => ({ response: replies[m] }) }, new Uint8Array([1]));
    expect(f).toMatchObject({ name: "Coffee", confidence: "low" });
    const same: Record<string, string> = { ...replies, "@cf/meta/llama-4-scout-17b-16e-instruct": '{"name":"Tchibo coffee beans","brand":"Tchibo","confidence":"medium"}' };
    expect((await identifyPhoto({ run: async (m: string) => ({ response: same[m] }) }, new Uint8Array([1]))).confidence).toBe("high");
  });
});

describe("Brave Search for barcodes", () => {
  const brave = (results: any[], status = 200) => (async (u: string, init: any) => {
    if (String(u).includes("api.search.brave.com")) { expect(init.headers["x-subscription-token"]).toBe("bk"); return new Response(JSON.stringify({ web: { results } }), { status }); }
    return new Response(JSON.stringify(String(u).includes("upcitemdb") ? { code: "EXCEED_LIMIT" } : { status: 0 }));
  }) as unknown as typeof fetch;
  const glade = [{ title: "Glade Automatic Spray Refill Wild Berries 175g - Shopee Indonesia", url: "https://shopee.co.id/glade-8992779072307", description: "Barcode 8992779072307 Glade refill" },
    { title: "Unrelated page", url: "https://x.com", description: "nothing" }];
  it("names the product from results that carry the number (AI summary)", async () => {
    const ai = { run: async (_m: string, inp: any) => { expect(inp.messages[0].content).not.toContain("Unrelated page");
      return { response: '{"found":true,"name":"Glade automatic spray refill Wild Berries 175 g","brand":"Glade","category":"Cleaning","unit":"pcs","confidence":"high"}' }; } };
    const f = await lookupCode("8992779072307", brave(glade), { braveKey: "bk", ai });
    expect(f).toMatchObject({ found: true, name: "Glade automatic spray refill Wild Berries 175 g", brand: "Glade", source: "Brave Search", link: "https://shopee.co.id/glade-8992779072307" });
    expect(f.sources?.[0].title).toBe("shopee.co.id");
  });
  it("without AI uses the first title; ignores results without the number; reports a bad key", async () => {
    expect(await lookupCode("8992779072307", brave(glade), { braveKey: "bk" })).toMatchObject({ found: true, name: "Glade Automatic Spray Refill Wild Berries 175g", confidence: "low" });
    const none = await lookupCode("8992779072307", brave([glade[1]]), { braveKey: "bk" });
    expect(none.found).toBe(false); expect(none.tried).toContain("Brave Search");
    expect((await lookupCode("8992779072307", brave([], 401), { braveKey: "bk" })).tried).toContain("Brave Search (key not accepted)");
    expect((await lookupCode("8992779072307", brave(glade))).found).toBe(false); // no key: Brave is not called
  });
});

import { gs1Origin } from "../src/storeLookup";
describe("gs1Origin", () => {
  it("names the registering country", () => {
    expect(gs1Origin("9300697130860")).toBe("Australia");
    expect(gs1Origin("8992779072307")).toBe("Indonesia");
    expect(gs1Origin("8881234567890")).toBe("Singapore");
    expect(gs1Origin("ABC")).toBeUndefined();
  });
});
