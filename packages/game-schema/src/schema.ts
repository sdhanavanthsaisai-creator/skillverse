import { z } from 'zod';

/**
 * Validated game specification.
 *
 * The backend (or an AI generator) produces a WorldSpec. The 3D frontend renders
 * only specs that pass this schema. AI output is data: it is never executed.
 */

export type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export const jsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValueSchema),
    z.record(jsonValueSchema),
  ]),
);

export const difficultySchema = z.enum(['beginner', 'intermediate', 'advanced']);

/** Languages that a coding challenge can declare. */
export const challengeLanguageSchema = z.enum(['javascript', 'python', 'java', 'c', 'c++']);

export const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Use a 6-digit hex color such as #00D6C9');

export const idSchema = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]{1,48}$/, 'Use lowercase letters, numbers and dashes only');

export const identifierSchema = z
  .string()
  .regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/, 'Use a valid function name');

/** World-space position on the ground plane: [x, z]. */
export const positionSchema = z.tuple([z.number().min(-60).max(60), z.number().min(-60).max(60)]);

export const testCaseSchema = z.object({
  id: z.string().min(1).max(40),
  description: z.string().max(160).optional(),
  input: z.array(jsonValueSchema).max(8),
  expected: jsonValueSchema,
  hidden: z.boolean().optional(),
});

export const challengeSchema = z
  .object({
    id: z.string().min(1).max(60),
    language: challengeLanguageSchema,
    title: z.string().min(2).max(120),
    description: z.string().min(10).max(2000),
    objective: z.string().min(5).max(400),
    instructions: z.array(z.string().min(3).max(400)).min(1).max(10),
    hints: z.array(z.string().min(3).max(400)).min(1).max(6),
    starterCode: z.string().min(10).max(4000),
    entryPoint: identifierSchema.optional(),
    tests: z.array(testCaseSchema).min(1).max(12),
  })
  .superRefine((challenge, ctx) => {
    if (challenge.language === 'javascript' && !challenge.entryPoint) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['entryPoint'],
        message: 'JavaScript challenges need an entryPoint function name.',
      });
    }
  });

export const missionDialogueSchema = z.object({
  offer: z.string().min(5).max(600),
  inProgress: z.string().min(5).max(600),
  completed: z.string().min(5).max(600),
});

export const missionSchema = z.object({
  id: idSchema,
  worldId: idSchema,
  title: z.string().min(2).max(80),
  summary: z.string().min(10).max(400),
  objective: z.string().min(5).max(240),
  skillIds: z.array(idSchema).max(4),
  npcId: idSchema,
  marker: positionSchema,
  difficulty: difficultySchema,
  estimatedMinutes: z.number().int().min(3).max(120),
  xpReward: z.number().int().min(20).max(1000),
  dialogue: missionDialogueSchema,
  challenge: challengeSchema,
});

export const npcSchema = z.object({
  id: idSchema,
  name: z.string().min(2).max(40),
  role: z.string().min(2).max(60),
  color: hexColorSchema,
  position: positionSchema,
  greeting: z.string().min(5).max(400),
  missionId: idSchema.optional(),
});

export const structureKindSchema = z.enum(['house', 'tower', 'campfire', 'crystal', 'terminal']);

export const structureSchema = z.object({
  id: idSchema,
  kind: structureKindSchema,
  position: positionSchema,
  rotation: z
    .number()
    .min(-Math.PI * 2)
    .max(Math.PI * 2)
    .optional(),
  color: hexColorSchema.optional(),
});

export const themeSchema = z.object({
  sky: hexColorSchema,
  fog: hexColorSchema,
  ground: hexColorSchema,
  groundAccent: hexColorSchema,
  dirt: hexColorSchema,
  foliage: hexColorSchema,
  structure: hexColorSchema,
  accent: hexColorSchema,
});

export const worldSchema = z
  .object({
    id: idSchema,
    title: z.string().min(2).max(60),
    subtitle: z.string().min(2).max(120),
    description: z.string().min(10).max(600),
    seed: z.number().int().min(1).max(2_147_483_647),
    size: z.number().int().min(24).max(64),
    flatRadius: z.number().min(8).max(30),
    theme: themeSchema,
    spawn: positionSchema,
    npcs: z.array(npcSchema).min(1).max(8),
    structures: z.array(structureSchema).max(14),
    missions: z.array(missionSchema).min(1).max(6),
    source: z.enum(['preset', 'ai']).optional(),
    createdAt: z.string().optional(),
  })
  .superRefine((world, ctx) => {
    const limit = world.size / 2 - 2;
    const inside = ([x, z]: [number, number]) => Math.abs(x) <= limit && Math.abs(z) <= limit;
    const missionIds = new Set<string>();
    const npcIds = new Set<string>();

    world.npcs.forEach((npc, index) => {
      if (npcIds.has(npc.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['npcs', index, 'id'],
          message: `Duplicate NPC id "${npc.id}".`,
        });
      }
      npcIds.add(npc.id);
      if (!inside(npc.position)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['npcs', index, 'position'],
          message: 'NPC is outside the playable area.',
        });
      }
    });

    world.missions.forEach((mission, index) => {
      if (missionIds.has(mission.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['missions', index, 'id'],
          message: `Duplicate mission id "${mission.id}".`,
        });
      }
      missionIds.add(mission.id);
      if (mission.worldId !== world.id) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['missions', index, 'worldId'],
          message: 'Mission worldId must match the world id.',
        });
      }
      if (!npcIds.has(mission.npcId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['missions', index, 'npcId'],
          message: `Mission NPC "${mission.npcId}" does not exist.`,
        });
      }
      if (!inside(mission.marker)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['missions', index, 'marker'],
          message: 'Mission marker is outside the playable area.',
        });
      }
    });

    world.npcs.forEach((npc, index) => {
      if (npc.missionId && !missionIds.has(npc.missionId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['npcs', index, 'missionId'],
          message: `NPC mission "${npc.missionId}" does not exist.`,
        });
      }
    });

    world.structures.forEach((structure, index) => {
      if (!inside(structure.position)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['structures', index, 'position'],
          message: 'Structure is outside the playable area.',
        });
      }
    });

    if (!inside(world.spawn)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['spawn'],
        message: 'Spawn point is outside the playable area.',
      });
    }
  });

export type Difficulty = z.infer<typeof difficultySchema>;
export type ChallengeLanguage = z.infer<typeof challengeLanguageSchema>;
export type TestCaseSpec = z.infer<typeof testCaseSchema>;
export type ChallengeSpec = z.infer<typeof challengeSchema>;
export type MissionDialogue = z.infer<typeof missionDialogueSchema>;
export type MissionSpec = z.infer<typeof missionSchema>;
export type NpcSpec = z.infer<typeof npcSchema>;
export type StructureSpec = z.infer<typeof structureSchema>;
export type StructureKind = z.infer<typeof structureKindSchema>;
export type WorldTheme = z.infer<typeof themeSchema>;
export type WorldSpec = z.infer<typeof worldSchema>;

export type ValidationResult<T> = { success: true; data: T } | { success: false; error: string };

function formatIssues(issues: z.ZodIssue[]): string {
  return issues
    .slice(0, 8)
    .map((issue) => `${issue.path.join('.') || 'world'}: ${issue.message}`)
    .join('; ');
}

/** Validate unknown input (for example AI output) as a complete game world. */
export function validateWorldSpec(input: unknown): ValidationResult<WorldSpec> {
  const parsed = worldSchema.safeParse(input);
  if (parsed.success) return { success: true, data: parsed.data };
  return { success: false, error: formatIssues(parsed.error.issues) };
}
