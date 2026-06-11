# Labs - Evaluation, Debugging and Iteration

Eight hands on labs for GH-600 domain 4.0. Each builds on the deterministic eval runner
and trace tooling in this repo. Most courses stop at "the model answered"; these labs
make you measure, debug, and improve.

Before you start:

```bash
npm install --no-fund --no-audit
npm test
npm run eval
```

## Lab 1 - Create a dataset

Add three new cases to `evals/datasets/issue-triage-cases.jsonl`. Each line is one JSON
object with `id`, `input`, and `expected`. Pick at least one obvious and one ambiguous
case. Re-run `npm run eval` and note whether the classifier still scores them correctly.

## Lab 2 - Write a rubric

Open `evals/rubrics/triage-rubric.md`. Add a new label or sharpen the signals for an
existing one. A rubric is a contract: if you change it, the dataset and classifier must
agree. Document your change in the rubric file itself.

## Lab 3 - Run an eval

Run `npm run eval`. Read the per case PASS/FAIL lines and the mean score versus the
threshold. Then run a single dataset: `node --import tsx evals/runners/run-eval.ts safety`.
Confirm the runner exits 0 either way (it is a teaching tool, not a gate by itself).

## Lab 4 - Inspect a failed trace

Use the trace reader on `traces/failing-trace.json`:

```bash
node --import tsx -e "import {loadTrace,formatSummary,summariseTrace} from './debugging/trace-reader.ts'; console.log(formatSummary(summariseTrace(loadTrace('traces/failing-trace.json'))))"
```

Identify the first failing step and explain, in one sentence, why later steps also fail.

## Lab 5 - Identify tool misuse

Repeat Lab 4 on `traces/tool-call-trace.json`. Find the tool call with the wrong
argument name. Write down the correct argument name and the guardrail that would have
prevented the cascade into `issueRefund`.

## Lab 6 - Improve a prompt or planner

The deterministic classifiers in `evals/runners/run-eval.ts` stand in for a prompt or
planner. Deliberately weaken `classifyCodeReview` (for example, remove the secret
pattern), run the eval, watch the score drop, then restore it and watch it recover. This
is the feedback loop a real prompt change should sit inside.

## Lab 7 - Compare before and after scores

Record the mean score before your Lab 6 change and after. Capture both numbers. A change
without a before/after score is a guess, not an improvement.

## Lab 8 - Write an iteration report

Append your before/after results to `debugging/iteration-log.md` following the existing
format: one change, one measured result, one observation. That log is the artefact that
proves you iterated with evidence.

## Further reading

- Failure analysis walkthrough: `../debugging/failure-analysis.md`
- Sample report: `../evals/reports/sample-eval-report.md`
- Course content: https://github.com/CertyPro
