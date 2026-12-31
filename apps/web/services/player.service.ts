import type { StudentProfile } from '@skillverse/shared';
import { getBrowserClientOrNull } from '@/lib/supabase/client';

/**
 * Best-effort sync of the local onboarding profile to Supabase.
 * Returns false when Supabase is not configured or nobody is signed in.
 */
export async function syncProfileToSupabase(profile: StudentProfile): Promise<boolean> {
  const client = getBrowserClientOrNull();
  if (!client) return false;

  try {
    const { data } = await client.auth.getUser();
    const user = data.user;
    if (!user) return false;

    const { error } = await client.from('profiles').upsert({
      id: user.id,
      full_name: profile.fullName,
      college: profile.college,
      degree: profile.degree,
      academic_year: profile.academicYear,
      career_goal_id: profile.careerGoalId,
      salary_ambition_lpa: profile.salaryAmbitionLpa,
      skills: profile.skills,
      preferences: profile.preferences,
      onboarding_completed: profile.onboardingCompleted,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      console.warn('Profile sync failed:', error.message);
      return false;
    }
    return true;
  } catch (error) {
    console.warn('Profile sync failed:', error);
    return false;
  }
}
