import { XP_PER_LEVEL } from '../constants';

/** Level math shared by the dashboard, game HUD and mission rewards. */

export function levelFromXp(xp: number): number {
  return Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1;
}

export function xpIntoLevel(xp: number): number {
  return Math.max(0, xp) % XP_PER_LEVEL;
}

export function xpForNextLevel(xp: number): number {
  return XP_PER_LEVEL - xpIntoLevel(xp);
}

/** Progress inside the current level, from 0 to 1. */
export function levelProgress(xp: number): number {
  return xpIntoLevel(xp) / XP_PER_LEVEL;
}

export function levelTitle(level: number): string {
  if (level >= 12) return 'Legend';
  if (level >= 8) return 'Architect';
  if (level >= 5) return 'Builder';
  if (level >= 3) return 'Pathfinder';
  return 'Explorer';
}
