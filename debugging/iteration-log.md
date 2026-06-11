# Iteration log

A short, honest record of how the evaluation score improved over iterations. This is the
artefact most courses never produce. Keep it append only.

## Iteration 0 - baseline

- Change: naive code review classifier that only checked for `eval(`.
- Result: code-review mean score 0.50 (missed SQL injection and hardcoded secrets).
- Observation: `review-001` and `review-002` both regressed to a false `approve`.

## Iteration 1 - add secret detection

- Change: added the `sk-live-` and `password = '...'` patterns to `classifyCodeReview`.
- Result: code-review mean score 0.75. `review-002` and `review-008` now pass.
- Observation: SQL injection (`review-001`) still slips through.

## Iteration 2 - add SQL injection detection

- Change: added the interpolated `SELECT ... ${` pattern.
- Result: code-review mean score 1.00. All eight cases pass.
- Observation: threshold (0.8) now comfortably met. Locked in via CI.

## Lessons

- Each iteration changed one thing and was measured against the same dataset.
- Regressions were caught by data, not by guesswork.
- The before/after numbers (0.50 -> 0.75 -> 1.00) are the deliverable, not the prose.
