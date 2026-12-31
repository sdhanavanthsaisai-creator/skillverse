/** Server-side environment helpers. Never import this file from client components. */

export interface ServerEnv {
  geminiApiKey: string;
  geminiModel: string;
  geminiGrounding: boolean;
}

export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';

export function getServerEnv(): ServerEnv {
  return {
    geminiApiKey: process.env.GEMINI_API_KEY?.trim() ?? '',
    geminiModel: process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
    geminiGrounding: process.env.GEMINI_GROUNDING === 'true',
  };
}

export function getAppUrl(request?: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, '');
  if (request) return new URL(request.url).origin;
  return 'http://localhost:3000';
}
