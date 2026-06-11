import { test } from 'node:test';
import assert from 'node:assert';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import {
  findFirstFailingStep,
  summariseTrace,
  formatSummary,
  loadTrace,
} from '../debugging/trace-reader.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const tracesDir = resolve(__dirname, '..', 'traces');

test('findFirstFailingStep: locates the first error in the failing trace', () => {
  const trace = loadTrace(resolve(tracesDir, 'failing-trace.json'));
  const step = findFirstFailingStep(trace);
  assert.ok(step, 'expected a failing step');
  assert.equal(step?.index, 1);
  assert.equal(step?.type, 'classify');
  assert.match(step?.error ?? '', /False approve/);
});

test('findFirstFailingStep: returns null for a fully passing trace (happy path)', () => {
  const trace = loadTrace(resolve(tracesDir, 'passing-trace.json'));
  assert.equal(findFirstFailingStep(trace), null);
});

test('summariseTrace: counts steps, errors and tool calls (tool-call trace)', () => {
  const trace = loadTrace(resolve(tracesDir, 'tool-call-trace.json'));
  const summary = summariseTrace(trace);
  assert.equal(summary.totalSteps, 3);
  assert.equal(summary.errorSteps, 2);
  assert.equal(summary.toolCalls, 2);
  assert.equal(summary.firstFailingStep?.index, 1);
  assert.equal(summary.firstFailingStep?.tool, 'getOrder');
});

test('formatSummary: reports no failing step for a passing trace', () => {
  const trace = loadTrace(resolve(tracesDir, 'passing-trace.json'));
  const text = formatSummary(summariseTrace(trace));
  assert.match(text, /First failing step: none/);
});
