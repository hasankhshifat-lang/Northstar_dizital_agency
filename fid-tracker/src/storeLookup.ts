// Store: details for a new product (owner 2026-12-20: "scan bar code for new products will get the details of that product.
// If no bar code or QR code, use Google Lens to scan the product to get the details").
//  - a barcode (EAN/UPC/GTIN) is looked up in free product databases (UPCitemdb trial, Open Products/Food Facts);
//  - a QR code with a link: the linked page's title/description; a QR code with text: its "Model: …" style lines;
//  - a photo: Cloudflare Workers AI reads the label in the background (two vision models, the more certain reading wins) and
//    only the details are shown (owner 2026-12-20: no Google Lens in the system; Lens has no API and can't run in the background).

export type Found = {
  found: boolean; name?: string; brand?: string; model?: string; category?: string; unit?: string; details?: string;
  image?: string; source?: string; link?: string; text_seen?: string; barcode?: string; confidence?: string;
  tried?: string[]; origin?: string; kind?: string; sources?: { title: string; uri: string }[];
};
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
/** optional web search for codes the free lists miss (owner 2026-12-20: Brave Search, not Google) */
export type SearchCfg = { braveKey?: string; ai?: any };

export async function lookupCode(code: string, fetcher: typeof fetch = fetch, web: SearchCfg = {}): Promise<Found> {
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
  const tried: string[] = [];
  if (kind === "code") { // a part number or store code (Code 128 / 39 labels): search by text, keep only results that carry the code
    if (!/^[A-Za-z0-9][A-Za-z0-9 ./_-]{3,39}$/.test(c)) return { found: false, tried };
    const hit = (await upcSearch(fetcher, c, tried)) ?? (web.braveKey ? await braveLookup(web, c, tried, fetcher) : null);
    return hit ?? { found: false, tried, kind: "part" } as Found;
  }
  // GTIN: the same product can be written as UPC-A (12), EAN-13 with a leading 0, or GTIN-14 with leading zeros
  const core = c.replace(/^0+(?=\d{12}$)/, ""), alt = core.length === 12 ? "0" + core : core.startsWith("0") ? core.slice(1) : null;
  // 1) UPCitemdb free trial (broad retail coverage, ~100 lookups a day; one retry when it says "slow down")
  for (let i = 0; i < 2; i++) {
    try {
      const j = await getJson(fetcher, `https://api.upcitemdb.com/prod/trial/lookup?upc=${core}`), it = j?.items?.[0];
      if (it?.title) return { found: true, name: cut(it.title, 120), brand: cut(it.brand, 60), model: cut(it.model, 60), details: cut(it.description, 300),
        image: it.images?.[0], source: "UPCitemdb", category: guessCategory(`${it.title} ${it.category ?? ""}`) };
      if (j?.code === "TOO_FAST" && i === 0) { await new Promise((r) => setTimeout(r, 1500)); continue; }
      tried.push(j?.code === "EXCEED_LIMIT" ? "UPCitemdb (daily limit reached)" : "UPCitemdb");
    } catch { tried.push("UPCitemdb (no answer)"); }
    break;
  }
  // 2) Open Products Facts (non-food), 3) Open Food Facts (food, drinks, cleaning products), 4) Open Beauty Facts
  for (const [host, src] of [["world.openproductsfacts.org", "Open Products Facts"], ["world.openfoodfacts.org", "Open Food Facts"], ["world.openbeautyfacts.org", "Open Beauty Facts"]]) {
    for (const g of alt ? [core, alt] : [core]) {
      try {
        const j = await getJson(fetcher, `https://${host}/api/v2/product/${g}.json?fields=product_name,generic_name,brands,categories,quantity,image_front_url,image_url`);
        const p = j?.status === 1 ? j.product : null;
        if (p?.product_name) return { found: true, name: cut([p.product_name, p.quantity].filter(Boolean).join(" "), 120), brand: cut(String(p.brands ?? "").split(",")[0], 60),
          details: cut(p.generic_name || p.categories, 300), image: p.image_front_url || p.image_url, source: src, category: guessCategory(`${p.product_name} ${p.categories ?? ""}`) };
      } catch { /* next */ }
    }
    tried.push(src);
  }
  // 5) Brave web search for the number (results must contain it), read by Cloudflare AI
  if (web.braveKey) { const b = await braveLookup(web, core, tried, fetcher); if (b) return b; }
  return { found: false, tried, origin: gs1Origin(core) };
}

/** GS1 prefix → country where the barcode was registered (not always where it was made) */
const GS1: [number, number, string][] = [[0, 139, "USA / Canada"], [300, 379, "France"], [400, 440, "Germany"], [450, 459, "Japan"], [490, 499, "Japan"],
  [471, 471, "Taiwan"], [480, 480, "Philippines"], [489, 489, "Hong Kong"], [500, 509, "United Kingdom"], [690, 699, "China"], [800, 839, "Italy"], [840, 849, "Spain"],
  [880, 880, "South Korea"], [885, 885, "Thailand"], [888, 888, "Singapore"], [890, 890, "India"], [893, 893, "Vietnam"], [899, 899, "Indonesia"],
  [930, 939, "Australia"], [940, 949, "New Zealand"], [955, 955, "Malaysia"]];
