'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Lightweight voxel island for the landing hero.
 * Built from instanced boxes and procedural geometry, so no external assets load.
 */

const GRID = 7;
const TOP_A = new THREE.Color('#2FA774');
const TOP_B = new THREE.Color('#46C891');
const DIRT_A = new THREE.Color('#2E2647');
const DIRT_B = new THREE.Color('#3A3059');

const dummy = new THREE.Object3D();
const tint = new THREE.Color();

function cellTone(x: number, z: number): number {
  const value = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function VoxelIsland({ animated }: { animated: boolean }) {
  const group = useRef<THREE.Group | null>(null);
  const topRef = useRef<THREE.InstancedMesh | null>(null);
  const dirtRef = useRef<THREE.InstancedMesh | null>(null);
  const crystalRef = useRef<THREE.Mesh | null>(null);

  const { topCells, dirtCells } = useMemo(() => {
    const top: { x: number; z: number; tone: number }[] = [];
    const dirt: { x: number; z: number; tone: number }[] = [];
    for (let ix = 0; ix < GRID; ix += 1) {
      for (let iz = 0; iz < GRID; iz += 1) {
        const x = ix - (GRID - 1) / 2;
        const z = iz - (GRID - 1) / 2;
        const distance = Math.hypot(x, z);
        if (distance <= 4.35) top.push({ x, z, tone: cellTone(x, z) });
        if (distance <= 3.1) dirt.push({ x, z, tone: cellTone(z, x) });
      }
    }
    return { topCells: top, dirtCells: dirt };
  }, []);

  useEffect(() => {
    if (topRef.current) {
      topCells.forEach((cell, index) => {
        dummy.position.set(cell.x, -0.5 + (cell.tone > 0.82 ? 0.18 : 0), cell.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        topRef.current?.setMatrixAt(index, dummy.matrix);
        tint.copy(TOP_A).lerp(TOP_B, cell.tone * 0.85);
        topRef.current?.setColorAt(index, tint);
      });
      topRef.current.instanceMatrix.needsUpdate = true;
      if (topRef.current.instanceColor) topRef.current.instanceColor.needsUpdate = true;
    }
    if (dirtRef.current) {
      dirtCells.forEach((cell, index) => {
        dummy.position.set(cell.x, -1.5, cell.z);
        dummy.updateMatrix();
        dirtRef.current?.setMatrixAt(index, dummy.matrix);
        tint.copy(DIRT_A).lerp(DIRT_B, cell.tone);
        dirtRef.current?.setColorAt(index, tint);
      });
      dirtRef.current.instanceMatrix.needsUpdate = true;
      if (dirtRef.current.instanceColor) dirtRef.current.instanceColor.needsUpdate = true;
    }
  }, [topCells, dirtCells]);

  useFrame((state) => {
    if (!animated) return;
    const time = state.clock.getElapsedTime();
    if (group.current) {
      group.current.rotation.y = Math.sin(time * 0.22) * 0.28;
      group.current.position.y = Math.sin(time * 0.7) * 0.08;
    }
    if (crystalRef.current) {
      crystalRef.current.rotation.y = time * 0.55;
      crystalRef.current.position.y = 1.45 + Math.sin(time * 1.3) * 0.14;
    }
  });

  return (
    <group ref={group}>
      <instancedMesh ref={topRef} args={[undefined, undefined, topCells.length]}>
        <boxGeometry args={[1, 0.9, 1]} />
        <meshStandardMaterial roughness={0.85} metalness={0.05} />
      </instancedMesh>
      <instancedMesh ref={dirtRef} args={[undefined, undefined, dirtCells.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.95} metalness={0.02} />
      </instancedMesh>

      {/* Glowing skill core */}
      <mesh ref={crystalRef} position={[0, 1.45, 0]}>
        <octahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial
          color="#7DF5EE"
          emissive="#00D6C9"
          emissiveIntensity={1.25}
          roughness={0.25}
          metalness={0.1}
        />
      </mesh>
      <pointLight position={[0, 2.1, 0]} intensity={7} distance={7} color="#00D6C9" />

      {/* Low-poly voxel trees */}
      {[
        { x: 2, z: -2, leaf: '#7057FF' },
        { x: -2, z: -1, leaf: '#8E7BFF' },
        { x: -1, z: 2, leaf: '#00BFAF' },
        { x: 2, z: 1, leaf: '#57C97B' },
      ].map((tree) => (
        <group key={`${tree.x}-${tree.z}`} position={[tree.x, 0, tree.z]}>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[0.26, 0.9, 0.26]} />
            <meshStandardMaterial color="#4A3A66" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.25, 0]}>
            <boxGeometry args={[0.9, 0.85, 0.9]} />
            <meshStandardMaterial color={tree.leaf} roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Floating voxel cubes */}
      {[
        { position: [3.6, 2.4, 1.4], color: '#7057FF', size: 0.5 },
        { position: [-3.8, 1.9, 1.8], color: '#00D6C9', size: 0.42 },
        { position: [2.9, 3.3, -2.8], color: '#8E7BFF', size: 0.34 },
        { position: [-2.6, 3.1, -2.9], color: '#37D67A', size: 0.38 },
        { position: [0.4, 3.9, 2.4], color: '#FFB547', size: 0.3 },
      ].map((cube) => (
        <FloatingCube
          key={cube.position.join('-')}
          position={cube.position as [number, number, number]}
          color={cube.color}
          size={cube.size}
          animated={animated}
        />
      ))}
    </group>
  );
}

function FloatingCube({
  position,
  color,
  size,
  animated,
}: {
  position: [number, number, number];
  color: string;
  size: number;
  animated: boolean;
}) {
  const mesh = useRef<THREE.Mesh | null>(null);
  const seed = position[0] + position[2];

  useFrame((state) => {
    if (!animated || !mesh.current) return;
    const time = state.clock.getElapsedTime();
    mesh.current.position.y = position[1] + Math.sin(time * 0.9 + seed) * 0.28;
    mesh.current.rotation.x = time * 0.25 + seed;
    mesh.current.rotation.y = time * 0.35 + seed;
  });

  return (
    <mesh ref={mesh} position={position}>
      <boxGeometry args={[size, size, size]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.35}
        roughness={0.35}
        metalness={0.15}
      />
    </mesh>
  );
}

function OrbitingRing({ animated }: { animated: boolean }) {
  const ring = useRef<THREE.Mesh | null>(null);
  useFrame((state) => {
    if (!animated || !ring.current) return;
    ring.current.rotation.z = state.clock.getElapsedTime() * 0.12;
  });
  return (
    <mesh ref={ring} rotation={[Math.PI / 2.35, 0, 0]} position={[0, 0.9, 0]}>
      <torusGeometry args={[5.6, 0.025, 8, 96]} />
      <meshBasicMaterial color="#7057FF" transparent opacity={0.45} />
    </mesh>
  );
}

export default function HeroScene({ animated = true }: { animated?: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      camera={{ position: [7.2, 5.4, 8.2], fov: 36, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
      onCreated={({ camera }) => camera.lookAt(0, 0.6, 0)}
    >
      <fog attach="fog" args={['#0B1024', 15, 30]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[6, 10, 4]} intensity={1.6} color="#cfd6ff" />
      <hemisphereLight args={['#8E7BFF', '#0B1024', 0.45]} />
      <VoxelIsland animated={animated} />
      <OrbitingRing animated={animated} />
    </Canvas>
  );
}
