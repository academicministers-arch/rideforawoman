import "server-only";
import { asc, count, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { feedback, formQuestions, formVersions, forms, type FeedbackKind } from "@/lib/db/schema";
import { safeJson, uid } from "@/lib/utils";
import { STARTER_FORMS } from "@/lib/db/seed-data";
import type { QConfig, QDef } from "./types";

const toDef = (r: typeof formQuestions.$inferSelect): QDef => ({ key: r.key, type: r.type, label: r.label, description: r.description, required: r.required, category: r.category, isOverall: r.isOverall, config: safeJson<QConfig>(r.config, {}) });
export const loadQuestions = async (versionId: string) => (await db.select().from(formQuestions).where(eq(formQuestions.versionId, versionId)).orderBy(asc(formQuestions.position))).map(toDef);

/** Everything the editor needs. Creates an empty form record if an admin deleted it. */
export async function getFormState(kind: FeedbackKind) {
  let [form] = await db.select().from(forms).where(eq(forms.kind, kind)).limit(1);
  if (!form) {
    const id = uid();
    await db.insert(forms).values({ id, kind, title: STARTER_FORMS[kind].title });
    [form] = await db.select().from(forms).where(eq(forms.id, id));
  }
  const [pub] = form.publishedVersionId ? await db.select().from(formVersions).where(eq(formVersions.id, form.publishedVersionId)) : [];
  const [draft] = form.draftVersionId ? await db.select().from(formVersions).where(eq(formVersions.id, form.draftVersionId)) : [];
  const published = pub ? await loadQuestions(pub.id) : [];
  const draftQs = draft ? await loadQuestions(draft.id) : null;
  const [{ n }] = await db.select({ n: count() }).from(feedback).where(eq(feedback.kind, kind));
  return { form, pub, draft, published, draftQs, responses: n };
}

export async function loadPublishedForm(kind: string) {
  const [form] = await db.select().from(forms).where(eq(forms.kind, kind as FeedbackKind)).limit(1);
  if (!form?.publishedVersionId) return null;
  const [ver] = await db.select().from(formVersions).where(eq(formVersions.id, form.publishedVersionId)).limit(1);
  if (!ver) return null;
  return { form, ver, questions: await loadQuestions(ver.id) };
}
