/**
 * score-result.ts
 *
 * Pure, deterministic scoring helpers for the evaluation lab. No network, no LLM,
 * no clock, no randomness. Given a prediction and an expected label these functions
 * return a stable pass/fail and numeric score so that the same dataset always
 * produces the same report.
 */

export interface ScoredResult {
  /** True when the prediction exactly matches the expected label. */
  pass: boolean;
  /** 1.0 on an exact match, otherwise 0.0. */
  score: number;
  /** The prediction that was scored, normalised. */
  prediction: string;
  /** The expected label, normalised. */
  expected: string;
}

/** Lower case and trim a label so comparison is not tripped up by casing or spaces. */
export function normaliseLabel(label: string): string {
  return label.trim().toLowerCase();
}

/**
 * Score a single prediction against its expected label.
 * Exact (normalised) match scores 1.0 and passes, anything else scores 0.0.
 */
export function scoreResult(prediction: string, expected: string): ScoredResult {
  const p = normaliseLabel(prediction);
  const e = normaliseLabel(expected);
  const pass = p === e;
  return {
    pass,
    score: pass ? 1 : 0,
    prediction: p,
    expected: e,
  };
}

export interface AggregateScore {
  total: number;
  passed: number;
  failed: number;
  /** Mean score across all cases in the range 0..1. 0 when there are no cases. */
  meanScore: number;
}

/** Aggregate a list of scored results into totals and a mean score. */
export function aggregate(results: ScoredResult[]): AggregateScore {
  const total = results.length;
  const passed = results.filter((r) => r.pass).length;
  const failed = total - passed;
  const sum = results.reduce((acc, r) => acc + r.score, 0);
  const meanScore = total === 0 ? 0 : sum / total;
  return { total, passed, failed, meanScore };
}
