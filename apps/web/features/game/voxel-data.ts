import {
  TREE_TRUNK_RADIUS,
  createVoxelWorld,
  structureObstacles,
  type Obstacle,
  type VoxelWorld,
} from '@skillverse/game-engine';
import type { WorldSpec } from '@skillverse/game-schema';

/** Deterministic voxel terrain, trees and collision shapes for a world spec. */
export function buildVoxelData(world: WorldSpec): { voxel: VoxelWorld; obstacles: Obstacle[] } {
  const avoid: [number, number][] = [
    world.spawn,
    [0, 0],
    ...world.npcs.map((npc) => npc.position),
    ...world.structures.map((structure) => structure.position),
    ...world.missions.map((mission) => mission.marker),
  ];

  const voxel = createVoxelWorld({
    seed: world.seed,
    size: world.size,
    flatRadius: world.flatRadius,
    avoid,
    avoidRadius: 3.1,
  });

  const treeObstacles: Obstacle[] = voxel.trees
    .filter((tree) => Math.hypot(tree.x, tree.z) <= voxel.boundsRadius + 0.6)
    .map((tree) => ({ x: tree.x, z: tree.z, radius: TREE_TRUNK_RADIUS }));

  return {
    voxel,
    obstacles: [...structureObstacles(world.structures), ...treeObstacles],
  };
}
