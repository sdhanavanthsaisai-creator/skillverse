import type { StructureKind, StructureSpec } from '@skillverse/game-schema';
import type { Obstacle } from './movement';

/** Collision radius for each procedural structure kind. */
export const STRUCTURE_RADIUS: Record<StructureKind, number> = {
  house: 2.1,
  tower: 1.4,
  campfire: 0.9,
  crystal: 1.0,
  terminal: 0.95,
};

/** Trees near the playable disc block the player. */
export const TREE_TRUNK_RADIUS = 0.5;

export function structureObstacles(structures: readonly StructureSpec[]): Obstacle[] {
  return structures.map((structure) => ({
    x: structure.position[0],
    z: structure.position[1],
    radius: STRUCTURE_RADIUS[structure.kind],
  }));
}
