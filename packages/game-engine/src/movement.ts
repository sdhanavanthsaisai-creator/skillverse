export interface MoveInput {
  forward: boolean;
  back: boolean;
  left: boolean;
  right: boolean;
  jump?: boolean;
  sprint?: boolean;
}

export interface Obstacle {
  x: number;
  z: number;
  radius: number;
}

export interface PlayerKinematics {
  x: number;
  y: number;
  z: number;
  vy: number;
  grounded: boolean;
  /** Facing angle in radians, 0 faces +z. */
  facing: number;
  moving: boolean;
}

export interface StepOptions {
  boundsRadius: number;
  obstacles: readonly Obstacle[];
  playerRadius?: number;
  groundY?: number;
  walkSpeed?: number;
  sprintSpeed?: number;
  jumpSpeed?: number;
  gravity?: number;
}

export const DEFAULT_PLAYER_RADIUS = 0.45;

export function createPlayerKinematics(
  spawn: readonly [number, number],
  groundY = 1,
): PlayerKinematics {
  return {
    x: spawn[0],
    y: groundY,
    z: spawn[1],
    vy: 0,
    grounded: true,
    facing: Math.PI,
    moving: false,
  };
}

export function lerpAngle(from: number, to: number, t: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return from + diff * t;
}

/**
 * Advance player movement for one frame. Mutates and returns `state`.
 * Movement is camera-relative: forward is where the camera looks.
 */
export function stepPlayer(
  state: PlayerKinematics,
  input: MoveInput,
  cameraYaw: number,
  deltaSeconds: number,
  options: StepOptions,
): PlayerKinematics {
  const dt = Math.min(Math.max(deltaSeconds, 0), 0.05);
  const groundY = options.groundY ?? 1;
  const walkSpeed = options.walkSpeed ?? 5.2;
  const sprintSpeed = options.sprintSpeed ?? 8.4;
  const jumpSpeed = options.jumpSpeed ?? 7.4;
  const gravity = options.gravity ?? 22;
  const radius = options.playerRadius ?? DEFAULT_PLAYER_RADIUS;

  const forwardX = -Math.sin(cameraYaw);
  const forwardZ = -Math.cos(cameraYaw);
  const rightX = -forwardZ;
  const rightZ = forwardX;

  let moveX = 0;
  let moveZ = 0;
  if (input.forward) {
    moveX += forwardX;
    moveZ += forwardZ;
  }
  if (input.back) {
    moveX -= forwardX;
    moveZ -= forwardZ;
  }
  if (input.right) {
    moveX += rightX;
    moveZ += rightZ;
  }
  if (input.left) {
    moveX -= rightX;
    moveZ -= rightZ;
  }

  const length = Math.hypot(moveX, moveZ);
  state.moving = length > 0.001;

  if (length > 0.001) {
    moveX /= length;
    moveZ /= length;
    const speed = input.sprint ? sprintSpeed : walkSpeed;
    state.x += moveX * speed * dt;
    state.z += moveZ * speed * dt;
    state.facing = lerpAngle(state.facing, Math.atan2(moveX, moveZ), 1 - Math.exp(-dt * 14));
  }

  // Push the player out of solid props.
  for (const obstacle of options.obstacles) {
    const dx = state.x - obstacle.x;
    const dz = state.z - obstacle.z;
    const minDistance = obstacle.radius + radius;
    const distance = Math.hypot(dx, dz);
    if (distance < minDistance) {
      if (distance < 0.0001) {
        state.z = obstacle.z + minDistance;
      } else {
        const push = minDistance - distance;
        state.x += (dx / distance) * push;
        state.z += (dz / distance) * push;
      }
    }
  }

  // Keep the player inside the flat playable disc.
  const distanceFromCenter = Math.hypot(state.x, state.z);
  if (options.boundsRadius > 0 && distanceFromCenter > options.boundsRadius) {
    const scale = options.boundsRadius / distanceFromCenter;
    state.x *= scale;
    state.z *= scale;
  }

  // Vertical motion.
  if (input.jump && state.grounded) {
    state.vy = jumpSpeed;
    state.grounded = false;
  }
  state.vy -= gravity * dt;
  state.y += state.vy * dt;
  if (state.y <= groundY) {
    state.y = groundY;
    state.vy = 0;
    state.grounded = true;
  }

  return state;
}

/** Reset the player position without touching the camera. */
export function resetPlayerKinematics(
  state: PlayerKinematics,
  spawn: readonly [number, number],
  groundY = 1,
): PlayerKinematics {
  state.x = spawn[0];
  state.y = groundY;
  state.z = spawn[1];
  state.vy = 0;
  state.grounded = true;
  state.facing = Math.PI;
  state.moving = false;
  return state;
}

export interface InteractableCandidate {
  type: 'npc' | 'marker';
  id: string;
  x: number;
  z: number;
}

/** Return the closest candidate within `radius` of the player, if any. */
export function findNearestInteractable(
  playerX: number,
  playerZ: number,
  candidates: readonly InteractableCandidate[],
  radius: number,
): InteractableCandidate | null {
  let best: InteractableCandidate | null = null;
  let bestDistance = radius;
  for (const candidate of candidates) {
    const distance = Math.hypot(candidate.x - playerX, candidate.z - playerZ);
    if (distance <= bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
}
