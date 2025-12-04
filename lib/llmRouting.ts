// lib/llmRouting.ts
// Minimal, production-safe LLM routing layer.
// Uses a generic OpenAI-style /chat/completions shape so you can point it at DeepSeek or a proxy.

const LLM_BASE_URL = process.env.NEXT_PUBLIC_LLM_BASE_URL;
const LLM_API_KEY = process.env.LLM_API_KEY;
const LLM_MODEL = process.env.NEXT_PUBLIC_LLM_MODEL ?? 'deepseek-chat';

if (!LLM_BASE_URL || !LLM_API_KEY) {
  // Don’t throw here – we let callers handle the error so UI can show a friendly message.
  // eslint-disable-next-line no-console
  console.error(
    '[llmRouting] LLM_BASE_URL or LLM_API_KEY is not set. routeLLM will throw on call.',
  );
}

export async function routeLLM(prompt: string): Promise<string> {
  if (!LLM_BASE_URL || !LLM_API_KEY) {
    throw new Error('LLM routing environment variables are not configured.');
  }

  const controller = new AbortController();

  const res = await fetch(`${LLM_BASE_URL}/chat/completions`, {
    method: 'POST',
    signal: controller.signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LLM_API_KEY}`,
    },
    body: JSON.stringify({
      model: LLM_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(
      `LLM request failed with ${res.status} ${res.statusText}: ${body}`,
    );
  }

  const data = (await res.json()) as any;

  // Try OpenAI-style first
  const content =
    data?.choices?.[0]?.message?.content ??
    data?.choices?.[0]?.text ??
    data?.output ??
    '';

  if (!content || typeof content !== 'string') {
    throw new Error('LLM response did not contain usable content.');
  }

  return content.trim();
}
