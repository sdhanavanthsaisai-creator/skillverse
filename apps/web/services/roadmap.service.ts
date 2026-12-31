import type { RoadmapPlan, StudentProfile } from '@skillverse/shared';
import { apiRequest } from '@/lib/api';
import type { RoadmapResponse } from '@/types/api';

export async function generateRoadmap(
  profile: StudentProfile,
  completedMissionIds: string[] = [],
  signal?: AbortSignal,
): Promise<RoadmapPlan> {
  const response = await apiRequest<RoadmapResponse>('/api/roadmap', {
    method: 'POST',
    body: JSON.stringify({ profile, completedMissionIds }),
    signal,
  });
  return response.roadmap;
}
