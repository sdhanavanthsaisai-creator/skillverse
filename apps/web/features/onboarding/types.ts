import {
  CAREER_MAP,
  SKILL_MAP,
  type AcademicYear,
  type GamingExperience,
  type LearningPace,
  type LearningStyle,
  type ProficiencyLevel,
  type StudentProfile,
} from '@skillverse/shared';

export type SkillLevelValue = Exclude<ProficiencyLevel, 'none'>;

export interface OnboardingDraft {
  fullName: string;
  avatarId: string;
  college: string;
  degree: string;
  academicYear: AcademicYear | '';
  skills: Record<string, SkillLevelValue>;
  careerGoalId: string;
  salaryAmbitionLpa: number;
  pace: LearningPace;
  styles: LearningStyle[];
  dailyMinutes: number;
  gamingExperience: GamingExperience;
}

export interface StepProps {
  draft: OnboardingDraft;
  update: (patch: Partial<OnboardingDraft>) => void;
}

export const ONBOARDING_STEPS = [
  { id: 'personal', label: 'Personal' },
  { id: 'academics', label: 'Academics' },
  { id: 'skills', label: 'Skills' },
  { id: 'career', label: 'Career' },
  { id: 'salary', label: 'Salary' },
  { id: 'preferences', label: 'Preferences' },
] as const;

export const SKILL_LEVELS: SkillLevelValue[] = ['beginner', 'intermediate', 'advanced'];

export const DEFAULT_DRAFT: OnboardingDraft = {
  fullName: '',
  avatarId: 'nova',
  college: '',
  degree: '',
  academicYear: '',
  skills: {},
  careerGoalId: '',
  salaryAmbitionLpa: 12,
  pace: 'steady',
  styles: ['hands-on'],
  dailyMinutes: 45,
  gamingExperience: 'some',
};

export function draftFromProfile(profile: StudentProfile): OnboardingDraft {
  const skills: Record<string, SkillLevelValue> = {};
  for (const selection of profile.skills) {
    if (SKILL_MAP[selection.skillId]) skills[selection.skillId] = selection.level;
  }
  return {
    fullName: profile.fullName,
    avatarId: profile.avatarId,
    college: profile.college,
    degree: profile.degree,
    academicYear: profile.academicYear,
    skills,
    careerGoalId: profile.careerGoalId,
    salaryAmbitionLpa: profile.salaryAmbitionLpa,
    pace: profile.preferences.pace,
    styles: profile.preferences.styles,
    dailyMinutes: profile.preferences.dailyMinutes,
    gamingExperience: profile.preferences.gamingExperience,
  };
}

export function draftToProfile(draft: OnboardingDraft): StudentProfile {
  return {
    fullName: draft.fullName.trim(),
    avatarId: draft.avatarId || 'nova',
    college: draft.college.trim(),
    degree: draft.degree.trim(),
    academicYear: (draft.academicYear || '1') as AcademicYear,
    skills: Object.entries(draft.skills)
      .filter(([skillId]) => Boolean(SKILL_MAP[skillId]))
      .map(([skillId, level]) => ({ skillId, level })),
    careerGoalId: draft.careerGoalId,
    salaryAmbitionLpa: draft.salaryAmbitionLpa,
    preferences: {
      pace: draft.pace,
      styles: draft.styles,
      dailyMinutes: draft.dailyMinutes,
      gamingExperience: draft.gamingExperience,
    },
    onboardingCompleted: true,
    updatedAt: new Date().toISOString(),
  };
}

/** Returns a user-facing problem message, or null when the step is valid. */
export function validateStep(step: number, draft: OnboardingDraft): string | null {
  switch (step) {
    case 0:
      return draft.fullName.trim().length >= 2
        ? null
        : 'Enter your full name (at least 2 characters).';
    case 1:
      if (draft.college.trim().length < 2) return 'Enter your college name.';
      if (!draft.academicYear) return 'Select your current academic year.';
      return null;
    case 2:
      // Existing skills are optional. Starting fresh is a valid answer.
      return null;
    case 3:
      return draft.careerGoalId && CAREER_MAP[draft.careerGoalId]
        ? null
        : 'Choose the career goal you are aiming for.';
    case 4:
      return draft.salaryAmbitionLpa >= 1 && draft.salaryAmbitionLpa <= 100
        ? null
        : 'Choose a salary ambition between 1 and 100 LPA.';
    case 5:
      if (draft.styles.length === 0) return 'Pick at least one learning style.';
      if (draft.dailyMinutes < 15) return 'Set at least 15 minutes per day.';
      return null;
    default:
      return null;
  }
}
