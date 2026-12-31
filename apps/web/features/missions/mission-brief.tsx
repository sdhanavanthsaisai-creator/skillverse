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
        <p className="mt-2 text-sm leading-relaxed text-muted">{mission.summary}</p>

        <div className="mt-4 rounded-xl border border-secondary/30 bg-secondary/[0.06] p-3.5">
          <p className="label-caps flex items-center gap-1.5 text-secondary">
            <Target className="h-3.5 w-3.5" aria-hidden="true" />
            Learning objective
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink/90">{mission.objective}</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            {challenge.objective}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span>{formatMinutes(mission.estimatedMinutes)}</span>
          <span className="font-semibold text-secondary">+{mission.xpReward} XP</span>
          <span>{challenge.language}</span>
          <span>
            {challenge.tests.length} test{challenge.tests.length === 1 ? '' : 's'}
          </span>
        </div>

        {!completed ? (
          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px] text-muted">
              <span>Mission progress</span>
              <span>Complete the tests to finish</span>
            </div>
            <Progress className="mt-1.5 h-1.5" value={completed ? 100 : 0} tone="secondary" label="Mission progress" />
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
            <BookOpen className="h-4 w-4 text-primary-soft" aria-hidden="true" />
            <span className="text-sm font-bold text-ink">Challenge brief</span>
          </span>
          <span className="text-[11px] font-medium text-muted">{showDescription ? 'Hide' : 'Show'}</span>
        </button>
        {showDescription ? (
          <p className="mt-2.5 text-sm leading-relaxed text-ink/85">{challenge.description}</p>
        ) : null}
      </Card>

      <Card className="p-5">
        <p className="label-caps flex items-center gap-1.5">
          <ListChecks className="h-3.5 w-3.5 text-primary-soft" aria-hidden="true" />
          Instructions
        </p>
        <ol className="mt-2.5 space-y-2">
          {challenge.instructions.map((instruction, index) => (
            <li key={instruction} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink/85">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-primary/35 bg-primary/10 text-[10px] font-bold text-primary-soft">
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
            <Lightbulb className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
            Hints
          </p>
          <span className="text-[11px] text-muted">
            {revealedHints}/{challenge.hints.length} revealed
          </span>
        </div>

        <ul className="mt-3 space-y-2">
          {challenge.hints.slice(0, revealedHints).map((hint, index) => (
            <li
              key={hint}
              className="rounded-xl border border-warning/25 bg-warning/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-ink/90"
            >
              <span className="mr-1.5 font-bold text-warning">Hint {index + 1}:</span>
              {hint}
            </li>
          ))}
        </ul>

        {revealedHints < challenge.hints.length ? (
          <button
            type="button"
            onClick={onRevealHint}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-warning transition hover:underline"
          >
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            Reveal hint {revealedHints + 1}
          </button>
        ) : (
          <p className="mt-3 text-xs text-muted">All mission hints are open.</p>
        )}
      </Card>

      <Card className="p-5">
        <p className="label-caps flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
          AI tutor hints
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-muted">
          Use the AI Hint button above the editor. The tutor reads your current code and gives one
          short hint without the full answer.
        </p>

        {aiHints.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {aiHints.map((hint, index) => (
              <li
                key={`${index}-${hint}`}
                className="rounded-xl border border-secondary/25 bg-secondary/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-ink/90"
              >
                <span className="mr-1.5 font-bold text-secondary">AI hint {index + 1}:</span>
                {hint}
              </li>
            ))}
          </ul>
        ) : null}

        {hintLoading ? (
          <p className="mt-3 flex items-center gap-2 text-xs text-muted" role="status">
            <Sparkles className="h-3.5 w-3.5 animate-pulse text-secondary" aria-hidden="true" />
            Tutor is reading your code...
          </p>
        ) : null}

        {hintError ? (
          <p
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-xl border border-danger/35 bg-danger/10 px-3 py-2.5 text-xs leading-relaxed text-danger"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {hintError}
          </p>
        ) : null}
      </Card>
    </div>
  );
}
