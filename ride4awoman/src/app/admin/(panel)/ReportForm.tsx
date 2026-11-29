"use client";
import { useState } from "react";
import { FileText } from "lucide-react";
import { ActionForm, SubmitButton, type ActionResult } from "@/components/admin/ui";
import { createReport } from "./actions";

const PRESETS: [string, string][] = [["30d", "Last 30 days"], ["7d", "Last 7 days"], ["90d", "Last 90 days"], ["month", "This month"], ["lastmonth", "Last month"], ["all", "All time"], ["custom", "Custom dates"]];

export function ReportForm({ canWrite }: { canWrite: boolean }) {
  const [preset, setPreset] = useState("30d");
  const action = async (p: ActionResult, fd: FormData) => createReport(p, fd);
  return (
    <ActionForm action={action} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="sm:col-span-2 lg:col-span-3"><label htmlFor="title" className="label !mb-1 text-xs">Report title (optional)</label><input id="title" name="title" maxLength={100} className="field" placeholder="e.g. Monthly management meeting" /></div>
      <div><label htmlFor="preset" className="label !mb-1 text-xs">Period</label><select id="preset" name="preset" value={preset} onChange={(e) => setPreset(e.target.value)} className="field">{PRESETS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
      {preset === "custom" && <>
        <div><label htmlFor="from" className="label !mb-1 text-xs">From</label><input id="from" name="from" type="date" required className="field" /></div>
        <div><label htmlFor="to" className="label !mb-1 text-xs">To</label><input id="to" name="to" type="date" required className="field" /></div>
      </>}
      <div><label htmlFor="kind" className="label !mb-1 text-xs">Service</label><select id="kind" name="kind" className="field"><option value="">Accommodation and restaurant</option><option value="accommodation">Accommodation only</option><option value="restaurant">Restaurant only</option></select></div>
      <div><label htmlFor="days" className="label !mb-1 text-xs">Link works for</label><select id="days" name="days" defaultValue="7" className="field"><option value="1">1 day</option><option value="7">7 days</option><option value="30">30 days</option></select></div>
      <div className="flex flex-col justify-end gap-2 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="comments" defaultChecked className="h-4 w-4 accent-forest-700" /> Include guest comments</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="ai" defaultChecked className="h-4 w-4 accent-forest-700" /> Include written AI summary</label>
      </div>
      <div className="sm:col-span-2 lg:col-span-3">
        {canWrite ? <SubmitButton className="btn-primary" pendingText="Building your report…"><FileText className="h-4 w-4" /> Create report and link</SubmitButton> : <p className="text-sm text-ink-mute">Viewers can open reports but not create them.</p>}
        <p className="hint">The report is a snapshot taken now. Names, phone numbers and emails are never included.</p>
      </div>
    </ActionForm>
  );
}