import { describe, expect, it } from 'vitest';
import {
  XP_PER_LEVEL,
  levelFromXp,
  levelProgress,
  levelTitle,
  xpForNextLevel,
  xpIntoLevel,
} from '../../packages/shared/src';

describe('leveling math', () => {
  it('starts every player at level 1', () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(-50)).toBe(1);
    expect(xpIntoLevel(0)).toBe(0);
  });

  it('adds one level for each XP_PER_LEVEL', () => {
    expect(levelFromXp(XP_PER_LEVEL)).toBe(2);
    expect(levelFromXp(XP_PER_LEVEL * 4 + 3)).toBe(5);
    expect(xpIntoLevel(XP_PER_LEVEL * 4 + 3)).toBe(3);
  });

  it('keeps progress and remaining XP inside one level', () => {
    const xp = XP_PER_LEVEL + Math.floor(XP_PER_LEVEL / 2);
    expect(levelProgress(xp)).toBeGreaterThan(0.49);
    expect(levelProgress(xp)).toBeLessThan(0.51);
    expect(xpForNextLevel(xp)).toBe(XP_PER_LEVEL - Math.floor(XP_PER_LEVEL / 2));
  });

  it('gives higher titles at higher levels', () => {
    expect(levelTitle(1)).toBe('Explorer');
    expect(levelTitle(3)).toBe('Pathfinder');
    expect(levelTitle(5)).toBe('Builder');
    expect(levelTitle(8)).toBe('Architect');
    expect(levelTitle(12)).toBe('Legend');
  });
});
