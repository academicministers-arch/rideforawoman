"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm, Controller, type Resolver, type FieldValues } from "react-hook-form";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Download, Loader2, Star } from "lucide-react";
import { validateAnswers } from "@/lib/forms/logic";
import { validateContact } from "@/lib/forms/contact";
import { DEFAULT_STAR_LABELS, type QDef } from "@/lib/forms/types";
import { cn } from "@/lib/utils";

const PER_STEP = 4;
import { CONTACT } from "@/lib/contact";
type Values = FieldValues;

export function FeedbackForm({ kind, versionId, questions, preview = false }: { kind: "accommodation" | "restaurant"; versionId: string; questions: QDef[]; preview?: boolean }) {
  const steps = useMemo(() => {
    const pages: QDef[][] = [];
    const explicit = questions.some((q) => q.config.newPage);
    for (const q of questions) {
      const cur = pages[pages.length - 1];
      if (!cur || (explicit ? q.config.newPage : cur.length >= PER_STEP)) pages.push([q]); else cur.push(q);
    }
    return pages;
  }, [questions]);
  const total = steps.length + 1; // + "about you"
  const [step, setStep] = useState(0);
  const [done, setDone] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // The same validation code runs here and on the server.
  const resolver: Resolver<Values> = async (values) => {
    const { errors, clean } = validateAnswers(questions, values);
    const c = validateContact({ name: values.__name, phone: values.__phone, email: values.__email, visitDate: values.__visitDate, consent: !!values.__consent });
    const all: Record<string, { type: string; message: string }> = {};
    for (const [k, m] of Object.entries(errors)) all[k] = { type: "validate", message: m };
    for (const [k, m] of Object.entries(c.errors)) all[`__${k}`] = { type: "validate", message: m };
    return Object.keys(all).length ? { values: {}, errors: all as never } : { values: { ...clean }, errors: {} };
  };
  const { control, register, trigger, getValues, setError, formState: { errors } } = useForm<Values>({ resolver, mode: "onTouched", defaultValues: {} });

  const fieldsFor = (s: number) => (s < steps.length ? steps[s].map((q) => q.key) : ["__name", "__phone", "__email", "__visitDate", "__consent"]);
  const next = async () => { if (await trigger(fieldsFor(step))) { setStep(step + 1); window.scrollTo({ top: 0, behavior: "smooth" }); } };
  const back = () => { setStep(step - 1); window.scrollTo({ top: 0, behavior: "smooth" }); };

  async function submit() {
    if (preview) return;
    if (!(await trigger())) {
      const firstBad = steps.findIndex((p) => p.some((q) => errors[q.key]));
      if (firstBad >= 0) setStep(firstBad);
      return;
    }
    setBusy(true); setServerError(null);
    try {
      const v = getValues();
      const answers: Record<string, unknown> = {};
      for (const q of questions) if (v[q.key] !== undefined) answers[q.key] = v[q.key];
      if (!Object.values(answers).some((x) => x !== "" && x !== undefined && !(Array.isArray(x) && !x.length))) { setServerError("Please answer at least one question before sending."); setBusy(false); return; }
      const res = await fetch("/api/feedback", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, versionId, answers, name: v.__name, phone: v.__phone, email: v.__email, visitDate: v.__visitDate, consent: !!v.__consent, website: v.__hp }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setDone(data.ref ?? ""); setPdfUrl(typeof data.pdfUrl === "string" ? data.pdfUrl : null); window.scrollTo({ top: 0 }); return; }
      if (res.status === 422 && data.fields) {
        for (const [k, m] of Object.entries(data.fields as Record<string, string>)) setError(k, { message: m });
        setServerError(data.error);
      } else setServerError(data.error || "Something went wrong. Please try again.");
    } catch { setServerError("We could not reach the server. Please check your connection and try again."); }
    finally { setBusy(false); }
  }

  if (done !== null) {
    return (
      <div className="card p-8 text-center" role="status">
        <CheckCircle2 className="mx-auto h-12 w-12 text-forest-600" aria-hidden />
        <h2 className="mt-4 text-2xl">Thank you for your feedback</h2>
        <p className="mt-2 text-ink-soft">We have received your response. Our team reads every comment, and it helps us improve.</p>
        {done && done !== "RFW-000000" && <p className="mt-4 text-sm text-ink-mute">Your reference: <span className="font-mono font-semibold text-ink">{done}</span></p>}
        {pdfUrl && <a href={pdfUrl} download className="btn-outline mt-5 inline-flex items-center gap-2"><Download className="h-4 w-4" aria-hidden /> Download a PDF copy of your response</a>}
        <p className="mt-4 text-sm text-ink-soft">We would love you to follow Ride 4 a Woman on Facebook and <a className="underline" href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>, and to leave your comment on <a className="underline" href={CONTACT.tripAdvisor} target="_blank" rel="noopener noreferrer">Trip Advisor</a> too.</p>
        <Link href="/" className="btn-primary mt-6">Back to home</Link>
      </div>
    );
  }

  const last = step === total - 1;
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); if (last) submit(); else next(); }} aria-label="Feedback form">
      {preview && <p className="mb-4 rounded-xl bg-clay-50 px-4 py-3 text-sm text-clay-800 ring-1 ring-clay-200">Preview only: nothing is saved when you press Submit.</p>}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm"><span className="font-medium text-ink">Step {step + 1} of {total}</span><span className="text-ink-mute">{last ? "About you (optional)" : "Your experience"}</span></div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand-200" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1} aria-label="Form progress"><div className="h-full rounded-full bg-forest-600 transition-all" style={{ width: `${((step + 1) / total) * 100}%` }} /></div>
        <p className="mt-2 text-xs text-ink-mute">Questions marked <span className="font-semibold text-red-700">*</span> are required. All others are optional.</p>
      </div>

      <div className="card space-y-8 p-5 sm:p-7">
        {step < steps.length && steps[step].map((q) => (
          <fieldset key={q.key} aria-describedby={errors[q.key] ? `${q.key}-err` : undefined}>
            <legend className="label !mb-1">{q.label}{q.required && <span className="ml-1 text-red-700" aria-label="required">*</span>}</legend>
            {q.description && <p className="hint !mt-0 mb-2">{q.description}</p>}
            <Controller control={control} name={q.key} render={({ field }) => <QuestionInput q={q} value={field.value} onChange={(v) => { field.onChange(v); }} onBlur={field.onBlur} />} />
            <p id={`${q.key}-err`} className="err min-h-5" aria-live="polite">{errors[q.key] ? String(errors[q.key]?.message) : ""}</p>
          </fieldset>
        ))}

        {last && (
          <div className="space-y-5">
            <p className="text-sm text-ink-soft">You can stay anonymous. If you would like us to follow up, you may add your details. Sharing your contact details is optional. We use them to respond to you and to update you on project progress.</p>
            <div><label htmlFor="__name" className="label">Your name <span className="font-normal text-ink-mute">(optional)</span></label><input id="__name" className="field" autoComplete="name" {...register("__name")} /><p className="err min-h-5" aria-live="polite">{errors.__name ? String(errors.__name.message) : ""}</p></div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div><label htmlFor="__phone" className="label">Phone <span className="font-normal text-ink-mute">(optional)</span></label><input id="__phone" type="tel" inputMode="tel" className="field" autoComplete="tel" {...register("__phone")} /><p className="err min-h-5" aria-live="polite">{errors.__phone ? String(errors.__phone.message) : ""}</p></div>
              <div><label htmlFor="__email" className="label">Email <span className="font-normal text-ink-mute">(optional)</span></label><input id="__email" type="email" className="field" autoComplete="email" {...register("__email")} /><p className="err min-h-5" aria-live="polite">{errors.__email ? String(errors.__email.message) : ""}</p></div>
            </div>
            <div><label htmlFor="__visitDate" className="label">Date of visit <span className="font-normal text-ink-mute">(optional)</span></label><input id="__visitDate" type="date" max={new Date().toISOString().slice(0, 10)} className="field sm:max-w-xs" {...register("__visitDate")} /><p className="err min-h-5" aria-live="polite">{errors.__visitDate ? String(errors.__visitDate.message) : ""}</p></div>
            <div className="absolute -left-[9999px]" aria-hidden><label>Leave this empty<input tabIndex={-1} autoComplete="off" {...register("__hp")} /></label></div>
            <div>
              <label className="flex items-start gap-3 text-sm text-ink-soft"><input type="checkbox" className="mt-1 h-4 w-4 accent-forest-700" {...register("__consent")} /> <span>If I give my name, phone or email, I agree that Ride 4 a Woman may store them with my feedback and use them to respond to me. <Link href="/privacy" className="underline" target="_blank">Privacy notice</Link></span></label>
              <p className="err min-h-5" aria-live="polite">{errors.__consent ? String(errors.__consent.message) : ""}</p>
            </div>
          </div>
        )}
      </div>

      {serverError && <p className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{serverError}</p>}

      <div className="mt-6 flex items-center justify-between gap-3">
        <button type="button" onClick={back} disabled={step === 0 || busy} className="btn-outline"><ArrowLeft className="h-4 w-4" /> Back</button>
        {last ? (
          <button type="submit" disabled={busy || preview} className="btn-primary">{busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : "Submit feedback"}</button>
        ) : (
          <button type="submit" className="btn-primary">Next <ArrowRight className="h-4 w-4" /></button>
        )}
      </div>
    </form>
  );
}

