'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { MissionSpec, WorldSpec } from '@skillverse/game-schema';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';
import { useGameStore } from '@/stores/game-store';
import { usePlayerStore } from '@/stores/player-store';

const GROUND_Y = 1;

/** Glowing mission beacons. Completed missions turn green and stop floating. */
export function MissionMarkers({ world }: { world: WorldSpec }) {
  return (
    <group>
      {world.missions.map((mission) => (
        <MissionMarker key={mission.id} mission={mission} accent={world.theme.accent} />
      ))}
    </group>
  );
}

function MissionMarker({ mission, accent }: { mission: MissionSpec; accent: string }) {
  const crystalRef = useRef<THREE.Mesh>(null);
  const reduceMotion = usePrefersReducedMotion();
  const completed = usePlayerStore((state) =>
    state.completedMissions.some((item) => item.missionId === mission.id),
  );
  const nearby = useGameStore((state) => state.nearby);
  const focused = nearby?.type === 'marker' && nearby.id === mission.id;

  const color = completed ? '#37D67A' : accent;

  useFrame((state) => {
    if (!crystalRef.current) return;
    if (completed || reduceMotion) {
      crystalRef.current.position.y = 1.9;
      return;
    }
    const time = state.clock.getElapsedTime();
    crystalRef.current.rotation.y = time * 0.9;
    crystalRef.current.position.y = 2.0 + Math.sin(time * 1.8 + mission.marker[0]) * 0.2;
  });

  return (
    <group position={[mission.marker[0], GROUND_Y, mission.marker[1]]}>
      {/* Ground socket */}
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.75, 0.95, 32]} />
        <meshBasicMaterial color={color} transparent opacity={completed ? 0.4 : 0.8} />
      </mesh>
      <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.72, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.12} />
      </mesh>

      {/* Light beam */}
      {!completed ? (
        <mesh position={[0, 2.6, 0]}>
          <cylinderGeometry args={[0.1, 0.42, 5.2, 12, 1, true]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={focused ? 0.34 : 0.2}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ) : null}

      {/* Floating mission crystal */}
      <mesh ref={crystalRef} position={[0, 2.0, 0]} castShadow>
        <octahedronGeometry args={[completed ? 0.34 : 0.46, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={completed ? 0.6 : 1.4}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>

      <pointLight
        position={[0, 2.1, 0]}
        color={color}
        intensity={completed ? 3 : 6}
        distance={6}
        decay={2}
      />

      <Html
        position={[0, 3.3, 0]}
        center
        distanceFactor={17}
        zIndexRange={[15, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div
          className={`shadow-card whitespace-nowrap rounded-xl border px-3 py-1.5 text-center ${
            completed
              ? 'border-success/40 bg-bg/90'
              : focused
                ? 'border-secondary/70 bg-bg/95'
                : 'border-line bg-bg/85'
          }`}
        >
          <p className="text-ink text-[12px] font-bold leading-tight">{mission.title}</p>
          <p className="text-muted text-[10px] font-semibold uppercase tracking-wider">
            {completed ? 'Completed' : `+${mission.xpReward} XP`}
          </p>
        </div>
      </Html>
    </group>
  );
}
