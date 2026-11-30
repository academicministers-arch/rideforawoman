import "server-only";

export const aiConfigured = () => !!process.env.HF_API_KEY;
export const aiModel = () => process.env.HF_MODEL || "meta-llama/Llama-3.1-8B-Instruct";
const BASE = () => (process.env.HF_API_BASE || "https://router.huggingface.co/v1").replace(/\/$/, "");

export type ChatMsg = { role: "system" | "user" | "assistant"; content: string };
export class AiUnavailable extends Error {}

/**
 * Calls any OpenAI-compatible chat service (Hugging Face router by default, or Groq etc. via HF_API_BASE). The key stays on the server.
 * Reasoning models (e.g. openai/gpt-oss-20b) spend part of the token budget "thinking": set AI_REASONING_EFFORT=low to keep that small.
 */
export async function complete(messages: ChatMsg[], opts: { maxTokens?: number; temperature?: number; timeoutMs?: number } = {}) {
  const key = process.env.HF_API_KEY;
  if (!key) throw new AiUnavailable("HF_API_KEY is not configured");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 20_000);
  const effort = process.env.AI_REASONING_EFFORT?.trim();
  const budget = (opts.maxTokens ?? 400) * (effort ? 4 : 1);
  try {
    const res = await fetch(`${BASE()}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: aiModel(), messages, max_tokens: budget, temperature: opts.temperature ?? 0.2, stream: false, ...(effort ? { reasoning_effort: effort } : {}) }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new AiUnavailable(`AI service returned ${res.status}`);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = data.choices?.[0]?.message?.content?.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
    if (!text) throw new AiUnavailable("Empty AI response");
    return text;
  } catch (e) {
    if (e instanceof AiUnavailable) throw e;
    throw new AiUnavailable((e as Error).name === "AbortError" ? "AI request timed out" : "AI request failed");
  } finally { clearTimeout(timer); }
}

/** Remove anything that looks like a role marker or hidden instruction delimiter from untrusted text. */
export function sanitizeUntrusted(s: string, max: number) {
  return s.replace(/<\/?(system|assistant|user|knowledge|feedback)[^>]*>/gi, " ").replace(/\[(INST|\/INST)\]|<\|[^|]*\|>/gi, " ").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);
}

const SECRET_PATTERNS = [/hf_[A-Za-z0-9]{10,}/, /sk-[A-Za-z0-9]{16,}/, /libsql:\/\//i, /AUTH_SECRET|TURSO_AUTH_TOKEN|IMAGEKIT_PRIVATE_KEY|HF_API_KEY/i, /private_[A-Za-z0-9+/=]{10,}/];
export const leaksSecret = (s: string) => SECRET_PATTERNS.some((p) => p.test(s));