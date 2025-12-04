// types/llm.d.ts
export interface DeepSeekRequest {
  message: string;
  resonance: number;
  sessionToken: string;
  soulprint: string;
  witLevel: number;
  signal?: AbortSignal;
}

export interface ScribeNetRequest {
  message: string;
  resonance: number;
  sessionToken: string;
  soulprint: string;
}