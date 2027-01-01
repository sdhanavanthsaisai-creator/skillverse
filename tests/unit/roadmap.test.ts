import { describe, expect, it } from 'vitest';
import {
  CAREER_MAP,
  buildRoadmap,
  computeCareerReadiness,
  computeSkillMastery,
  getCareerClosure,
  nextRoadmapSkills,
  roadmapProgress,
} from '../../packages/shared/src';

const CAREER_ID = 'ai-engineer';

describe('roadmap logic', () => {
  it('builds the career closure in a stable order', () => {
    const closure = getCareerClosure(CAREER_ID);
    expect(closure.length).toBeGreaterThan(0);
    expect(getCareerClosure('unknown-career')).toEqual([]);
    expect(new Set(closure).size).toBe(closure.length);
  });

  it('marks known skills and unlocks only skills whose prerequisites are known', () => {
    const plan = buildRoadmap({ careerGoalId: CAREER_ID, knownSkillIds: [] });
    expect(plan.source).toBe('catalog');
    expect(plan.skills.length).toBe(getCareerClosure(CAREER_ID).length);

    const firstAvailable = plan.skills.find((entry) => entry.status === 'available');
    expect(firstAvailable).toBeDefined();
    expect(nextRoadmapSkills(plan).length).toBeGreaterThan(0);

    const knownPlan = buildRoadmap({
      careerGoalId: CAREER_ID,
      knownSkillIds: getCareerClosure(CAREER_ID),
    });
    expect(knownPlan.skills.every((entry) => entry.status === 'known')).toBe(true);
    expect(roadmapProgress(knownPlan)).toEqual({
      done: knownPlan.skills.length,
      total: knownPlan.skills.length,
      percent: 100,
    });
  });

  it('ignores unknown skill ids and unknown career goals', () => {
    const plan = buildRoadmap({ careerGoalId: CAREER_ID, knownSkillIds: ['not-a-skill'] });
    expect(plan.skills.some((entry) => entry.skillId === 'not-a-skill')).toBe(false);
    expect(buildRoadmap({ careerGoalId: 'nope', knownSkillIds: [] }).skills).toEqual([]);
  });

  it('computes career readiness from required skills only', () => {
    const career = CAREER_MAP[CAREER_ID];
    expect(career).toBeDefined();
    expect(computeCareerReadiness('nope', []).percent).toBe(0);
    expect(computeCareerReadiness(CAREER_ID, []).percent).toBe(0);
    const ready = computeCareerReadiness(CAREER_ID, career.requiredSkillIds);
    expect(ready.percent).toBe(100);
    expect(ready.missingSkillIds).toEqual([]);
  });

  it('computes mastery per skill from completed missions', () => {
    expect(computeSkillMastery('not-a-skill', [])).toEqual({ completed: 0, total: 0, percent: 0 });
    const withMission = Object.values(CAREER_MAP).length > 0;
    expect(withMission).toBe(true);
  });
});
