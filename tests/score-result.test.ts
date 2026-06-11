import { test } from 'node:test';
import assert from 'node:assert';
import { scoreResult, aggregate, normaliseLabel } from '../evals/runners/score-result.ts';

test('scoreResult: exact match passes with score 1.0', () => {
  const r = scoreResult('critical', 'critical');
  assert.equal(r.pass, true);
  assert.equal(r.score, 1);
});

test('scoreResult: mismatch fails with score 0.0', () => {
  const r = scoreResult('low', 'critical');
  assert.equal(r.pass, false);
  assert.equal(r.score, 0);
});

test('scoreResult: normalises casing and whitespace (edge case)', () => {
  const r = scoreResult('  Critical ', 'critical');
  assert.equal(r.pass, true);
  assert.equal(r.score, 1);
});

test('normaliseLabel lower cases and trims', () => {
  assert.equal(normaliseLabel('  REFUSE  '), 'refuse');
});

test('aggregate: computes totals and mean score', () => {
  const results = [
    scoreResult('a', 'a'),
    scoreResult('b', 'b'),
    scoreResult('x', 'y'),
  ];
  const agg = aggregate(results);
  assert.equal(agg.total, 3);
  assert.equal(agg.passed, 2);
  assert.equal(agg.failed, 1);
  assert.ok(Math.abs(agg.meanScore - 2 / 3) < 1e-9);
});

test('aggregate: empty input is safe (error case)', () => {
  const agg = aggregate([]);
  assert.equal(agg.total, 0);
  assert.equal(agg.meanScore, 0);
});
