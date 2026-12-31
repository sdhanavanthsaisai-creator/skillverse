export type RoadmapSkillStatus = 'known' | 'available' | 'locked';

export interface RoadmapSkillEntry {
  skillId: string;
  status: RoadmapSkillStatus;
  why: string;
  order: number;
}

export type RoadmapSource = 'ai' | 'catalog';

export interface RoadmapPlan {
  id: string;
  title: string;
  summary: string;
  source: RoadmapSource;
  careerGoalId: string;
  createdAt: string;
  skills: RoadmapSkillEntry[];
  /** Optional note, for example when AI failed and the starter curriculum was used. */
  note?: string;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  tier: 'bronze' | 'silver' | 'gold';
  icon: 'user' | 'code' | 'sparkles' | 'layers' | 'zap' | 'trophy' | 'flame' | 'compass';
}
