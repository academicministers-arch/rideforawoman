"use client";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { useActionState, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ActionResult = { error?: string; ok?: string } | undefined;
type Action = (prev: ActionResult, fd: FormData) => Promise<ActionResult>;

export function SubmitButton({ children, className = "btn-primary btn-sm", pendingText }: { children: ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className={className}>{pending ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />{pendingText ?? "Working…"}</> : children}</button>;
}

/** A form wired to a server action that shows its success / error message inline. */
export function ActionForm({ action, children, className, encType }: { action: Action; children: ReactNode; className?: string; encType?: string }) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} className={className} encType={encType}>
      {children}
      {state?.error && <p className="mt-3 rounded-2xl bg-red-50 px-4 py-2.5 text-sm text-red-800" role="alert">{state.error}</p>}
      {state?.ok && <p className="mt-3 rounded-2xl bg-forest-50 px-4 py-2.5 text-sm text-forest-800" role="status">{state.ok}</p>}
    </form>
  );
}

/** Button that asks for confirmation, then runs a server action. */
export function ConfirmAction({ action, fields, label, title, description, confirmLabel = "Confirm", danger = false, className = "btn-outline btn-sm" }: {
  action: Action; fields?: Record<string, string>; label: ReactNode; title: string; description: ReactNode; confirmLabel?: string; danger?: boolean; className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState<ActionResult, FormData>(async (prev, fd) => {
    const r = await action(prev, fd);
    if (!r?.error) setOpen(false);
    return r;
  }, undefined);
  return (
    <>
    <AlertDialog.Root open={open} onOpenChange={setOpen}>
      <AlertDialog.Trigger asChild><button type="button" className={className}>{label}</button></AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-[60] bg-ink/50" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-[61] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white p-6 shadow-2xl">
          <AlertDialog.Title className="text-lg font-semibold">{title}</AlertDialog.Title>
          <AlertDialog.Description asChild><div className="mt-2 text-sm text-ink-soft">{description}</div></AlertDialog.Description>
          {state?.error && <p className="mt-3 rounded-2xl bg-red-50 px-4 py-2.5 text-sm text-red-800" role="alert">{state.error}</p>}
          <form action={formAction} className="mt-6 flex justify-end gap-2">
            {Object.entries(fields ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            <AlertDialog.Cancel asChild><button type="button" className="btn-outline btn-sm">Cancel</button></AlertDialog.Cancel>
            <SubmitButton className={cn("btn-sm", danger ? "btn-danger" : "btn-primary")}>{confirmLabel}</SubmitButton>
          </form>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
    {state?.ok && <span className="basis-full rounded-2xl bg-forest-50 px-4 py-2.5 text-sm text-forest-800" role="status">{state.ok}</span>}
    </>
  );
}

/** Confirmation dialog for client-side actions (e.g. removing a question from the editor before saving). */
export function ConfirmLocal({ onConfirm, label, title, description, confirmLabel = "Delete", className = "btn-outline btn-sm", ariaLabel }: {
  onConfirm: () => void; label: ReactNode; title: string; description: ReactNode; confirmLabel?: string; className?: string; ariaLabel?: string;
}) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild><button type="button" className={className} aria-label={ariaLabel}>{label}</button></AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-[60] bg-ink/50" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-[61] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white p-6 shadow-2xl">
          <AlertDialog.Title className="text-lg font-semibold">{title}</AlertDialog.Title>
          <AlertDialog.Description asChild><div className="mt-2 text-sm text-ink-soft">{description}</div></AlertDialog.Description>
          <div className="mt-6 flex justify-end gap-2">
            <AlertDialog.Cancel asChild><button type="button" className="btn-outline btn-sm">Cancel</button></AlertDialog.Cancel>
            <AlertDialog.Action asChild><button type="button" onClick={onConfirm} className="btn-danger btn-sm">{confirmLabel}</button></AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

/** Page title row used at the top of every admin page: big title, quiet subtitle, optional pill action on the right. */
export function PageHeader({ title, subtitle, action }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 max-w-3xl"><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>{subtitle && <p className="mt-1 text-sm text-ink-mute">{subtitle}</p>}</div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}

/** Small rounded status label. */
export function Chip({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "clay" | "forest" | "dark"; className?: string }) {
  const c = { neutral: "bg-sand-100 text-ink-soft", clay: "bg-clay-50 text-clay-800", forest: "bg-forest-50 text-forest-800", dark: "bg-forest-900 text-white" }[tone];
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", c, className)}>{children}</span>;
}

/** Card heading row: title on the left, optional control on the right. */
export function CardTitle({ children, hint, action }: { children: ReactNode; hint?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div><h2 className="text-[15px] font-semibold">{children}</h2>{hint && <p className="mt-0.5 text-xs text-ink-mute">{hint}</p>}</div>
      {action}
    </div>
  );
}