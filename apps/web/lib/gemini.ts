import { getServerEnv } from './env';

/**
 * Minimal server-side Gemini REST client.
 * The API key stays on the server and is sent in the x-goog-api-key header.
 */

export interface GeminiContent {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface GeminiSource {
  title: string;
  uri: string;
}

export interface GeminiRequest {
  systemInstruction?: string;
  contents: GeminiContent[];
  /** Force Google Search grounding on or off. Defaults to GEMINI_GROUNDING. */
  useSearch?: boolean;
  /** Ask for a JSON-only response. */
  json?: boolean;
  temperature?: number;
  maxOutputTokens?: number;
}

export interface GeminiResponse {
  text: string;
  sources: GeminiSource[];
}

export class GeminiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 502, code = 'AI_REQUEST_FAILED') {
    super(message);
    this.name = 'GeminiError';
    this.status = status;
    this.code = code;
  }
}

interface GeminiApiResponse {
  candidates?: {
    content?: { parts?: { text?: string }[] };
    groundingMetadata?: {
      groundingChunks?: { web?: { uri?: string; title?: string } }[];
    };
  }[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string; status?: string };
}

function hostnameOf(uri: string): string {
  try {
    return new URL(uri).hostname.replace(/^www\./, '');
  } catch {
    return 'source';
  }
}

export function isGeminiConfigured(): boolean {
  return getServerEnv().geminiApiKey.length > 0;
}

export async function generateGeminiContent(request: GeminiRequest): Promise<GeminiResponse> {
  const env = getServerEnv();
  if (!env.geminiApiKey) {
    throw new GeminiError(
      'Gemini is not configured. Add GEMINI_API_KEY to apps/web/.env.local and restart the server.',
      503,
      'AI_NOT_CONFIGURED',
    );
  }

  const body: Record<string, unknown> = {
    contents: request.contents,
    generationConfig: {
      temperature: request.temperature ?? 0.6,
      maxOutputTokens: request.maxOutputTokens ?? 2048,
      ...(request.json ? { responseMimeType: 'application/json' } : {}),
    },
  };
  if (request.systemInstruction) {
    body.systemInstruction = { parts: [{ text: request.systemInstruction }] };
  }
  if (request.useSearch ?? env.geminiGrounding) {
    body.tools = [{ google_search: {} }];
  }

  let response: Response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.geminiModel)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': env.geminiApiKey,
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(45_000),
      },
    );
  } catch {
    throw new GeminiError(
      'Could not reach the Gemini API. Check the server network connection.',
      502,
      'AI_UNREACHABLE',
    );
  }

  let payload: GeminiApiResponse;
  try {
    payload = (await response.json()) as GeminiApiResponse;
  } catch {
    throw new GeminiError('Gemini returned an unreadable response.', 502);
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new GeminiError(
        'The Gemini rate limit was reached. Wait a moment and try again.',
        429,
        'AI_RATE_LIMITED',
      );
    }
    const detail = payload.error?.message;
    throw new GeminiError(
      detail
        ? `Gemini request failed: ${detail}`
        : `Gemini request failed with status ${response.status}.`,
      502,
      'AI_REQUEST_FAILED',
    );
  }

  const candidate = payload.candidates?.[0];
  if (!candidate) {
    const blocked = payload.promptFeedback?.blockReason;
    throw new GeminiError(
      blocked ? `Gemini blocked the request (${blocked}).` : 'Gemini returned no answer.',
      502,
      'AI_EMPTY_RESPONSE',
    );
  }

  const text = (candidate.content?.parts ?? [])
    .map((part) => part.text ?? '')
    .join('')
    .trim();

  const seen = new Set<string>();
  const sources: GeminiSource[] = [];
  for (const chunk of candidate.groundingMetadata?.groundingChunks ?? []) {
    const uri = chunk.web?.uri;
    if (!uri || seen.has(uri)) continue;
    seen.add(uri);
    sources.push({ title: chunk.web?.title ?? hostnameOf(uri), uri });
  }

  return { text, sources };
}
