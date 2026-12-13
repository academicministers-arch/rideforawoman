import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Short-lived signed token that lets a guest download the PDF of their own response
 * without an account. The token is bound to the reference and expires, so references
 * cannot be guessed or enumerated into a bulk download of other guests' answers.
 */
export const PDF_TOKEN_TTL_MS = 24 * 60 * 60_000; // 24 hours

function key() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set to a random string of at least 32 characters.");
  return s;
}
const mac = (ref: string, exp: number) => createHmac("sha256", key()).update(`response-pdf:${ref}:${exp}`).digest("base64url");

export function signPdfToken(ref: string, now = Date.now()): string {
  const exp = now + PDF_TOKEN_TTL_MS;
  return `${exp}.${mac(ref, exp)}`;
}

export function verifyPdfToken(ref: string, token: string, now = Date.now()): boolean {
  const [expStr, sig] = token.split(".");
  const exp = Number(expStr);
  if (!sig || !Number.isFinite(exp) || exp < now || exp > now + PDF_TOKEN_TTL_MS + 60_000) return false;
  const want = Buffer.from(mac(ref, exp)), got = Buffer.from(sig);
  return want.length === got.length && timingSafeEqual(want, got);
}

export const pdfUrlFor = (ref: string) => `/api/feedback/pdf?ref=${encodeURIComponent(ref)}&t=${encodeURIComponent(signPdfToken(ref))}`;
