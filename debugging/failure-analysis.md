# Failure analysis

A worked example of reading a trace, finding the failing step, and forming a hypothesis.
The traces referenced here live in `traces/`.

## 1. failing-trace.json - a false approve

Running the trace reader over `traces/failing-trace.json` reports the first failing step
as step `#1` (a `classify` step) with the error:

> False approve: hardcoded secret was not flagged.

### Root cause

The classifier did not recognise the `sk-live-` secret pattern, so it labelled the
snippet `approve`. Step `#2` then faithfully propagated the wrong label. The bug is in
step `#1`, not step `#2`. Always fix the earliest failing step first; later errors are
often just downstream symptoms.

### Fix

Add a secret detector to the review rubric and classifier (see
`classifyCodeReview` in `evals/runners/run-eval.ts`, which already matches `sk-live-`).
Then add `review-002` to the dataset so the regression is pinned in CI.

## 2. tool-call-trace.json - tool misuse and cascade

The first failing step is `#1`, a `tool_call` to `getOrder`:

> Tool misuse: unknown argument 'orderId'; the schema expects 'order_id'.

### Root cause

The agent guessed the argument name instead of reading the tool schema. Step `#2`
then called `issueRefund` with the null order returned by the failed lookup, a
cascading failure. The single root cause is the argument mismatch in step `#1`.

### Fix

- Validate tool arguments against the declared schema before calling.
- Stop the plan when a tool call fails rather than feeding a null result forward.

## Method

1. Summarise the trace and read the `firstFailingStep`.
2. Decide whether later errors are independent or cascades from the first.
3. Form one hypothesis, make the smallest change, and add a regression case.
4. Re-run `npm run eval` and confirm the score moved in the right direction.
