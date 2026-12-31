import type { TestCaseSpec } from '@skillverse/game-schema';

export interface TestResult {
  id: string;
  passed: boolean;
  actual: unknown;
  expected: unknown;
  error: string | null;
}

export type RunStatus = 'passed' | 'failed' | 'error' | 'timeout';

export interface RunResult {
  status: RunStatus;
  results: TestResult[];
  logs: string[];
  error: string | null;
  durationMs: number;
}

interface WorkerResponse {
  id: string;
  error: string | null;
  logs: string[];
  results: TestResult[];
}

/**
 * Run JavaScript in a Web Worker. The worker is terminated on timeout, so an
 * infinite loop in student code cannot lock the page.
 *
 * Other languages (Python, Java, C, C++) are NOT executed. They need a runtime
 * or an isolated backend runner. See docs/API_CONTRACT.md.
 */
export function runJavaScript(input: {
  code: string;
  entryPoint: string;
  tests: Pick<TestCaseSpec, 'id' | 'input' | 'expected'>[];
  timeoutMs?: number;
}): Promise<RunResult> {
  return new Promise((resolve) => {
    const started = performance.now();
    let settled = false;

    let worker: Worker;
    try {
      worker = new Worker(new URL('../workers/js-runner.worker.ts', import.meta.url));
    } catch {
      resolve({
        status: 'error',
        results: [],
        logs: [],
        error: 'The code runner could not start in this browser.',
        durationMs: 0,
      });
      return;
    }

    const finish = (result: Omit<RunResult, 'durationMs'>) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      worker.terminate();
      resolve({ ...result, durationMs: Math.round(performance.now() - started) });
    };

    const timer = window.setTimeout(() => {
      finish({
        status: 'timeout',
        results: [],
        logs: [],
        error: 'Execution timed out after 5 seconds. Check for infinite loops.',
      });
    }, input.timeoutMs ?? 5000);

    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const data = event.data;
      if (data.error) {
        finish({ status: 'error', results: data.results, logs: data.logs, error: data.error });
        return;
      }
      const allPassed = data.results.length > 0 && data.results.every((test) => test.passed);
      finish({
        status: allPassed ? 'passed' : 'failed',
        results: data.results,
        logs: data.logs,
        error: null,
      });
    };

    worker.onerror = (event) => {
      finish({
        status: 'error',
        results: [],
        logs: [],
        error: event.message || 'The code runner failed to start.',
      });
    };

    const id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : String(Date.now());
    worker.postMessage({ id, code: input.code, entryPoint: input.entryPoint, tests: input.tests });
  });
}
