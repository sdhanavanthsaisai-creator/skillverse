'use client';

import { AlertTriangle, CheckCircle2, Circle, Clock, Terminal, XCircle } from 'lucide-react';
import type { MissionSpec } from '@skillverse/game-schema';
import { Badge } from '@/components/ui/badge';
import { Card, CardLabel, CardTitle } from '@/components/ui/card';
import type { RunResult } from '@/services/runner.service';

function formatValue(value: unknown): string {
  if (value === undefined) return 'undefined';
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

/** Right panel: mission status, test results and console output. */
export function ConsolePanel({
  mission,
  run,
  running,
  completed,
  runtimeNote,
}: {
  mission: MissionSpec;
  run: RunResult | undefined;
  running: boolean;
  completed: boolean;
  runtimeNote: string | null;
}) {
  const status = running
    ? { tone: 'secondary' as const, label: 'Running tests...' }
    : run?.status === 'passed' || completed
      ? { tone: 'success' as const, label: 'Mission solved' }
      : run?.status === 'failed'
        ? { tone: 'warning' as const, label: 'Tests failing' }
        : run?.status === 'error' || run?.status === 'timeout'
          ? { tone: 'danger' as const, label: 'Error' }
          : { tone: 'neutral' as const, label: 'Not run yet' };

  const testsById = new Map(mission.challenge.tests.map((test) => [test.id, test]));

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto pr-1">
      <Card className="p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardLabel>Mission status</CardLabel>
            <CardTitle className="mt-1">{mission.title}</CardTitle>
          </div>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        <div className="text-muted mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <span>{mission.challenge.tests.length} tests</span>
          <span className="text-secondary font-semibold">+{mission.xpReward} XP</span>
          <span>{mission.challenge.language}</span>
        </div>
        {runtimeNote ? (
          <p className="border-warning/35 bg-warning/[0.07] text-warning mt-3 rounded-xl border px-3 py-2.5 text-xs leading-relaxed">
            {runtimeNote}
          </p>
        ) : null}
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardLabel>Test results</CardLabel>
            <CardTitle className="mt-1">Checks</CardTitle>
          </div>
          {run ? (
            <span className="text-muted inline-flex items-center gap-1 text-[11px]">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {run.durationMs} ms
            </span>
          ) : null}
        </div>

        {!run && !running ? (
          <p className="text-muted mt-3 text-sm leading-relaxed">
            Press <span className="text-ink font-semibold">Run</span> to test your code against the
            sample cases, or <span className="text-ink font-semibold">Submit</span> to finish the
            mission.
          </p>
        ) : null}

        {running ? (
          <p className="text-muted mt-3 text-sm" role="status">
            Executing your code in a sandboxed worker...
          </p>
        ) : null}

        {run?.error ? (
          <div
            role="alert"
            className="border-danger/40 bg-danger/10 text-danger mt-3 flex items-start gap-2 rounded-xl border px-3.5 py-3 text-xs leading-relaxed"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-pre-wrap font-mono">{run.error}</span>
          </div>
        ) : null}

        {run && run.results.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {run.results.map((result, index) => {
              const spec = testsById.get(result.id);
              const hidden = spec?.hidden;
              const failed = !result.passed;
              return (
                <li
                  key={result.id}
                  className={`rounded-xl border p-3 ${
                    result.passed
                      ? 'border-success/30 bg-success/[0.05]'
                      : 'border-danger/35 bg-danger/[0.06]'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {result.passed ? (
                      <CheckCircle2
                        className="text-success mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle className="text-danger mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-ink text-xs font-semibold">
                        Test {index + 1}
                        {spec?.description ? ` · ${spec.description}` : ''}
                      </p>
                      {hidden ? (
                        <p className="text-muted mt-1 text-[11px]">Hidden test case</p>
                      ) : (
                        <>
                          <p className="text-muted mt-1 break-all font-mono text-[11px]">
                            {formatValue(
                              result.expected !== undefined ? (spec?.input ?? []) : spec?.input,
                            )}{' '}
                            → {formatValue(result.expected)}
                          </p>
                          {failed ? (
                            <p className="text-danger mt-1 break-all font-mono text-[11px]">
                              Your result:{' '}
                              {result.error ? result.error : formatValue(result.actual)}
                            </p>
                          ) : null}
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : null}
      </Card>

      <Card className="p-5">
        <CardLabel className="flex items-center gap-1.5">
          <Terminal className="text-primary-soft h-3.5 w-3.5" aria-hidden="true" />
          Console output
        </CardLabel>
        {run && run.logs.length > 0 ? (
          <pre className="border-line bg-bg/70 text-ink/85 mt-2.5 max-h-48 overflow-auto whitespace-pre-wrap rounded-xl border p-3 font-mono text-[11px] leading-relaxed">
            {run.logs.join('\n')}
          </pre>
        ) : (
          <p className="text-muted mt-2 flex items-center gap-2 text-xs">
            <Circle className="h-2.5 w-2.5" aria-hidden="true" />
            console.log output from your code appears here.
          </p>
        )}
      </Card>
    </div>
  );
}
