'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { NpcSpec, WorldSpec } from '@skillverse/game-schema';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';
import { usePlayerStore } from '@/stores/player-store';
import { useGameStore } from '@/stores/game-store';

const GROUND_Y = 1;

/** Blocky voxel NPCs with idle breathing and floating name labels. */
export function Npcs({ world }: { world: WorldSpec }) {
  return (
    <group>
      {world.npcs.map((npc) => (
        <Npc key={npc.id} npc={npc} spawn={world.spawn} accent={world.theme.accent} />
      ))}
    </group>
  );
}

function Npc({ npc, spawn, accent }: { npc: NpcSpec; spawn: WorldSpec['spawn']; accent: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const reduceMotion = usePrefersReducedMotion();
  const completedMissions = usePlayerStore((state) => state.completedMissions);
  const nearby = useGameStore((state) => state.nearby);
  const dialogueNpcId = useGameStore((state) => state.dialogueNpcId);

  const missionDone = npc.missionId
    ? completedMissions.some((mission) => mission.missionId === npc.missionId)
    : false;
  const focused = nearby?.type === 'npc' && nearby.id === npc.id;
  const talking = dialogueNpcId === npc.id;

  const facing = Math.atan2(spawn[0] - npc.position[0], spawn[1] - npc.position[1]);
  const bodyColor = new THREE.Color(npc.color);
  const bodyDark = bodyColor.clone().multiplyScalar(0.62);

  useFrame((state) => {
    if (reduceMotion) return;
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = GROUND_Y + Math.sin(time * 1.6 + npc.position[0]) * 0.035;
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x =
        Math.sin(time * 1.5 + npc.position[1]) * 0.16 - (talking ? 0.9 : 0);
    }
  });

  return (
    <group position={[npc.position[0], GROUND_Y, npc.position[1]]} rotation={[0, facing, 0]}>
      <group ref={groupRef}>
        {/* Legs */}
        <mesh position={[-0.2, 0.32, 0]} castShadow>
          <boxGeometry args={[0.28, 0.64, 0.3]} />
          <meshStandardMaterial color="#2A3154" roughness={0.9} />
        </mesh>
        <mesh position={[0.2, 0.32, 0]} castShadow>
          <boxGeometry args={[0.28, 0.64, 0.3]} />
          <meshStandardMaterial color="#2A3154" roughness={0.9} />
        </mesh>
        {/* Torso */}
        <mesh position={[0, 1.02, 0]} castShadow>
          <boxGeometry args={[0.74, 0.76, 0.42]} />
          <meshStandardMaterial color={npc.color} roughness={0.8} />
        </mesh>
        {/* Belt */}
        <mesh position={[0, 0.7, 0]}>
          <boxGeometry args={[0.78, 0.12, 0.46]} />
          <meshStandardMaterial color="#141A30" roughness={0.7} />
        </mesh>
        {/* Arms */}
        <mesh ref={leftArmRef} position={[-0.52, 1.02, 0]} castShadow>
          <boxGeometry args={[0.24, 0.72, 0.28]} />
          <meshStandardMaterial color={bodyDark.getStyle()} roughness={0.85} />
        </mesh>
        <mesh position={[0.52, 1.02, 0]} castShadow>
          <boxGeometry args={[0.24, 0.72, 0.28]} />
          <meshStandardMaterial color={bodyDark.getStyle()} roughness={0.85} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 1.72, 0]} castShadow>
          <boxGeometry args={[0.62, 0.62, 0.6]} />
          <meshStandardMaterial color="#E8B98F" roughness={0.75} />
        </mesh>
        {/* Hair / cap */}
        <mesh position={[0, 2.06, 0]} castShadow>
          <boxGeometry args={[0.68, 0.16, 0.66]} />
          <meshStandardMaterial color={npc.color} roughness={0.8} />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.15, 1.74, 0.31]}>
          <boxGeometry args={[0.09, 0.1, 0.03]} />
          <meshStandardMaterial color="#141A30" />
        </mesh>
        <mesh position={[0.15, 1.74, 0.31]}>
          <boxGeometry args={[0.09, 0.1, 0.03]} />
          <meshStandardMaterial color="#141A30" />
        </mesh>
      </group>

      {/* Marker ring when the player is close enough to talk */}
      {focused && !talking ? (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.72, 0.86, 28]} />
          <meshBasicMaterial color={accent} transparent opacity={0.85} />
        </mesh>
      ) : null}

      <Html
        position={[0, 2.85, 0]}
        center
        distanceFactor={15}
        zIndexRange={[20, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div className="flex -translate-y-1 flex-col items-center gap-1 whitespace-nowrap">
          <div className="border-line bg-bg/90 shadow-card rounded-xl border px-3 py-1.5 text-center">
            <p className="text-ink text-[13px] font-bold leading-tight">
              {npc.name}
              {missionDone ? ' ✓' : ''}
            </p>
            <p className="text-muted text-[10px] font-medium uppercase tracking-wider">
              {npc.role}
            </p>
          </div>
        </div>
      </Html>
    </group>
  );
}
