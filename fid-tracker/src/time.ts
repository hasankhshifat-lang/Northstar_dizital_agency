// Singapore has a fixed UTC+8 offset (no daylight saving), so a constant offset is exact.
export let OFFSET_MIN = 480;
export function setOffset(min: number) { OFFSET_MIN = min; }

export const nowIso = () => new Date().toISOString();
export const addMinutes = (iso: string, m: number) => new Date(Date.parse(iso) + m * 60_000).toISOString();
export const addHours = (iso: string, h: number) => addMinutes(iso, h * 60);
export const minutesBetween = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 60_000;

/** Local wall-clock parts of a UTC instant. */
export function localParts(iso: string) {
  const d = new Date(Date.parse(iso) + OFFSET_MIN * 60_000);
  return { y: d.getUTCFullYear(), mo: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds() };
}
/** Local wall-clock time -> UTC ISO. */
export function fromLocal(y: number, mo: number, d: number, h = 0, mi = 0, s = 0): string {
  return new Date(Date.UTC(y, mo - 1, d, h, mi, s) - OFFSET_MIN * 60_000).toISOString();
}
const pad = (n: number) => String(n).padStart(2, "0");
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function fmtLocal(iso: string | null | undefined): string {
  if (!iso) return "-";
  const p = localParts(iso);
  return `${pad(p.d)} ${MON[p.mo - 1]} ${pad(p.h)}:${pad(p.mi)}`;
}
export function localDate(iso: string): string {
  const p = localParts(iso);
  return `${p.y}-${pad(p.mo)}-${pad(p.d)}`;
}
export function fmtLeft(minutes: number): string {
  const sign = minutes < 0 ? "-" : "";
  const m = Math.abs(Math.floor(minutes));
  return `${sign}${Math.floor(m / 60)}h ${pad(m % 60)}m`;
}

export const MONTHS: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };

/** ISMM dates: "2026-12-07 20:31:35", "7 December 26 12:33 PM", "07/12/2026 20:31", local time. Returns UTC ISO or null. */
export function parseIsmmDate(text: string | undefined | null): string | null {
  if (!text) return null;
  const t = text.trim();
  let m = t.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (m) return fromLocal(+m[1], +m[2], +m[3], +m[4], +m[5], +(m[6] ?? 0));
  m = t.match(/^(\d{1,2})\s+([A-Za-z]{3,9})\.?\s+(\d{2,4})(?:,)?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?/);
  if (m) {
    const mo = MONTHS[m[2].toLowerCase()] ?? MONTHS[m[2].slice(0, 3).toLowerCase()];
    if (!mo) return null;
    const y = m[3].length === 2 ? 2000 + +m[3] : +m[3];
    let h = +m[4];
    if (m[7]) { const pm = m[7].toLowerCase() === "pm"; if (h === 12) h = pm ? 12 : 0; else if (pm) h += 12; }
    return fromLocal(y, mo, +m[1], h, +m[5], +(m[6] ?? 0));
  }
  m = t.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?)?/);
  if (m) {
    const y = m[3].length === 2 ? 2000 + +m[3] : +m[3];
    let h = +(m[4] ?? 0);
    if (m[7]) { const pm = m[7].toLowerCase() === "pm"; if (h === 12) h = pm ? 12 : 0; else if (pm) h += 12; }
    return fromLocal(y, +m[2], +m[1], h, +(m[5] ?? 0), +(m[6] ?? 0));
  }
  return null;
}

/** Technician form dates (dd/mm/yy) -> "YYYY-MM-DD" or null. */
export function parseFormDate(text: string | undefined | null): string | null {
  if (!text) return null;
  const m = text.trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
  if (!m) return null;
  const y = m[3].length === 2 ? 2000 + +m[3] : +m[3];
  if (+m[2] < 1 || +m[2] > 12 || +m[1] < 1 || +m[1] > 31) return null;
  return `${y}-${pad(+m[2])}-${pad(+m[1])}`;
}

// ---------- shifts: day 08:00-20:00, night 20:00-08:00 ----------
export type Shift = "DAY" | "NIGHT";
export function shiftFor(iso: string): { date: string; shift: Shift } {
  const p = localParts(iso);
  if (p.h >= 8 && p.h < 20) return { date: localDate(iso), shift: "DAY" };
  if (p.h >= 20) return { date: localDate(iso), shift: "NIGHT" };
  return { date: localDate(addHours(iso, -12)), shift: "NIGHT" };
}
export function shiftWindow(date: string, shift: Shift): { start: string; end: string } {
  const [y, mo, d] = date.split("-").map(Number);
  const start = fromLocal(y, mo, d, shift === "DAY" ? 8 : 20);
  return { start, end: addHours(start, 12) };
}

/** "EOT approved till 10 Dec 2026" (or until / to, 10/12/26, 11 DEC) in ISMM text -> end of that day (23:59 local), or null. */
export function parseEotApproved(text: string | null | undefined, ref: string): string | null {
  if (!text) return null;
  const m = text.match(/\bEOT\b[^\n]{0,15}?approv\w*\s*(?:till|until|untill|up\s*to|to|on)?\s*[:\-]?\s*(\d{1,2})(?:st|nd|rd|th)?[\s\-\/.]*([A-Za-z]{3,9}|\d{1,2})\.?[\s\-\/.,]*(\d{4}|\d{2})?/i);
  if (!m) return null;
  const mo = /^\d+$/.test(m[2]) ? +m[2] : MONTHS[m[2].toLowerCase()] ?? MONTHS[m[2].slice(0, 3).toLowerCase()];
  const d = +m[1];
  if (!mo || mo > 12 || d < 1 || d > 31) return null;
  let y = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : +ref.slice(0, 4);
  let iso = fromLocal(y, mo, d, 23, 59, 0);
  if (!m[3] && iso < ref) iso = fromLocal(++y, mo, d, 23, 59, 0); // "till 5 Jan" written in December
  return iso;
}