function QuestionInput({ q, value, onChange, onBlur }: { q: QDef; value: unknown; onChange: (v: unknown) => void; onBlur: () => void }) {
  switch (q.type) {
    case "star_rating": {
      const labels = q.config.scaleLabels?.length === 5 ? q.config.scaleLabels : DEFAULT_STAR_LABELS;
      const n = Number(value) || 0;
      return (
        <div>
          <div role="radiogroup" aria-label={q.label} className="flex gap-1" onBlur={onBlur}>
            {[1, 2, 3, 4, 5].map((i) => (
              <button key={i} type="button" role="radio" aria-checked={n === i} aria-label={`${i} of 5, ${labels[i - 1]}`} onClick={() => onChange(n === i && !q.required ? undefined : i)}
                className="rounded-lg p-1.5 transition hover:scale-110"><Star className={cn("h-9 w-9", i <= n ? "fill-clay-400 text-clay-500" : "text-sand-300")} /></button>
            ))}
          </div>
          <p className="mt-1 h-5 text-sm text-ink-mute" aria-live="polite">{n ? labels[n - 1] : "Tap a star to rate"}</p>
        </div>
      );
    }
    case "numeric_rating": {
      const min = q.config.min ?? 1, max = q.config.max ?? 10;
      const pts = Array.from({ length: max - min + 1 }, (_, i) => min + i);
      const labelled = q.config.scaleLabels?.length === pts.length;
      return (
        <div onBlur={onBlur}>
          <div role="radiogroup" aria-label={q.label} className="flex flex-wrap gap-2">
            {pts.map((p, idx) => <button key={p} type="button" role="radio" aria-checked={value === p} onClick={() => onChange(!q.required && value === p ? undefined : p)} className={cn("h-11 min-w-11 rounded-xl border px-4 text-sm font-semibold transition", value === p ? "border-forest-700 bg-forest-700 text-white" : "border-sand-300 bg-white hover:bg-forest-50")}>{labelled ? q.config.scaleLabels![idx] : p}</button>)}
          </div>
          {(q.config.minLabel || q.config.maxLabel) && <div className="mt-1.5 flex justify-between text-xs text-ink-mute"><span>{q.config.minLabel}</span><span>{q.config.maxLabel}</span></div>}
        </div>
      );
    }
    case "single_choice":
    case "yes_no": {
      const opts = q.type === "yes_no" ? [{ value: "yes", label: "Yes" }, { value: "no", label: "No" }] : q.config.options ?? [];
      return (
        <div role="radiogroup" aria-label={q.label} className={cn("grid gap-2", q.type === "yes_no" ? "grid-cols-2 sm:max-w-xs" : "")} onBlur={onBlur}>
          {opts.map((o) => <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)} className={cn("flex min-h-11 items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition", value === o.value ? "border-forest-700 bg-forest-50 font-medium text-forest-900" : "border-sand-300 bg-white hover:bg-sand-50")}><span className={cn("h-4 w-4 shrink-0 rounded-full border-2", value === o.value ? "border-forest-700 bg-forest-700 ring-2 ring-inset ring-white" : "border-sand-300")} />{o.label}</button>)}
        </div>
      );
    }
    case "multiple_choice": {
      const cur = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div role="group" aria-label={q.label} className="grid gap-2" onBlur={onBlur}>
          {(q.config.options ?? []).map((o) => {
            const on = cur.includes(o.value);
            return <button key={o.value} type="button" role="checkbox" aria-checked={on} onClick={() => onChange(on ? cur.filter((x) => x !== o.value) : [...cur, o.value])} className={cn("flex min-h-11 items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition", on ? "border-forest-700 bg-forest-50 font-medium text-forest-900" : "border-sand-300 bg-white hover:bg-sand-50")}><span className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 text-[10px] text-white", on ? "border-forest-700 bg-forest-700" : "border-sand-300")}>{on && "✓"}</span>{o.label}</button>;
          })}
        </div>
      );
    }
    case "long_text": return <textarea rows={4} maxLength={2000} className="field" aria-label={q.label} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} />;
    case "short_text": return <input type="text" maxLength={200} className="field" aria-label={q.label} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} />;
    case "date": return <input type="date" className="field sm:max-w-xs" aria-label={q.label} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} />;
  }
          }usy} className="btn-outline"><ArrowLeft className="h-4 w-4" /> Back</button>
        {last ? (
          <button type="submit" disabled={busy || preview} className="btn-primary">{busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : "Submit feedback"}</button>
        ) : (
          <button type="submit" className="btn-primary">Next <ArrowRight className="h-4 w-4" /></button>
        )}
      </div>
    </form>
  );
}