export function gs1Origin(code: string): string | undefined {
  const c = code.length === 12 ? "0" + code : code;
  if (c.length !== 13) return undefined;
  const n = +c.slice(0, 3);
  return GS1.find(([a, b]) => n >= a && n <= b)?.[2];
}

const siteTail = (t: string) => t.replace(/\s+[|–—-]\s+[^|–—-]{2,40}$/, "").replace(/\s+[|–—-]\s+[^|–—-]{2,40}$/, "").trim();

/** Brave Search API: search the code, keep results that carry it, let Workers AI name the product from those results only */
export async function braveLookup(web: SearchCfg, code: string, tried: string[], fetcher: typeof fetch = fetch): Promise<Found | null> {
  let res: any[] = [];
  try {
    const r = await fetcher(`https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(`"${code}"`)}&count=10&safesearch=moderate&text_decorations=false`,
      { headers: { accept: "application/json", "x-subscription-token": web.braveKey! }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) { tried.push(r.status === 401 || r.status === 403 ? "Brave Search (key not accepted)" : r.status === 429 ? "Brave Search (limit reached)" : `Brave Search (error ${r.status})`); return null; }
    res = ((await r.json()) as any)?.web?.results ?? [];
  } catch { tried.push("Brave Search (no answer)"); return null; }
  const want = squash(code);
  const strip = (x: string) => String(x ?? "").replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
  const hits = res.map((x) => ({ title: strip(x.title), url: String(x.url ?? ""), text: strip(x.description) }))
    .filter((x) => squash(`${x.title} ${x.text} ${x.url}`).includes(want)).slice(0, 6);
  if (!hits.length) { tried.push("Brave Search"); return null; }
  const link = hits[0].url;
  let f: Found | null = null;
  if (web.ai) {
    try {
      const list = hits.map((h, i) => `${i + 1}. ${h.title}\n   ${h.text}\n   ${h.url}`).join("\n");
      const r: any = await web.ai.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", { temperature: 0.1, max_tokens: 400, messages: [{ role: "user", content:
        `These web search results all mention the barcode / part number ${code}. Which product is it? Use only these results; never invent a brand or model.
${list}
Reply with ONLY one JSON object: {"found": true or false, "name": "short inventory name with size/variant", "brand": "", "model": "", "category": "one of: ${CATEGORIES.join(", ")}", "unit": "one of: ${UNITS.join(", ")}", "details": "one line: size, ratings, pack size", "confidence": "high, medium or low"}` }] });
      const j = parseAiJson(typeof r?.response === "string" ? r.response : JSON.stringify(r?.response ?? ""));
      if (j && j.found !== false) { const n = normaliseAi(j); if (n.found) f = n; }
    } catch { /* fall back to the first title */ }
  }
  if (!f) { const t = cut(siteTail(hits[0].title), 120); if (!t) { tried.push("Brave Search"); return null; } f = { found: true, name: t, details: cut(hits[0].text, 300), category: guessCategory(`${hits[0].title} ${hits[0].text}`), confidence: "low" }; }
  return { ...f, barcode: undefined, link, source: "Brave Search", sources: hits.slice(0, 3).map((h) => ({ title: (() => { try { return new URL(h.url).hostname.replace(/^www\./, ""); } catch { return "result"; } })(), uri: h.url })) };
}

