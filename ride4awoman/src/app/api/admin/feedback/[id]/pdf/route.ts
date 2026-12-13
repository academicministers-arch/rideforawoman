import { getAdmin } from "@/lib/auth";
import { loadResponse } from "@/lib/report/response-data";
import { renderResponsePdf, responsePdfName } from "@/lib/report/response-pdf";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** PDF of one response for signed-in administrators. Contact details follow the admin's role. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await getAdmin();
  if (!me) return new Response("Forbidden", { status: 403 });
  const { id } = await params;
  const data = await loadResponse({ id }, me.canSeeContact);
  if (!data) return new Response("Not found", { status: 404 });
  const pdf = await renderResponsePdf(data, { audience: "admin" });
  return new Response(new Uint8Array(pdf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${responsePdfName(data.ref)}"`, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
