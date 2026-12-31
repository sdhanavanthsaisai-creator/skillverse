'use client';

import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import type { TreeSpec } from '@skillverse/game-engine';
import type { WorldSpec } from '@skillverse/game-schema';

const dummy = new THREE.Object3D();
const tint = new THREE.Color();
const TRUNK = new THREE.Color('#5D4633');
const TRUNK_DARK = new THREE.Color('#3F2E22');

/** Instanced low-poly trees: one mesh for trunks, one for leaf crowns. */
export function Trees({ world, trees }: { world: WorldSpec; trees: TreeSpec[] }) {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const foliage = new THREE.Color(world.theme.foliage);
    const foliageLight = foliage.clone().lerp(new THREE.Color('#B9F5D0'), 0.35);

    const trunks = trunkRef.current;
    if (trunks) {
      trees.forEach((tree, index) => {
        dummy.position.set(tree.x, tree.baseY + tree.height / 2, tree.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, tree.height, 1);
        dummy.updateMatrix();
        trunks.setMatrixAt(index, dummy.matrix);
        tint.copy(TRUNK_DARK).lerp(TRUNK, (tree.x * 7 + tree.z * 3) % 1 === 0 ? 0.4 : 0.8);
        trunks.setColorAt(index, tint);
      });
      trunks.instanceMatrix.needsUpdate = true;
      if (trunks.instanceColor) trunks.instanceColor.needsUpdate = true;
    }

    const crowns = crownRef.current;
    if (crowns) {
      trees.forEach((tree, index) => {
        dummy.position.set(tree.x, tree.baseY + tree.height + tree.crown * 0.32, tree.z);
        dummy.rotation.set(0, (index % 4) * (Math.PI / 8), 0);
        dummy.scale.set(tree.crown, tree.crown * 0.85, tree.crown);
        dummy.updateMatrix();
        crowns.setMatrixAt(index, dummy.matrix);
        tint.copy(foliage).lerp(foliageLight, ((index * 37) % 10) / 10);
        crowns.setColorAt(index, tint);
      });
      crowns.instanceMatrix.needsUpdate = true;
      if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
    }
  }, [trees, world.theme.foliage]);

  const count = Math.max(1, trees.length);

  return (
    <group>
      <instancedMesh
        ref={trunkRef}
        args={[undefined, undefined, count]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <boxGeometry args={[0.42, 1, 0.42]} />
        <meshStandardMaterial roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={crownRef}
        args={[undefined, undefined, count]}
        castShadow
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.82} />
      </instancedMesh>
    </group>
  );
}
