"use server";
import { revalidatePath } from "next/cache";
import { asc, eq, max } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { galleryImages } from "@/lib/db/schema";
import { assertAdmin } from "@/lib/auth";
import { deleteImage, uploadImage } from "@/lib/imagekit";
import { uid } from "@/lib/utils";
import type { ActionResult } from "@/components/admin/ui";

const SECTIONS = ["accommodation", "restaurant", "grounds"] as const;
const section = (v: unknown) => (SECTIONS as readonly string[]).includes(String(v)) ? (String(v) as (typeof SECTIONS)[number]) : "grounds";
const done = () => { revalidatePath("/", "layout"); return revalidatePath("/admin/gallery"); };
const guard = async () => { try { await assertAdmin("admin"); return null; } catch (e) { return { error: (e as Error).message } as ActionResult; } };

export async function uploadGalleryImage(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const g = await guard(); if (g) return g;
  const file = fd.get("file");
  const title = String(fd.get("title") ?? "").trim().slice(0, 100);
  const alt = String(fd.get("alt") ?? "").trim().slice(0, 250);
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a photograph to upload." };
  if (!title) return { error: "Give the photo a short title." };
  if (!alt) return { error: "Describe the photo in a sentence. This is read aloud to visitors who cannot see it." };
  let up; try { up = await uploadImage(file, "gallery"); } catch (e) { return { error: (e as Error).message }; }
  const [{ m }] = await db.select({ m: max(galleryImages.displayOrder) }).from(galleryImages);
  await db.insert(galleryImages).values({ id: uid(), fileId: up.fileId, url: up.url, source: "imagekit", title, altText: alt, caption: String(fd.get("caption") ?? "").trim().slice(0, 200) || null, section: section(fd.get("section")), displayOrder: (m ?? -1) + 1, width: up.width, height: up.height, published: true });
  done();
  return { ok: "Photo uploaded and published." };
}

export async function updateGalleryImage(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const g = await guard(); if (g) return g;
  const title = String(fd.get("title") ?? "").trim().slice(0, 100), alt = String(fd.get("alt") ?? "").trim().slice(0, 250);
  if (!title || !alt) return { error: "Title and description are required." };
  await db.update(galleryImages).set({ title, altText: alt, caption: String(fd.get("caption") ?? "").trim().slice(0, 200) || null, section: section(fd.get("section")), published: fd.get("published") === "on", isHero: fd.get("isHero") === "on" }).where(eq(galleryImages.id, String(fd.get("id"))));
  done();
  return { ok: "Saved." };
}

export async function setPrimaryImage(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const g = await guard(); if (g) return g;
  const id = String(fd.get("id"));
  await db.transaction(async (tx) => { await tx.update(galleryImages).set({ isPrimary: false }); await tx.update(galleryImages).set({ isPrimary: true, isHero: true, published: true }).where(eq(galleryImages.id, id)); });
  done();
  return { ok: "Set as the main hero image." };
}

export async function moveGalleryImage(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const g = await guard(); if (g) return g;
  const id = String(fd.get("id")), dir = fd.get("dir") === "up" ? -1 : 1;
  const rows = await db.select({ id: galleryImages.id }).from(galleryImages).orderBy(asc(galleryImages.displayOrder), asc(galleryImages.createdAt));
  const i = rows.findIndex((r) => r.id === id), j = i + dir;
  if (i < 0 || j < 0 || j >= rows.length) return undefined;
  [rows[i], rows[j]] = [rows[j], rows[i]];
  await db.transaction(async (tx) => { for (const [n, r] of rows.entries()) await tx.update(galleryImages).set({ displayOrder: n }).where(eq(galleryImages.id, r.id)); });
  done();
  return undefined;
}

export async function replaceGalleryImage(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const g = await guard(); if (g) return g;
  const id = String(fd.get("id")), file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a replacement photograph." };
  const [old] = await db.select().from(galleryImages).where(eq(galleryImages.id, id));
  if (!old) return { error: "Photo not found." };
  let up; try { up = await uploadImage(file, "gallery"); } catch (e) { return { error: (e as Error).message }; }
  await db.update(galleryImages).set({ fileId: up.fileId, url: up.url, source: "imagekit", width: up.width, height: up.height }).where(eq(galleryImages.id, id));
  await deleteImage(old.fileId);
  done();
  return { ok: "Photo replaced." };
}

export async function deleteGalleryImage(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const g = await guard(); if (g) return g;
  const id = String(fd.get("id"));
  const [row] = await db.select().from(galleryImages).where(eq(galleryImages.id, id));
  if (!row) return undefined;
  await db.delete(galleryImages).where(eq(galleryImages.id, id));
  await deleteImage(row.fileId); // only files recorded in our own table are ever deleted
  done();
  return { ok: "Photo removed." };
}
