'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { SKILL_MAP, computeSkillMastery, formatMinutes } from '@skillverse/shared';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/misc';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { findMission } from '@/lib/worlds';
import { fetchAiHint } from '@/services/ai.service';
import { runJavaScript } from '@/services/runner.service';
import { useGameStore } from '@/stores/game-store';
import { useMissionStore } from '@/stores/mission-store';
import { usePlayerStore } from '@/stores/player-store';
import { useUiStore } from '@/stores/ui-store';
import { CodeEditor } from './code-editor';
import { ConsolePanel } from './console-panel';
import { MissionBrief } from './mission-brief';

const LANGUAGE_OPTIONS = [
  { value: 'javascript', label: 'JavaScript · runs in your browser', available: true },
  { value: 'python', label: 'Python · runtime not connected', available: false },
  { value: 'java', label: 'Java · runtime not connected', available: false },
  { value: 'c', label: 'C · runtime not connected', available: false },
  { value: 'c++', label: 'C++ · runtime not connected', available: false },
];

function WorkspaceSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-72" />
      <div className="grid gap-4 xl:grid-cols-[300px_minmax(0,1fr)_330px]">
        <Skeleton className="h-[560px]" />
        <Skeleton className="h-[560px]" />
        <Skeleton className="h-[560px]" />
      </div>
    </div>
  );
}

/**
 * Coding mission interface: brief on the left, editor in the center, output
 * on the right. JavaScript runs in a Web Worker. Other languages display an
 * honest "runtime not connected" state; their code is never falsely executed.
 */
