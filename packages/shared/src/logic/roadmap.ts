import { CAREER_MAP } from '../constants/careers';
import { SKILLS, SKILL_MAP } from '../constants/skills';
import type {
  CareerGoal,
  RoadmapPlan,
  RoadmapSkillEntry,
  RoadmapSkillStatus,
} from '../types';

/** All skills required for a career, including prerequisites, in catalog order. */
export function getCareerClosure(careerGoalId: string): string[] {
  const career = CAREER_MAP[careerGoalId];
  if (!career) return [];

  const ids = new Set<string>();
  const visit = (skillId: string) => {
    const skill = SKILL_MAP[skillId];
    if (!skill || ids.has(skillId)) return;
    skill.prerequisites.forEach(visit);
    ids.add(skillId);
  };
  career.requiredSkillIds.forEach(visit);

  return SKILLS.filter((skill) => ids.has(skill.id)).map((skill) => skill.id);
}

export interface RoadmapInput {
  careerGoalId: string;
  /** Self-reported skills from the profile. */
  knownSkillIds: string[];
  /** Skills proven by completed missions. */
  completedSkillIds?: string[];
  source?: 'ai' | 'catalog';
  title?: string;
  summary?: string;
  reasons?: Record<string, string>;
  /** Preferred learning order (skill ids). Missing skills keep catalog order. */
  order?: string[];
  note?: string;
}

function defaultReason(skillId: string, status: RoadmapSkillStatus, careerTitle: string): string {
  const skill = SKILL_MAP[skillId];
  const name = skill ? skill.name : skillId;
  if (status === 'known') return `You already know ${name}. Use it as a foundation.`;
  if (status === 'locked') {
    const prereqs = (skill?.prerequisites ?? [])
      .map((id) => SKILL_MAP[id]?.name ?? id)
      .join(', ');
    return `Finish ${prereqs || 'the earlier skills'} first to unlock ${name}.`;
  }
  return `${careerTitle} roles need ${name}. Start this skill next.`;
}

/**
 * Build a deterministic roadmap from the catalog. Status is always computed
 * from real knowledge, never from AI output.
 */
export function buildRoadmap(input: RoadmapInput): RoadmapPlan {
  const career = CAREER_MAP[input.careerGoalId];
  const careerTitle = career ? career.title : 'your target role';
  const catalogOrder = getCareerClosure(input.careerGoalId);
  const preferred = Array.from(new Set(input.order ?? [])).filter((skillId) =>
    catalogOrder.includes(skillId),
  );
  const closure = [...preferred, ...catalogOrder.filter((skillId) => !preferred.includes(skillId))];
  const known = new Set<string>([...input.knownSkillIds, ...(input.completedSkillIds ?? [])]);

  const skills: RoadmapSkillEntry[] = closure.map((skillId, order) => {
    const skill = SKILL_MAP[skillId];
    let status: RoadmapSkillStatus;
    if (known.has(skillId)) {
      status = 'known';
    } else if ((skill?.prerequisites ?? []).every((prereq) => known.has(prereq))) {
      status = 'available';
    } else {
      status = 'locked';
    }
    return {
      skillId,
      status,
      why: input.reasons?.[skillId] ?? defaultReason(skillId, status, careerTitle),
      order,
    };
  });

  const missing = skills.filter((entry) => entry.status !== 'known').length;
  const summary =
    input.summary ??
    (missing === 0
      ? `You already cover every skill for ${careerTitle}. Use missions to prove them.`
      : `A ${skills.length}-skill path for ${careerTitle}. ${missing} ${
          missing === 1 ? 'skill is' : 'skills are'
        } still open.`);

  return {
    id: `roadmap-${input.careerGoalId}`,
    title: input.title ?? `${careerTitle} Roadmap`,
    summary,
    source: input.source ?? 'catalog',
    careerGoalId: input.careerGoalId,
    createdAt: new Date().toISOString(),
    skills,
    note: input.note,
  };
}

export function roadmapProgress(plan: RoadmapPlan | null): {
  done: number;
  total: number;
  percent: number;
} {
  if (!plan) return { done: 0, total: 0, percent: 0 };
  const total = plan.skills.length;
  const done = plan.skills.filter((entry) => entry.status === 'known').length;
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export function nextRoadmapSkills(plan: RoadmapPlan | null, limit = 3): RoadmapSkillEntry[] {
  if (!plan) return [];
  return plan.skills.filter((entry) => entry.status === 'available').slice(0, limit);
}

export interface CareerReadiness {
  percent: number;
  coveredSkillIds: string[];
  missingSkillIds: string[];
}

export function computeCareerReadiness(
  careerGoalId: string,
  knownSkillIds: string[],
): CareerReadiness {
  const career = CAREER_MAP[careerGoalId];
  if (!career) return { percent: 0, coveredSkillIds: [], missingSkillIds: [] };
  const known = new Set(knownSkillIds);
  const covered = career.requiredSkillIds.filter((id) => known.has(id));
  const missing = career.requiredSkillIds.filter((id) => !known.has(id));
  const percent =
    career.requiredSkillIds.length === 0
      ? 0
      : Math.round((covered.length / career.requiredSkillIds.length) * 100);
  return { percent, coveredSkillIds: covered, missingSkillIds: missing };
}

export function careerForGoal(careerGoalId: string): CareerGoal | undefined {
  return CAREER_MAP[careerGoalId];
}

export interface SkillMastery {
  completed: number;
  total: number;
  percent: number;
}

/** Mission-based mastery for a skill. 0 of 0 means no playable mission exists yet. */
export function computeSkillMastery(skillId: string, completedMissionIds: string[]): SkillMastery {
  const skill = SKILL_MAP[skillId];
  if (!skill || skill.missionIds.length === 0) return { completed: 0, total: 0, percent: 0 };
  const done = new Set(completedMissionIds);
  const completed = skill.missionIds.filter((missionId) => done.has(missionId)).length;
  return {
    completed,
    total: skill.missionIds.length,
    percent: Math.round((completed / skill.missionIds.length) * 100),
  };
}

/** Skill ids proven by a set of completed mission ids. */
export function skillsFromMissions(completedMissionIds: string[]): string[] {
  const done = new Set(completedMissionIds);
  const result: string[] = [];
  for (const skill of SKILLS) {
    if (skill.missionIds.some((missionId) => done.has(missionId))) result.push(skill.id);
  }
  return result;
}