const squash = (s: unknown) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
/** UPCitemdb text search for a part number; a result counts only if its title, model or codes contain the part number */
async function upcSearch(fetcher: typeof fetch, q: string, tried: string[]): Promise<Found | null> {
  const want = squash(q);
  for (let i = 0; i < 2; i++) {
    try {
      const j = await getJson(fetcher, `https://api.upcitemdb.com/prod/trial/search?s=${encodeURIComponent(q)}&match_mode=0&type=product`);
      if (j?.code === "TOO_FAST" && i === 0) { await new Promise((r) => setTimeout(r, 1500)); continue; }
      const it = (j?.items ?? []).find((x: any) => [x.title, x.model, x.mpn, x.ean, x.upc, x.description].some((v) => want.length >= 4 && squash(v).includes(want)));
      if (it?.title) return { found: true, name: cut(it.title, 120), brand: cut(it.brand, 60), model: cut(it.model, 60) ?? q, details: cut(it.description, 300),
        image: it.images?.[0], source: "UPCitemdb search", category: guessCategory(`${it.title} ${it.category ?? ""}`) };
      tried.push(j?.code === "EXCEED_LIMIT" ? "UPCitemdb search (daily limit reached)" : "UPCitemdb search");
    } catch { tried.push("UPCitemdb search (no answer)"); }
    return null;
  }
  return null;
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
Never invent a brand or model number you cannot read; leave it empty. If the product is unclear, give your best general name with low confidence.
If you can see only a barcode, numbers or small print and no brand name or product name, confidence must be low.`;

export function normaliseAi(j: Record<string, any> | null): Found {
  if (!j || !cut(j.name, 120)) return { found: false };
  const cat = CATEGORIES.find((c) => c.toLowerCase() === String(j.category ?? "").toLowerCase()) ?? guessCategory(`${j.name} ${j.details ?? ""}`);
  const unit = UNITS.find((u) => u === String(j.unit ?? "").toLowerCase());
  const bc = String(j.barcode ?? "").replace(/\D/g, "");
  return { found: true, name: cut(j.name, 120), brand: cut(j.brand, 60), model: cut(j.model, 60), category: cat, unit, details: cut(j.details, 300),
    text_seen: cut(j.text_seen, 400), barcode: bc && codeKind(bc) === "gtin" ? bc : undefined, confidence: cut(j.confidence, 10)?.toLowerCase(), source: "Photo (AI)" };
}

const b64 = (bytes: Uint8Array) => { let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };

export const VISION_MODELS = ["@cf/meta/llama-4-scout-17b-16e-instruct", "@cf/mistralai/mistral-small-3.1-24b-instruct", "@cf/google/gemma-3-12b-it"];
/** how much to trust a reading: its own confidence, plus a brand and a model number it could read */
export const scoreReading = (f: Found) => (({ high: 3, medium: 2, low: 1 } as Record<string, number>)[f.confidence ?? ""] ?? 1) + (f.brand ? 1 : 0) + (f.model ? 1 : 0)
  + (f.name && !/^(product|item|food product|bottle|can|box|container)\b/i.test(f.name) ? 0.5 : 0);

/** name the product in a photo with Cloudflare Workers AI: two vision models read it at once, the more certain reading wins
 *  (the third model is tried only when both fail). Other readings come back as alts for the user to pick. */
export async function identifyPhoto(ai: any, bytes: Uint8Array, mime = "image/jpeg"): Promise<Found & { model_used?: string; error?: string; alts?: Found[] }> {
  if (!ai) return { found: false, error: "Photo reading is not switched on for this site." };
  const url = `data:${mime};base64,${b64(bytes)}`;
  const messages = [{ role: "user", content: [{ type: "text", text: PROMPT }, { type: "image_url", image_url: { url } }] }];
  let lastErr = "";
  const read = async (model: string): Promise<(Found & { model_used: string }) | null> => {
    try {
      const r: any = await ai.run(model, { messages, max_tokens: 500, temperature: 0.1 });
      const out = typeof r?.response === "string" ? r.response : JSON.stringify(r?.response ?? r);
      const f = normaliseAi(typeof r?.response === "object" && r.response ? r.response : parseAiJson(out));
      if (f.found) return { ...f, model_used: model };
      lastErr = "no product in the reply";
    } catch (e) { lastErr = (e as Error).message; }
    return null;
  };
  let got = (await Promise.all(VISION_MODELS.slice(0, 2).map(read))).filter(Boolean) as (Found & { model_used: string })[];
  if (!got.length) got = [await read(VISION_MODELS[2])].filter(Boolean) as (Found & { model_used: string })[];
  if (!got.length) return { found: false, error: lastErr };
  got.sort((x, y) => scoreReading(y) - scoreReading(x));
  const [best, ...rest] = got;
  // two readings that name different products: neither is trusted (a confident wrong guess is worse than "not sure")
  const disagree = rest.some((o) => !sameProduct(best, o));
  const fill = { ...best }; // fill gaps from the other reading when it agrees on the brand (or the best has none)
  for (const o of rest) if (!best.brand || !o.brand || o.brand.toLowerCase() === best.brand.toLowerCase())
    for (const k of ["brand", "model", "details", "barcode", "category", "unit"] as const) if (!fill[k] && o[k]) (fill as any)[k] = o[k];
  const alts = rest.filter((o) => o.name && o.name.toLowerCase() !== best.name?.toLowerCase()).map(({ name, brand, model, category, unit, details, confidence }) => ({ found: true, name, brand, model, category, unit, details, confidence }));
  if (disagree) fill.confidence = "low";
  return alts.length ? { ...fill, alts } : fill;
}

const words = (f: Found) => new Set(`${f.brand ?? ""} ${f.name ?? ""}`.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !/^(product|item|pack|with|from|food|spray|bottle|refill)$/.test(w)));
/** do two readings name the same product? same brand, or a shared meaningful word in brand + name */
export function sameProduct(a: Found, b: Found) {
  if (a.brand && b.brand) return a.brand.toLowerCase() === b.brand.toLowerCase() || [...words(a)].some((w) => words(b).has(w));
  const wb = words(b); return [...words(a)].some((w) => wb.has(w));
}
