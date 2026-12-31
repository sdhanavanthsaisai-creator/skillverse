import { NextResponse } from 'next/server';
import type { z } from 'zod';
import { GeminiError } from './gemini';

/** JSON error envelope shared by every API route. */
export function apiError(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status });
}

/** Parse and validate a JSON request body. Returns a ready 400 response on failure. */
export async function readJson<T>(
  request: Request,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      ok: false,
      response: apiError(400, 'INVALID_JSON', 'Request body must be valid JSON.'),
    };
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const where = issue?.path.join('.') || 'body';
    return {
      ok: false,
      response: apiError(
        400,
        'INVALID_REQUEST',
        issue ? `${where}: ${issue.message}` : 'Invalid request body.',
      ),
    };
  }
  return { ok: true, data: parsed.data };
}

/** Convert Gemini errors into API responses. Other errors become a generic 502. */
export function geminiErrorResponse(error: unknown) {
  if (error instanceof GeminiError) {
    return apiError(error.status, error.code, error.message);
  }
  console.error('Unexpected AI route error:', error);
  return apiError(502, 'AI_REQUEST_FAILED', 'The AI service failed. Try again in a moment.');
}
