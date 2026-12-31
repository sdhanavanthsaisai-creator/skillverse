'use client';

import { useMemo, useRef } from 'react';
import { createPlayerKinematics, type MoveInput } from '@skillverse/game-engine';
import type { WorldSpec } from '@skillverse/game-schema';
import { CameraRig } from './camera-rig';
import { GameContext, type GameRefs } from './game-context';
import { MissionMarkers } from './mission-markers';
import { Npcs } from './npcs';
import { PlayerController } from './player-controller';
import { SkyDecor } from './sky';
import { Structures } from './structures';
import { Terrain } from './terrain';
import { Trees } from './trees';
import { buildVoxelData } from './voxel-data';

/** Everything inside the R3F <Canvas>: lights, world geometry, player and camera. */
export function WorldScene({ world }: { world: WorldSpec }) {
  const { voxel, obstacles } = useMemo(() => buildVoxelData(world), [world]);

  const player = useRef(createPlayerKinematics(world.spawn, voxel.groundY));
  const camera = useRef({ yaw: 0, pitch: 0.52, distance: 9.6 });
  const keys = useRef<MoveInput>({
    forward: false,
    back: false,
    left: false,
    right: false,
    jump: false,
    sprint: false,
  });
  const refs: GameRefs = { player, camera, keys };

  return (
    <GameContext.Provider value={refs}>
      <color attach="background" args={[world.theme.sky]} />
      <fog attach="fog" args={[world.theme.fog, 28, 68]} />

      <ambientLight intensity={0.5} color="#cfd6ff" />
      <hemisphereLight args={['#9FB4FF', world.theme.fog, 0.55]} />
      <directionalLight
        position={[18, 26, 12]}
        intensity={1.9}
        color="#ffe9cc"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-near={1}
        shadow-camera-far={70}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />

      <SkyDecor fogColor={world.theme.fog} />
      <Terrain world={world} voxel={voxel} />
      <Trees world={world} trees={voxel.trees} />
      <Structures world={world} />
      <Npcs world={world} />
      <MissionMarkers world={world} />

      <PlayerController
        world={world}
        obstacles={obstacles}
        boundsRadius={voxel.boundsRadius}
        groundY={voxel.groundY}
      />
      <CameraRig />
    </GameContext.Provider>
  );
}
