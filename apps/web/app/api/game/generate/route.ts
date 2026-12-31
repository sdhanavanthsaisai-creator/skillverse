import { z } from 'zod';
import { validateWorldSpec } from '@skillverse/game-schema';
import { generateGeminiContent, isGeminiConfigured, GeminiError } from '@/lib/gemini';
import { apiError, geminiErrorResponse, readJson } from '@/lib/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const requestSchema = z.object({
  prompt: z.string().trim().min(8, 'Describe the world in at least 8 characters.').max(500),
});

const WORLD_SYSTEM_PROMPT = `You generate a playable voxel game world for SkillVerse, a platform where students learn JavaScript by solving coding missions.

Return ONE JSON object only (no markdown, no code fences) that follows this shape:
{
  "id": "ai-<short-slug>",
  "title": "<2-50 chars>",
  "subtitle": "<2-90 chars>",
  "description": "<10-400 chars>",
  "seed": <integer 1-2000000>,
  "size": 44,
  "flatRadius": 15,
  "theme": { "sky": "#RRGGBB", "fog": "#RRGGBB", "ground": "#RRGGBB", "groundAccent": "#RRGGBB", "dirt": "#RRGGBB", "foliage": "#RRGGBB", "structure": "#RRGGBB", "accent": "#RRGGBB" },
  "spawn": [0, 7.5],
  "npcs": [ { "id": "npc-guide", "name": "<2-30 chars>", "role": "<2-40 chars>", "color": "#RRGGBB", "position": [-4.5, 3.5], "greeting": "<10-300 chars>", "missionId": "<mission id>" } ],
  "structures": [ { "id": "camp-1", "kind": "campfire", "position": [0, 0] }, { "id": "camp-house", "kind": "house", "position": [-11, -9], "rotation": 0.3 }, { "id": "camp-tower", "kind": "tower", "position": [11, -9] }, { "id": "camp-crystal", "kind": "crystal", "position": [11, 8] }, { "id": "camp-terminal", "kind": "terminal", "position": [-11, 8] } ],
  "missions": [ {
    "id": "ai-mission-1",
    "worldId": "<same as world id>",
    "title": "<2-70 chars>",
    "summary": "<10-300 chars>",
    "objective": "<10-200 chars>",
    "skillIds": ["js-basics"],
    "npcId": "npc-guide",
    "marker": [-4.5, 1.0],
    "difficulty": "beginner",
    "estimatedMinutes": 10,
    "xpReward": 120,
    "dialogue": { "offer": "<20-400 chars>", "inProgress": "<20-400 chars>", "completed": "<20-400 chars>" },
    "challenge": {
      "id": "ch-1",
      "language": "javascript",
      "title": "<5-80 chars>",
      "description": "<40-900 chars>",
      "objective": "<10-200 chars>",
      "instructions": ["<step 1>", "<step 2>", "<step 3>"],
      "hints": ["<hint 1>", "<hint 2>", "<hint 3>"],
      "starterCode": "function myFunction(arg) {\\n  // TODO\\n  return null;\\n}",
      "entryPoint": "myFunction",
      "tests": [ { "id": "t1", "description": "<short>", "input": [<arg>], "expected": <expected> } ]
    }
  } ]
}

Hard rules:
- Create 2 missions max, with 1 or 2 NPCs. All challenge.language values MUST be "javascript".
- Every JavaScript challenge needs "entryPoint": the exact name of the function the student must write, and 3-4 test cases. "input" is the array of function arguments. Test values must be simple JSON values (numbers, strings, booleans, arrays). Make sure the expected outputs are mathematically correct.
- starterCode must define that function with a TODO comment and a placeholder return.
- Hints must NOT contain the final solution.
- Mission skillIds: choose from js-basics, js-functions, js-arrays, dsa-complexity, dsa-arrays-hashing, dsa-strings, dsa-binary-search.
- Positions are [x, z] on a flat disc of radius 15. Keep every position within -12..12 and the distance from [0, 0] at most 12. Keep the spawn point [0, 7.5] clear. Place NPCs and markers at least 2.5 units apart from each other, from the campfire at [0, 0], and from structures.
- Use the exact structure kinds: house, tower, campfire, crystal, terminal.
- All ids use lowercase letters, numbers and dashes only. All colors are 6-digit hex colors (#RRGGBB).
- Theme the world after the student's prompt: colors, names, dialogue and challenges.`;

