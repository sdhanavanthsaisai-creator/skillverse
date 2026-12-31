export type ProficiencyLevel = 'none' | 'beginner' | 'intermediate' | 'advanced';

export type AcademicYear = '1' | '2' | '3' | '4' | 'graduate';

export interface SkillSelection {
  skillId: string;
  level: Exclude<ProficiencyLevel, 'none'>;
}

export type LearningPace = 'relaxed' | 'steady' | 'intense';

export type LearningStyle = 'hands-on' | 'visual' | 'reading' | 'video';

export type GamingExperience = 'new' | 'some' | 'experienced';

export interface LearningPreferences {
  pace: LearningPace;
  styles: LearningStyle[];
  dailyMinutes: number;
  gamingExperience: GamingExperience;
}

export interface StudentProfile {
  fullName: string;
  avatarId: string;
  college: string;
  degree: string;
  academicYear: AcademicYear;
  skills: SkillSelection[];
  careerGoalId: string;
  salaryAmbitionLpa: number;
  preferences: LearningPreferences;
  onboardingCompleted: boolean;
  updatedAt: string;
}
