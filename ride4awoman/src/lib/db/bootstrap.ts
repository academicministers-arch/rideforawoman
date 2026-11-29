
import path from "node:path";
import { count, eq, lt, sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/libsql/migrator";
import { db } from "./client";
import { forms, formVersions, formQuestions, galleryImages, settings, supportConversations } from "./schema";
import { SEED_FORMS_VERSION, SEED_GALLERY_VERSION, SEED_IMAGES, STARTER_FORMS } from "./seed-data";
import { uid } from "@/lib/utils";

async function flag(key: string) { return (await db.select().from(settings).where(eq(settings.key, key)).limit(1))[0]; }
const setFlag = (key: string) => db.insert(settings).values({ key, value: "1" }).onConflictDoNothing();

export async function insertVersionQuestions(versionId: string, questions: import("@/lib/forms/types").QDef[]) {
  if (!questions.length) return;
  await db.insert(formQuestions).values(questions.map((q, i) => ({
    id: uid(), versionId, key: q.key, position: i, type: q.type, label: q.label, description: q.description ?? null,
    required: q.required, category: q.category ?? null, isOverall: q.isOverall, config: JSON.stringify(q.config ?? {}),
  })));
}

/** Runs on server start: applies migrations (never destructive), seeds first-run content once, prunes old chats. */
export async function bootstrap() {
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });

  // Starter forms — only the very first time, so an admin can later change or delete them freely.
  if (!(await flag("forms_seeded"))) {
    const [{ n }] = await db.select({ n: count() }).from(forms);
    if (n === 0) {
      for (const kind of ["accommodation", "restaurant"] as const) {
        const def = STARTER_FORMS[kind];
        const formId = uid(), versionId = uid();
        await db.insert(forms).values({ id: formId, kind, title: def.title, publishedVersionId: null });
        await db.insert(formVersions).values({ id: versionId, formId, versionNumber: 1, status: "published", intro: def.intro, publishedAt: new Date(), publishedBy: "system" });
        await insertVersionQuestions(versionId, def.questions);
        await db.update(forms).set({ publishedVersionId: versionId }).where(eq(forms.id, formId));
      }
    }
    await setFlag("forms_seeded");
    await db.insert(settings).values({ key: "forms_seed_version", value: String(SEED_FORMS_VERSION) }).onConflictDoNothing();
  }

  // Upgrade forms still on the untouched system-made starter version to the current questionnaire.
  // Forms an admin has published or edited (publishedBy is a person's name) are never touched.
  if (Number((await flag("forms_seed_version"))?.value ?? 1) < SEED_FORMS_VERSION) {
    for (const kind of ["accommodation", "restaurant"] as const) {
      const [form] = await db.select().from(forms).where(eq(forms.kind, kind)).limit(1);
      if (!form || !form.publishedVersionId) continue;
      const [cur] = await db.select().from(formVersions).where(eq(formVersions.id, form.publishedVersionId));
      if (!cur || cur.publishedBy !== "system") continue;
      const def = STARTER_FORMS[kind];
      const [{ m }] = await db.select({ m: sql<number>`coalesce(max(${formVersions.versionNumber}),0)` }).from(formVersions).where(eq(formVersions.formId, form.id));
      const versionId = uid();
      await db.insert(formVersions).values({ id: versionId, formId: form.id, versionNumber: Number(m) + 1, status: "published", intro: def.intro, publishedAt: new Date(), publishedBy: "system-update" });
      await insertVersionQuestions(versionId, def.questions);
      await db.update(formVersions).set({ status: "archived" }).where(eq(formVersions.id, cur.id));
      await db.update(forms).set({ publishedVersionId: versionId, title: def.title, updatedAt: new Date() }).where(eq(forms.id, form.id));
    }
    await db.insert(settings).values({ key: "forms_seed_version", value: String(SEED_FORMS_VERSION) }).onConflictDoUpdate({ target: settings.key, set: { value: String(SEED_FORMS_VERSION), updatedAt: new Date() } });
  }

  // Property photographs that ship with the app (served from /public/images).
  // Versioned so that new bundled photos reach existing databases without touching admin changes.
  const legacy = (await flag("gallery_seeded")) ? 1 : 0;
  const current = Number((await flag("gallery_seed_version"))?.value ?? legacy);
  if (current < SEED_GALLERY_VERSION) {
    const existing = await db.select({ id: galleryImages.id, url: galleryImages.url }).from(galleryImages);
    const byUrl = new Map(existing.map((r) => [r.url, r.id]));
    const seedUrls = new Set(SEED_IMAGES.map((x) => `/images/${x.file}`));
    // photos the admin uploaded themselves keep their relative order, after the bundled ones
    for (const r of existing) if (!seedUrls.has(r.url)) await db.update(galleryImages).set({ displayOrder: sql`${galleryImages.displayOrder} + ${SEED_IMAGES.length}` }).where(eq(galleryImages.id, r.id));
    for (const [i, x] of SEED_IMAGES.entries()) {
      const url = `/images/${x.file}`;
      const id = byUrl.get(url);
      if (id) { await db.update(galleryImages).set({ displayOrder: i }).where(eq(galleryImages.id, id)); continue; }
      await db.insert(galleryImages).values({ id: uid(), fileId: null, url, source: "local", title: x.title, altText: x.alt, section: x.section, displayOrder: i, published: true, isHero: !!x.hero, isPrimary: false, width: x.w, height: x.h });
    }
    const primary = SEED_IMAGES.find((x) => x.primary);
    if (primary) {
      await db.update(galleryImages).set({ isPrimary: false });
      await db.update(galleryImages).set({ isPrimary: true, isHero: true }).where(eq(galleryImages.url, `/images/${primary.file}`));
    }
    await db.insert(settings).values({ key: "gallery_seed_version", value: String(SEED_GALLERY_VERSION) }).onConflictDoUpdate({ target: settings.key, set: { value: String(SEED_GALLERY_VERSION), updatedAt: new Date() } });
    await setFlag("gallery_seeded");
  }

  // Data retention: support chats older than 90 days are deleted.
  await db.delete(supportConversations).where(lt(supportConversations.updatedAt, new Date(Date.now() - 90 * 86400_000)));
}