/** Make AI ids unique and consistent so they never collide with built-in presets. */
function normalizeGeneratedWorld(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
  const world = { ...(raw as Record<string, unknown>) };

  const rawSlug =
    typeof world.id === 'string'
      ? world.id
          .toLowerCase()
          .replace(/^ai-/, '')
          .replace(/[^a-z0-9-]/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 18)
      : 'world';
  const suffix = Math.random().toString(36).slice(2, 6);
  const worldId = `ai-${rawSlug || 'world'}-${suffix}`;

  const rawMissions = Array.isArray(world.missions) ? world.missions : [];
  const missionIdMap = new Map<string, string>();
  rawMissions.forEach((mission, index) => {
    if (mission && typeof mission === 'object') {
      const m = mission as Record<string, unknown>;
      const oldId = typeof m.id === 'string' ? m.id : `mission-${index + 1}`;
      missionIdMap.set(oldId, `${worldId}-m${index + 1}`);
    }
  });
  const missions = rawMissions.map((mission, index) => {
    if (!mission || typeof mission !== 'object') return mission;
    const m = { ...(mission as Record<string, unknown>) };
    const oldId = typeof m.id === 'string' ? m.id : `mission-${index + 1}`;
    m.id = missionIdMap.get(oldId) ?? `${worldId}-m${index + 1}`;
    m.worldId = worldId;
    if (m.challenge && typeof m.challenge === 'object') {
      m.challenge = { ...(m.challenge as Record<string, unknown>), id: `${m.id}-challenge` };
    }
    return m;
  });

  const rawNpcs = Array.isArray(world.npcs) ? world.npcs : [];
  const npcIdMap = new Map<string, string>();
  rawNpcs.forEach((npc, index) => {
    if (npc && typeof npc === 'object') {
      const n = npc as Record<string, unknown>;
      const oldId = typeof n.id === 'string' ? n.id : `npc-${index + 1}`;
      npcIdMap.set(oldId, `${worldId}-npc-${index + 1}`);
    }
  });
  const npcs = rawNpcs.map((npc, index) => {
    if (!npc || typeof npc !== 'object') return npc;
    const n = { ...(npc as Record<string, unknown>) };
    const oldId = typeof n.id === 'string' ? n.id : `npc-${index + 1}`;
    n.id = npcIdMap.get(oldId) ?? `${worldId}-npc-${index + 1}`;
    if (typeof n.missionId === 'string') {
      n.missionId = missionIdMap.get(n.missionId) ?? n.missionId;
    }
    return n;
  });

  const rawStructures = Array.isArray(world.structures) ? world.structures : [];
  const structures = rawStructures.map((structure, index) => {
    if (!structure || typeof structure !== 'object') return structure;
    return { ...(structure as Record<string, unknown>), id: `${worldId}-s${index + 1}` };
  });

  return {
    ...world,
    id: worldId,
    npcs,
    structures,
    missions,
    source: 'ai',
    createdAt: new Date().toISOString(),
  };
}

function extractJson(raw: string): unknown {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1)) as unknown;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const parsed = await readJson(request, requestSchema);
  if (!parsed.ok) return parsed.response;

  if (!isGeminiConfigured()) {
    return apiError(
      503,
      'AI_NOT_CONFIGURED',
      'AI world generation needs a Gemini API key. Add GEMINI_API_KEY to apps/web/.env.local and restart the server.',
    );
  }

  try {
    const result = await generateGeminiContent({
      systemInstruction: WORLD_SYSTEM_PROMPT,
      contents: [
        {
          role: 'user',
          parts: [{ text: `Create a world for this request: ${parsed.data.prompt}` }],
        },
      ],
      json: true,
      temperature: 0.85,
      maxOutputTokens: 5000,
      useSearch: false,
    });

    const extracted = extractJson(result.text);
    if (!extracted) {
      return apiError(
        502,
        'INVALID_WORLD',
        'The AI returned a world that was not valid JSON. Try again with a simpler prompt.',
      );
    }

    const validation = validateWorldSpec(normalizeGeneratedWorld(extracted));
    if (!validation.success) {
      console.warn('Generated world failed validation:', validation.error);
      return apiError(
        502,
        'INVALID_WORLD',
        `The AI world did not pass validation (${validation.error}). Try again with a more specific prompt.`,
      );
    }

    return Response.json({ world: validation.data });
  } catch (error) {
    if (error instanceof GeminiError) return geminiErrorResponse(error);
    return geminiErrorResponse(error);
  }
}
