import type { StudentProfile } from '@skillverse/shared';
import { apiRequest, ApiClientError } from '@/lib/api';
import type {
  AiHintRequest,
  AiHintResponse,
  ChatMeta,
  ChatTurn,
} from '@/types/api';

export interface ChatStreamHandlers {
  onDelta: (text: string) => void;
  onMeta: (meta: Partial<ChatMeta>) => void;
  onDone: () => void;
}

/**
 * Stream a career chat answer from /api/ai/chat.
 * The server sends Server-Sent Events: `delta` (text), `meta` (cards and
 * citations), then the stream closes.
 */
export async function streamCareerChat(
  input: { messages: ChatTurn[]; profile: StudentProfile | null },
  handlers: ChatStreamHandlers,
  signal?: AbortSignal,
): Promise<void> {
  let response: Response;
  try {
    response = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return;
    throw new ApiClientError(
      'Cannot reach the AI service. Check your connection and try again.',
      0,
      'NETWORK_ERROR',
    );
  }

  if (!response.ok || !response.body) {
    let message = `AI request failed with status ${response.status}.`;
    let code = 'AI_REQUEST_FAILED';
    try {
      const payload = (await response.json()) as { error?: { message?: string; code?: string } };
      if (payload.error?.message) message = payload.error.message;
      if (payload.error?.code) code = payload.error.code;
    } catch {
      // Keep the default message.
    }
    throw new ApiClientError(message, response.status, code);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  const handleEvent = (raw: string) => {
    let event = 'message';
    const dataLines: string[] = [];
    for (const line of raw.split('\n')) {
      if (line.startsWith('event:')) event = line.slice(6).trim();
      else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
    }
    if (dataLines.length === 0) return;

    let data: unknown;
    try {
      data = JSON.parse(dataLines.join('\n'));
    } catch {
      return;
    }

    if (event === 'delta') {
      const text = (data as { text?: string }).text;
      if (text) handlers.onDelta(text);
    } else if (event === 'meta') {
      handlers.onMeta(data as Partial<ChatMeta>);
    }
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let boundary = buffer.indexOf('\n\n');
      while (boundary !== -1) {
        handleEvent(buffer.slice(0, boundary));
        buffer = buffer.slice(boundary + 2);
        boundary = buffer.indexOf('\n\n');
      }
    }
  } catch (error) {
    // The student pressed Stop: keep the text that already arrived.
    if (error instanceof DOMException && error.name === 'AbortError') return;
    throw error;
  }
  if (buffer.trim()) handleEvent(buffer);
  handlers.onDone();
}

export async function fetchAiHint(
  input: AiHintRequest,
  signal?: AbortSignal,
): Promise<AiHintResponse> {
  return apiRequest<AiHintResponse>('/api/ai/hint', {
    method: 'POST',
    body: JSON.stringify(input),
    signal,
  });
}
