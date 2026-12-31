import { validateWorldSpec, type WorldSpec } from '@skillverse/game-schema';
import { apiRequest, ApiClientError } from '@/lib/api';
import type { GenerateWorldResponse } from '@/types/api';

/**
 * Ask the backend for an AI-generated world. The response is validated again
 * on the client before the 3D scene renders it. AI output is never executed.
 */
export async function generateWorld(
  prompt: string,
  signal?: AbortSignal,
): Promise<WorldSpec> {
  const response = await apiRequest<GenerateWorldResponse>('/api/game/generate', {
    method: 'POST',
    body: JSON.stringify({ prompt }),
    signal,
  });

  const validated = validateWorldSpec(response.world);
  if (!validated.success) {
    throw new ApiClientError(
      'The generated world did not pass validation, so it was not loaded.',
      502,
      'INVALID_WORLD',
    );
  }
  return validated.data;
}
