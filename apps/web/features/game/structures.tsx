'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { StructureSpec, WorldSpec } from '@skillverse/game-schema';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';

const GROUND_Y = 1;

/** Procedural voxel structures built from boxes and a few glowing shapes. */
export function Structures({ world }: { world: WorldSpec }) {
  return (
    <group>
      {world.structures.map((structure) => (
        <Structure key={structure.id} structure={structure} theme={world.theme} />
      ))}
    </group>
  );
}

function Structure({ structure, theme }: { structure: StructureSpec; theme: WorldSpec['theme'] }) {
  const [x, z] = structure.position;
  const rotation = structure.rotation ?? 0;
  const main = structure.color ?? theme.structure;

  return (
    <group position={[x, GROUND_Y, z]} rotation={[0, rotation, 0]}>
      {structure.kind === 'house' ? <House color={main} accent={theme.accent} /> : null}
      {structure.kind === 'tower' ? <Tower color={main} accent={theme.accent} /> : null}
      {structure.kind === 'campfire' ? <Campfire /> : null}
      {structure.kind === 'crystal' ? <Crystal accent={theme.accent} color={main} /> : null}
      {structure.kind === 'terminal' ? <Terminal color={main} accent={theme.accent} /> : null}
    </group>
  );
}

function House({ color, accent }: { color: string; accent: string }) {
  return (
    <group>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.8, 0.4, 3.4]} />
        <meshStandardMaterial color="#2A3152" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 2.1, 2.7]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {/* Stepped voxel roof */}
      <mesh position={[0, 2.65, 0]} castShadow>
        <boxGeometry args={[3.6, 0.4, 3.2]} />
        <meshStandardMaterial color={accent} roughness={0.7} />
      </mesh>
      <mesh position={[0, 3.0, 0]} castShadow>
        <boxGeometry args={[2.7, 0.4, 2.3]} />
        <meshStandardMaterial color={accent} roughness={0.7} />
      </mesh>
      <mesh position={[0, 3.32, 0]} castShadow>
        <boxGeometry args={[1.6, 0.36, 1.3]} />
        <meshStandardMaterial color={accent} roughness={0.7} />
      </mesh>
      <mesh position={[0.95, 4.0, -0.6]} castShadow>
        <boxGeometry args={[0.5, 1.2, 0.5]} />
        <meshStandardMaterial color="#2A3152" roughness={0.9} />
      </mesh>
      {/* Door and glowing windows */}
      <mesh position={[0, 0.95, 1.36]}>
        <boxGeometry args={[0.8, 1.1, 0.08]} />
        <meshStandardMaterial color="#141A30" roughness={0.6} />
      </mesh>
      <mesh position={[-0.95, 1.55, 1.36]}>
        <boxGeometry args={[0.55, 0.55, 0.06]} />
        <meshStandardMaterial color="#FFE08A" emissive="#FFB547" emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[0.95, 1.55, 1.36]}>
        <boxGeometry args={[0.55, 0.55, 0.06]} />
        <meshStandardMaterial color="#FFE08A" emissive="#FFB547" emissiveIntensity={0.9} />
      </mesh>
    </group>
  );
}

function Tower({ color, accent }: { color: string; accent: string }) {
  return (
    <group>
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.5, 2.1]} />
        <meshStandardMaterial color="#2A3152" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 3.9, 1.5]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      <mesh position={[0, 4.55, 0]} castShadow>
        <boxGeometry args={[2.0, 0.4, 2.0]} />
        <meshStandardMaterial color="#2A3152" roughness={0.85} />
      </mesh>
      <mesh position={[0, 5.45, 0]} castShadow>
        <boxGeometry args={[1.4, 1.4, 1.4]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh position={[0, 5.45, 0.72]}>
        <boxGeometry args={[0.45, 0.5, 0.05]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.1} />
      </mesh>
      <mesh position={[0, 6.5, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.25, 1.3, 4]} />
        <meshStandardMaterial color={accent} roughness={0.65} />
      </mesh>
      <mesh position={[0, 7.35, 0]}>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
}

