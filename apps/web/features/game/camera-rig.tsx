'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '@/stores/game-store';
import { useGameRefs } from './game-context';

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Third-person orbit camera. Click the canvas to capture the mouse; mouse
 * movement orbits the camera, the wheel zooms, Escape (or unlock) pauses.
 */
export function CameraRig() {
  const { gl, camera } = useThree();
  const { player, camera: cameraState } = useGameRefs();
  const paused = useGameStore((state) => state.isPaused);
  const dialogueOpen = useGameStore((state) => state.dialogueNpcId !== null);
  const blocked = paused || dialogueOpen;
  const targetRef = useRef(new THREE.Vector3());
  const desiredRef = useRef(new THREE.Vector3());

  useEffect(() => {
    const element = gl.domElement;

    const requestLock = () => {
      const store = useGameStore.getState();
      if (store.isPaused || store.dialogueNpcId) return;
      if (document.pointerLockElement === element) return;
      try {
        const result = element.requestPointerLock() as unknown;
        if (result && typeof (result as Promise<void>).catch === 'function') {
          (result as Promise<void>).catch(() => {
            // Pointer lock can be rejected (for example in an iframe). Drag-free
            // keyboard play still works.
          });
        }
      } catch {
        // Pointer lock is not available in this browser.
      }
    };

    const onMouseMove = (event: MouseEvent) => {
      if (document.pointerLockElement !== element) return;
      cameraState.current.yaw -= event.movementX * 0.0026;
      cameraState.current.pitch = clamp(
        cameraState.current.pitch + event.movementY * 0.0022,
        0.16,
        1.12,
      );
    };

    const onPointerLockChange = () => {
      if (document.pointerLockElement === element) return;
      const store = useGameStore.getState();
      if (!store.isPaused && !store.dialogueNpcId) store.setPaused(true);
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      cameraState.current.distance = clamp(
        cameraState.current.distance + event.deltaY * 0.006,
        6,
        14,
      );
    };

    element.addEventListener('click', requestLock);
    element.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('pointerlockchange', onPointerLockChange);

    return () => {
      element.removeEventListener('click', requestLock);
      element.removeEventListener('wheel', onWheel);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
    };
  }, [gl, cameraState]);

  // Release the mouse whenever a menu or dialogue opens.
  useEffect(() => {
    if (blocked && document.pointerLockElement === gl.domElement) {
      document.exitPointerLock();
    }
  }, [blocked, gl]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const state = player.current;
    const cam = cameraState.current;

    const target = targetRef.current.set(state.x, state.y + 1.3, state.z);
    const cosPitch = Math.cos(cam.pitch);
    const desired = desiredRef.current.set(
      target.x + Math.sin(cam.yaw) * cosPitch * cam.distance,
      Math.max(1.6, target.y + Math.sin(cam.pitch) * cam.distance),
      target.z + Math.cos(cam.yaw) * cosPitch * cam.distance,
    );

    camera.position.lerp(desired, 1 - Math.exp(-delta * 12));
    camera.lookAt(target);
  });

  return null;
}
