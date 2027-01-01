import { describe, expect, it } from 'vitest';
import {
  createPlayerKinematics,
  createVoxelWorld,
  findNearestInteractable,
  resetPlayerKinematics,
  stepPlayer,
  terrainHeightAt,
} from '../../packages/game-engine/src';
import { JS_FOUNDRY_WORLD } from '../../packages/game-schema/src/presets/js-foundry';
import { validateWorldSpec } from '../../packages/game-schema/src';

describe('voxel world generation', () => {
  it('is deterministic for the same seed', () => {
    const a = createVoxelWorld({ seed: 42, size: 24, flatRadius: 8 });
    const b = createVoxelWorld({ seed: 42, size: 24, flatRadius: 8 });
    expect(a.blocks.length).toBe(b.blocks.length);
    expect(a.trees.length).toBe(b.trees.length);
    expect(a.blocks[100]).toEqual(b.blocks[100]);
  });

  it('keeps the playable disc flat', () => {
    expect(terrainHeightAt(0, 0, 44, 15, 7)).toBe(1);
    expect(terrainHeightAt(4, -4, 44, 15, 7)).toBe(1);
    expect(terrainHeightAt(0, 0, 44, 15, 123)).toBe(1);
  });

  it('builds a finite terrain with bounds', () => {
    const world = createVoxelWorld({ seed: 7, size: 24, flatRadius: 8 });
    expect(world.blocks.length).toBe(24 * 24 * 3);
    expect(world.boundsRadius).toBeLessThan(world.flatRadius);
    expect(world.groundY).toBe(1);
  });
});

describe('player movement', () => {
  const options = { boundsRadius: 10, obstacles: [] as { x: number; z: number; radius: number }[] };

  it('moves forward when the forward key is held', () => {
    const player = createPlayerKinematics([0, 0]);
    stepPlayer(player, { forward: true, back: false, left: false, right: false }, 0, 0.05, options);
    expect(player.z).toBeLessThan(0);
    expect(player.moving).toBe(true);
  });

  it('stays inside the walkable bounds', () => {
    const player = createPlayerKinematics([0, 0]);
    for (let i = 0; i < 200; i += 1) {
      stepPlayer(
        player,
        { forward: true, back: false, left: false, right: false },
        0,
        0.05,
        options,
      );
    }
    expect(Math.hypot(player.x, player.z)).toBeLessThanOrEqual(options.boundsRadius + 0.001);
  });

  it('pushes the player out of solid props', () => {
    const player = createPlayerKinematics([0, 0]);
    stepPlayer(player, { forward: false, back: false, left: false, right: false }, 0, 0.05, {
      boundsRadius: 10,
      obstacles: [{ x: 0.1, z: 0, radius: 1 }],
    });
    expect(Math.hypot(player.x, player.z)).toBeGreaterThan(0.9);
  });

  it('jumps and lands again', () => {
    const player = createPlayerKinematics([0, 0]);
    stepPlayer(
      player,
      { forward: false, back: false, left: false, right: false, jump: true },
      0,
      0.05,
      options,
    );
    expect(player.grounded).toBe(false);
    expect(player.y).toBeGreaterThan(1);
    for (let i = 0; i < 100; i += 1) {
      stepPlayer(
        player,
        { forward: false, back: false, left: false, right: false },
        0,
        0.05,
        options,
      );
    }
    expect(player.grounded).toBe(true);
    expect(player.y).toBe(1);
  });

  it('resets back to spawn', () => {
    const player = createPlayerKinematics([3, 4]);
    player.x = 9;
    resetPlayerKinematics(player, [1, 2]);
    expect(player.x).toBe(1);
    expect(player.z).toBe(2);
  });

  it('finds the nearest interactable inside the radius', () => {
    const candidates = [
      { type: 'npc' as const, id: 'far', x: 5, z: 0 },
      { type: 'marker' as const, id: 'near', x: 1, z: 0 },
    ];
    expect(findNearestInteractable(0, 0, candidates, 2)?.id).toBe('near');
    expect(findNearestInteractable(0, 0, candidates, 2)?.type).toBe('marker');
    expect(findNearestInteractable(0, 20, candidates, 2)).toBeNull();
  });
});

describe('built-in worlds', () => {
  it('passes schema validation', () => {
    expect(validateWorldSpec(JS_FOUNDRY_WORLD).success).toBe(true);
  });

  it('rejects a world with a missing mission NPC', () => {
    const broken = {
      ...JS_FOUNDRY_WORLD,
      missions: JS_FOUNDRY_WORLD.missions.map((mission) => ({ ...mission, npcId: 'npc-missing' })),
    };
    expect(validateWorldSpec(broken).success).toBe(false);
  });

  it('rejects dangerous ids and fields', () => {
    expect(validateWorldSpec({ ...JS_FOUNDRY_WORLD, id: 'Bad Id!' }).success).toBe(false);
    expect(validateWorldSpec({ ...JS_FOUNDRY_WORLD, seed: -1 }).success).toBe(false);
  });
});
