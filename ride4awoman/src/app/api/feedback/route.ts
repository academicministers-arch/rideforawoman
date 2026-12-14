import { NextResponse } from "next/server";
import { and, eq, asc } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { feedback, feedbackAnswers, feedbackTags, formQuestions, formVersions, forms } from "@/lib/db/schema";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { safeJson, makeRef, uid } from "@/lib/utils";
import { answerToText, computeOverall, deriveTags, isLowRated, sentimentOf, validateAnswers } from "@/lib/forms/logic";
import { validateContact } from "@/lib/forms/contact";
import { pdfUrlFor } from "@/lib/report/pdf-token";
import { loadResponse } from "@/lib/report/response-data";
import { renderResponsePdf, responsePdfName } from "@/lib/report/response-pdf";
import type { QConfig, QDef } from "@/lib/forms/types";

export const dynamic = "force-dynamic";
const bad = (error: string, status = 400, fields?: Record<string, string>) => NextResponse.json({ error, fields }, { status });

export async function POST(req: Request) {
  const rl = rateLimit(`fb:${clientIp(req.headers)}`, 100, 60 * 60_000);
  if (!rl.ok) return bad("You have sent several responses already. Please try again later.", 429);
  if (Number(req.headers.get("content-length") ?? 0) > 50_000) return bad("Request too large.", 413);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return bad("Invalid request."); }
  if (typeof body.website === "string" && body.website) return NextResponse.json({ ok: true, ref: "RFW-000000" }); // honeypot: pretend success
  const kind = body.kind;
  if (kind !== "accommodation" && kind !== "restaurant") return bad("Unknown form.");

  // Load the form version the guest actually saw (published or since archived), never a draft.
  const [form] = await db.select().from(forms).where(eq(forms.kind, kind)).limit(1);
  if (!form) return bad("This form is not available.", 404);
  const versionId = typeof body.versionId === "string" ? body.versionId : form.publishedVersionId;
  if (!versionId) return bad("This form is not available.", 404);
  const [ver] = await db.select().from(formVersions).where(and(eq(formVersions.id, versionId), eq(formVersions.formId, form.id))).limit(1);
  if (!ver || ver.status === "draft") return bad("This form has been updated. Please reload the page and try again.", 409);

  const rows = await db.select().from(formQuestions).where(eq(formQuestions.versionId, ver.id)).orderBy(asc(formQuestions.position));
  const questions: QDef[] = rows.map((r) => ({ key: r.key, type: r.type, label: r.label, description: r.description, required: r.required, category: r.category, isOverall: r.isOverall, config: safeJson<QConfig>(r.config, {}) }));

  const answersIn = typeof body.answers === "object" && body.answers ? (body.answers as Record<string, unknown>) : {};
  const { errors, clean } = validateAnswers(questions, answersIn);
  const contact = validateContact({ name: str(body.name), phone: str(body.phone), email: str(body.email), visitDate: str(body.visitDate), consent: body.consent === true });
  const allErrors = { ...errors, ...Object.fromEntries(Object.entries(contact.errors).map(([k, v]) => [`__${k}`, v])) };
  if (!Object.keys(allErrors).length && Object.keys(clean).length === 0) allErrors.__form = "Please answer at least one question.";
  if (Object.keys(allErrors).length) return bad("Please check the highlighted answers.", 422, allErrors);

  const overall = computeOverall(questions, clean);
  const comments = questions.filter((q) => q.type === "long_text" && typeof clean[q.key] === "string").map((q) => clean[q.key] as string).join("\n\n");
  const searchable = questions.filter((q) => q.type === "long_text" || q.type === "short_text").map((q) => clean[q.key]).filter((v): v is string => typeof v === "string").join(" ");
  const tags = deriveTags(questions, clean, searchable);
  const id = uid();
  const ref = makeRef();

  await db.transaction(async (tx) => {
    await tx.insert(feedback).values({
      id, ref, kind, formId: form.id, formVersionId: ver.id, ...contact.clean, overallRating: overall, sentiment: sentimentOf(overall),
      comments: comments || null, resolution: isLowRated(overall) ? "open" : "none", consentAt: contact.clean.name || contact.clean.phone || contact.clean.email ? new Date() : null,
    });
    const answered = rows.filter((r) => clean[r.key] !== undefined);
    if (answered.length) await tx.insert(feedbackAnswers).values(answered.map((r) => {
      const v = clean[r.key];
      const cfg = safeJson<QConfig>(r.config, {});
      return { id: uid(), feedbackId: id, questionId: r.id, questionKey: r.key, position: r.position, type: r.type, label: r.label, description: r.description, required: r.required, category: r.category, isOverall: r.isOverall, config: r.config,
        valueText: typeof v === "string" ? v : Array.isArray(v) ? answerToText({ type: r.type, config: cfg }, v) : null,
        valueNumber: typeof v === "number" ? v : null, valueJson: JSON.stringify(v) };
    }));
    if (tags.length) await tx.insert(feedbackTags).values(tags.map((tag) => ({ feedbackId: id, tag })));
  });

  let pdfUrl: string | undefined;
  try { pdfUrl = pdfUrlFor(ref); } catch { /* AUTH_SECRET missing: submission still succeeds, just without a download link */ }
  // Send the PDF itself with the reply so the guest's phone can save it without a second request
  // to the server (which can fail on weak or restricted mobile connections). Never blocks the submission.
  let pdfBase64: string | undefined, pdfName: string | undefined;
  try {
    const data = await loadResponse({ ref }, true);
    if (data) { pdfBase64 = (await renderResponsePdf(data, { audience: "guest" })).toString("base64"); pdfName = responsePdfName(ref); }
  } catch { /* fall back to the download link */ }
  return NextResponse.json({ ok: true, ref, pdfUrl, pdfBase64, pdfName });
}
const str = (v: unknown) => (typeof v === "string" ? v : undefined);
