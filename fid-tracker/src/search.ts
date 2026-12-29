// FID search by place and trade (owner 2026-12-29). Every word typed must match the start of a word in the FID's location,
// trade, category, fault type, description or contractor, in any order: "plumbing toilet admin", "arr car light L4".
// A trailing space in an alternative means "the whole word" ("arr " finds "Arr car", not "arrears").

const AREA_A = ["arrival", "arr ", "a1 ", "a2 ", "a3 ", "a4 ", "a5 ", "a6 ", "a bus", "a bike", "abike"];
const AREA_D = ["departure", "dep ", "d1 ", "d2 ", "d3 ", "d bus", "d bike", "dbike"];
const SAME: Record<string, string[]> = {};
const same = (words: string[], alts: string[]) => { for (const w of words) SAME[w] = alts; };
same(["arrival", "arrivals", "arr"], AREA_A);
same(["departure", "departures", "dep"], AREA_D);
same(["aircon", "airconditioner", "airconditioning", "acmv", "hvac", "ac"], ["aircon", "air con", "acmv", "hvac", "fcu "]);
same(["toilet", "toilets", "washroom", "restroom", "wc"], ["toilet", "washroom", "restroom", "wc "]);
same(["bike", "bikes", "motorbike", "motorbikes", "motorcycle"], ["motorbike", "motorcycle", "bike", "abike", "dbike"]);
same(["light", "lights", "lighting", "lamp"], ["light", "lamp"]);
same(["barrier", "barriers", "dab"], ["barrier", "dab "]);
same(["lift", "lifts", "elevator"], ["lift", "elevator"]);
same(["plumber", "plumbing"], ["plumb"]);
same(["electrician", "electrical", "electric"], ["electric"]);
same(["cleaner", "cleaning"], ["clean"]);
same(["car", "cars"], ["car ", "cars "]); // not cargo

/** The typed words, each as its list of accepted spellings (lower case). Empty = nothing to search. */
export function searchWords(q: string): string[][] {
  let t = ` ${q.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ")} `;
  const out: string[][] = [];
  t = t.replace(/ (?:level|lvl|lv|l) ?(\d{1,2})(?= )/g, (_m, n) => { // "level 4", "L4"; some areas are named "Admin East Wing > 4"
    out.push([`level ${n} `, `lvl ${n} `, `level${n} `, `lvl${n} `, `l${n} `, `wing ${n} `]); return " "; });
  for (const w of t.split(" ").filter(Boolean)) {
    if (/^\d+$/.test(w)) out.push([`${w.slice(0, 20)} `]);
    else out.push(SAME[w] ?? [(w.length > 4 ? w.replace(/s$/, "") : w).slice(0, 20)]);
  }
  return out.slice(0, 5);
}

/** SQL text: the columns joined, lower case, every separator turned into one space, padded, so "% word%" is a word start. */
export function searchable(cols: string[]): string {
  let e = `lower(${cols.map((c) => `COALESCE(${c},'')`).join("||' '||")})`;
  for (const ch of ["'>'", "'/'", "'-'", "','", "'.'", "'('", "')'", "':'", "'#'", "char(10)", "char(13)"]) e = `replace(${e},${ch},' ')`;
  for (let i = 0; i < 3; i++) e = `replace(${e},'  ',' ')`;
  return `(' '||${e}||' ')`;
}

/** WHERE text and its values for the words (AND between words, OR between spellings). */
export function wordsWhere(col: string, words: string[][]): { sql: string; args: string[] } {
  return { sql: words.map((alts) => `(${alts.map(() => `${col} LIKE ?`).join(" OR ")})`).join(" AND ") || "1",
    args: words.flatMap((alts) => alts.map((a) => `% ${a}%`)) };
}

/** "MHA ICA - Tuas Checkpoint > Departure Cargo" + "Booth 10" -> "Departure Cargo · Booth 10" */
export function placeText(location?: string | null, remarks?: string | null): string | null {
  const area = String(location ?? "").replace(/^MHA ICA - Tuas Checkpoint(\s*>\s*|$)/i, "").trim(), r = String(remarks ?? "").trim();
  return [area, r !== area ? r : ""].filter(Boolean).join(" · ") || (location ? String(location) : null);
}
