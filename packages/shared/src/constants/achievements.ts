import type { AchievementDefinition } from '../types/roadmap';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'profile-builder',
    title: 'Profile Builder',
    description: 'Complete onboarding and set your career goal.',
    tier: 'bronze',
    icon: 'user',
  },
  {
    id: 'hello-world',
    title: 'Hello, World',
    description: 'Complete your first coding mission.',
    tier: 'bronze',
    icon: 'code',
  },
  {
    id: 'code-warrior',
    title: 'Code Warrior',
    description: 'Complete three coding missions.',
    tier: 'silver',
    icon: 'sparkles',
  },
  {
    id: 'skill-collector',
    title: 'Skill Collector',
    description: 'Demonstrate three different skills in missions.',
    tier: 'silver',
    icon: 'layers',
  },
  {
    id: 'xp-500',
    title: 'Rising Star',
    description: 'Earn 500 XP.',
    tier: 'bronze',
    icon: 'zap',
  },
  {
    id: 'xp-1500',
    title: 'Voxel Veteran',
    description: 'Earn 1500 XP.',
    tier: 'gold',
    icon: 'trophy',
  },
  {
    id: 'streak-3',
    title: 'On a Roll',
    description: 'Keep a 3-day learning streak.',
    tier: 'silver',
    icon: 'flame',
  },
  {
    id: 'world-roamer',
    title: 'World Roamer',
    description: 'Enter two different game worlds.',
    tier: 'bronze',
    icon: 'compass',
  },
];

export const ACHIEVEMENT_MAP: Record<string, AchievementDefinition> = Object.fromEntries(
  ACHIEVEMENTS.map((achievement) => [achievement.id, achievement]),
);
