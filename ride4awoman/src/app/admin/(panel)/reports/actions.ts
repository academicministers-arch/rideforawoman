"use server";
import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { buildReport, isPreset, resolvePeriod } from "@/lib/report/data";
import { createReportLink, revokeReportLink } from "@/lib/report/links";
import type { ActionResult } from "@/components/admin/ui";

export async function createReport(_: ActionResult, fd: FormData): Promise<ActionResult> {
  let me; try { me = await assertAdmin("admin"); } catch (e) { return { error: (e as Error).message }; }
  if (!rateLimit(`report:${me.id}`, 20, 60 * 60_000).ok) return { error: "Please wait a little before creating more reports." };
  const g = (k: string) => String(fd.get(k) ?? "").trim();
  const preset = g("preset");
  if (!isPreset(preset)) return { error: "Choose a period." };
  const p = resolvePeriod(preset, g("from") || undefined, g("to") || undefined);
  if (preset === "custom" && (!p.from || !p.to || p.from > p.to)) return { error: "For custom dates, choose a start date that is before the end date." };
  const kind = g("kind");
  const days = [1, 7, 30].includes(Number(g("days"))) ? Number(g("days")) : 7;
  try {
    const data = await buildReport({ title: g("title") || undefined, from: p.from, to: p.to, kind: kind === "accommodation" || kind === "restaurant" ? kind : undefined, includeComments: fd.get("comments") === "on", includeAi: fd.get("ai") === "on" });
    await createReportLink(data, { id: me.id, name: me.name }, days);
  } catch { return { error: "Could not create the report. Please try again." }; }
  revalidatePath("/admin/reports");
  return { ok: "Report created. Copy its link from the list below." };
}

export async function revokeReport(_: ActionResult, fd: FormData): Promise<ActionResult> {
  try { await assertAdmin("admin"); } catch (e) { return { error: (e as Error).message }; }
  await revokeReportLink(String(fd.get("id") ?? ""));
  revalidatePath("/admin/reports");
  return { ok: "Link switched off. Anyone opening it will now see that it is no longer available." };
}