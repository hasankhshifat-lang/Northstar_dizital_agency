import { describe, expect, it } from "vitest";
import { codeKind, gtinOk, guessCategory, lookupCode, normaliseAi, parseAiJson, parsePage, parseQrText } from "../src/storeLookup";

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

import { geminiBarcode, identifyPhoto } from "../src/storeLookup";
const gemReply = (text: string, web: { uri: string; title: string }[] = []) => ({ candidates: [{ content: { parts: [{ text }] }, groundingMetadata: { groundingChunks: web.map((w) => ({ web: w })) } }] });
const gemFetch = (body: any, status = 200, seen: any[] = []) => (async (u: string, init: any) => { seen.push({ u, init }); return new Response(JSON.stringify(body), { status }); }) as unknown as typeof fetch;

describe("Gemini + Google Search", () => {
  it("names a photo with sources, sending the key in a header and the search tool", async () => {
    const seen: any[] = [];
    const f = await identifyPhoto(null, new Uint8Array([1, 2, 3]), "image/jpeg", { key: "k" }, gemFetch(gemReply(
      '```json\n{"name":"Schneider MCB 2P 16A C","brand":"Schneider Electric","model":"A9F74216","category":"Electrical","unit":"pcs","link":"https://se.com/p/A9F74216","confidence":"high"}\n```',
      [{ uri: "https://vertexaisearch.example/1", title: "se.com" }]), 200, seen));
    expect(f).toMatchObject({ found: true, name: "Schneider MCB 2P 16A C", model: "A9F74216", source: "Photo (Gemini + Google Search)", link: "https://se.com/p/A9F74216", sources: [{ title: "se.com" }] });
    expect(seen[0].init.headers["x-goog-api-key"]).toBe("k");
    const body = JSON.parse(seen[0].init.body);
    expect(body.tools).toEqual([{ google_search: {} }]);
    expect(body.contents[0].parts[1].inline_data).toEqual({ mime_type: "image/jpeg", data: "AQID" });
  });
  it("falls back to Workers AI when Gemini fails", async () => {
    const ai = { run: async () => ({ response: '{"name":"Door hinge 4in","category":"Doors & hardware"}' }) };
    const f = await identifyPhoto(ai, new Uint8Array([1]), "image/jpeg", { key: "bad" }, gemFetch({ error: { message: "API key not valid" } }, 400));
    expect(f).toMatchObject({ found: true, name: "Door hinge 4in", source: "Photo (AI)", gemini_error: "Gemini: API key not valid" });
  });
  it("trusts a barcode answer only with search sources", async () => {
    const yes = '{"found":true,"name":"Philips LED bulb 9W E27","brand":"Philips","category":"Lighting"}';
    expect((await geminiBarcode({ key: "k" }, "8718699782566", gemFetch(gemReply(yes)))).found).toBe(false);
    expect(await geminiBarcode({ key: "k" }, "8718699782566", gemFetch(gemReply(yes, [{ uri: "https://x", title: "philips.com" }]))))
      .toMatchObject({ found: true, name: "Philips LED bulb 9W E27", source: "Google Search (Gemini)" });
    expect((await geminiBarcode({ key: "k" }, "8718699782566", gemFetch(gemReply('{"found":false}', [{ uri: "https://x", title: "a" }])))).found).toBe(false);
  });
});
