import { hash2D, mulberry32 } from './random';

export type VoxelBlockKind = 'top' | 'dirt';

export interface VoxelBlock {
  kind: VoxelBlockKind;
  x: number;
  y: number;
  z: number;
  /** 0..1 variation used to blend between two theme colors. */
  tone: number;
}

export interface TreeSpec {
  x: number;
  z: number;
  /** World y of the ground surface under the tree. */
  baseY: number;
  /** Trunk height in units. */
  height: number;
  /** Crown width in units. */
  crown: number;
}

export interface VoxelWorld {
  blocks: VoxelBlock[];
  trees: TreeSpec[];
  size: number;
  flatRadius: number;
  /** Radius the player can walk in. The rim hills start right after it. */
  boundsRadius: number;
  groundY: number;
}

export interface VoxelWorldOptions {
  seed: number;
  size: number;
  flatRadius: number;
  /** Positions to keep clear of trees: [x, z]. */
  avoid?: ReadonlyArray<readonly [number, number]>;
  avoidRadius?: number;
}

/** Height (in blocks) of the terrain column at world position (x, z). */
export function terrainHeightAt(
  x: number,
  z: number,
  size: number,
  flatRadius: number,
  seed = 0,
): number {
  const half = size / 2;
  const cellX = Math.floor(x + half);
  const cellZ = Math.floor(z + half);
  const cx = cellX - half + 0.5;
  const cz = cellZ - half + 0.5;
  const rim = Math.hypot(cx, cz) - flatRadius;
  if (rim <= 0) return 1;
  const jitter = hash2D(cellX, cellZ, seed);
  if (rim > 2.4) return jitter > 0.55 ? 3 : 2;
  return 2;
}

/**
 * Build a deterministic voxel island: a flat playable disc, a ring of raised
 * rim hills, and low-poly trees placed outside the clear zones.
 */
export function createVoxelWorld(options: VoxelWorldOptions): VoxelWorld {
  const { seed, size, flatRadius, avoid = [], avoidRadius = 3.2 } = options;
  const half = size / 2;
  const blocks: VoxelBlock[] = [];

  for (let ix = 0; ix < size; ix += 1) {
    for (let iz = 0; iz < size; iz += 1) {
      const x = ix - half + 0.5;
      const z = iz - half + 0.5;
      const height = terrainHeightAt(x, z, size, flatRadius, seed);
      blocks.push({
        kind: 'top',
        x,
        y: height - 0.5,
        z,
        tone: hash2D(ix, iz, seed + 11),
      });
      blocks.push({ kind: 'dirt', x, y: height - 1.5, z, tone: hash2D(ix, iz, seed + 23) });
      blocks.push({ kind: 'dirt', x, y: height - 2.5, z, tone: hash2D(ix, iz, seed + 31) });
    }
  }

  const random = mulberry32(seed ^ 0x9e3779b9);
  const trees: TreeSpec[] = [];
  const targetTrees = Math.round(size * 0.62);
  const innerRadius = Math.max(flatRadius - 2.6, 6);
  const outerRadius = half - 1.8;

  for (let attempt = 0; attempt < targetTrees * 10 && trees.length < targetTrees; attempt += 1) {
    const angle = random() * Math.PI * 2;
    const radius = innerRadius + random() * (outerRadius - innerRadius);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    const blocked = avoid.some(([ax, az]) => Math.hypot(ax - x, az - z) < avoidRadius);
    if (blocked) continue;
    if (trees.some((tree) => Math.hypot(tree.x - x, tree.z - z) < 2.6)) continue;

    trees.push({
      x,
      z,
      baseY: terrainHeightAt(x, z, size, flatRadius, seed),
      height: 2.4 + random() * 1.8,
      crown: 2.1 + random() * 0.9,
    });
  }

  return {
    blocks,
    trees,
    size,
    flatRadius,
    boundsRadius: flatRadius - 0.8,
    groundY: 1,
  };
}
