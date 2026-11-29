import { NextResponse, type NextRequest } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { openReportLink } from "@/lib/report/links";
import { renderReportPdf } from "@/lib/report/pdf";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const gone = (status: number, msg: string) => new NextResponse(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Report unavailable</title><body style="font-family:system-ui,sans-serif;max-width:30rem;margin:15vh auto;padding:0 1.5rem;color:#1d2a24"><h1 style="font-size:1.4rem">${msg}</h1><p>Ask the person who sent you this link to share a new one.</p></body>`, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });

export async function GET(req: NextRequest, ctx: { params: Promise<{ token: string }> }) {
  if (!rateLimit(`rpt:${clientIp(req.headers)}`, 40, 10 * 60_000).ok) return gone(429, "Too many requests. Please wait a few minutes.");
  const { token } = await ctx.params;
  const data = await openReportLink(token);
  if (!data) return gone(404, "This report link is no longer available.");
  const pdf = await renderReportPdf(data);
  const name = `${data.title.replace(/[^\w -]+/g, "").trim().replace(/\s+/g, "-") || "feedback-report"}.pdf`;
  const disp = req.nextUrl.searchParams.get("download") ? "attachment" : "inline";
  return new NextResponse(new Uint8Array(pdf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `${disp}; filename="${name}"`, "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" } });
}