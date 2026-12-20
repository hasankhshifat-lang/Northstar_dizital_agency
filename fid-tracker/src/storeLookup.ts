// Store: details for a new product (owner 2026-12-20: "scan bar code for new products will get the details of that product.
// If no bar code or QR code, use Google Lens to scan the product to get the details").
//  - a barcode (EAN/UPC/GTIN) is looked up in free product databases (UPCitemdb trial, Open Products/Food Facts);
//  - a QR code with a link: the linked page's title/description; a QR code with text: its "Model: …" style lines;
//  - a photo: Cloudflare Workers AI reads the label and names the product; the same photo can be opened in Google Lens
//    (lens.google.com/uploadbyurl) for a full web search. Nothing is added to the store until the user presses Add.

export type Found = {
  found: boolean; name?: string; brand?: string; model?: string; category?: string; unit?: string; details?: string;
  image?: string; source?: string; link?: string; text_seen?: string; barcode?: string; confidence?: string;
  sources?: { title: string; uri: string }[];
};
/** Gemini with Google Search (owner 2026-12-20). Without a key the free lists + Workers AI are used. */
export type GeminiCfg = { key?: string; model?: string };
export const CATEGORIES = ["Electrical", "Lighting", "Plumbing", "ACMV", "Building / civil", "Doors & hardware", "Cleaning", "Safety", "Tools", "Consumables", "IT / CCTV", "Others"];
export const UNITS = ["pcs", "box", "set", "roll", "m", "litre", "kg", "pack"];

const cut = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "") || undefined;

export function codeKind(code: string): "url" | "gtin" | "text" | "code" {
  const c = code.trim();
  if (/^https?:\/\/\S+$/i.test(c)) return "url";
  if (/^\d{8}$|^\d{12,14}$/.test(c) && gtinOk(c)) return "gtin";
  if (/[\s:;=]/.test(c) && c.length > 12) return "text";
  return "code";
}
/** GS1 check digit (EAN-8, UPC-A, EAN-13, GTIN-14) */
export function gtinOk(d: string): boolean {
  const n = d.split("").map(Number), chk = n.pop()!;
  const sum = n.reverse().reduce((s, x, i) => s + x * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === chk;
}

/** keyword → category (first match wins) */
export function guessCategory(text: string): string | undefined {
  const t = text.toLowerCase();
  const rules: [RegExp, string][] = [
    [/\b(led|lamp|bulb|tube|downlight|floodlight|luminaire|light fitting|fluorescent|t8|t5|emergency light|exit sign)\b/, "Lighting"],
    [/\b(cctv|camera|nvr|dvr|router|switch port|network|rj45|cat ?6|hdmi|access point)\b/, "IT / CCTV"],
    [/\b(breaker|mcb|rccb|elcb|cable|wire|socket|plug|switch|fuse|contactor|relay|terminal|isolator|conduit|trunking|electrical|volt|ampere|\d+ ?v\b|\d+ ?a\b)/, "Electrical"],
    [/\b(pipe|valve|tap|faucet|flush|cistern|toilet|urinal|basin|sink|drain|plumb|pvc|ppr|hose|bidet|water heater|ball ?cock)\b/, "Plumbing"],
    [/\b(aircon|air con|fan coil|fcu|ahu|compressor|refrigerant|r32|r410|filter|thermostat|duct|blower|exhaust fan|acmv)\b/, "ACMV"],
    [/\b(hinge|lock|door|closer|handle|latch|padlock|key|cylinder|bolt|hardware)\b/, "Doors & hardware"],
    [/\b(paint|cement|tile|grout|sealant|silicone|plaster|board|ceiling|adhesive|epoxy|primer)\b/, "Building / civil"],
    [/\b(detergent|cleaner|soap|bleach|tissue|towel|mop|broom|bin liner|disinfect|sanitiser|sanitizer)\b/, "Cleaning"],
    [/\b(glove|helmet|goggle|mask|vest|harness|safety|ear ?plug|first aid|extinguisher)\b/, "Safety"],
    [/\b(drill|screwdriver|spanner|wrench|plier|hammer|saw|meter|tester|ladder|tool)\b/, "Tools"],
    [/\b(screw|nail|anchor|rawl|cable tie|tape|battery|batteries|glue|lubricant|wd-?40|washer|nut)\b/, "Consumables"],
  ];
  return rules.find(([re]) => re.test(t))?.[1];
}

/** title / description / brand / image from a product web page (Open Graph, schema.org, <title>) */
export function parsePage(html: string, url: string): Found {
  const meta = (k: string) => {
    const re = new RegExp(`<meta[^>]+(?:property|name|itemprop)=["']${k}["'][^>]*>`, "i"), tag = html.match(re)?.[0];
    return tag?.match(/content=["']([^"']*)["']/i)?.[1];
  };
  const dec = (s?: string) => s?.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d));
  let name = dec(meta("og:title") || meta("twitter:title") || html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]);
  let brand = dec(meta("product:brand") || meta("og:brand") || meta("brand"));
  let model: string | undefined, image = dec(meta("og:image")) || undefined, details = dec(meta("og:description") || meta("description"));
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const j = JSON.parse(m[1]); const list = Array.isArray(j) ? j : j["@graph"] ?? [j];
      const pr = list.find((x: any) => /product/i.test(String(x?.["@type"])));
      if (pr) { name = pr.name || name; brand = (typeof pr.brand === "string" ? pr.brand : pr.brand?.name) || brand; model = pr.model || pr.mpn || pr.sku;
        details = pr.description || details; image = (Array.isArray(pr.image) ? pr.image[0] : pr.image?.url ?? pr.image) || image; break; }
    } catch { /* not JSON */ }
  }
  if (image && !/^https?:/i.test(image)) { try { image = new URL(image, url).href; } catch { image = undefined; } }
  name = cut(name, 120); if (name && brand && name.endsWith(` | ${brand}`)) name = name.slice(0, -brand.length - 3);
  if (!name) return { found: false, link: url, source: "QR link" };
  return { found: true, name, brand: cut(brand, 60), model: cut(model, 60), details: cut(details, 300), image, link: url, source: "QR link", category: guessCategory(`${name} ${details ?? ""}`) };
}

