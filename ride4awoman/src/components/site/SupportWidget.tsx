"use client";
import { useEffect, useRef, useState } from "react";
import { Loader2, Minus, Phone, Send, X } from "lucide-react";
import { Logo } from "./Logo";
import { CONTACT, WHATSAPP_GREETING } from "@/lib/contact";

type Msg = { role: "user" | "assistant"; content: string };
const GREETING = "Hello! Welcome to Ride for a Woman. How can we help make your experience better today?";
const WA = `${CONTACT.whatsappUrl}?text=${encodeURIComponent(WHATSAPP_GREETING)}`;

const WhatsAppIcon = (p: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={p.className}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
);

function sessionId() {
  try {
    let id = sessionStorage.getItem("rfw-chat");
    if (!id) { id = crypto.randomUUID(); sessionStorage.setItem("rfw-chat", id); }
    return id;
  } catch { return crypto.randomUUID(); }
}

/** Floating support chat. Fixed bottom-right; a bottom sheet on phones. Pages keep bottom padding so it never covers a form's buttons. */
export function SupportWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unread, setUnread] = useState(true);
  const sid = useRef<string>("");
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { sid.current = sessionId(); }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, busy, open]);
  useEffect(() => { if (open) { setUnread(false); setTimeout(() => input.current?.focus(), 50); } }, [open]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    if (open) document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const t = text.trim();
    if (!t || busy) return;
    if (t.length > 600) { setError("Please keep your message under 600 characters."); return; }
    const next: Msg[] = [...msgs, { role: "user", content: t }];
    setMsgs(next); setText(""); setBusy(true); setError(null);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId: sid.current, messages: next }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setMsgs([...next, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError((err as Error).message === "Failed to fetch" ? "We could not connect. Please check your internet and try again." : (err as Error).message);
    } finally { setBusy(false); }
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} aria-label="Open customer support chat"
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-soft ring-1 ring-sand-300 transition hover:scale-105 focus-visible:outline">
        <Logo compact className="h-8 w-8 object-contain" />
        {unread && <span className="absolute right-0.5 top-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-clay-500" aria-hidden />}
      </button>
    );
  }

  return (
    <section role="dialog" aria-label="Customer support" className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] animate-sheet flex-col overflow-hidden rounded-t-3xl border border-sand-200 bg-white shadow-2xl sm:inset-x-auto sm:bottom-4 sm:right-4 sm:h-[34rem] sm:w-[22rem] sm:rounded-3xl">
      <header className="flex items-center gap-3 bg-forest-800 px-4 py-3 text-white">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white"><Logo compact className="h-6 w-6 object-contain" /></span>
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">Ride 4 a Woman Support</p><p className="text-xs text-forest-100">Automated assistant</p></div>
        <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-white/15" aria-label="Minimise chat"><Minus className="h-4 w-4" /></button>
        <button type="button" onClick={() => { setOpen(false); setMsgs([]); setError(null); }} className="rounded-lg p-2 hover:bg-white/15" aria-label="Close chat and clear conversation"><X className="h-4 w-4" /></button>
      </header>

      <div className="min-h-40 flex-1 space-y-3 overflow-y-auto bg-sand-50 p-4" role="log" aria-live="polite" aria-label="Conversation">
        <Bubble role="assistant">{GREETING}</Bubble>
        {msgs.map((m, i) => <Bubble key={i} role={m.role}>{m.content}</Bubble>)}
        {busy && <div className="flex items-center gap-2 text-xs text-ink-mute" role="status"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Typing…</div>}
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-800" role="alert">{error}</p>}
        <div ref={end} />
      </div>

      <div className="border-t border-sand-200 bg-white p-3">
        <div className="mb-2 grid grid-cols-2 gap-2">
          <a href={WA} target="_blank" rel="noopener noreferrer" className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-[#128C4A] px-2 text-xs font-semibold text-white hover:bg-[#0f7a40]"><WhatsAppIcon className="h-4 w-4" /> WhatsApp us</a>
          <a href={CONTACT.telUrl} className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-clay-600 px-2 text-xs font-semibold text-white hover:bg-clay-700"><Phone className="h-4 w-4" /> Call for urgent help</a>
        </div>
        <form onSubmit={send} className="flex gap-2">
          <label htmlFor="chat-input" className="sr-only">Your message</label>
          <input id="chat-input" ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={600} placeholder="Type your question…" autoComplete="off" className="field !py-2" />
          <button type="submit" disabled={busy || !text.trim()} className="btn-primary !min-h-0 !px-3" aria-label="Send message"><Send className="h-4 w-4" /></button>
        </form>
        <p className="mt-2 text-[11px] leading-snug text-ink-mute">Automated answers may be incomplete. Please do not share passwords or payment details. Chats are stored for up to 90 days to improve support.</p>
      </div>
    </section>
  );
}

function Bubble({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  return <div className={role === "user" ? "ml-auto max-w-[85%] whitespace-pre-line rounded-2xl rounded-br-md bg-forest-700 px-3.5 py-2 text-sm text-white" : "max-w-[85%] whitespace-pre-line rounded-2xl rounded-bl-md bg-white px-3.5 py-2 text-sm text-ink shadow-soft ring-1 ring-sand-200"}>{children}</div>;
}
