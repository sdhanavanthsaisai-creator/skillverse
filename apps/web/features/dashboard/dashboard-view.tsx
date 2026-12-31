'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code,
  Compass,
  Flame,
  Gamepad2,
  Play,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import {
  CAREER_MAP,
  SKILL_MAP,
  buildRoadmap,
  computeCareerReadiness,
  computeSkillMastery,
  formatMinutes,
  formatNumber,
  formatRelativeDay,
  levelFromXp,
  levelTitle,
  nextRoadmapSkills,
  profileKnownSkillIds,
  roadmapProgress,
  type RoadmapPlan,
} from '@skillverse/shared';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Card, CardLabel, CardTitle } from '@/components/ui/card';
import { EmptyState, PageHeader } from '@/components/ui/misc';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { listAllMissions, type ResolvedMission } from '@/lib/worlds';
import { useGameStore } from '@/stores/game-store';
import { usePlayerStore } from '@/stores/player-store';
import { useUiStore } from '@/stores/ui-store';
import { AchievementsCard } from './achievements-card';
import { PlayerCard } from './player-card';
import { StatCard } from './stat-card';
import { WeeklyActivityChart, type WeeklyActivityPoint } from './weekly-activity-chart';

function buildWeeklyActivity(history: { at: string; xp?: number }[]): WeeklyActivityPoint[] {
  const now = new Date();
  const points: WeeklyActivityPoint[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = toDayKey(date);
    const xp = history
      .filter((event) => event.xp && toDayKey(new Date(event.at)) === key)
      .reduce((sum, event) => sum + (event.xp ?? 0), 0);
    points.push({
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      xp,
    });
  }
  return points;
}

function toDayKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-4">
          <Skeleton className="h-44" />
          <Skeleton className="h-48" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-64" />
          <Skeleton className="h-72" />
        </div>
      </div>
    </div>
  );
}

