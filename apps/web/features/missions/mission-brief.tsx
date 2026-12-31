'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  ListChecks,
  Sparkles,
  Target,
} from 'lucide-react';
import { formatMinutes } from '@skillverse/shared';
import type { MissionSpec, WorldSpec } from '@skillverse/game-schema';
import { Badge } from '@/components/ui/badge';
import { Card, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

/** Left panel of the coding workspace: brief, instructions, hints and AI hints. */
export function MissionBrief({
  mission,
  world,
  completed,
  aiHints,
  hintLoading,
  hintError,
  revealedHints,
  onRevealHint,
}: {
  mission: MissionSpec;
  world: WorldSpec;
  completed: boolean;
  aiHints: string[];
  hintLoading: boolean;
  hintError: string | null;
  revealedHints: number;
  onRevealHint: () => void;
}) {
  const { challenge } = mission;
  const [showDescription, setShowDescription] = useState(true);

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto pr-1">
      <Card className="p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">{world.title}</Badge>
          <Badge tone="neutral" className="capitalize">
            {mission.difficulty}
          </Badge>
          {completed ? (
            <Badge tone="success">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Completed
            </Badge>
          ) : null}
        </div>
        <CardTitle className="mt-3 text-xl">{mission.title}</CardTitle>
        <p className="text-muted mt-2 text-sm leading-relaxed">{mission.summary}</p>

        <div className="border-secondary/30 bg-secondary/[0.06] mt-4 rounded-xl border p-3.5">
          <p className="label-caps text-secondary flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5" aria-hidden="true" />
            Learning objective
          </p>
          <p className="text-ink/90 mt-1.5 text-sm leading-relaxed">{mission.objective}</p>
          <p className="text-muted mt-2 text-xs leading-relaxed">{challenge.objective}</p>
        </div>

        <div className="text-muted mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <span>{formatMinutes(mission.estimatedMinutes)}</span>
          <span className="text-secondary font-semibold">+{mission.xpReward} XP</span>
          <span>{challenge.language}</span>
          <span>
            {challenge.tests.length} test{challenge.tests.length === 1 ? '' : 's'}
          </span>
        </div>

        {!completed ? (
          <div className="mt-4">
            <div className="text-muted flex items-center justify-between text-[11px]">
              <span>Mission progress</span>
              <span>Complete the tests to finish</span>
            </div>
            <Progress
              className="mt-1.5 h-1.5"
              value={completed ? 100 : 0}
              tone="secondary"
              label="Mission progress"
            />
          </div>
        ) : null}
      </Card>

      <Card className="p-5">
        <button
          type="button"
          onClick={() => setShowDescription((value) => !value)}
          className="flex w-full items-center justify-between gap-2 text-left"
          aria-expanded={showDescription}
        >
          <span className="flex items-center gap-2">
            <BookOpen className="text-primary-soft h-4 w-4" aria-hidden="true" />
            <span className="text-ink text-sm font-bold">Challenge brief</span>
          </span>
          <span className="text-muted text-[11px] font-medium">
            {showDescription ? 'Hide' : 'Show'}
          </span>
        </button>
        {showDescription ? (
          <p className="text-ink/85 mt-2.5 text-sm leading-relaxed">{challenge.description}</p>
        ) : null}
      </Card>

      <Card className="p-5">
        <p className="label-caps flex items-center gap-1.5">
          <ListChecks className="text-primary-soft h-3.5 w-3.5" aria-hidden="true" />
          Instructions
        </p>
        <ol className="mt-2.5 space-y-2">
          {challenge.instructions.map((instruction, index) => (
            <li
              key={instruction}
              className="text-ink/85 flex items-start gap-2.5 text-sm leading-relaxed"
            >
              <span className="border-primary/35 bg-primary/10 text-primary-soft mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[10px] font-bold">
                {index + 1}
              </span>
              {instruction}
            </li>
          ))}
        </ol>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="label-caps flex items-center gap-1.5">
            <Lightbulb className="text-warning h-3.5 w-3.5" aria-hidden="true" />
            Hints
          </p>
          <span className="text-muted text-[11px]">
            {revealedHints}/{challenge.hints.length} revealed
          </span>
        </div>

        <ul className="mt-3 space-y-2">
          {challenge.hints.slice(0, revealedHints).map((hint, index) => (
            <li
              key={hint}
              className="border-warning/25 bg-warning/[0.06] text-ink/90 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
            >
              <span className="text-warning mr-1.5 font-bold">Hint {index + 1}:</span>
              {hint}
            </li>
          ))}
        </ul>

        {revealedHints < challenge.hints.length ? (
          <button
            type="button"
            onClick={onRevealHint}
            className="text-warning mt-3 inline-flex items-center gap-1.5 text-xs font-semibold transition hover:underline"
          >
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            Reveal hint {revealedHints + 1}
          </button>
        ) : (
          <p className="text-muted mt-3 text-xs">All mission hints are open.</p>
        )}
      </Card>

      <Card className="p-5">
        <p className="label-caps flex items-center gap-1.5">
          <Sparkles className="text-secondary h-3.5 w-3.5" aria-hidden="true" />
          AI tutor hints
        </p>
        <p className="text-muted mt-1.5 text-xs leading-relaxed">
          Use the AI Hint button above the editor. The tutor reads your current code and gives one
          short hint without the full answer.
        </p>

        {aiHints.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {aiHints.map((hint, index) => (
              <li
                key={`${index}-${hint}`}
                className="border-secondary/25 bg-secondary/[0.06] text-ink/90 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
              >
                <span className="text-secondary mr-1.5 font-bold">AI hint {index + 1}:</span>
                {hint}
              </li>
            ))}
          </ul>
        ) : null}

        {hintLoading ? (
          <p className="text-muted mt-3 flex items-center gap-2 text-xs" role="status">
            <Sparkles className="text-secondary h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
            Tutor is reading your code...
          </p>
        ) : null}

        {hintError ? (
          <p
            role="alert"
            className="border-danger/35 bg-danger/10 text-danger mt-3 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-relaxed"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {hintError}
          </p>
        ) : null}
      </Card>
    </div>
  );
}
