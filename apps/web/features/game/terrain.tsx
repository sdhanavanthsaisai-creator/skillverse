'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { VoxelWorld } from '@skillverse/game-engine';
import type { WorldSpec } from '@skillverse/game-schema';

const dummy = new THREE.Object3D();
const tint = new THREE.Color();

/** Instanced voxel terrain: one draw call for top blocks, one for dirt. */
export function Terrain({ world, voxel }: { world: WorldSpec; voxel: VoxelWorld }) {
  const topRef = useRef<THREE.InstancedMesh>(null);
  const dirtRef = useRef<THREE.InstancedMesh>(null);

  const { topBlocks, dirtBlocks } = useMemo(
    () => ({
      topBlocks: voxel.blocks.filter((block) => block.kind === 'top'),
      dirtBlocks: voxel.blocks.filter((block) => block.kind === 'dirt'),
    }),
    [voxel.blocks],
  );

  useLayoutEffect(() => {
    const { ground, groundAccent, dirt } = world.theme;
    const groundColor = new THREE.Color(ground);
    const accentColor = new THREE.Color(groundAccent);
    const dirtColor = new THREE.Color(dirt);
    const dirtDark = dirtColor.clone().multiplyScalar(0.72);

    const topMesh = topRef.current;
    if (topMesh) {
      topBlocks.forEach((block, index) => {
        dummy.position.set(block.x, block.y, block.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 0.9, 1);
        dummy.updateMatrix();
        topMesh.setMatrixAt(index, dummy.matrix);
        tint.copy(groundColor).lerp(accentColor, block.tone);
        topMesh.setColorAt(index, tint);
      });
      topMesh.instanceMatrix.needsUpdate = true;
      if (topMesh.instanceColor) topMesh.instanceColor.needsUpdate = true;
    }

    const dirtMesh = dirtRef.current;
    if (dirtMesh) {
      dirtBlocks.forEach((block, index) => {
        dummy.position.set(block.x, block.y, block.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        dirtMesh.setMatrixAt(index, dummy.matrix);
        tint.copy(dirtDark).lerp(dirtColor, block.tone);
        dirtMesh.setColorAt(index, tint);
      });
      dirtMesh.instanceMatrix.needsUpdate = true;
      if (dirtMesh.instanceColor) dirtMesh.instanceColor.needsUpdate = true;
    }
  }, [topBlocks, dirtBlocks, world.theme]);

  return (
    <group>
      <instancedMesh
        ref={topRef}
        args={[undefined, undefined, Math.max(1, topBlocks.length)]}
        receiveShadow
        frustumCulled={false}
      >
        <boxGeometry args={[1, 0.9, 1]} />
        <meshStandardMaterial roughness={0.9} metalness={0.04} />
      </instancedMesh>
      <instancedMesh
        ref={dirtRef}
        args={[undefined, undefined, Math.max(1, dirtBlocks.length)]}
        receiveShadow
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.96} metalness={0.02} />
      </instancedMesh>
      {/* Dark base under the island so the edges do not look paper thin */}
      <mesh position={[0, -2.8, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[world.size * 0.52, 48]} />
        <meshStandardMaterial color={world.theme.fog} roughness={1} />
      </mesh>
    </group>
  );
}
