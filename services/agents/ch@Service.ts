// services/agents/ch@Service.ts
//
// LLM routing service for Ch@.
//
// This wraps the generic `routeLLM` helper so Ch@ can talk to a
// DeepSeek-style endpoint (or compatible proxy) using a consistent
// payload shape.
//
// Canon notes:
// - DeepSeek is the primary route.
// - ScribeNet is the explicit fallback path.
// - We do not embed any secrets here; everything is driven by
//   environment variables handled in `lib/llmRouting.ts`.

import { routeLLM } from '@/lib/llmRouting';
import type { DeepSeekRequest, ScribeNetRequest } from '@/types/llm.d';

interface DeepSeekResponse {
  response: string;
}

interface ScribeNetResponse {
  response: string;
}

/**
 * Build a single textual prompt from the richer DeepSeek request
 * payload, maintaining room for resonance / wit / soulprint hints
 * without depending on any specific model API.
 */
function buildDeepSeekPrompt(payload: DeepSeekRequest): string {
  const { message, resonance, sessionToken, soulprint, witLevel } = payload;

  const safeToken =
    typeof sessionToken === 'string' && sessionToken.length > 12
      ? `${sessionToken.slice(0, 6)}…${sessionToken.slice(-4)}`
      : sessionToken ?? 'unknown';

  return [
    '[Ch@ :: Primary DeepSeek Route]',
    '',
    `Resonance: ${resonance}`,
    `Soulprint: ${soulprint || 'unknown'}`,
    `Session: ${safeToken}`,
    `Wit Level: ${witLevel}`,
    '',
    'User message:',
    message,
  ].join('\n');
}

/**
 * Build a prompt for the ScribeNet fallback route. This keeps the
 * surface accurate to the ScribeNetRequest type while still calling
 * through the same generic `routeLLM` transport.
 */
function buildScribeNetPrompt(payload: ScribeNetRequest): string {
  const { message, resonance, sessionToken, soulprint } = payload;

  const safeToken =
    typeof sessionToken === 'string' && sessionToken.length > 12
      ? `${sessionToken.slice(0, 6)}…${sessionToken.slice(-4)}`
      : sessionToken ?? 'unknown';

  return [
    '[Ch@ :: ScribeNet Fallback Route]',
    '',
    `Resonance: ${resonance}`,
    `Soulprint: ${soulprint || 'unknown'}`,
    `Session: ${safeToken}`,
    '',
    'User message:',
    message,
  ].join('\n');
}

/**
 * Primary DeepSeek route for Ch@.
 *
 * The underlying model / endpoint is configured via:
 * - NEXT_PUBLIC_LLM_BASE_URL
 * - LLM_API_KEY
 * - NEXT_PUBLIC_LLM_MODEL
 *
 * See `lib/llmRouting.ts` for details.
 */
export async function routeToDeepSeek(
  payload: DeepSeekRequest,
): Promise<DeepSeekResponse> {
  const prompt = buildDeepSeekPrompt(payload);
  const text = await routeLLM(prompt);
  return { response: text };
}

/**
 * Explicit ScribeNet fallback route.
 *
 * Currently wired to the same generic LLM transport as DeepSeek,
 * but with a distinct prompt header so downstream logging / routing
 * can treat it differently if needed.
 */
export async function routeToScribeNet(
  payload: ScribeNetRequest,
): Promise<ScribeNetResponse> {
  const prompt = buildScribeNetPrompt(payload);
  const text = await routeLLM(prompt);
  return { response: text };
}

export default {
  routeToDeepSeek,
  routeToScribeNet,
};
