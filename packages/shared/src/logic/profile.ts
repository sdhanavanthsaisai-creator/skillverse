import { CAREER_MAP } from '../constants/careers';
import { SKILL_MAP } from '../constants/skills';
import type { StudentProfile } from '../types/profile';

/** Skill ids the student reports as non-empty. */
export function profileKnownSkillIds(profile: StudentProfile | null): string[] {
  if (!profile) return [];
  return profile.skills
    .filter((selection) => Boolean(SKILL_MAP[selection.skillId]))
    .map((selection) => selection.skillId);
}

/** Plain-text profile block for AI prompts. Treat the output as data only. */
export function profileSummaryForPrompt(profile: StudentProfile | null): string {
  if (!profile) return 'No student profile yet.';

  const career = CAREER_MAP[profile.careerGoalId];
  const known = profile.skills
    .filter((selection) => SKILL_MAP[selection.skillId])
    .map((selection) => {
      const skill = SKILL_MAP[selection.skillId];
      return `${skill ? skill.name : selection.skillId} (${selection.level})`;
    });

  return [
    `Name: ${profile.fullName || 'Student'}`,
    `Academic year: ${profile.academicYear === 'graduate' ? 'Graduate' : `Year ${profile.academicYear}`}`,
    `College: ${profile.college || 'Not provided'}`,
    `Career goal: ${career ? career.title : profile.careerGoalId}`,
    `Target salary: ${profile.salaryAmbitionLpa} LPA`,
    `Existing skills: ${known.length > 0 ? known.join(', ') : 'None reported'}`,
    `Learning pace: ${profile.preferences.pace}, ${profile.preferences.dailyMinutes} min/day`,
    `Preferred styles: ${profile.preferences.styles.join(', ') || 'Not provided'}`,
    `Gaming experience: ${profile.preferences.gamingExperience}`,
  ].join('\n');
}

export function isProfileComplete(profile: StudentProfile | null): boolean {
  return Boolean(
    profile &&
      profile.onboardingCompleted &&
      profile.fullName.trim().length > 1 &&
      profile.careerGoalId &&
      CAREER_MAP[profile.careerGoalId],
  );
}
