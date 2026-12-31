import {
  DEFAULT_WORLD_ID,
  JS_FOUNDRY_WORLD,
  WORLD_PRESETS,
  getWorldPreset,
  type MissionSpec,
  type WorldSpec,
} from '@skillverse/game-schema';

/** Resolve the world spec for the active world id, including AI-generated worlds. */
export function resolveActiveWorld(
  activeWorldId: string,
  customWorld: WorldSpec | null,
): WorldSpec {
  if (customWorld && customWorld.id === activeWorldId) return customWorld;
  return getWorldPreset(activeWorldId) ?? getWorldPreset(DEFAULT_WORLD_ID) ?? JS_FOUNDRY_WORLD;
}

/** All worlds the player can enter: the custom world first, then built-in presets. */
export function listWorlds(customWorld: WorldSpec | null): WorldSpec[] {
  if (!customWorld) return WORLD_PRESETS;
  return [customWorld, ...WORLD_PRESETS.filter((world) => world.id !== customWorld.id)];
}

export interface ResolvedMission {
  world: WorldSpec;
  mission: MissionSpec;
}

/** Find a mission in any built-in or custom world. */
export function findMission(
  missionId: string,
  customWorld: WorldSpec | null,
): ResolvedMission | null {
  for (const world of listWorlds(customWorld)) {
    const mission = world.missions.find((item) => item.id === missionId);
    if (mission) return { world, mission };
  }
  return null;
}

/** All missions across built-in and custom worlds, in a stable order. */
export function listAllMissions(customWorld: WorldSpec | null): ResolvedMission[] {
  return listWorlds(customWorld).flatMap((world) =>
    world.missions.map((mission) => ({ world, mission })),
  );
}
