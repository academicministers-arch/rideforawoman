"use server";
import { revalidatePath } from "next/cache";
import { eq, max } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { formQuestions, formVersions, forms, type FeedbackKind, type QuestionType } from "@/lib/db/schema";
import { assertAdmin } from "@/lib/auth";
import { validateDefinition } from "@/lib/forms/logic";
import { QUESTION_TYPES, TOPICS, isRating, type QConfig, type QDef } from "@/lib/forms/types";
import { uid } from "@/lib/utils";
import type { ActionResult } from "@/components/admin/ui";

type Payload = { intro?: string; questions?: unknown[] };
const TYPES = QUESTION_TYPES.map((t) => t.value);
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");

/** Never trust the editor: rebuild every question from known fields only. */
function clean(raw: unknown[]): QDef[] {
  return raw.slice(0, 40).map((r) => {
    const q = (r ?? {}) as Record<string, unknown>;
    const type = TYPES.includes(q.type as QuestionType) ? (q.type as QuestionType) : "short_text";
    const c = (q.config ?? {}) as Record<string, unknown>;
    const config: QConfig = {};
    if (type === "single_choice" || type === "multiple_choice") {
      const seen = new Set<string>();
      config.options = (Array.isArray(c.options) ? c.options : []).slice(0, 15).map((o: any) => {
        let value = /^[A-Za-z0-9_-]{1,40}$/.test(String(o?.value)) ? String(o.value) : `o_${uid().slice(0, 8)}`;
        if (seen.has(value)) value = `o_${uid().slice(0, 8)}`;
        seen.add(value);
        return { value, label: clip(o?.label, 100) };
      });
    }
    if (type === "star_rating" && Array.isArray(c.scaleLabels) && c.scaleLabels.length === 5) config.scaleLabels = c.scaleLabels.map((x) => clip(x, 30));
    if (type === "numeric_rating") {
      config.min = Number(c.min ?? 1); config.max = Number(c.max ?? 10);
      config.minLabel = clip(c.minLabel, 40) || undefined; config.maxLabel = clip(c.maxLabel, 40) || undefined;
      const span = config.max - config.min + 1;
      if (Array.isArray(c.scaleLabels) && c.scaleLabels.length === span && span >= 2 && span <= 10) config.scaleLabels = c.scaleLabels.map((x: unknown) => clip(x, 30));
    }
    if (c.newPage === true) config.newPage = true;
    const key = /^[A-Za-z0-9_-]{1,40}$/.test(String(q.key)) ? String(q.key) : `q_${uid().slice(0, 8)}`;
    const category = typeof q.category === "string" && (TOPICS as readonly string[]).includes(q.category) ? q.category : null;
    return { key, type, label: clip(q.label, 300), description: clip(q.description, 300) || null, required: q.required === true, category, isOverall: q.isOverall === true && isRating(type), config };
  });
}

function parse(fd: FormData): { kind: FeedbackKind; intro: string; questions: QDef[]; error?: string } {
  const kind = fd.get("kind") === "restaurant" ? "restaurant" : "accommodation";
  try {
    const p = JSON.parse(String(fd.get("payload") ?? "{}")) as Payload;
    const questions = clean(Array.isArray(p.questions) ? p.questions : []);
    const problems = validateDefinition(questions);
    return { kind, intro: clip(p.intro, 400), questions, error: problems.length ? problems.join(" ") : undefined };
  } catch { return { kind, intro: "", questions: [], error: "The form could not be read. Reload the page and try again." }; }
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
async function writeDraft(tx: Tx, kind: FeedbackKind, intro: string, questions: QDef[]) {
  const [form] = await tx.select().from(forms).where(eq(forms.kind, kind));
  if (!form) throw new Error("Form not found.");
  let versionId = form.draftVersionId;
  if (versionId) {
    await tx.delete(formQuestions).where(eq(formQuestions.versionId, versionId));
    await tx.update(formVersions).set({ intro }).where(eq(formVersions.id, versionId));
  } else {
    const [{ m }] = await tx.select({ m: max(formVersions.versionNumber) }).from(formVersions).where(eq(formVersions.formId, form.id));
    versionId = uid();
    await tx.insert(formVersions).values({ id: versionId, formId: form.id, versionNumber: (m ?? 0) + 1, status: "draft", intro });
    await tx.update(forms).set({ draftVersionId: versionId }).where(eq(forms.id, form.id));
  }
  if (questions.length) await tx.insert(formQuestions).values(questions.map((q, i) => ({ id: uid(), versionId: versionId!, key: q.key, position: i, type: q.type, label: q.label, description: q.description ?? null, required: q.required, category: q.category ?? null, isOverall: q.isOverall, config: JSON.stringify(q.config) })));
  return { form, versionId };
}

export async function saveDraft(_: ActionResult, fd: FormData): Promise<ActionResult> {
  let me; try { me = await assertAdmin("admin"); } catch (e) { return { error: (e as Error).message }; }
  void me;
  const p = parse(fd);
  if (p.questions.length === 0 && p.error) return { error: p.error };
  await db.transaction((tx) => writeDraft(tx, p.kind, p.intro, p.questions));
  revalidatePath(`/admin/forms/${p.kind}`);
  return { ok: "Draft saved. Guests still see the published version until you publish." };
}

export async function publishForm(_: ActionResult, fd: FormData): Promise<ActionResult> {
  let me; try { me = await assertAdmin("admin"); } catch (e) { return { error: (e as Error).message }; }
  const p = parse(fd);
  if (p.error) return { error: p.error };
  await db.transaction(async (tx) => {
    const { form, versionId } = await writeDraft(tx, p.kind, p.intro, p.questions);
    if (form.publishedVersionId) await tx.update(formVersions).set({ status: "archived" }).where(eq(formVersions.id, form.publishedVersionId));
    await tx.update(formVersions).set({ status: "published", publishedAt: new Date(), publishedBy: me.name }).where(eq(formVersions.id, versionId));
    await tx.update(forms).set({ publishedVersionId: versionId, draftVersionId: null, updatedAt: new Date() }).where(eq(forms.id, form.id));
  });
  revalidatePath(`/admin/forms/${p.kind}`); revalidatePath(`/feedback/${p.kind}`); revalidatePath("/admin/forms");
  return { ok: "Published. New responses will use this version; earlier responses keep their original questions." };
}

export async function discardDraft(_: ActionResult, fd: FormData): Promise<ActionResult> {
  try { await assertAdmin("admin"); } catch (e) { return { error: (e as Error).message }; }
  const kind = fd.get("kind") === "restaurant" ? "restaurant" : "accommodation";
  const [form] = await db.select().from(forms).where(eq(forms.kind, kind));
  if (form?.draftVersionId) {
    await db.delete(formVersions).where(eq(formVersions.id, form.draftVersionId));
    await db.update(forms).set({ draftVersionId: null }).where(eq(forms.id, form.id));
  }
  revalidatePath(`/admin/forms/${kind}`);
  return { ok: "Draft discarded." };
}