export function MissionWorkspace() {
  const params = useParams<{ missionId: string }>();
  const missionId = typeof params?.missionId === 'string' ? params.missionId : '';

  const hydrated = useUiStore((state) => state.hydrated);
  const pushToast = useUiStore((state) => state.pushToast);
  const customWorld = useGameStore((state) => state.customWorld);

  const draft = useMissionStore((state) => state.drafts[missionId]);
  const lastRun = useMissionStore((state) => state.lastRun[missionId]);
  const setDraft = useMissionStore((state) => state.setDraft);
  const resetDraft = useMissionStore((state) => state.resetDraft);
  const setLastRun = useMissionStore((state) => state.setLastRun);

  const completedMissions = usePlayerStore((state) => state.completedMissions);
  const acceptMission = usePlayerStore((state) => state.acceptMission);
  const completeMission = usePlayerStore((state) => state.completeMission);

  const [running, setRunning] = useState(false);
  const [revealedHints, setRevealedHints] = useState(0);
  const [aiHints, setAiHints] = useState<string[]>([]);
  const [hintLoading, setHintLoading] = useState(false);
  const [hintError, setHintError] = useState<string | null>(null);
  const [completion, setCompletion] = useState<{
    xpEarned: number;
    newAchievements: string[];
  } | null>(null);

  const resolved = findMission(missionId, customWorld);
  const mission = resolved?.mission;
  const world = resolved?.world;

  // Opening a mission accepts it, so the HUD "current mission" follows along.
  useEffect(() => {
    if (mission) acceptMission(mission.id);
  }, [mission, acceptMission]);

  if (!hydrated) return <WorkspaceSkeleton />;

  if (!mission || !world) {
    return (
      <Card>
        <EmptyState
          icon={Sparkles}
          title="Mission not found"
          description="This mission does not exist in the built-in or generated worlds. Pick another mission from the list."
          action={
            <ButtonLink href="/missions">
              Browse missions
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          }
        />
      </Card>
    );
  }

  const { challenge } = mission;
  const completedIds = completedMissions.map((item) => item.missionId);
  const completed = completedIds.includes(mission.id);
  const code = draft ?? challenge.starterCode;

  // Only JavaScript is connected to a runner in this build.
  const runtimeAvailable = challenge.language === 'javascript' && Boolean(challenge.entryPoint);
  const runtimeNote = runtimeAvailable
    ? null
    : `The ${challenge.language} runtime is not connected${
        challenge.language === 'javascript' ? ' (no entryPoint function in this challenge)' : ''
      }. Only JavaScript is executed in this build. See docs/API_CONTRACT.md for the runner contract.`;

  const nextMission =
    world.missions.find((item) => item.id !== mission.id && !completedIds.includes(item.id)) ??
    null;

  const runTests = async (submit: boolean) => {
    if (running) return;

    if (!runtimeAvailable || !challenge.entryPoint) {
      setLastRun(mission.id, {
        status: 'error',
        results: [],
        logs: [],
        error:
          runtimeNote ??
          'This challenge cannot run yet. Only JavaScript execution is connected in this build.',
        durationMs: 0,
      });
      return;
    }

    setRunning(true);
    try {
      const result = await runJavaScript({
        code,
        entryPoint: challenge.entryPoint,
        tests: challenge.tests.map((test) => ({
          id: test.id,
          input: test.input,
          expected: test.expected,
        })),
      });
      setLastRun(mission.id, result);

      if (result.status !== 'passed') {
        if (submit) {
          pushToast({
            tone: 'error',
            title: 'Not solved yet',
            description: 'Read the failing tests on the right and try again.',
          });
        }
        return;
      }

      if (!submit) return;

      const outcome = completeMission({
        missionId: mission.id,
        worldId: world.id,
        title: mission.title,
        xpReward: mission.xpReward,
        skillIds: mission.skillIds,
      });

      if (outcome) {
        setCompletion(outcome);
        pushToast({
          tone: 'success',
          title: 'Mission complete!',
          description: `+${outcome.xpEarned} XP added to your profile.`,
        });
      } else {
        // Already completed earlier: never award XP twice.
        setCompletion({ xpEarned: 0, newAchievements: [] });
      }
    } catch {
      setLastRun(mission.id, {
        status: 'error',
        results: [],
        logs: [],
        error: 'The code runner failed before returning a result. Try again.',
        durationMs: 0,
      });
    } finally {
      setRunning(false);
    }
  };

  const resetCode = () => {
    resetDraft(mission.id, challenge.starterCode);
    setLastRun(mission.id, undefined);
    setCompletion(null);
    pushToast({ tone: 'info', title: 'Code reset', description: 'Starter code restored.' });
  };

  const requestAiHint = async () => {
    if (hintLoading) return;
    setHintError(null);
    setHintLoading(true);
    try {
      const response = await fetchAiHint({
        missionId: mission.id,
        code,
        hintIndex: aiHints.length,
        challenge: {
          title: challenge.title,
          objective: challenge.objective,
          description: challenge.description,
          language: challenge.language,
        },
      });
      setAiHints((list) => [...list, response.hint]);
    } catch (caught) {
      setHintError(
        caught instanceof Error ? caught.message : 'Could not get an AI hint. Try again.',
      );
    } finally {
      setHintLoading(false);
    }
  };

  const solved = lastRun?.status === 'passed' || completed;
  const skillNames = mission.skillIds
    .map((skillId) => SKILL_MAP[skillId]?.name ?? skillId)
    .join(', ');
  const mastery = computeSkillMastery(mission.skillIds[0] ?? '', completedIds);

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/world?world=${world.id}`}
            className="text-muted hover:text-ink inline-flex items-center gap-1.5 text-xs font-medium transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to {world.title}
          </Link>
          <h1 className="text-ink mt-1 truncate text-2xl font-bold tracking-tight">
            {mission.title}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {completed ? (
            <Badge tone="success">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Completed
            </Badge>
          ) : null}
          <Badge tone="neutral" className="capitalize">
            {mission.difficulty}
          </Badge>
          <Badge tone="primary">{formatMinutes(mission.estimatedMinutes)}</Badge>
          <Badge tone="secondary">
            <Trophy className="h-3 w-3" aria-hidden="true" />+{mission.xpReward} XP
          </Badge>
        </div>
      </div>

      {solved && (completion || completed) ? (
        <div
          role="status"
          className="border-success/40 bg-success/[0.08] flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3.5"
        >
          <div className="flex items-center gap-3">
            <span className="border-success/40 bg-success/15 text-success grid h-10 w-10 shrink-0 place-items-center rounded-xl border">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-ink text-sm font-bold">
                All tests passed. {skillNames ? `${skillNames} demonstrated.` : ''}
              </p>
              <p className="text-muted text-xs">
                {completion && completion.xpEarned > 0
                  ? `+${completion.xpEarned} XP earned. Career readiness and your skill profile are updated.`
                  : `Already completed earlier${mastery.total > 0 ? ` (${mastery.completed}/${mastery.total} missions for this skill)` : ''}. No extra XP for repeats.`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`/world?world=${world.id}`} size="sm">
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Return to world
            </ButtonLink>
            {nextMission ? (
              <ButtonLink href={`/missions/${nextMission.id}`} size="sm" variant="outline">
                Next mission
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </ButtonLink>
            ) : (
              <ButtonLink href="/missions" size="sm" variant="outline">
                All missions
              </ButtonLink>
            )}
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[310px_minmax(0,1fr)_330px]">
        {/* Left: brief */}
        <div className="xl:h-[calc(100dvh-268px)] xl:min-h-[560px]">
          <MissionBrief
            mission={mission}
            world={world}
            completed={completed}
            aiHints={aiHints}
            hintLoading={hintLoading}
            hintError={hintError}
            revealedHints={revealedHints}
            onRevealHint={() =>
              setRevealedHints((count) => Math.min(challenge.hints.length, count + 1))
            }
          />
        </div>

        {/* Center: editor */}
        <Card className="flex min-h-[520px] flex-col overflow-hidden p-0 xl:h-[calc(100dvh-268px)] xl:min-h-[560px]">
          <div className="border-line/70 flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-3">
            <div className="flex items-center gap-2">
              <label htmlFor="mission-language" className="sr-only">
                Programming language
              </label>
              <select
                id="mission-language"
                value="javascript"
                onChange={() => undefined}
                className="border-line bg-bg/70 text-ink focus:border-primary/70 h-9 rounded-lg border px-2.5 text-xs font-medium focus:outline-none"
              >
                {LANGUAGE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value} disabled={!option.available}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={requestAiHint}
                disabled={hintLoading || running}
                title="Ask the AI tutor for a hint about your current code"
              >
                {hintLoading ? (
                  <Spinner className="h-3.5 w-3.5" />
                ) : (
                  <Lightbulb className="text-warning h-3.5 w-3.5" aria-hidden="true" />
                )}
                AI Hint
              </Button>
              <Button variant="ghost" size="sm" onClick={resetCode} disabled={running}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void runTests(false)}
                disabled={running || !runtimeAvailable}
              >
                {running ? (
                  <Spinner className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Run
              </Button>
              <Button
                size="sm"
                onClick={() => void runTests(true)}
                disabled={running || !runtimeAvailable}
              >
                {running ? (
                  <Spinner className="h-3.5 w-3.5" />
                ) : (
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Submit
              </Button>
            </div>
          </div>

          <div className="min-h-[420px] flex-1">
            <CodeEditor
              value={code}
              language={challenge.language === 'javascript' ? 'javascript' : 'plaintext'}
              onChange={(next) => setDraft(mission.id, next)}
            />
          </div>

          <div className="border-line/70 text-muted flex flex-wrap items-center justify-between gap-2 border-t px-3.5 py-2.5 text-[11px]">
            <span>
              Entry point:{' '}
              <code className="text-secondary font-mono">{challenge.entryPoint ?? 'none'}</code>
            </span>
            <span>
              {runtimeAvailable
                ? 'JavaScript runs in a sandboxed Web Worker (5 s timeout).'
                : 'Runtime not connected for this language.'}
            </span>
          </div>
        </Card>

        {/* Right: output */}
        <div className="xl:h-[calc(100dvh-268px)] xl:min-h-[560px]">
          <ConsolePanel
            mission={mission}
            run={lastRun}
            running={running}
            completed={completed}
            runtimeNote={runtimeNote}
          />
        </div>
      </div>
    </div>
  );
}
