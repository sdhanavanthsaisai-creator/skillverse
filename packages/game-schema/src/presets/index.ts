import type { MissionSpec, WorldSpec } from '../schema';
import { DSA_CITADEL_WORLD } from './dsa-citadel';
import { JS_FOUNDRY_WORLD } from './js-foundry';

export const WORLD_PRESETS: WorldSpec[] = [JS_FOUNDRY_WORLD, DSA_CITADEL_WORLD];

export const WORLD_PRESET_MAP: Record<string, WorldSpec> = Object.fromEntries(
  WORLD_PRESETS.map((world) => [world.id, world]),
);

export const DEFAULT_WORLD_ID = JS_FOUNDRY_WORLD.id;

export interface MissionLookup {
  world: WorldSpec;
  mission: MissionSpec;
}

export const MISSION_INDEX: Record<string, MissionLookup> = Object.fromEntries(
  WORLD_PRESETS.flatMap((world) =>
    world.missions.map((mission) => [mission.id, { world, mission }] as const),
  ),
);

export function getWorldPreset(worldId: string): WorldSpec | undefined {
  return WORLD_PRESET_MAP[worldId];
}

export function getMissionPreset(missionId: string): MissionLookup | undefined {
  return MISSION_INDEX[missionId];
}

export { DSA_CITADEL_WORLD, JS_FOUNDRY_WORLD };
