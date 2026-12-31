'use client';

import { Canvas } from '@react-three/fiber';
import type { WorldSpec } from '@skillverse/game-schema';
import { WorldScene } from './world-scene';

/**
 * R3F canvas for the game world. This module is loaded with next/dynamic
 * (ssr: false) so three.js only downloads on the game page.
 */
export default function GameCanvas({ world }: { world: WorldSpec }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ fov: 52, near: 0.1, far: 130, position: [0, 7.5, 17] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <WorldScene world={world} />
    </Canvas>
  );
}
