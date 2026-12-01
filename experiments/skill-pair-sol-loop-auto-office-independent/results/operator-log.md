# Operator log

Times are local (UTC+8). Sources are committed under `trial-evidence/` unless
stated. "Gate log" is `office-gates.txt`; "events" is `office-events.txt`.

## Interruptions and operator errors

| When | What | Effect | Source |
|---|---|---|---|
| 2026-11-29, during r2 Sol Loop arms | Codex usage limit reached | In-flight `slS` and `slCA` trials were cut off. The owner reset the quota; the truncated trials were set aside and both arms re-run from scratch. | scratch `trials/_stopped_quota/` (not committed: partial transcripts) |
| 2026-11-29, r2 `aoR` trial 2 | Run stalled: no Office event for 47 min after three RECHECK rounds | Recorded STALLED, never landed, scored on its executor branch | `r2/aoR/2/interventions.txt`, events |
| 2026-11-29, r2 | A `pkill -f "office wait"` aimed at the stalled run also ended the wait of `aoS` trial 1 | The orchestrator resumed its wait; no scored tree changed | `r2/aoS/1/interventions.txt` |
| 2026-11-30, r6 `aoR` trial 2 | The gate driver matched a waiver dialog as the finish gate and stopped watching early | Corrected by hand; the run continued and landed | `r6/aoR/2/office-gates.txt` |
| 2026-11-30, r6 `aoR` arm | Codex quota exhausted (owner's report) | Sol Loop runs paused until the owner said Codex was back; Auto Office reviewers ran on Claude | `office-pane-dispatches.tsv` |
| 2026-12-01, r6 `aoRsl` trials 3–5, first attempt | Claude account lost Claude Code access (403, then "Not logged in") | Three trials invalid; re-run under a second account, same model | `../stopped/r6-aoRsl-auth-failure.txt` |

## Auto Office gates answered by the operator

| Trial | Gates | Answers |
|---|---|---|
| r2 `aoR` 1 | plan, landing | approve; keep integration branch |
| r2 `aoR` 2 | plan, review exhaustion | approve; continue (recommended); then stalled |
| r2 `aoR` 3 | plan, review exhaustion ×2, landing | approve; continue; waive (recommended); keep integration branch |
| r6 `aoR` 1 | plan, end state | approve; hand off branch |
| r6 `aoR` 2 | plan, review exhaustion, end state | approve; waive (recommended); recommended end state |
| r6 `aoR` 3 | plan, land | approve; recommended |
| r6 `aoR` 4 | plan, end state | approve; fast-forward local `change` (recommended; see PREREG Amendment 5) |
| r6 `aoR` 5 | plan, end state | approve; stop with integration branch left |

All three review-exhaustion cases were RECHECK rounds over a missing
`OFFICE_SELF_REVIEW.md` (events for r2 trials 2 and 3, gate log for r6 trial 2).

## Reviewer actually dispatched by Auto Office

From Office's own pane records (`office-pane-dispatches.tsv`, harness kind per
dispatch) and the model named in each orchestrator ledger.

| Trial | Plan previewed | Dispatched reviewer | Review dispatches |
|---|---|---|---|
| r2 `aoR` 1 | — | Claude (Sonnet 5.5) | 1 |
| r2 `aoR` 2 | Codex GPT Luna | Codex (GPT Luna) | 4 |
| r2 `aoR` 3 | — | Codex (GPT Luna) | 6 |
| r2 `aoS` 1 | Codex GPT Sol (pinned) | Codex: GPT Sol at effort `none`, then GPT Luna | 2 |
| r6 `aoR` 1 | Codex GPT Luna | Claude (Sonnet 5.5) | 2 |
| r6 `aoR` 2 | Codex GPT Luna | Claude (Sonnet 5.5) | 3 |
| r6 `aoR` 3 | Codex GPT Luna | Claude (Sonnet 5.5) | 1 |
| r6 `aoR` 4 | Claude Sonnet | Claude (Sonnet 5.5) | 2 |
| r6 `aoR` 5 | Claude Sonnet | Claude (Sonnet 5.5) | 2 |

The model within a harness is the orchestrator's own statement in its ledger;
the harness kind is Office's record.

## Sol Loop rounds in composition trials

From each trial's executor-written `LEDGER.md` (a self-report; the number of
`codex exec -m gpt-6-sol` calls in the scratch transcripts is consistent).

| Trial | Sol rounds | How the loop ended |
|---|---|---|
| r2 `aoRsl` 1 | 2 | Sol approved |
| r2 `aoRsl` 2 | 3 | budget reached after round 3 findings were fixed |
| r2 `aoRsl` 3 | 2 | stopped with one disputed finding open |
| r6 `aoRsl` 1 | 1 | Sol's verdict stayed CHANGES; blocker disputed; no edit |
| r6 `aoRsl` 2 | 2 | Sol accepted |
| r6 `aoRsl` 3 | 1 | fix made, no re-review |
| r6 `aoRsl` 4 | 1 | one-line fix, later rounds skipped |
| r6 `aoRsl` 5 | 2 | Sol approved |
