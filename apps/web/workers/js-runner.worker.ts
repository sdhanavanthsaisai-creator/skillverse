/**
 * JavaScript code runner. Runs in a dedicated Web Worker with no DOM access.
 * The worker executes the STUDENT'S code only. AI output is never executed.
 */

interface RunnerTest {
  id: string;
  input: unknown[];
  expected: unknown;
}

interface RunRequest {
  id: string;
  code: string;
  entryPoint: string;
  tests: RunnerTest[];
}

interface RunnerTestResult {
  id: string;
  passed: boolean;
  actual: unknown;
  expected: unknown;
  error: string | null;
}

interface RunResponse {
  id: string;
  error: string | null;
  logs: string[];
  results: RunnerTestResult[];
}

interface WorkerScope {
  onmessage: ((event: MessageEvent<RunRequest>) => void) | null;
  postMessage: (message: RunResponse) => void;
}

const scope = globalThis as unknown as WorkerScope;

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null || typeof a !== 'object') return false;

  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((item, index) => deepEqual(item, b[index]));
  }

  const recordA = a as Record<string, unknown>;
  const recordB = b as Record<string, unknown>;
  const keysA = Object.keys(recordA);
  const keysB = Object.keys(recordB);
  if (keysA.length !== keysB.length) return false;
  return keysA.every(
    (key) =>
      Object.prototype.hasOwnProperty.call(recordB, key) && deepEqual(recordA[key], recordB[key]),
  );
}

function toDisplay(value: unknown): unknown {
  if (value === undefined) return null;
  try {
    return JSON.parse(JSON.stringify(value)) as unknown;
  } catch {
    return String(value);
  }
}

function formatLogArg(value: unknown): string {
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

scope.onmessage = async (event: MessageEvent<RunRequest>) => {
  const { id, code, entryPoint, tests } = event.data;
  const logs: string[] = [];
  const results: RunnerTestResult[] = [];
  const originalLog = console.log;
  console.log = (...args: unknown[]) => {
    logs.push(args.map(formatLogArg).join(' '));
  };

  let failure: string | null = null;
  let fn: ((...args: unknown[]) => unknown) | undefined;

  try {
    if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(entryPoint)) {
      throw new Error('Invalid entry point name.');
    }
    // Runs the student's own function. The entry point name is checked above.
    const factory = new Function(
      `"use strict";\n${code}\n; return typeof ${entryPoint} === 'function' ? ${entryPoint} : undefined;`,
    );
    fn = factory() as ((...args: unknown[]) => unknown) | undefined;
    if (!fn) {
      failure = `Function "${entryPoint}" was not found. Keep the function name exactly as given.`;
    }
  } catch (error) {
    failure = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  }

  if (fn) {
    for (const test of tests) {
      try {
        const args = JSON.parse(JSON.stringify(test.input)) as unknown[];
        const value = await fn(...args);
        results.push({
          id: test.id,
          passed: deepEqual(value, test.expected),
          actual: toDisplay(value),
          expected: test.expected,
          error: null,
        });
      } catch (error) {
        results.push({
          id: test.id,
          passed: false,
          actual: null,
          expected: test.expected,
          error: error instanceof Error ? `${error.name}: ${error.message}` : String(error),
        });
      }
    }
  }

  console.log = originalLog;
  scope.postMessage({ id, error: failure, logs, results });
};
