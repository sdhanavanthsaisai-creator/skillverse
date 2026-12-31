'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  FolderKanban,
  Gamepad2,
  GraduationCap,
  Rocket,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  ACHIEVEMENT_MAP,
  CAREER_MAP,
  SKILL_MAP,
  cn,
  computeCareerReadiness,
  computeSkillMastery,
  formatMinutes,
  formatNumber,
  formatRelativeDay,
  formatShortDate,
  levelFromXp,
  levelProgress,
  levelTitle,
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
import { avatarStyle } from '@/lib/avatars';
import { listWorlds } from '@/lib/worlds';
import { useGameStore } from '@/stores/game-store';
import { usePlayerStore } from '@/stores/player-store';
import { useUiStore } from '@/stores/ui-store';
import { AchievementGrid } from './achievement-grid';
import { ResetProgressCard } from './reset-progress-card';

const YEAR_LABEL: Record<string, string> = {
  '1': '1st year',
  '2': '2nd year',
  '3': '3rd year',
  '4': '4th year',
  graduate: 'Graduate',
};

const STYLE_LABEL: Record<string, string> = {
  'hands-on': 'Hands-on',
  visual: 'Visual',
  reading: 'Reading',
  video: 'Video',
};

export function ProfileView() {
  const hydrated = useUiStore((state) => state.hydrated);
  const profile = usePlayerStore((state) => state.profile);
  const xp = usePlayerStore((state) => state.xp);
  const streak = usePlayerStore((state) => state.streak);
  const completedMissions = usePlayerStore((state) => state.completedMissions);
  const skillsDemonstrated = usePlayerStore((state) => state.skillsDemonstrated);
  const achievements = usePlayerStore((state) => state.achievements);
  const visitedWorlds = usePlayerStore((state) => state.visitedWorlds);
  const history = usePlayerStore((state) => state.history);
  const roadmap = usePlayerStore((state) => state.roadmap);
  const customWorld = useGameStore((state) => state.customWorld);

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const completedIds = completedMissions.map((mission) => mission.missionId);
  const level = levelFromXp(xp);

  if (!profile) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Player profile"
          title="Your profile starts with onboarding."
          description="Set your career goal and current skills so SkillVerse can track XP, badges, demonstrated skills and projects."
        />
        <Card>
          <EmptyState
            icon={Compass}
            title="No profile on this device yet"
            description="Complete the six-step onboarding to create your player profile. It unlocks the dashboard, roadmap, AI mentor context and mission rewards."
            action={
              <ButtonLink href="/onboarding">
                Start onboarding
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            }
          />
        </Card>
      </div>
    );
  }

  const career = CAREER_MAP[profile.careerGoalId];
  const avatar = avatarStyle(profile.avatarId);
  const knownSkillIds = Array.from(
    new Set([...profileKnownSkillIds(profile), ...skillsDemonstrated]),
  );
  const readiness = computeCareerReadiness(profile.careerGoalId, knownSkillIds);
  const plan: RoadmapPlan | null =
    roadmap && roadmap.careerGoalId === profile.careerGoalId ? roadmap : null;
  const planProgress = roadmapProgress(plan);
  const selfReported = profileKnownSkillIds(profile);

  const worlds = listWorlds(customWorld);
  const worldStats = worlds
    .map((world) => {
      const done = world.missions.filter((mission) => completedIds.includes(mission.id));
      return {
        world,
        done,
        visited: visitedWorlds.includes(world.id),
      };
    })
    .filter((item) => item.visited || item.done.length > 0);

  const projects = worldStats
    .filter((item) => item.done.length > 0)
    .map((item) => {
      const missionIds = new Set(item.done.map((mission) => mission.id));
      const related = completedMissions.filter((mission) => missionIds.has(mission.missionId));
      const skills = Array.from(new Set(related.flatMap((mission) => mission.skillIds)));
      const latest = related.reduce(
        (newest, mission) => (mission.completedAt > newest ? mission.completedAt : newest),
        related[0]?.completedAt ?? '',
      );
      return {
        id: item.world.id,
        title: item.world.title,
        missions: item.done.map((mission) => mission.title),
        skills,
        latest,
      };
    });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Player profile"
        title={profile.fullName ? `${profile.fullName}'s profile` : 'Player profile'}
        description="Everything you have earned and proven: XP, levels, badges, skills, projects and your career progress."
        actions={
          <>
            <ButtonLink href="/onboarding" variant="outline">
              Edit profile
            </ButtonLink>
            <ButtonLink href="/world">
              <Gamepad2 className="h-4 w-4" aria-hidden="true" />
              Continue Adventure
            </ButtonLink>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Identity */}
        <Card>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <span
              className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl text-3xl font-bold text-white"
              style={{ backgroundColor: avatar.color, boxShadow: `0 7px 0 ${avatar.shadow}` }}
              aria-hidden="true"
            >
              {profile.fullName.trim().charAt(0).toUpperCase() || 'S'}
            </span>
            <div className="min-w-0 flex-1">
              <p className="label-caps text-secondary">Player card</p>
              <h2 className="text-ink mt-1 text-2xl font-bold tracking-tight">
                {profile.fullName || 'Player'}
              </h2>
              <p className="text-muted mt-0.5 text-sm">
                {career ? career.title : 'Career explorer'}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <span className="text-ink/85 inline-flex items-center gap-2 text-sm">
                  <GraduationCap className="text-muted h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 truncate">
                    {profile.college || 'College not set'}
                    {profile.degree ? ` · ${profile.degree}` : ''}
                  </span>
                </span>
                <span className="text-ink/85 inline-flex items-center gap-2 text-sm">
                  <Clock className="text-muted h-4 w-4 shrink-0" aria-hidden="true" />
                  {YEAR_LABEL[profile.academicYear] ?? profile.academicYear}
                </span>
                <span className="text-ink/85 inline-flex items-center gap-2 text-sm">
                  <Zap className="text-primary-soft h-4 w-4 shrink-0" aria-hidden="true" />
                  LVL {level} · {levelTitle(level)} · {formatNumber(xp)} XP
                </span>
                <span className="text-ink/85 inline-flex items-center gap-2 text-sm">
                  <Trophy className="text-warning h-4 w-4 shrink-0" aria-hidden="true" />
                  {streak} day streak · {achievements.length}/{Object.keys(ACHIEVEMENT_MAP).length}{' '}
                  badges
                </span>
              </div>

              <div className="mt-4">
                <div className="text-muted flex items-center justify-between text-xs">
                  <span>Level progress</span>
                  <span>{formatNumber(xp)} XP</span>
                </div>
                <Progress
                  className="mt-1.5"
                  value={levelProgress(xp) * 100}
                  label="Level progress"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Career profile */}
        <Card>
          <CardLabel>Career profile</CardLabel>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">{career ? career.title : 'No career goal'}</CardTitle>
            <Badge tone="secondary">{readiness.percent}% ready</Badge>
          </div>
          <p className="text-muted mt-2 text-sm leading-relaxed">
            {career
              ? career.description
              : 'Add a career goal in onboarding to see career readiness.'}
          </p>

          <Progress
            className="mt-3"
            value={readiness.percent}
            tone="secondary"
            label="Career readiness"
          />

          {career ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="label-caps text-success">Covered skills</p>
                <ul className="mt-1.5 space-y-1">
                  {readiness.coveredSkillIds.length === 0 ? (
                    <li className="text-muted text-xs">
                      None yet. Start with your next roadmap skill.
                    </li>
                  ) : (
                    readiness.coveredSkillIds.map((skillId) => (
                      <li key={skillId} className="text-ink/85 flex items-center gap-1.5 text-xs">
                        <CheckCircle2
                          className="text-success h-3 w-3 shrink-0"
                          aria-hidden="true"
                        />
                        {SKILL_MAP[skillId]?.name ?? skillId}
                      </li>
                    ))
                  )}
                </ul>
              </div>
              <div>
                <p className="label-caps text-warning">Missing skills</p>
                <ul className="mt-1.5 space-y-1">
                  {readiness.missingSkillIds.length === 0 ? (
                    <li className="text-success text-xs">Every core skill is covered.</li>
                  ) : (
                    readiness.missingSkillIds.map((skillId) => (
                      <li key={skillId} className="text-ink/85 flex items-center gap-1.5 text-xs">
                        <Target className="text-warning h-3 w-3 shrink-0" aria-hidden="true" />
                        {SKILL_MAP[skillId]?.name ?? skillId}
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>
          ) : null}

          <div className="border-line/70 mt-4 flex flex-wrap gap-2 border-t pt-4">
            <Badge tone="neutral">
              <Briefcase className="h-3 w-3" aria-hidden="true" />
              {profile.salaryAmbitionLpa} LPA ambition
            </Badge>
            <Badge tone="neutral" className="capitalize">
              {profile.preferences.pace} pace
            </Badge>
            <Badge tone="neutral">{formatMinutes(profile.preferences.dailyMinutes)} / day</Badge>
            {profile.preferences.styles.map((style) => (
              <Badge key={style} tone="neutral">
                {STYLE_LABEL[style] ?? style}
              </Badge>
            ))}
          </div>

          <Link
            href="/roadmap"
            className="text-secondary mt-4 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
          >
            Open roadmap{' '}
            {plan && planProgress.total > 0
              ? `(${planProgress.done}/${planProgress.total} skills)`
              : ''}
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </Card>
      </div>

      {/* Skills */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex items-end justify-between gap-3">
            <div>
              <CardLabel>Skills demonstrated</CardLabel>
              <CardTitle className="mt-1">Proven in missions</CardTitle>
            </div>
            <Badge tone="primary">{skillsDemonstrated.length}</Badge>
          </div>
          {skillsDemonstrated.length === 0 ? (
            <EmptyState
              icon={Rocket}
              title="No demonstrated skills yet"
              description="Finish a coding mission to prove a skill here. Completed missions link directly to skills."
              action={
                <ButtonLink href="/missions" size="sm">
                  Find a mission
                </ButtonLink>
              }
              className="py-6"
            />
          ) : (
            <ul className="mt-4 space-y-3">
              {skillsDemonstrated.map((skillId) => {
                const skill = SKILL_MAP[skillId];
                if (!skill) return null;
                const mastery = computeSkillMastery(skillId, completedIds);
                const entry = plan?.skills.find((item) => item.skillId === skillId);
                return (
                  <li key={skillId} className="border-line bg-surface-2/40 rounded-xl border p-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-ink truncate text-sm font-semibold">{skill.name}</p>
                        <p className="text-muted text-xs">
                          {skill.difficulty} · {formatMinutes(skill.estimatedHours * 60)} track
                        </p>
                      </div>
                      {entry ? (
                        <Badge tone={entry.status === 'known' ? 'success' : 'primary'}>
                          {entry.status === 'known' ? 'On roadmap' : entry.status}
                        </Badge>
                      ) : null}
                    </div>
                    <div className="mt-2.5 flex items-center gap-3">
                      <Progress
                        value={mastery.percent}
                        tone={mastery.percent === 100 ? 'success' : 'primary'}
                        label={`${skill.name} mastery`}
                      />
                      <span className="text-muted shrink-0 text-[11px] font-medium">
                        {mastery.completed}/{mastery.total} missions
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <div className="flex items-end justify-between gap-3">
            <div>
              <CardLabel>Skills you brought in</CardLabel>
              <CardTitle className="mt-1">Self-reported from onboarding</CardTitle>
            </div>
            <Badge tone="neutral">{selfReported.length}</Badge>
          </div>
          {selfReported.length === 0 ? (
            <p className="text-muted mt-4 text-sm leading-relaxed">
              You did not list existing skills during onboarding. Add them any time so the AI mentor
              can skip what you already know.
            </p>
          ) : (
            <ul className="mt-4 flex flex-wrap gap-2">
              {selfReported.map((skillId) => {
                const selection = profile.skills.find((item) => item.skillId === skillId);
                return (
                  <li
                    key={skillId}
                    className="border-line bg-surface-2/60 text-ink inline-flex items-center gap-2 rounded-full border py-1.5 pl-3 pr-1.5 text-xs font-medium"
                  >
                    {SKILL_MAP[skillId]?.name ?? skillId}
                    <span className="bg-bg/60 text-secondary rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                      {selection?.level ?? 'beginner'}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          <Link
            href="/onboarding"
            className="text-secondary mt-4 inline-flex text-xs font-semibold hover:underline"
          >
            Update skills →
          </Link>
        </Card>
      </div>

      {/* Badges */}
      <AchievementGrid unlocked={achievements} />

      {/* Worlds, projects, history */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex items-end justify-between gap-3">
            <div>
              <CardLabel>Completed worlds</CardLabel>
              <CardTitle className="mt-1">World progress</CardTitle>
            </div>
            <Badge tone="secondary">{visitedWorlds.length} visited</Badge>
          </div>
          {worldStats.length === 0 ? (
            <EmptyState
              icon={Gamepad2}
              title="No worlds visited yet"
              description="Enter JavaScript Foundry or DSA Citadel, explore the voxel world and finish missions to track them here."
              action={
                <ButtonLink href="/world" size="sm">
                  Enter a world
                </ButtonLink>
              }
              className="py-6"
            />
          ) : (
            <ul className="mt-4 space-y-3">
              {worldStats.map(({ world, done, visited }) => {
                const percent = Math.round((done.length / world.missions.length) * 100);
                const cleared = done.length === world.missions.length;
                return (
                  <li
                    key={world.id}
                    className="border-line bg-surface-2/40 rounded-xl border p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-ink text-sm font-semibold">{world.title}</p>
                      <div className="flex items-center gap-2">
                        {visited ? <Badge tone="neutral">Visited</Badge> : null}
                        <Badge tone={cleared ? 'success' : 'primary'}>
                          {cleared ? 'Cleared' : `${done.length}/${world.missions.length}`}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-muted mt-1 text-xs">{world.subtitle}</p>
                    <Progress
                      className="mt-2.5"
                      value={percent}
                      tone={cleared ? 'success' : 'secondary'}
                      label={`${world.title} completion`}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <div className="flex items-end justify-between gap-3">
            <div>
              <CardLabel>Projects</CardLabel>
              <CardTitle className="mt-1">Built from finished missions</CardTitle>
            </div>
            <Badge tone="primary">{projects.length}</Badge>
          </div>
          {projects.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="No project builds yet"
              description="Each world where you finish missions becomes a project build on your profile, with the skills you proved."
              action={
                <ButtonLink href="/missions" size="sm">
                  Start a mission
                </ButtonLink>
              }
              className="py-6"
            />
          ) : (
            <ul className="mt-4 space-y-3">
              {projects.map((project) => (
                <li key={project.id} className="border-line bg-surface-2/40 rounded-xl border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-ink text-sm font-semibold">{project.title} build</p>
                    <span className="text-muted text-[11px]">
                      {formatShortDate(project.latest)}
                    </span>
                  </div>
                  <p className="text-muted mt-1.5 text-xs leading-relaxed">
                    Shipped missions: {project.missions.join(', ')}.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {project.skills.map((skillId) => (
                      <span
                        key={skillId}
                        className="border-line bg-bg/50 text-ink rounded-full border px-2.5 py-1 text-[11px] font-medium"
                      >
                        {SKILL_MAP[skillId]?.name ?? skillId}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <CardLabel className="flex items-center gap-1.5">
          <BookOpen className="text-primary-soft h-3.5 w-3.5" aria-hidden="true" />
          Learning history
        </CardLabel>
        {history.length === 0 ? (
          <p className="text-muted mt-2 text-sm">
            Your onboarding, world visits, missions and chats appear here as a timeline.
          </p>
        ) : (
          <ol className="mt-4 space-y-0">
            {history.slice(0, 16).map((event, index) => (
              <li key={event.id} className="relative flex gap-3 pb-4 last:pb-0">
                {index < Math.min(history.length, 16) - 1 ? (
                  <span
                    className="bg-line absolute left-[7px] top-4 h-full w-px"
                    aria-hidden="true"
                  />
                ) : null}
                <span
                  className={cn(
                    'border-bg relative mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full border-2',
                    event.type === 'mission'
                      ? 'bg-success'
                      : event.type === 'onboarding'
                        ? 'bg-primary'
                        : event.type === 'world'
                          ? 'bg-secondary'
                          : 'bg-muted',
                  )}
                  aria-hidden="true"
                />
                <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                  <p className="text-ink/90 text-sm">{event.title}</p>
                  <p className="text-muted text-[11px]">
                    {formatRelativeDay(event.at)}
                    {event.xp ? (
                      <span className="text-secondary ml-2 font-semibold">+{event.xp} XP</span>
                    ) : null}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Card>

      <ResetProgressCard />
    </div>
  );
}
