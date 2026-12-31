import { createContext, useContext } from 'react';
import type { MoveInput, PlayerKinematics } from '@skillverse/game-engine';

export interface CameraState {
  /** Horizontal orbit angle. 0 puts the camera on the +z side, looking toward -z. */
  yaw: number;
  /** Elevation angle in radians. Larger values look down from higher up. */
  pitch: number;
  distance: number;
}

/** Mutable per-frame game state. Kept in refs so 60 FPS updates never re-render React. */
export interface GameRefs {
  player: { current: PlayerKinematics };
  camera: { current: CameraState };
  keys: { current: MoveInput };
}

export const GameContext = createContext<GameRefs | null>(null);

export function useGameRefs(): GameRefs {
  const refs = useContext(GameContext);
  if (!refs) throw new Error('useGameRefs must be used inside the game scene.');
  return refs;
}
