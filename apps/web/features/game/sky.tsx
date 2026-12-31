'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';

interface Cloud {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
}

const CLOUDS: Cloud[] = [
  { x: -17, y: 11, z: -13, scale: 1.5, speed: 0.5 },
  { x: 12, y: 13, z: -18, scale: 2.1, speed: 0.32 },
  { x: 20, y: 10.5, z: 6, scale: 1.2, speed: 0.45 },
  { x: -21, y: 12.5, z: 8, scale: 1.8, speed: 0.38 },
  { x: 0, y: 14, z: -24, scale: 2.4, speed: 0.28 },
];

/** Drifting voxel clouds and a light star field for depth. */
export function SkyDecor({ fogColor }: { fogColor: string }) {
  const reduceMotion = usePrefersReducedMotion();
  const cloudColor = new THREE.Color(fogColor).lerp(new THREE.Color('#8E7BFF'), 0.25).getStyle();

  return (
    <group>
      <Stars
        radius={75}
        depth={30}
        count={500}
        factor={2.6}
        saturation={0}
        fade
        speed={reduceMotion ? 0 : 0.4}
      />
      {CLOUDS.map((cloud, index) => (
        <CloudGroup key={index} cloud={cloud} color={cloudColor} animated={!reduceMotion} />
      ))}
    </group>
  );
}

function CloudGroup({
  cloud,
  color,
  animated,
}: {
  cloud: Cloud;
  color: string;
  animated: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const originX = cloud.x;

  useFrame((state) => {
    if (!animated || !groupRef.current) return;
    const time = state.clock.getElapsedTime();
    const drift = ((time * cloud.speed) % 56) - 28;
    groupRef.current.position.x = originX + drift;
    groupRef.current.position.y = cloud.y + Math.sin(time * 0.4 + originX) * 0.25;
  });

  const s = cloud.scale;
  return (
    <group ref={groupRef} position={[cloud.x, cloud.y, cloud.z]}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[3.6 * s, 0.7 * s, 1.8 * s]} />
        <meshStandardMaterial color={color} roughness={1} transparent opacity={0.75} />
      </mesh>
      <mesh position={[0.9 * s, 0.45 * s, 0.2 * s]}>
        <boxGeometry args={[2.1 * s, 0.7 * s, 1.4 * s]} />
        <meshStandardMaterial color={color} roughness={1} transparent opacity={0.7} />
      </mesh>
      <mesh position={[-1.1 * s, 0.3 * s, -0.1 * s]}>
        <boxGeometry args={[1.6 * s, 0.55 * s, 1.2 * s]} />
        <meshStandardMaterial color={color} roughness={1} transparent opacity={0.65} />
      </mesh>
    </group>
  );
}
