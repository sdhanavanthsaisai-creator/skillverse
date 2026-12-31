'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Compass,
  Lock,
  Map,
  Play,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  CAREER_MAP,
  SKILL_MAP,
  buildRoadmap,
  formatMinutes,
  profileKnownSkillIds,
  roadmapProgress,
  type RoadmapPlan,
} from '@skillverse/shared';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card, CardLabel, CardTitle } from '@/components/ui/card';
import { EmptyState, PageHeader } from '@/components/ui/misc';
import { Modal } from '@/components/ui/modal';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useMediaQuery } from '@/hooks/use-media-query';
import { generateRoadmap } from '@/services/roadmap.service';
import { useGameStore } from '@/stores/game-store';
import { usePlayerStore } from '@/stores/player-store';
import { useUiStore } from '@/stores/ui-store';
import { RoadmapGraph } from './roadmap-graph';
import { SkillDetailPanel } from './skill-detail-panel';

function RoadmapSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-[420px] w-full" />
    </div>
  );
}

export function RoadmapView() {
  const hydrated = useUiStore((state) => state.hydrated);
  const pushToast = useUiStore((state) => state.pushToast);
  const profile = usePlayerStore((state) => state.profile);
  const roadmap = usePlayerStore((state) => state.roadmap);
  const completedMissions = usePlayerStore((state) => state.completedMissions);
  const skillsDemonstrated = usePlayerStore((state) => state.skillsDemonstrated);
  const setRoadmap = usePlayerStore((state) => state.setRoadmap);
  const customWorld = useGameStore((state) => state.customWorld);

  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const completedMissionIds = completedMissions.map((mission) => mission.missionId);

  // Seed a starter roadmap from the catalog so the graph is never empty.
  useEffect(() => {
    if (!hydrated || !profile) return;
    if (roadmap && roadmap.careerGoalId === profile.careerGoalId) return;
    const knownSkillIds = Array.from(
      new Set([...profileKnownSkillIds(profile), ...skillsDemonstrated]),
    );
    setRoadmap(
      buildRoadmap({
        careerGoalId: profile.careerGoalId,
        knownSkillIds,
        completedSkillIds: skillsDemonstrated,
      }),
    );
  }, [hydrated, profile, roadmap, skillsDemonstrated, setRoadmap]);

  if (!hydrated) return <RoadmapSkeleton />;

  if (!profile) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Skill roadmap"
          title="Your skill graph needs a goal."
          description="Finish onboarding to generate a roadmap with prerequisites, difficulty and missions."
        />
        <Card>
          <EmptyState
            icon={Compass}
            title="No career goal yet"
            description="Onboarding takes about two minutes. It sets your career goal, current skills and daily learning time."
            action={
              <ButtonLink href="/onboarding">
                Start onboarding
                <Map className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            }
          />
        </Card>
      </div>
    );
  }

  const plan: RoadmapPlan | null =
    roadmap && roadmap.careerGoalId === profile.careerGoalId ? roadmap : null;

  if (!plan) return <RoadmapSkeleton />;

  const career = CAREER_MAP[profile.careerGoalId];
  const progress = roadmapProgress(plan);
  const knownCount = plan.skills.filter((entry) => entry.status === 'known').length;
  const availableCount = plan.skills.filter((entry) => entry.status === 'available').length;
  const lockedCount = plan.skills.filter((entry) => entry.status === 'locked').length;
  const remainingHours = plan.skills
    .filter((entry) => entry.status !== 'known')
    .reduce((sum, entry) => sum + (SKILL_MAP[entry.skillId]?.estimatedHours ?? 0), 0);

  const selectedEntry = selectedSkillId
    ? (plan.skills.find((entry) => entry.skillId === selectedSkillId) ?? null)
    : null;

  const regenerate = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const nextPlan = await generateRoadmap(profile, completedMissionIds);
      setRoadmap(nextPlan);
      setSelectedSkillId(null);
      if (nextPlan.source === 'ai') {
        pushToast({
          tone: 'success',
          title: 'AI roadmap ready',
          description: 'Your path is reordered and explained for your goal.',
        });
      } else {
        pushToast({
          tone: 'info',
          title: 'Starter roadmap loaded',
          description: nextPlan.note ?? 'Add GEMINI_API_KEY on the server for AI personalization.',
        });
      }
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : 'Could not generate the roadmap. Try again.';
      setError(message);
      pushToast({ tone: 'error', title: 'Roadmap request failed', description: message });
    } finally {
      setLoading(false);
    }
  };

  const detailPanel = selectedEntry ? (
    <SkillDetailPanel
      entry={selectedEntry}
      plan={plan}
      completedMissionIds={completedMissionIds}
      customWorld={customWorld}
      onClose={() => setSelectedSkillId(null)}
    />
  ) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Skill roadmap"
        title={plan.title}
        description={plan.summary}
        actions={
          <>
            <Badge tone={plan.source === 'ai' ? 'secondary' : 'neutral'}>
              {plan.source === 'ai' ? 'AI personalized' : 'Starter curriculum'}
            </Badge>
            <Button onClick={regenerate} disabled={loading}>
              {loading ? (
                <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              {loading ? 'Building roadmap...' : 'Personalize with AI'}
            </Button>
          </>
        }
      />

      {error ? (
        <div
          role="alert"
          className="border-danger/40 bg-danger/10 text-danger flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm"
        >
          <span className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </span>
          <Button variant="outline" size="sm" onClick={regenerate} disabled={loading}>
            Retry
          </Button>
        </div>
      ) : null}

      {plan.note ? (
        <p className="border-warning/30 bg-warning/[0.07] text-warning rounded-xl border px-4 py-3 text-sm leading-relaxed">
          {plan.note}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <CardLabel>Roadmap progress</CardLabel>
          <p className="text-ink mt-1 text-2xl font-bold">{progress.percent}%</p>
          <Progress
            className="mt-2"
            value={progress.percent}
            tone="secondary"
            label="Roadmap progress"
          />
          <p className="text-muted mt-1.5 text-xs">
            {progress.done} of {progress.total} skills covered
          </p>
        </Card>
        <Card className="p-5">
          <CardLabel>Skill mix</CardLabel>
          <ul className="mt-2 space-y-1.5 text-sm">
            <li className="flex items-center justify-between">
              <span className="text-muted inline-flex items-center gap-2">
                <CheckCircle2 className="text-success h-4 w-4" aria-hidden="true" />
                Known
              </span>
              <span className="text-ink font-semibold">{knownCount}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-muted inline-flex items-center gap-2">
                <Play className="text-primary-soft h-4 w-4" aria-hidden="true" />
                Next up
              </span>
              <span className="text-ink font-semibold">{availableCount}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-muted inline-flex items-center gap-2">
                <Lock className="text-muted h-4 w-4" aria-hidden="true" />
                Locked
              </span>
              <span className="text-ink font-semibold">{lockedCount}</span>
            </li>
          </ul>
        </Card>
        <Card className="p-5">
          <CardLabel>Time to goal</CardLabel>
          <p className="text-ink mt-1 text-2xl font-bold">{formatMinutes(remainingHours * 60)}</p>
          <p className="text-muted mt-1.5 text-xs leading-relaxed">
            Estimated study time for the {availableCount + lockedCount} skills still open.
          </p>
        </Card>
        <Card className="p-5">
          <CardLabel>Target role</CardLabel>
          <p className="text-ink mt-1 text-base font-bold">{career ? career.title : 'Your goal'}</p>
          <p className="text-muted mt-1 text-xs leading-relaxed">
            {career
              ? `${career.salaryRangeLpa[0]}–${career.salaryRangeLpa[1]} LPA target · ${career.targetRoles.slice(0, 2).join(', ')}`
              : 'Update your career goal in onboarding.'}
          </p>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardLabel>Interactive graph</CardLabel>
              <CardTitle className="mt-1">Prerequisites and learning order</CardTitle>
            </div>
            <div className="text-muted flex flex-wrap items-center gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1.5">
                <span className="bg-success h-2 w-2 rounded-full" aria-hidden="true" />
                Known
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="bg-primary h-2 w-2 rounded-full" aria-hidden="true" />
                Next up
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="bg-line h-2 w-2 rounded-full" aria-hidden="true" />
                Locked
              </span>
            </div>
          </div>

          <p className="text-muted mt-2 flex items-center gap-1.5 text-xs">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Scroll sideways to see every stage. Select a node to inspect its objectives and
            missions.
          </p>

          <div className="mt-4">
            <RoadmapGraph
              plan={plan}
              completedMissionIds={completedMissionIds}
              selectedSkillId={selectedSkillId}
              onSelect={(skillId) =>
                setSelectedSkillId((current) => (current === skillId ? null : skillId))
              }
            />
          </div>
        </Card>

        {isDesktop ? (
          <Card className="sticky top-[76px] h-fit max-h-[calc(100dvh-100px)] overflow-y-auto">
            {detailPanel ?? (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <span className="border-line bg-surface-2 grid h-11 w-11 place-items-center rounded-2xl border">
                  <Map className="text-primary-soft h-5 w-5" aria-hidden="true" />
                </span>
                <p className="text-ink text-sm font-semibold">Select a skill node</p>
                <p className="text-muted max-w-[220px] text-xs leading-relaxed">
                  Its prerequisites, objectives, duration and missions show up here.
                </p>
              </div>
            )}
          </Card>
        ) : null}
      </div>

      {!isDesktop ? (
        <Modal
          open={Boolean(selectedEntry)}
          onClose={() => setSelectedSkillId(null)}
          title="Skill details"
          className="max-w-xl"
        >
          {detailPanel}
        </Modal>
      ) : null}
    </div>
  );
}
