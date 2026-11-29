import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getFormState } from "@/lib/forms/server";
import { FormEditor } from "./FormEditor";

export const metadata = { title: "Edit form" };

export default async function EditForm({ params }: { params: Promise<{ kind: string }> }) {
  const me = await requireAdmin();
  const { kind } = await params;
  if (kind !== "accommodation" && kind !== "restaurant") notFound();
  const s = await getFormState(kind);
  return (
    <div className="space-y-5">
      <Link href="/admin/forms" className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ArrowLeft className="h-4 w-4" /> All forms</Link>
      <div><h1 className="text-2xl capitalize">{kind} feedback form</h1><p className="text-sm text-ink-mute">{s.pub ? `Live: version ${s.pub.versionNumber}` : "Not published yet"} · {s.responses} response{s.responses === 1 ? "" : "s"} received</p></div>
      <FormEditor kind={kind} readOnly={!me.canWrite} responses={s.responses} versionId={s.draft?.id ?? s.pub?.id ?? "preview"} hasDraft={!!s.draft}
        published={s.published} initialIntro={s.draft?.intro ?? s.pub?.intro ?? ""} initialQuestions={s.draftQs ?? s.published} />
    </div>
  );
}
