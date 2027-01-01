// Session cookie login: "name.expiry.signature", signed with HMAC-SHA256 keyed by APP_PASSWORD
// (changing the password logs everybody out).
const enc = new TextEncoder();
const b64url = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf as ArrayBuffer))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64url = (s: string) => atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode("fid-session:" + secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
export const SESSION_DAYS = 180;

export async function makeSession(name: string, secret: string) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
  const body = `${b64url(enc.encode(name))}.${exp}`;
  return `${body}.${await hmac(secret, body)}`;
}
export async function readSession(cookieHeader: string | null, secret: string): Promise<string | null> {
  const m = (cookieHeader ?? "").match(/(?:^|;\s*)fid=([^;]+)/);
  if (!m) return null;
  const [n, exp, sig] = m[1].split(".");
  if (!n || !exp || !sig || Number(exp) < Date.now() / 1000) return null;
  if (!safeEqual(sig, await hmac(secret, `${n}.${exp}`))) return null;
  try { return new TextDecoder().decode(Uint8Array.from(fromB64url(n), (c) => c.charCodeAt(0))); } catch { return null; }
}
export const sessionCookie = (value: string) =>
  `fid=${value}; Path=/; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`;
export const clearCookie = "fid=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax";
export const passwordOk = (given: string, real: string) => safeEqual(given, real);
