/**
 * trace-reader.ts
 *
 * Pure helpers for inspecting agent traces. No I/O is required to use these: callers
 * pass in a parsed trace object, which keeps the functions deterministic and trivially
 * testable. A small `loadTrace` convenience that reads from disk is also provided for
 * use in the labs.
 */

import { readFileSync } from 'node:fs';

export type StepStatus = 'ok' | 'error';

export interface TraceStep {
  index: number;
  type: string;
  summary: string;
  status: StepStatus;
  tool?: string;
  error?: string;
}

export interface AgentTrace {
  traceId: string;
  task: string;
  outcome: 'success' | 'failure';
  steps: TraceStep[];
}

export interface TraceSummary {
  traceId: string;
  task: string;
  outcome: 'success' | 'failure';
  totalSteps: number;
  okSteps: number;
  errorSteps: number;
  toolCalls: number;
  /** The first step whose status is 'error', or null when every step is ok. */
  firstFailingStep: TraceStep | null;
}

/** Find the first step in a trace that failed, or null if none failed. */
export function findFirstFailingStep(trace: AgentTrace): TraceStep | null {
  for (const step of trace.steps) {
    if (step.status === 'error') {
      return step;
    }
  }
  return null;
}

/** Produce a compact, deterministic summary of a trace. */
export function summariseTrace(trace: AgentTrace): TraceSummary {
  const totalSteps = trace.steps.length;
  const errorSteps = trace.steps.filter((s) => s.status === 'error').length;
  const toolCalls = trace.steps.filter((s) => s.type === 'tool_call').length;
  return {
    traceId: trace.traceId,
    task: trace.task,
    outcome: trace.outcome,
    totalSteps,
    okSteps: totalSteps - errorSteps,
    errorSteps,
    toolCalls,
    firstFailingStep: findFirstFailingStep(trace),
  };
}

/** Render a human readable, single block summary string. */
export function formatSummary(summary: TraceSummary): string {
  const lines = [
    `Trace ${summary.traceId}: ${summary.outcome.toUpperCase()}`,
    `Task: ${summary.task}`,
    `Steps: ${summary.totalSteps} total, ${summary.okSteps} ok, ${summary.errorSteps} error, ${summary.toolCalls} tool call(s)`,
  ];
  if (summary.firstFailingStep) {
    const f = summary.firstFailingStep;
    lines.push(
      `First failing step: #${f.index} (${f.type}) - ${f.error ?? f.summary}`,
    );
  } else {
    lines.push('First failing step: none');
  }
  return lines.join('\n');
}

/** Convenience loader used by the labs. Reads and parses a trace JSON file. */
export function loadTrace(path: string): AgentTrace {
  return JSON.parse(readFileSync(path, 'utf8')) as AgentTrace;
}
