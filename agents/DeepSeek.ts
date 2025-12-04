// agents/DeepSeek.ts
//
// Thin client for DeepSeek chat models used by Ch@ / Oracle.
// No external SDK, just fetch with environment configuration.
//
// Expected env vars (Edge / Node):
//   DEEPSEEK_API_KEY
//   DEEPSEEK_API_URL (optional, defaults to public chat completions endpoint)

export type DeepSeekRole = 'system' | 'user' | 'assistant';

export interface DeepSeekMessage {
  role: DeepSeekRole;
  content: string;
}

export interface DeepSeekChatOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export interface DeepSeekChatResponse {
  id: string;
  model: string;
  content: string;
  raw: unknown;
}

const getEnv = (key: string): string | undefined => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  // Next.js runtime env (browser) – injected at build time if configured.
  if (typeof window !== 'undefined' && (window as any)[key]) {
    return String((window as any)[key]);
  }
  return undefined;
};

const defaultApiUrl = 'https://api.deepseek.com/v1/chat/completions';

export const getDeepSeekApiKey = (): string => {
  const key = getEnv('DEEPSEEK_API_KEY');
  if (!key) {
    throw new Error('DEEPSEEK_API_KEY is not configured');
  }
  return key;
};

export const getDeepSeekApiUrl = (): string => {
  return getEnv('DEEPSEEK_API_URL') || defaultApiUrl;
};

export const callDeepSeekChat = async (
  messages: DeepSeekMessage[],
  options: DeepSeekChatOptions = {}
): Promise<DeepSeekChatResponse> => {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error('DeepSeek: messages array must not be empty');
  }

  const apiKey = getDeepSeekApiKey();
  const url = getDeepSeekApiUrl();

  const body = {
    model: options.model || 'deepseek-chat',
    messages,
    temperature: typeof options.temperature === 'number' ? options.temperature : 0.4,
    max_tokens: typeof options.maxTokens === 'number' ? options.maxTokens : 1024,
  };

  const controller = !options.signal && typeof AbortController !== 'undefined'
    ? new AbortController()
    : null;

  const timeoutId =
    controller && options.timeoutMs
      ? setTimeout(() => controller.abort(), options.timeoutMs)
      : null;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: options.signal || controller?.signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`DeepSeek: HTTP ${res.status} – ${text || 'no body'}`);
    }

    const json = (await res.json()) as any;

    // Shape: { choices: [{ message: { content } }], id, model, ... }
    const content: string =
      json?.choices?.[0]?.message?.content ??
      json?.choices?.[0]?.delta?.content ??
      '';

    if (!content) {
      throw new Error('DeepSeek: empty response content');
    }

    return {
      id: json.id ?? '',
      model: json.model ?? body.model,
      content,
      raw: json,
    };
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
};
