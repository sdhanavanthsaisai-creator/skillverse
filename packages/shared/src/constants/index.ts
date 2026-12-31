export * from './skills';
export * from './careers';
export * from './achievements';

export const APP_NAME = 'SkillVerse';
export const APP_TAGLINE = 'Play your way to your career.';
export const XP_PER_LEVEL = 300;

export const AVATAR_IDS = ['nova', 'byte', 'orbit', 'pixel', 'spark', 'flux'] as const;
export type AvatarId = (typeof AVATAR_IDS)[number];

export const SALARY_AMBITIONS_LPA = [4, 6, 8, 12, 15, 20, 25, 30, 40, 50] as const;
