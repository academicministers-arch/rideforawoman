import "server-only";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { feedback, feedbackAnswers } from "@/lib/db/schema";
import { answerToText } from "@/lib/forms/logic";
import { fmtDate, safeJson } from "@/lib/utils";
import type { AnswerValue, QConfig } from "@/lib/forms/types";

export type ResponseData = {
  ref: string;
  kind: string;
  submittedAt: string;
  visitDate: string | null;
  name: string | null;
  phone: string | null;
  email: string | null;
  overall: number | null;
  sentiment: string | null;
  answers: { label: string; category: string | null; type: string; text: string }[];
};

/**
 * Loads one response with its answers exactly as the guest saw them.
 * `includeContact` must be false for administrators who may not see contact details.
 */
export async function loadResponse(where: { id: string } | { ref: string }, includeContact: boolean): Promise<ResponseData | null> {
  const cond = "id" in where ? eq(feedback.id, where.id) : eq(feedback.ref, where.ref);
  const [f] = await db.select().from(feedback).where(cond).limit(1);
  if (!f) return null;
  const rows = await db.select().from(feedbackAnswers).where(eq(feedbackAnswers.feedbackId, f.id)).orderBy(asc(feedbackAnswers.position));
  return {
    ref: f.ref, kind: f.kind, submittedAt: fmtDate(f.createdAt), visitDate: f.visitDate, name: f.name,
    phone: includeContact ? f.phone : null, email: includeContact ? f.email : null,
    overall: f.overallRating, sentiment: f.sentiment,
    answers: rows.map((a) => ({
      label: a.label, category: a.category, type: a.type,
      text: answerToText({ type: a.type, config: safeJson<QConfig>(a.config, {}) }, safeJson<AnswerValue | undefined>(a.valueJson, undefined)),
    })),
  };
}
