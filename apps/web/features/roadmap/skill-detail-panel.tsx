'use client';

import Link from 'next/link';
import { CheckCircle2, Clock, Lock, Play, Target, Trophy, X } from 'lucide-react';
import {
  SKILL_MAP,
  computeSkillMastery,
  formatMinutes,
  type RoadmapPlan,
  type RoadmapSkillEntry,
} from '@skillverse/shared';
import type { WorldSpec } from '@skillverse/game-schema';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { listAllMissions } from '@/lib/worlds';

const STATUS_BADGE = {
  known: { tone: 'success', label: 'Known skill' },
  available: { tone: 'primary', label: 'Next up' },
  locked: { tone: 'neutral', label: 'Locked' },
} as const;

export function SkillDetailPanel({
  entry,
  plan,
  completedMissionIds,
  customWorld,
  onClose,
}: {
  entry: RoadmapSkillEntry;
  plan: RoadmapPlan;
  completedMissionIds: string[];
  customWorld: WorldSpec | null;
  onClose: () => void;
}) {
  const skill = SKILL_MAP[entry.skillId];
  if (!skill) return null;

  const status = STATUS_BADGE[entry.status];
  const mastery = computeSkillMastery(skill.id, completedMissionIds);
  const missions = listAllMissions(customWorld).filter((item) =>
    skill.missionIds.includes(item.mission.id),
  );
  const prerequisites = skill.prerequisites.map((prereqId) => {
    const prereqSkill = SKILL_MAP[prereqId];
    const planEntry = plan.skills.find((item) => item.skillId === prereqId);
    return {
      id: prereqId,
      name: prereqSkill ? prereqSkill.name : prereqId,
      status: planEntry?.status ?? 'known',
    };
  });

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={status.tone}>{status.label}</Badge>
            <Badge tone="neutral">{skill.difficulty}</Badge>
          </div>
          <h3 className="text-ink mt-2.5 text-lg font-bold tracking-tight">{skill.name}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-muted hover:bg-surface-2 hover:text-ink rounded-lg p-1.5 transition"
          aria-label="Close skill details"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="text-muted mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {formatMinutes(skill.estimatedHours * 60)} estimated
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
          {mastery.total > 0
            ? `${mastery.completed}/${mastery.total} missions`
            : 'No playable mission yet'}
        </span>
      </div>

      <p className="text-muted mt-3 text-sm leading-relaxed">{skill.description}</p>

      <div className="border-primary/30 bg-primary/[0.07] mt-4 rounded-xl border p-3.5">
        <p className="label-caps text-[#C4BBFF]">Why it is on your path</p>
        <p className="text-ink/90 mt-1.5 text-sm leading-relaxed">{entry.why}</p>
      </div>

      {mastery.total > 0 ? (
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-ink font-semibold">Mission mastery</span>
            <span className="text-muted">{mastery.percent}%</span>
          </div>
          <Progress
            className="mt-2"
            value={mastery.percent}
            tone={mastery.percent === 100 ? 'success' : 'primary'}
            label={`${skill.name} mastery`}
          />
        </div>
      ) : null}

      <div className="mt-5">
        <p className="label-caps">Learning objectives</p>
        <ul className="mt-2 space-y-1.5">
          {skill.objectives.map((objective) => (
            <li key={objective} className="text-ink/85 flex items-start gap-2 text-sm">
              <Target className="text-secondary mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {objective}
            </li>
          ))}
        </ul>
      </div>

      {prerequisites.length > 0 ? (
        <div className="mt-5">
          <p className="label-caps">Prerequisites</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {prerequisites.map((prereq) => (
              <li
                key={prereq.id}
                className="border-line bg-bg/50 text-ink inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs"
              >
                {prereq.status === 'known' ? (
                  <CheckCircle2 className="text-success h-3 w-3" aria-hidden="true" />
                ) : prereq.status === 'locked' ? (
                  <Lock className="text-muted h-3 w-3" aria-hidden="true" />
                ) : (
                  <Play className="text-primary-soft h-3 w-3" aria-hidden="true" />
                )}
                {prereq.name}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-muted mt-5 text-xs">
          No prerequisites. You can start this skill right away.
        </p>
      )}

      <div className="mt-5">
        <p className="label-caps">Missions</p>
        {missions.length === 0 ? (
          <div className="border-line text-muted mt-2 rounded-xl border border-dashed p-4 text-sm leading-relaxed">
            No playable mission exists for this skill yet. The concepts stay on your roadmap, and
            you can ask the AI mentor for practice ideas in the meantime.
          </div>
        ) : (
          <ul className="mt-2 space-y-2">
            {missions.map(({ mission, world }) => {
              const done = completedMissionIds.includes(mission.id);
              return (
                <li
                  key={mission.id}
                  className="border-line bg-surface-2/50 rounded-xl border p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-ink text-sm font-semibold">{mission.title}</p>
                      <p className="text-muted mt-0.5 text-xs">
                        {world.title} · {formatMinutes(mission.estimatedMinutes)} · +
                        {mission.xpReward} XP
                      </p>
                    </div>
                    {done ? (
                      <Badge tone="success">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Done
                      </Badge>
                    ) : (
                      <Badge tone="primary">Open</Badge>
                    )}
                  </div>
                  <p className="text-muted mt-2 text-xs leading-relaxed">{mission.objective}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <ButtonLink
                      href={`/missions/${mission.id}`}
                      size="sm"
                      variant={done ? 'outline' : 'primary'}
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      {done ? 'Review mission' : 'Start mission'}
                    </ButtonLink>
                    <ButtonLink href={`/world?world=${world.id}`} size="sm" variant="ghost">
                      Visit {world.title}
                    </ButtonLink>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Link
        href="/assistant"
        className="text-secondary mt-5 inline-flex text-xs font-semibold hover:underline"
      >
        Ask the AI mentor about this skill →
      </Link>
    </div>
  );
}