function Campfire() {
  const flameRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const reduceMotion = usePrefersReducedMotion();

  useFrame((state) => {
    if (reduceMotion) return;
    const time = state.clock.getElapsedTime();
    const flicker = 0.85 + Math.sin(time * 9) * 0.08 + Math.sin(time * 17.3) * 0.05;
    if (flameRef.current) {
      flameRef.current.scale.set(flicker, 1.05 + Math.sin(time * 11) * 0.12, flicker);
      flameRef.current.rotation.y = time * 1.4;
    }
    if (lightRef.current) lightRef.current.intensity = 14 * flicker;
  });

  return (
    <group>
      {[0, 1, 2, 3].map((index) => (
        <mesh
          key={index}
          position={[
            Math.cos((index * Math.PI) / 2) * 0.42,
            0.22,
            Math.sin((index * Math.PI) / 2) * 0.42,
          ]}
          rotation={[Math.PI / 2, 0, (index * Math.PI) / 4]}
          castShadow
        >
          <boxGeometry args={[0.24, 0.24, 1.2]} />
          <meshStandardMaterial color="#6B4A34" roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, 0.12, 0]} rotation={[0, Math.PI / 5, 0]}>
        <cylinderGeometry args={[0.9, 1.0, 0.18, 8]} />
        <meshStandardMaterial color="#2B3355" roughness={0.95} />
      </mesh>
      <mesh ref={flameRef} position={[0, 0.75, 0]}>
        <coneGeometry args={[0.34, 0.95, 6]} />
        <meshStandardMaterial
          color="#FFC46B"
          emissive="#FF8A3D"
          emissiveIntensity={1.6}
          roughness={0.4}
        />
      </mesh>
      <pointLight
        ref={lightRef}
        position={[0, 1.3, 0]}
        color="#FFA24D"
        intensity={14}
        distance={9}
        decay={2}
      />
    </group>
  );
}

function Crystal({ accent, color }: { accent: string; color: string }) {
  const shardRef = useRef<THREE.Mesh>(null);
  const reduceMotion = usePrefersReducedMotion();

  useFrame((state) => {
    if (reduceMotion || !shardRef.current) return;
    const time = state.clock.getElapsedTime();
    shardRef.current.rotation.y = time * 0.5;
    shardRef.current.position.y = 2.0 + Math.sin(time * 1.2) * 0.16;
  });

  return (
    <group>
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.5, 1.8]} />
        <meshStandardMaterial color="#2A3152" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.7, 0]} castShadow>
        <boxGeometry args={[1.2, 0.5, 1.2]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh ref={shardRef} position={[0, 2.0, 0]} castShadow>
        <octahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={1.35}
          roughness={0.2}
          metalness={0.15}
        />
      </mesh>
      <pointLight position={[0, 2.1, 0]} color={accent} intensity={10} distance={8} decay={2} />
    </group>
  );
}

function Terminal({ color, accent }: { color: string; accent: string }) {
  const screenRef = useRef<THREE.Mesh>(null);
  const reduceMotion = usePrefersReducedMotion();

  useFrame((state) => {
    if (reduceMotion || !screenRef.current) return;
    const material = screenRef.current.material as THREE.MeshStandardMaterial;
    material.emissiveIntensity = 0.9 + Math.sin(state.clock.getElapsedTime() * 2.2) * 0.25;
  });

  return (
    <group>
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 1.0, 1.0]} />
        <meshStandardMaterial color="#2A3152" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.05, 0.05]} castShadow>
        <boxGeometry args={[1.8, 0.12, 1.05]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.75, -0.28]} castShadow>
        <boxGeometry args={[1.35, 0.95, 0.16]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
      <mesh ref={screenRef} position={[0, 1.75, -0.18]}>
        <boxGeometry args={[1.1, 0.72, 0.05]} />
        <meshStandardMaterial
          color="#0E1633"
          emissive={accent}
          emissiveIntensity={1}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, 1.15, 0.22]}>
        <boxGeometry args={[1.0, 0.06, 0.34]} />
        <meshStandardMaterial color="#141A30" roughness={0.7} />
      </mesh>
    </group>
  );
}
