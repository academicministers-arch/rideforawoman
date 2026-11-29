"use client";
import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export function CopyLink({ path, title }: { path: string; title: string }) {
  const [done, setDone] = useState(false);
  const url = () => `${window.location.origin}${path}`;
  async function copy() {
    try { await navigator.clipboard.writeText(url()); } catch { window.prompt("Copy this link:", url()); }
    setDone(true); setTimeout(() => setDone(false), 2000);
  }
  async function share() { try { await navigator.share({ title, url: url() }); } catch { /* cancelled */ } }
  const canShare = typeof navigator !== "undefined" && "share" in navigator;
  return (
    <span className="inline-flex flex-wrap gap-2">
      <button type="button" onClick={copy} className="btn-primary btn-sm">{done ? <><Check className="h-3.5 w-3.5" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy link</>}</button>
      {canShare && <button type="button" onClick={share} className="btn-outline btn-sm"><Share2 className="h-3.5 w-3.5" /> Share</button>}
    </span>
  );
}