export interface AchievementInput {
  profileComplete: boolean;
  completedMissionCount: number;
  skillsDemonstratedCount: number;
  xp: number;
  streak: number;
  visitedWorldCount: number;
}

/** Return every achievement id that should be unlocked for the given progress. */
export function evaluateAchievements(input: AchievementInput): string[] {
  const unlocked: string[] = [];
  if (input.profileComplete) unlocked.push('profile-builder');
  if (input.completedMissionCount >= 1) unlocked.push('hello-world');
  if (input.completedMissionCount >= 3) unlocked.push('code-warrior');
  if (input.skillsDemonstratedCount >= 3) unlocked.push('skill-collector');
  if (input.xp >= 500) unlocked.push('xp-500');
  if (input.xp >= 1500) unlocked.push('xp-1500');
  if (input.streak >= 3) unlocked.push('streak-3');
  if (input.visitedWorldCount >= 2) unlocked.push('world-roamer');
  return unlocked;
}
