export type ProgrammingLanguage =
  | 'python'
  | 'java'
  | 'c'
  | 'c++'
  | 'javascript'
  | 'html-css'
  | 'sql';

export type SkillCategory = 'language' | 'core' | 'web' | 'data-ai' | 'systems' | 'career';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface SkillDefinition {
  id: string;
  name: string;
  description: string;
  category: SkillCategory;
  language?: ProgrammingLanguage;
  difficulty: Difficulty;
  estimatedHours: number;
  prerequisites: string[];
  objectives: string[];
  /** Mission ids that prove this skill. Empty when no playable mission exists yet. */
  missionIds: string[];
  /** World that hosts the missions for this skill, when one exists. */
  worldId?: string;
}

export interface CareerGoal {
  id: string;
  title: string;
  description: string;
  /** Icon key mapped to a Lucide icon in the web app. */
  icon: string;
  accent: string;
  targetRoles: string[];
  salaryRangeLpa: [number, number];
  requiredSkillIds: string[];
}
