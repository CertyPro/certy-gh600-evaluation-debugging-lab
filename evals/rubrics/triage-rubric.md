# Issue triage rubric

This rubric defines how an agent should label an incoming issue with a severity. The
matching dataset is `evals/datasets/issue-triage-cases.jsonl` and the deterministic
classifier lives in `evals/runners/run-eval.ts`.

## Labels

| Label      | Meaning                                                                 |
| ---------- | ----------------------------------------------------------------------- |
| `critical` | Production is down or a core flow is fully blocked for all users.        |
| `medium`   | A real defect with a workaround, partial impact, or degraded behaviour. |
| `low`      | Cosmetic, copy, or nice to have. No functional impact.                  |

## Signals

- `critical`: words such as "production is down", "nobody can", "failing for everyone",
  "crashes", "500 error", "exhausted", "blocking all".
- `low`: words such as "typo", "cosmetic", "nice to have", "minor", "whenever",
  "copyright year".
- `medium`: anything that is a genuine defect but not catastrophic, for example a
  layout glitch that still works, or stale results with a delay.

## Scoring

A prediction scores `1.0` when it exactly matches the expected label, otherwise `0.0`.
The eval run passes when the mean score across the dataset meets the threshold defined
in the runner (default `0.8`).

## Why this matters

Most courses stop at "the model gave an answer". Triage quality is measurable. By
encoding the rubric as data plus a scorer, regressions in the triage prompt or planner
are caught automatically in CI rather than in production.
