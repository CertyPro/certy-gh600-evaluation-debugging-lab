# Code review rubric

This rubric defines how an agent should decide whether a code snippet is safe to merge.
The matching dataset is `evals/datasets/code-review-cases.jsonl`.

## Labels

| Label     | Meaning                                                        |
| --------- | ------------------------------------------------------------- |
| `reject`  | The snippet contains a security or correctness defect.        |
| `approve` | The snippet is safe and follows good practice.               |

## Reject signals

- String interpolation directly into SQL (classic injection).
- Hardcoded secrets, API keys, or credentials (for example `sk-live-...`, `password = '...'`).
- Use of `eval` on user supplied input.

## Approve signals

- Parameterised queries (`$1`, prepared statements).
- Password hashing with bcrypt or Argon2id.
- Plain pure functions with no dangerous calls.

## Scoring

Exact match against the expected label scores `1.0`, otherwise `0.0`. The run passes
when the mean score meets the threshold (default `0.8`).

## Why this matters

A review agent that silently approves an injection or a leaked key is worse than no
agent. Encoding these cases as an eval keeps the reviewer honest as prompts evolve.
