import "server-only";
import { randomBytes } from "node:crypto";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { reportLinks } from "@/lib/db/schema";
import { uid } from "@/lib/utils";
import type { ReportData } from "./data";

export async function createReportLink(data: ReportData, admin: { id: string; name: string }, days: number) {
  const token = randomBytes(24).toString("base64url");
  await db.insert(reportLinks).values({
    id: uid(), token, title: data.title, periodLabel: data.periodLabel,
    snapshot: JSON.stringify(data), createdBy: admin.id, createdByName: admin.name, expiresAt: new Date(Date.now() + days * 86400_000),
  });
  return token;
}

/** Returns the snapshot only for a link that exists, is not revoked and has not expired. */
export async function openReportLink(token: string): Promise<ReportData | null> {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const [row] = await db.select().from(reportLinks).where(eq(reportLinks.token, token)).limit(1);
  if (!row || row.revokedAt || row.expiresAt.getTime() < Date.now()) return null;
  await db.update(reportLinks).set({ openCount: sql`${reportLinks.openCount} + 1`, lastOpenedAt: new Date() }).where(eq(reportLinks.id, row.id));
  try { return JSON.parse(row.snapshot) as ReportData; } catch { return null; }
}

export const listReportLinks = () => db.select({
  id: reportLinks.id, title: reportLinks.title, periodLabel: reportLinks.periodLabel, token: reportLinks.token, createdAt: reportLinks.createdAt,
  createdByName: reportLinks.createdByName, expiresAt: reportLinks.expiresAt, revokedAt: reportLinks.revokedAt, openCount: reportLinks.openCount, lastOpenedAt: reportLinks.lastOpenedAt,
}).from(reportLinks).orderBy(desc(reportLinks.createdAt)).limit(30);

export const revokeReportLink = (id: string) => db.update(reportLinks).set({ revokedAt: new Date() }).where(eq(reportLinks.id, id));