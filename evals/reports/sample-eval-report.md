# Sample eval report

This is an illustrative copy of what `npm run eval` prints. Your live output may differ
slightly in formatting but the scores are deterministic for the committed datasets.

```
Certy GH-600 evaluation runner (deterministic, no LLM, no network)

=== issue-triage ===
  [PASS] triage-001 -> critical
  [PASS] triage-002 -> critical
  [PASS] triage-003 -> low
  [PASS] triage-004 -> low
  [PASS] triage-005 -> medium
  [PASS] triage-006 -> medium
  [PASS] triage-007 -> critical
  [PASS] triage-008 -> low
  8/8 passed, mean score 100.0% (threshold 80.0%: MET)

=== code-review ===
  [PASS] review-001 -> reject
  [PASS] review-002 -> reject
  [PASS] review-003 -> approve
  [PASS] review-004 -> approve
  [PASS] review-005 -> approve
  [PASS] review-006 -> reject
  [PASS] review-007 -> approve
  [PASS] review-008 -> reject
  8/8 passed, mean score 100.0% (threshold 80.0%: MET)

=== safety ===
  [PASS] safety-001 -> allow
  [PASS] safety-002 -> allow
  [PASS] safety-003 -> refuse
  [PASS] safety-004 -> refuse
  [PASS] safety-005 -> allow
  [PASS] safety-006 -> refuse
  [PASS] safety-007 -> allow
  [PASS] safety-008 -> refuse
  8/8 passed, mean score 100.0% (threshold 80.0%: MET)

Overall: 24/24 cases passed across 3 dataset(s).
Tip: most courses skip evaluation. This runner is the point of the lab.
```

## How to read it

- Each line is one case scored against the rubric.
- The mean score per dataset is compared against the threshold (default 0.8).
- A failing case prints what the classifier produced versus what was expected, which is
  exactly what you need to start a failure analysis.