export function DashboardView() {
  const hydrated = useUiStore((state) => state.hydrated);
  const profile = usePlayerStore((state) => state.profile);
  const xp = usePlayerStore((state) => state.xp);
  const streak = usePlayerStore((state) => state.streak);
  const lastActiveDay = usePlayerStore((state) => state.lastActiveDay);
  const completedMissions = usePlayerStore((state) => state.completedMissions);
  const skillsDemonstrated = usePlayerStore((state) => state.skillsDemonstrated);
  const achievements = usePlayerStore((state) => state.achievements);
  const history = usePlayerStore((state) => state.history);
  const savedRoadmap = usePlayerStore((state) => state.roadmap);
  const customWorld = useGameStore((state) => state.customWorld);

  if (!hydrated) return <DashboardSkeleton />;

  if (!profile) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Player hub"
          title="Welcome to SkillVerse"
          description="Your player hub becomes personal after a quick six-step onboarding. It powers your roadmap, missions and AI mentor."
        />
        <Card className="mx-auto max-w-2xl text-center">
          <span className="border-primary/35 bg-primary/15 text-primary-soft mx-auto grid h-14 w-14 place-items-center rounded-2xl border">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="text-ink mt-4 text-xl font-bold">Build your career roadmap first</h2>
          <p className="text-muted mx-auto mt-2 max-w-md text-sm leading-relaxed">
            Tell us your college year, existing skills and career goal. Then the AI can map your
            path and send you into the right world.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <ButtonLink href="/onboarding">
              Start onboarding
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/world" variant="outline">
              <Gamepad2 className="text-secondary h-4 w-4" aria-hidden="true" />
              Explore the 3D world
            </ButtonLink>
          </div>
        </Card>
      </div>
    );
  }

  const career = CAREER_MAP[profile.careerGoalId];
  const level = levelFromXp(xp);
  const completedMissionIds = completedMissions.map((mission) => mission.missionId);
  const knownSkillIds = Array.from(
    new Set([...profileKnownSkillIds(profile), ...skillsDemonstrated]),
  );
  const readiness = computeCareerReadiness(profile.careerGoalId, knownSkillIds);
  const plan: RoadmapPlan =
    savedRoadmap && savedRoadmap.careerGoalId === profile.careerGoalId
      ? savedRoadmap
      : buildRoadmap({
          careerGoalId: profile.careerGoalId,
          knownSkillIds,
          completedSkillIds: skillsDemonstrated,
        });
  const planProgress = roadmapProgress(plan);
  const nextSkills = nextRoadmapSkills(plan, 3);
  const weekly = buildWeeklyActivity(history);

  const allMissions = listAllMissions(customWorld);
  const openMissions = allMissions.filter(
    (entry) => !completedMissionIds.includes(entry.mission.id),
  );
  const availableSkillIds = new Set(nextSkills.map((entry) => entry.skillId));
  const nextMission: ResolvedMission | null =
    openMissions.find((entry) =>
      entry.mission.skillIds.some((skillId) => availableSkillIds.has(skillId)),
    ) ??
    openMissions[0] ??
    null;

  const focusSkills = plan.skills
    .filter((entry) => entry.status !== 'locked')
    .concat(plan.skills.filter((entry) => entry.status === 'locked'))
    .slice(0, 5);
  const recentMissions = completedMissions.slice(0, 4);
  const firstName = profile.fullName.trim().split(/\s+/)[0] || 'Player';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Player hub"
        title={`Welcome back, ${firstName}.`}
        description={
          career
            ? `You are on the ${career.title} path. Keep your streak alive and turn your next skill into a finished mission.`
            : 'Keep your streak alive and turn your next skill into a finished mission.'
        }
        actions={
          <>
            <ButtonLink href="/world">
              <Gamepad2 className="h-4 w-4" aria-hidden="true" />
              Continue Adventure
            </ButtonLink>
            <ButtonLink href="/assistant" variant="outline">
              <Sparkles className="text-secondary h-4 w-4" aria-hidden="true" />
              Ask AI Mentor
            </ButtonLink>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Target}
          label="Current level"
          value={`LVL ${level}`}
          hint={levelTitle(level)}
        />
        <StatCard
          icon={Zap}
          label="Total XP"
          value={formatNumber(xp)}
          hint={`${completedMissions.length} mission${completedMissions.length === 1 ? '' : 's'} completed`}
          accent="text-secondary"
        />
        <StatCard
          icon={Flame}
          label="Daily streak"
          value={`${streak} day${streak === 1 ? '' : 's'}`}
          hint={
            lastActiveDay === toDayKey(new Date()) ? 'Active today' : 'Complete one mission today'
          }
          accent="text-warning"
        />
        <StatCard
          icon={Target}
          label="Career readiness"
          value={`${readiness.percent}%`}
          hint={
            career
              ? `${readiness.coveredSkillIds.length}/${career.requiredSkillIds.length} core skills`
              : 'Set a career goal'
          }
          accent="text-success"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-4">
          {/* Current learning path */}
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardLabel>Current learning path</CardLabel>
                <CardTitle className="mt-1">{plan.title}</CardTitle>
              </div>
              <Badge tone={plan.source === 'ai' ? 'secondary' : 'neutral'}>
                {plan.source === 'ai' ? 'AI personalized' : 'Starter curriculum'}
              </Badge>
            </div>
            <p className="text-muted mt-2 text-sm leading-relaxed">{plan.summary}</p>

            <div className="mt-4 flex items-center gap-3">
              <Progress value={planProgress.percent} tone="secondary" label="Roadmap progress" />
              <span className="text-ink shrink-0 text-xs font-semibold">
                {planProgress.done}/{planProgress.total} skills
              </span>
            </div>

            {nextSkills.length > 0 ? (
              <div className="mt-4">
                <p className="text-muted text-xs font-semibold uppercase tracking-wider">Up next</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {nextSkills.map((entry) => {
                    const skill = SKILL_MAP[entry.skillId];
                    return (
                      <Link
                        key={entry.skillId}
                        href="/roadmap"
                        className="border-primary/35 bg-primary/10 text-ink hover:border-primary inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition"
                      >
                        {skill ? skill.name : entry.skillId}
                        <span className="text-muted">
                          {skill ? formatMinutes(skill.estimatedHours * 60) : ''}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-success mt-4 text-sm">
                You already cover every skill on this path. Prove them in missions.
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              <ButtonLink href="/roadmap" variant="outline" size="sm">
                Open roadmap
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/profile" variant="ghost" size="sm">
                View skill profile
              </ButtonLink>
            </div>
          </Card>

          {/* Recommended next mission */}
          <Card>
            <CardLabel>Recommended next mission</CardLabel>
            {nextMission ? (
              <>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <CardTitle>{nextMission.mission.title}</CardTitle>
                  <Badge tone="primary">{nextMission.world.title}</Badge>
                </div>
                <p className="text-muted mt-2 text-sm leading-relaxed">
                  {nextMission.mission.summary}
                </p>
                <p className="text-ink mt-3 text-sm">
                  <span className="text-muted">Objective:</span> {nextMission.mission.objective}
                </p>
                <div className="text-muted mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                  <span className="capitalize">{nextMission.mission.difficulty}</span>
                  <span>{formatMinutes(nextMission.mission.estimatedMinutes)}</span>
                  <span className="text-secondary font-semibold">
                    +{nextMission.mission.xpReward} XP
                  </span>
                  <span>{nextMission.mission.challenge.language}</span>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <ButtonLink href={`/missions/${nextMission.mission.id}`} size="sm">
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    Start mission
                  </ButtonLink>
                  <ButtonLink href="/world" variant="outline" size="sm">
                    <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Enter {nextMission.world.title}
                  </ButtonLink>
                </div>
              </>
            ) : (
              <EmptyState
                icon={CheckCircle2}
                title="Every mission is complete"
                description="You finished all missions in your current worlds. Generate a new AI world to keep going, or revisit your roadmap for the next skill."
                action={
                  <ButtonLink href="/missions" variant="outline" size="sm">
                    Browse missions
                  </ButtonLink>
                }
                className="py-6"
              />
            )}
          </Card>

          {/* Skill progress */}
          <Card>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardLabel>Skill progress</CardLabel>
                <CardTitle className="mt-1">Roadmap skills</CardTitle>
              </div>
              <Link
                href="/roadmap"
                className="text-secondary text-xs font-semibold hover:underline"
              >
                Full graph →
              </Link>
            </div>
            <ul className="mt-4 space-y-3">
              {focusSkills.map((entry) => {
                const skill = SKILL_MAP[entry.skillId];
                if (!skill) return null;
                const mastery = computeSkillMastery(skill.id, completedMissionIds);
                const isKnown = entry.status === 'known';
                return (
                  <li
                    key={entry.skillId}
                    className="border-line bg-surface-2/40 rounded-xl border p-3.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-ink text-sm font-semibold">{skill.name}</p>
                      <Badge
                        tone={
                          entry.status === 'known'
                            ? 'success'
                            : entry.status === 'available'
                              ? 'primary'
                              : 'neutral'
                        }
                      >
                        {entry.status === 'known'
                          ? 'Known'
                          : entry.status === 'available'
                            ? 'Next up'
                            : 'Locked'}
                      </Badge>
                    </div>
                    {mastery.total > 0 ? (
                      <div className="mt-2.5 flex items-center gap-3">
                        <Progress
                          value={mastery.percent}
                          tone={mastery.percent === 100 ? 'success' : 'primary'}
                          label={`${skill.name} mission progress`}
                        />
                        <span className="text-muted shrink-0 text-[11px] font-medium">
                          {mastery.completed}/{mastery.total} missions
                        </span>
                      </div>
                    ) : (
                      <p className="text-muted mt-1.5 text-xs">
                        {isKnown
                          ? 'Self-reported skill. No playable mission for this skill yet.'
                          : 'No playable mission yet. Concepts are on your roadmap.'}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>

          {/* Recently completed missions */}
          <Card>
            <CardLabel>Recently completed missions</CardLabel>
            {recentMissions.length === 0 ? (
              <EmptyState
                icon={Code}
                title="No completed missions yet"
                description="Enter a world, talk to an NPC and finish your first coding challenge to see it here."
                action={
                  <ButtonLink href="/world" size="sm">
                    Enter the world
                  </ButtonLink>
                }
                className="py-6"
              />
            ) : (
              <ul className="divide-line/70 mt-3 divide-y">
                {recentMissions.map((mission) => (
                  <li key={mission.missionId} className="flex items-center gap-3 py-3">
                    <span className="border-success/35 bg-success/10 text-success grid h-9 w-9 shrink-0 place-items-center rounded-xl border">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-ink truncate text-sm font-semibold">{mission.title}</p>
                      <p className="text-muted text-xs">
                        {formatRelativeDay(mission.completedAt)} ·{' '}
                        {mission.skillIds.map((id) => SKILL_MAP[id]?.name ?? id).join(', ')}
                      </p>
                    </div>
                    <span className="text-secondary shrink-0 text-xs font-semibold">
                      +{mission.xpEarned} XP
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <PlayerCard profile={profile} xp={xp} streak={streak} lastActiveDay={lastActiveDay} />
          <WeeklyActivityChart data={weekly} />
          <AchievementsCard unlocked={achievements} />
          <Card className="hidden lg:block">
            <CardLabel>Learning log</CardLabel>
            {history.length === 0 ? (
              <p className="text-muted mt-2 text-sm">
                Your onboarding, world visits and missions appear here.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {history.slice(0, 5).map((event) => (
                  <li key={event.id} className="flex items-start gap-2.5 text-xs">
                    <BookOpen
                      className="text-muted mt-0.5 h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-ink min-w-0 flex-1">
                      {event.title}
                      <span className="text-muted block">{formatRelativeDay(event.at)}</span>
                    </span>
                    {event.xp ? (
                      <span className="text-secondary shrink-0 font-semibold">+{event.xp} XP</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