/** a QR code holding text: "Model: X", "P/N: Y", "Description: …" lines, or a short product line */
export function parseQrText(text: string): Found {
  const lines = text.split(/[\r\n;|]+/).map((l) => l.trim()).filter(Boolean);
  const kv: Record<string, string> = {};
  for (const l of lines) { const m = l.match(/^([A-Za-z /#.]{2,24})\s*[:=]\s*(.+)$/); if (m) kv[m[1].toLowerCase().replace(/[^a-z]/g, "")] = m[2].trim(); }
  const pick = (...k: string[]) => k.map((x) => kv[x]).find(Boolean);
  const name = pick("name", "product", "productname", "description", "desc", "item", "itemname", "material") ?? (lines.length && !lines[0].includes(":") ? lines[0] : undefined);
  const brand = pick("brand", "make", "manufacturer", "mfr", "mfg"), model = pick("model", "modelno", "pn", "partno", "partnumber", "mpn", "type");
  const nm = cut(name ?? (model ? [brand, model].filter(Boolean).join(" ") : undefined), 120);
  if (!nm) return { found: false };
  return { found: true, name: nm, brand: cut(brand, 60), model: cut(model, 60), details: cut(lines.join(" · "), 300), source: "QR code text", category: guessCategory(text) };
}

function okHost(u: URL) {
  if (!/^https?:$/.test(u.protocol) || (u.port && !["80", "443"].includes(u.port))) return false;
  const h = u.hostname.toLowerCase();
  return !(h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || /^[\d.]+$/.test(h) || h.includes(":"));
}

async function getJson(fetcher: typeof fetch, url: string): Promise<any> {
  const r = await fetcher(url, { headers: { "user-agent": "TCP-FID-Tracker/1.0 (store inventory)", accept: "application/json" }, signal: AbortSignal.timeout(6000) });
  if (!r.ok) return null;
  return r.json().catch(() => null);
}

/** look a scanned code up. fetcher is injectable for tests. */
export async function lookupCode(code: string, fetcher: typeof fetch = fetch, gem: GeminiCfg = {}): Promise<Found> {
  const c = code.trim().slice(0, 500), kind = codeKind(c);
  if (kind === "url") {
    let u: URL; try { u = new URL(c); } catch { return { found: false }; }
    if (!okHost(u)) return { found: false, link: c, source: "QR link" };
    try {
      const r = await fetcher(u.href, { headers: { "user-agent": "Mozilla/5.0 (compatible; TCP-FID-Tracker/1.0)", accept: "text/html" }, redirect: "follow", signal: AbortSignal.timeout(6000) });
      if (!r.ok || !/html/i.test(r.headers.get("content-type") ?? "")) return { found: false, link: u.href, source: "QR link" };
      const html = (await r.text()).slice(0, 400_000);
      return parsePage(html, r.url || u.href);
    } catch { return { found: false, link: u.href, source: "QR link" }; }
  }
  if (kind === "text") return parseQrText(c);
  if (kind !== "gtin") return { found: false };
  // 1) UPCitemdb free trial (broad retail coverage, ~100 lookups a day)
  try {
    const j = await getJson(fetcher, `https://api.upcitemdb.com/prod/trial/lookup?upc=${c}`), it = j?.items?.[0];
    if (it?.title) return { found: true, name: cut(it.title, 120), brand: cut(it.brand, 60), model: cut(it.model, 60), details: cut(it.description, 300),
      image: it.images?.[0], source: "UPCitemdb", category: guessCategory(`${it.title} ${it.category ?? ""}`) };
  } catch { /* next */ }
  // 2) Open Products Facts (non-food), 3) Open Food Facts (food, drinks, cleaning products)
  for (const [host, src] of [["world.openproductsfacts.org", "Open Products Facts"], ["world.openfoodfacts.org", "Open Food Facts"], ["world.openbeautyfacts.org", "Open Beauty Facts"]]) {
    try {
      const j = await getJson(fetcher, `https://${host}/api/v2/product/${c}.json?fields=product_name,generic_name,brands,categories,quantity,image_front_url,image_url`);
      const p = j?.status === 1 ? j.product : null;
      if (p?.product_name) return { found: true, name: cut([p.product_name, p.quantity].filter(Boolean).join(" "), 120), brand: cut(String(p.brands ?? "").split(",")[0], 60),
        details: cut(p.generic_name || p.categories, 300), image: p.image_front_url || p.image_url, source: src, category: guessCategory(`${p.product_name} ${p.categories ?? ""}`) };
    } catch { /* next */ }
  }
  // 4) not in the free lists: Gemini searches Google for the number (only trusted when a search result backs it)
  if (gem.key) { const g = await geminiBarcode(gem, c, fetcher).catch(() => null); if (g?.found) return g; }
  return { found: false };
}

/** pull the first {...} JSON object out of a model reply */
export function parseAiJson(text: string): Record<string, any> | null {
  const s = text.indexOf("{"), e = text.lastIndexOf("}");
  if (s < 0 || e <= s) return null;
  try { return JSON.parse(text.slice(s, e + 1)); } catch { return null; }
}

const PROMPT = `You help a building-maintenance store clerk add a spare part to the store inventory. Look at the photo and identify the product.
Read any printed text: brand, model or part number, ratings (e.g. 18W, 230V, 16A), size, colour, quantity in the pack.
Reply with ONLY one JSON object, no other text:
{"name": "short inventory name, e.g. LED tube 4ft 18W T8 daylight", "brand": "", "model": "model or part number exactly as printed, or empty",
 "category": "one of: ${CATEGORIES.join(", ")}", "unit": "one of: ${UNITS.join(", ")}", "details": "one line: size, ratings, colour, pack size",
 "text_seen": "the printed text you can read", "barcode": "barcode digits if printed under a barcode, else empty", "confidence": "high, medium or low"}
Never invent a brand or model number you cannot read; leave it empty. If the product is unclear, give your best general name with low confidence.`;

export function normaliseAi(j: Record<string, any> | null): Found {
  if (!j || !cut(j.name, 120)) return { found: false };
  const cat = CATEGORIES.find((c) => c.toLowerCase() === String(j.category ?? "").toLowerCase()) ?? guessCategory(`${j.name} ${j.details ?? ""}`);
  const unit = UNITS.find((u) => u === String(j.unit ?? "").toLowerCase());
  const bc = String(j.barcode ?? "").replace(/\D/g, "");
  return { found: true, name: cut(j.name, 120), brand: cut(j.brand, 60), model: cut(j.model, 60), category: cat, unit, details: cut(j.details, 300),
    text_seen: cut(j.text_seen, 400), barcode: bc && codeKind(bc) === "gtin" ? bc : undefined, confidence: cut(j.confidence, 10)?.toLowerCase(), source: "Photo (AI)" };
}

const b64 = (bytes: Uint8Array) => { let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };

export const GEMINI_MODELS = ["gemini-flash-latest", "gemini-2.5-flash"];

/** one Gemini call with the Google Search tool; returns the reply text and the web pages it used */
export async function geminiCall(gem: GeminiCfg, parts: any[], fetcher: typeof fetch = fetch): Promise<{ text: string; sources: { title: string; uri: string }[]; model: string }> {
  let last = "";
  for (const model of gem.model ? [gem.model] : GEMINI_MODELS) {
    const r = await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": gem.key! }, signal: AbortSignal.timeout(45000),
      body: JSON.stringify({ contents: [{ role: "user", parts }], tools: [{ google_search: {} }], generationConfig: { temperature: 0.1 } }),
    });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) { last = j?.error?.message ?? `HTTP ${r.status}`; if (r.status === 404 || r.status === 400 && /model/i.test(last)) continue; throw new Error(`Gemini: ${last}`); }
    const cand = j?.candidates?.[0];
    const text = (cand?.content?.parts ?? []).map((x: any) => x.text ?? "").join("");
    const sources = (cand?.groundingMetadata?.groundingChunks ?? []).map((c: any) => c.web).filter((w: any) => w?.uri)
      .slice(0, 4).map((w: any) => ({ title: String(w.title ?? "source").slice(0, 80), uri: String(w.uri) }));
    return { text, sources, model };
  }
  throw new Error(`Gemini: ${last || "no model available"}`);
}

const GEM_PHOTO = PROMPT.replace("Never invent", "Use Google Search with the brand, model and text you can read to confirm the exact product name and model, and add \"link\": the best product page URL you found.\nNever invent");

export async function geminiPhoto(gem: GeminiCfg, bytes: Uint8Array, mime: string, fetcher: typeof fetch = fetch): Promise<Found & { model_used?: string }> {
  const g = await geminiCall(gem, [{ text: GEM_PHOTO }, { inline_data: { mime_type: mime, data: b64(bytes) } }], fetcher);
  const j = parseAiJson(g.text), f = normaliseAi(j);
  if (!f.found) return { found: false };
  const link = typeof j?.link === "string" && /^https?:\/\//.test(j.link) ? j.link.slice(0, 500) : undefined;
  return { ...f, link, sources: g.sources, source: "Photo (Gemini + Google Search)", model_used: g.model };
}

export async function geminiBarcode(gem: GeminiCfg, code: string, fetcher: typeof fetch = fetch): Promise<Found> {
  const g = await geminiCall(gem, [{ text: `Use Google Search to find the product with the barcode (GTIN / EAN / UPC) ${code}.
Answer found=true ONLY if a search result explicitly lists the number ${code} for that product; otherwise found=false. Never guess.
Reply with ONLY one JSON object: {"found": true or false, "name": "short inventory name", "brand": "", "model": "", "category": "one of: ${CATEGORIES.join(", ")}",
 "unit": "one of: ${UNITS.join(", ")}", "details": "one line: size, ratings, pack size", "link": "the product page URL"}` }], fetcher);
  const j = parseAiJson(g.text);
  if (!j || j.found !== true || !g.sources.length) return { found: false };
  const f = normaliseAi(j);
  if (!f.found) return { found: false };
  const link = typeof j.link === "string" && /^https?:\/\//.test(j.link) ? j.link.slice(0, 500) : undefined;
  return { ...f, link, barcode: undefined, sources: g.sources, source: "Google Search (Gemini)", confidence: undefined };
}

/** name the product in a photo: Gemini + Google Search when a key is set, else (or if Gemini fails) Cloudflare Workers AI */
export async function identifyPhoto(ai: any, bytes: Uint8Array, mime = "image/jpeg", gem: GeminiCfg = {}, fetcher: typeof fetch = fetch): Promise<Found & { model_used?: string; error?: string; gemini_error?: string }> {
  let gemErr: string | undefined;
  if (gem.key) {
    try { const f = await geminiPhoto(gem, bytes, mime, fetcher); if (f.found) return f; gemErr = "Gemini could not name the product"; }
    catch (e) { gemErr = (e as Error).message; }
  }
  const f = await workersAiPhoto(ai, bytes, mime);
  return gemErr ? { ...f, gemini_error: gemErr } : f;
}

async function workersAiPhoto(ai: any, bytes: Uint8Array, mime: string): Promise<Found & { model_used?: string; error?: string }> {
  if (!ai) return { found: false, error: "Photo reading is not switched on for this site." };
  const url = `data:${mime};base64,${b64(bytes)}`;
  const messages = [{ role: "user", content: [{ type: "text", text: PROMPT }, { type: "image_url", image_url: { url } }] }];
  let lastErr = "";
  for (const model of ["@cf/meta/llama-4-scout-17b-16e-instruct", "@cf/google/gemma-3-12b-it", "@cf/mistralai/mistral-small-3.1-24b-instruct"]) {
    try {
      const r: any = await ai.run(model, { messages, max_tokens: 500, temperature: 0.1 });
      const out = typeof r?.response === "string" ? r.response : JSON.stringify(r?.response ?? r);
      const f = normaliseAi(typeof r?.response === "object" && r.response ? r.response : parseAiJson(out));
      if (f.found) return { ...f, model_used: model };
      lastErr = `no product in the reply`;
    } catch (e) { lastErr = (e as Error).message; }
  }
  return { found: false, error: lastErr };
}
