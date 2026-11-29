import "server-only";
import { and, asc, desc, eq, isNull, lte, or } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { announcements, galleryImages } from "@/lib/db/schema";
import { ikSrcSet, ikUrl } from "@/lib/imagekit";

export type GalleryItem = { id: string; url: string; srcSet?: string; alt: string; caption: string | null; section: string; isHero: boolean; isPrimary: boolean; width: number | null; height: number | null };

/** Published gallery images in the order set by the admin, with ImageKit-optimised URLs. */
export async function getGallery(): Promise<GalleryItem[]> {
  const rows = await db.select().from(galleryImages).where(eq(galleryImages.published, true)).orderBy(asc(galleryImages.displayOrder), asc(galleryImages.createdAt));
  return rows.map((r) => ({
    id: r.id, url: ikUrl(r.url, 900, r.source), srcSet: ikSrcSet(r.url, r.source), alt: r.altText, caption: r.caption,
    section: r.section, isHero: r.isHero, isPrimary: r.isPrimary, width: r.width, height: r.height,
  }));
}

export async function getPublishedAnnouncements() {
  const rows = await db.select().from(announcements)
    .where(and(eq(announcements.active, true), or(isNull(announcements.publishAt), lte(announcements.publishAt, new Date()))))
    .orderBy(desc(announcements.createdAt)).limit(6);
  return rows.map((a) => ({ id: a.id, title: a.title, description: a.description, imageUrl: a.imageUrl ? ikUrl(a.imageUrl, 300, "imagekit") : null }));
}
