'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  findNearestInteractable,
  resetPlayerKinematics,
  stepPlayer,
  type InteractableCandidate,
  type Obstacle,
} from '@skillverse/game-engine';
import type { WorldSpec } from '@skillverse/game-schema';
import { useGameStore } from '@/stores/game-store';
import { useGameRefs } from './game-context';

const INTERACT_RADIUS = 2.5;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/**
 * Owns the player avatar. WASD movement is camera-relative; the camera orbit
 * angle lives in shared refs (see CameraRig). Per-frame updates mutate refs and
 * three.js objects directly, so React does not re-render at 60 FPS.
 */
export function PlayerController({
  world,
  obstacles,
  boundsRadius,
  groundY,
}: {
  world: WorldSpec;
  obstacles: Obstacle[];
  boundsRadius: number;
  groundY: number;
}) {
  const { player, camera, keys } = useGameRefs();
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const walkPhase = useRef(0);
  const interactTimer = useRef(0);
  const resetToken = useGameStore((state) => state.resetToken);

  const candidates = useMemo<InteractableCandidate[]>(
    () => [
      ...world.npcs.map((npc) => ({
        type: 'npc' as const,
        id: npc.id,
        x: npc.position[0],
        z: npc.position[1],
      })),
      ...world.missions.map((mission) => ({
        type: 'marker' as const,
        id: mission.id,
        x: mission.marker[0],
        z: mission.marker[1],
      })),
    ],
    [world],
  );

  // Keyboard input.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      const store = useGameStore.getState();
      const blocked = store.isPaused || store.dialogueNpcId !== null;
      if (blocked) return;

      switch (event.code) {
        case 'KeyW':
        case 'ArrowUp':
          keys.current.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keys.current.back = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keys.current.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keys.current.right = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keys.current.sprint = true;
          break;
        case 'Space':
          event.preventDefault();
          keys.current.jump = true;
          break;
        default:
          break;
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      switch (event.code) {
        case 'KeyW':
        case 'ArrowUp':
          keys.current.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keys.current.back = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keys.current.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keys.current.right = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keys.current.sprint = false;
          break;
        default:
          break;
      }
    };

    const onBlur = () => {
      keys.current.forward = false;
      keys.current.back = false;
      keys.current.left = false;
      keys.current.right = false;
      keys.current.jump = false;
      keys.current.sprint = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [keys]);

  // "Reset position" from the pause menu.
  useEffect(() => {
    resetPlayerKinematics(player.current, world.spawn, groundY);
    camera.current.yaw = 0;
    camera.current.pitch = 0.52;
  }, [resetToken, player, camera, world.spawn, groundY]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const state = player.current;
    const store = useGameStore.getState();
    const blocked = store.isPaused || store.dialogueNpcId !== null;

    if (blocked) {
      state.moving = false;
      keys.current.jump = false;
    } else {
      stepPlayer(state, keys.current, camera.current.yaw, delta, {
        boundsRadius,
        obstacles,
        groundY,
      });
      // Jump is a single press: clear the flag after one step.
      keys.current.jump = false;
    }

    const group = groupRef.current;
    if (group) {
      group.position.set(state.x, state.y, state.z);
      group.rotation.y = state.facing;
    }

    const relax = 1 - Math.exp(-delta * 12);

    if (state.moving && state.grounded) {
      walkPhase.current += delta * (keys.current.sprint ? 15 : 11);
      const swing = Math.sin(walkPhase.current);
      if (leftLegRef.current) leftLegRef.current.rotation.x = swing * 0.72;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing * 0.72;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.6;
      if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.6;
      if (bodyRef.current) {
        bodyRef.current.position.y = Math.abs(Math.sin(walkPhase.current)) * 0.06;
      }
    } else if (!state.grounded) {
      // Jump / fall pose.
      const jumpLerp = 1 - Math.exp(-delta * 18);
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
          leftArmRef.current.rotation.x,
          -2.1,
          jumpLerp,
        );
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          -2.1,
          jumpLerp,
        );
      }
      if (leftLegRef.current) {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(
          leftLegRef.current.rotation.x,
          0.25,
          jumpLerp,
        );
      }
      if (rightLegRef.current) {
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(
          rightLegRef.current.rotation.x,
          -0.25,
          jumpLerp,
        );
      }
    } else {
      if (leftLegRef.current)
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(
          leftLegRef.current.rotation.x,
          0,
          relax,
        );
      if (rightLegRef.current)
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(
          rightLegRef.current.rotation.x,
          0,
          relax,
        );
      if (leftArmRef.current)
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
          leftArmRef.current.rotation.x,
          0,
          relax,
        );
      if (rightArmRef.current)
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          0,
          relax,
        );
      if (bodyRef.current)
        bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, 0, relax);
    }

    // Track the nearest interactable every ~100 ms and update the store only on change.
    interactTimer.current += delta;
    if (interactTimer.current >= 0.1) {
      interactTimer.current = 0;
      const nearest = blocked
        ? null
        : findNearestInteractable(state.x, state.z, candidates, INTERACT_RADIUS);
      const current = store.nearby;
      const changed =
        (nearest?.id ?? null) !== (current?.id ?? null) ||
        (nearest?.type ?? null) !== (current?.type ?? null);
      if (changed) {
        store.setNearby(nearest ? { type: nearest.type, id: nearest.id } : null);
      }
    }
  });

  return (
    <group ref={groupRef} position={[world.spawn[0], groundY, world.spawn[1]]}>
      <group ref={bodyRef}>
        {/* Legs (pivot at the hip) */}
        <group ref={leftLegRef} position={[-0.19, 0.66, 0]}>
          <mesh position={[0, -0.33, 0]} castShadow>
            <boxGeometry args={[0.28, 0.66, 0.3]} />
            <meshStandardMaterial color="#2A3154" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.6, 0.05]}>
            <boxGeometry args={[0.3, 0.12, 0.38]} />
            <meshStandardMaterial color="#00D6C9" roughness={0.7} />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.19, 0.66, 0]}>
          <mesh position={[0, -0.33, 0]} castShadow>
            <boxGeometry args={[0.28, 0.66, 0.3]} />
            <meshStandardMaterial color="#2A3154" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.6, 0.05]}>
            <boxGeometry args={[0.3, 0.12, 0.38]} />
            <meshStandardMaterial color="#00D6C9" roughness={0.7} />
          </mesh>
        </group>

        {/* Torso and backpack */}
        <mesh position={[0, 1.07, 0]} castShadow>
          <boxGeometry args={[0.72, 0.76, 0.42]} />
          <meshStandardMaterial color="#7057FF" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.08, -0.3]} castShadow>
          <boxGeometry args={[0.5, 0.52, 0.2]} />
          <meshStandardMaterial color="#00D6C9" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.76, 0]}>
          <boxGeometry args={[0.76, 0.12, 0.46]} />
          <meshStandardMaterial color="#141A30" roughness={0.7} />
        </mesh>

        {/* Arms (pivot at the shoulder) */}
        <group ref={leftArmRef} position={[-0.51, 1.36, 0]}>
          <mesh position={[0, -0.34, 0]} castShadow>
            <boxGeometry args={[0.24, 0.68, 0.28]} />
            <meshStandardMaterial color="#5A46D6" roughness={0.8} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.51, 1.36, 0]}>
          <mesh position={[0, -0.34, 0]} castShadow>
            <boxGeometry args={[0.24, 0.68, 0.28]} />
            <meshStandardMaterial color="#5A46D6" roughness={0.8} />
          </mesh>
        </group>

        {/* Head */}
        <mesh position={[0, 1.78, 0]} castShadow>
          <boxGeometry args={[0.6, 0.6, 0.58]} />
          <meshStandardMaterial color="#E8B98F" roughness={0.72} />
        </mesh>
        <mesh position={[0, 2.1, -0.02]} castShadow>
          <boxGeometry args={[0.66, 0.18, 0.64]} />
          <meshStandardMaterial color="#00D6C9" roughness={0.65} />
        </mesh>
        <mesh position={[-0.15, 1.8, 0.3]}>
          <boxGeometry args={[0.09, 0.11, 0.03]} />
          <meshStandardMaterial color="#141A30" />
        </mesh>
        <mesh position={[0.15, 1.8, 0.3]}>
          <boxGeometry args={[0.09, 0.11, 0.03]} />
          <meshStandardMaterial color="#141A30" />
        </mesh>
      </group>
    </group>
  );
}
