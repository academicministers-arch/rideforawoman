import { clientIp, rateLimit } from "@/lib/rate-limit";
import { verifyPdfToken } from "@/lib/report/pdf-token";
import { loadResponse } from "@/lib/report/response-data";
import { renderResponsePdf, responsePdfName } from "@/lib/report/response-pdf";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Lets a guest download a PDF copy of the response they just sent. Needs the signed link from the thank-you page. */
export async function GET(req: Request) {
  if (!rateLimit(`fbpdf:${clientIp(req.headers)}`, 200, 60 * 60_000).ok) return new Response("Too many requests. Please try again later.", { status: 429 });
  const u = new URL(req.url).searchParams;
  const ref = u.get("ref") ?? "", token = u.get("t") ?? "";
  let valid = false;
  try { valid = /^RFW-[A-Z0-9]{6}$/.test(ref) && verifyPdfToken(ref, token); } catch { valid = false; }
  if (!valid) return new Response("This download link is not valid or has expired.", { status: 403 });
  const data = await loadResponse({ ref }, true);
  if (!data) return new Response("Not found", { status: 404 });
  const pdf = await renderResponsePdf(data, { audience: "guest" });
  return new Response(new Uint8Array(pdf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${responsePdfName(data.ref)}"`, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