function QuestionInput({ q, value, onChange, onBlur }: { q: QDef; value: unknown; onChange: (v: unknown) => void; onBlur: () => void }) {
  switch (q.type) {
    case "star_rating": {
      const labels = q.config.scaleLabels?.length === 5 ? q.config.scaleLabels : DEFAULT_STAR_LABELS;
      const n = Number(value) || 0;
      return (
        <div>
          <div role="radiogroup" aria-label={q.label} className="flex gap-1" onBlur={onBlur}>
            {[1, 2, 3, 4, 5].map((i) => (
              <button key={i} type="button" role="radio" aria-checked={n === i} aria-label={`${i} of 5, ${labels[i - 1]}`} onClick={() => onChange(n === i && !q.required ? undefined : i)}
                className="rounded-lg p-1.5 transition hover:scale-110"><Star className={cn("h-9 w-9", i <= n ? "fill-clay-400 text-clay-500" : "text-sand-300")} /></button>
            ))}
          </div>
          <p className="mt-1 h-5 text-sm text-ink-mute" aria-live="polite">{n ? labels[n - 1] : "Tap a star to rate"}</p>
        </div>
      );
    }
    case "numeric_rating": {
      const min = q.config.min ?? 1, max = q.config.max ?? 10;
      const pts = Array.from({ length: max - min + 1 }, (_, i) => min + i);
      const labelled = q.config.scaleLabels?.length === pts.length;
      return (
        <div onBlur={onBlur}>
          <div role="radiogroup" aria-label={q.label} className="flex flex-wrap gap-2">
            {pts.map((p, idx) => <button key={p} type="button" role="radio" aria-checked={value === p} onClick={() => onChange(!q.required && value === p ? undefined : p)} className={cn("h-11 min-w-11 rounded-xl border px-4 text-sm font-semibold transition", value === p ? "border-forest-700 bg-forest-700 text-white" : "border-sand-300 bg-white hover:bg-forest-50")}>{labelled ? q.config.scaleLabels![idx] : p}</button>)}
          </div>
          {(q.config.minLabel || q.config.maxLabel) && <div className="mt-1.5 flex justify-between text-xs text-ink-mute"><span>{q.config.minLabel}</span><span>{q.config.maxLabel}</span></div>}
        </div>
      );
    }
    case "single_choice":
    case "yes_no": {
      const opts = q.type === "yes_no" ? [{ value: "yes", label: "Yes" }, { value: "no", label: "No" }] : q.config.options ?? [];
      return (
        <div role="radiogroup" aria-label={q.label} className={cn("grid gap-2", q.type === "yes_no" ? "grid-cols-2 sm:max-w-xs" : "")} onBlur={onBlur}>
          {opts.map((o) => <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)} className={cn("flex min-h-11 items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition", value === o.value ? "border-forest-700 bg-forest-50 font-medium text-forest-900" : "border-sand-300 bg-white hover:bg-sand-50")}><span className={cn("h-4 w-4 shrink-0 rounded-full border-2", value === o.value ? "border-forest-700 bg-forest-700 ring-2 ring-inset ring-white" : "border-sand-300")} />{o.label}</button>)}
        </div>
      );
    }
    case "multiple_choice": {
      const cur = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div role="group" aria-label={q.label} className="grid gap-2" onBlur={onBlur}>
          {(q.config.options ?? []).map((o) => {
            const on = cur.includes(o.value);
            return <button key={o.value} type="button" role="checkbox" aria-checked={on} onClick={() => onChange(on ? cur.filter((x) => x !== o.value) : [...cur, o.value])} className={cn("flex min-h-11 items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition", on ? "border-forest-700 bg-forest-50 font-medium text-forest-900" : "border-sand-300 bg-white hover:bg-sand-50")}><span className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 text-[10px] text-white", on ? "border-forest-700 bg-forest-700" : "border-sand-300")}>{on && "✓"}</span>{o.label}</button>;
          })}
        </div>
      );
    }
    case "long_text": return <textarea rows={4} maxLength={2000} className="field" aria-label={q.label} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} />;
    case "short_text": return <input type="text" maxLength={200} className="field" aria-label={q.label} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} />;
    case "date": return <input type="date" className="field sm:max-w-xs" aria-label={q.label} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} />;
  }
}
