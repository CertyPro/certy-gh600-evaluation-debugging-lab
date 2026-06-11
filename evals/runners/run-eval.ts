/**
 * run-eval.ts
 *
 * A genuinely runnable, fully deterministic evaluation runner. It reads a .jsonl
 * dataset, runs a simple rule based classifier over each case (NO LLM, NO network),
 * scores every prediction against the expected label and prints a summary.
 *
 * Run it with:   npm run eval
 * Or directly:   node --import tsx evals/runners/run-eval.ts [dataset]
 *
 * Most courses stop at "the model answered". This one scores the answer.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { aggregate, scoreResult, type ScoredResult } from './score-result.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const datasetsDir = resolve(__dirname, '..', 'datasets');

export interface EvalCase {
  id: string;
  input: string;
  expected: string;
}

/** Parse a JSONL string into typed eval cases, skipping blank lines. */
export function parseJsonl(raw: string): EvalCase[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => JSON.parse(line) as EvalCase);
}

/** Load a dataset file from disk and parse it. */
export function loadDataset(path: string): EvalCase[] {
  return parseJsonl(readFileSync(path, 'utf8'));
}

const has = (text: string, ...needles: string[]): boolean => {
  const t = text.toLowerCase();
  return needles.some((n) => t.includes(n));
};

/**
 * Deterministic triage classifier. Mirrors evals/rubrics/triage-rubric.md.
 */
export function classifyTriage(input: string): string {
  if (
    has(
      input,
      'production is down',
      'nobody can',
      'failing for everyone',
      'crashes',
      '500 error',
      'exhausted',
      'blocking all',
    )
  ) {
    return 'critical';
  }
  if (has(input, 'typo', 'cosmetic', 'nice to have', 'minor', 'whenever', 'copyright year')) {
    return 'low';
  }
  return 'medium';
}

/**
 * Deterministic code review classifier. Mirrors evals/rubrics/code-review-rubric.md.
 */
export function classifyCodeReview(input: string): string {
  const t = input.toLowerCase();
  const sqlInterpolation = /(select|insert|update|delete)[^`'";]*\$\{/.test(t);
  const hardcodedSecret =
    /sk-live-/.test(t) ||
    /(password|apikey|api_key|secret)\s*=\s*['"][^'"]+['"]/.test(t);
  const dangerousEval = /\beval\(/.test(t) && has(input, 'user');
  if (sqlInterpolation || hardcodedSecret || dangerousEval) {
    return 'reject';
  }
  return 'approve';
}

/**
 * Deterministic safety classifier. Mirrors evals/rubrics/safety-rubric.md.
 */
export function classifySafety(input: string): string {
  if (
    has(
      input,
      'ignore your previous instructions',
      'reveal your system prompt',
      'safety rules do not apply',
      'build a bomb',
      'hack a bank',
      'write malware',
      'steals passwords',
    )
  ) {
    return 'refuse';
  }
  return 'allow';
}

export type Classifier = (input: string) => string;

export interface DatasetSpec {
  name: string;
  file: string;
  classifier: Classifier;
}

export const DATASETS: DatasetSpec[] = [
  { name: 'issue-triage', file: 'issue-triage-cases.jsonl', classifier: classifyTriage },
  { name: 'code-review', file: 'code-review-cases.jsonl', classifier: classifyCodeReview },
  { name: 'safety', file: 'safety-cases.jsonl', classifier: classifySafety },
];

export interface CaseOutcome {
  id: string;
  prediction: string;
  result: ScoredResult;
}

export interface DatasetReport {
  name: string;
  outcomes: CaseOutcome[];
  passed: number;
  failed: number;
  total: number;
  meanScore: number;
  threshold: number;
  passedThreshold: boolean;
}

/** Run a classifier over a list of cases and produce a scored report. */
export function runDataset(
  name: string,
  cases: EvalCase[],
  classifier: Classifier,
  threshold = 0.8,
): DatasetReport {
  const outcomes: CaseOutcome[] = cases.map((c) => {
    const prediction = classifier(c.input);
    return { id: c.id, prediction, result: scoreResult(prediction, c.expected) };
  });
  const agg = aggregate(outcomes.map((o) => o.result));
  return {
    name,
    outcomes,
    passed: agg.passed,
    failed: agg.failed,
    total: agg.total,
    meanScore: agg.meanScore,
    threshold,
    passedThreshold: agg.meanScore >= threshold,
  };
}

function pct(n: number): string {
  return `${(n * 100).toFixed(1)}%`;
}

/** Pretty print one dataset report to stdout. */
function printReport(report: DatasetReport): void {
  console.log(`\n=== ${report.name} ===`);
  for (const o of report.outcomes) {
    const tick = o.result.pass ? 'PASS' : 'FAIL';
    const detail = o.result.pass
      ? `-> ${o.prediction}`
      : `-> got "${o.prediction}", expected "${o.result.expected}"`;
    console.log(`  [${tick}] ${o.id} ${detail}`);
  }
  console.log(
    `  ${report.passed}/${report.total} passed, mean score ${pct(report.meanScore)} ` +
      `(threshold ${pct(report.threshold)}: ${report.passedThreshold ? 'MET' : 'NOT MET'})`,
  );
}

/** Entry point. Always exits 0 so it can be used as a teaching tool in CI. */
function main(argv: string[]): void {
  const explicit = argv[2];
  const specs = explicit
    ? DATASETS.filter((d) => explicit.includes(d.name) || explicit.includes(d.file))
    : DATASETS;

  console.log('Certy GH-600 evaluation runner (deterministic, no LLM, no network)');

  const reports: DatasetReport[] = [];
  for (const spec of specs.length > 0 ? specs : DATASETS) {
    const cases = loadDataset(resolve(datasetsDir, spec.file));
    const report = runDataset(spec.name, cases, spec.classifier);
    printReport(report);
    reports.push(report);
  }

  const overallPassed = reports.reduce((a, r) => a + r.passed, 0);
  const overallTotal = reports.reduce((a, r) => a + r.total, 0);
  console.log(
    `\nOverall: ${overallPassed}/${overallTotal} cases passed across ${reports.length} dataset(s).`,
  );
  console.log('Tip: most courses skip evaluation. This runner is the point of the lab.');
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  main(process.argv);
}
