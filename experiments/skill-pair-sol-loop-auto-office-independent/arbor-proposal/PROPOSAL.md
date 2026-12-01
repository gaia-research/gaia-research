# Arbor proposal — scoped update to the existing pair tracking

For: gaia-skill-tree issue #2564 and draft PR #2565. This directory holds the
staged copies; this repository imports, pins and interprets nothing. On the
founder's instruction the records were then admitted in gaia-skill-tree (see
the status paragraph below).

## What is offered

Two `gaia.arbor-edge-observation/v1` drafts against the existing draft
declaration `arbor-pair.sol-loop-x-auto-office.v1`, claim
`sol-loop-after-office-review-overlaps` (relation `duplicates`):

| File | Stage | Control → treatment (seeded defects repaired, mean fraction) |
|---|---|---|
| `edge-observation-r2-office-alone-vs-office-then-sol-loop.json` | exploratory | 0.50 → 0.50 (3 vs 3; one shared seed) |
| `edge-observation-r6-office-alone-vs-office-then-sol-loop.json` | confirmation, held out | 0.75 → 0.80 (5 pairs; one pair gained one defect) |

The JSON files here are the exact inputs that were imported.

Status, 2026-12-01: on the founder's instruction these were carried into
gaia-skill-tree pull request 2589 together with the declaration (digest
`dc13f6b5…59e9`) and a governed interpretation recording the founder's ruling
(support `inconclusive`, digest `c1ac3c98…2836`). Imported digests: r2
`67b13b72…cd3a`, r6 `0597b8fe…a308`. The `observedAt` values in an earlier
commit of these drafts were written as if the workstation clock were UTC-8; it
is UTC+8, and they were corrected to the trials' real end times before import.
An independent pre-merge review then led to one more revision of both drafts
(a misleading r2 measurement removed, the waived r6 control run stated); the
digests above are the final ones.

## What the curator should know before reading them

1. **The claim's stated falsifier occurred once.** The declaration says the
   `duplicates` claim is falsified if Sol Loop fixes a spec-required defect
   that Office's approved lane left. That happened in 1 of 8 composition
   trials (r6 pair 3). The other 7 added nothing. Suggested handling, for the
   declaration's authors to decide: reword the claim as a tendency with a
   rate, or keep the wording and record it as contradicted in one instance.
2. **Version mismatch.** The declaration's basis cites Auto Office `68f4278`;
   these observations ran the registry pin `da6aa9a` (runtime 3.4.0).
3. **External adapter.** Sol Loop reached GPT Sol in Claude Code through a
   custom subagent written for this benchmark. Neither skill ships it.
4. **No observation is offered for the `conflicts` claim.** The one
   Sol-pinned Office reviewer trial was mixed (effort `none`, then a fallback
   to GPT Luna) and does not test the claim.
5. **Evidence class.** Workstation smoke evidence (B5), subscription accounts,
   n = 3 and n = 5. The research-side verdict for the pair is INCONCLUSIVE.

## Four axes, kept apart (labels from RFC #347, which is not ratified)

| Axis | r2 observation | r6 observation |
|---|---|---|
| Execution authenticity | live, real runtimes | live, real runtimes |
| Environmental integrity | partially isolated: clean sessions for single-skill arms; Office-dispatched agents under the operator's account | same, plus a Claude account change for pairs 3–5 |
| Experimental strength | exploratory comparison | repeated controlled comparison, paired, pre-registered; not independently reproduced |
| Claim support | inconclusive | inconclusive (difference +0.05, 90% CI [0.00, +0.15], margin 0.15) |

## Compatibility facts that could become Arbor conditions

| Fact | Owner of the gap |
|---|---|
| The two skills compose only one after the other; no integration exists where Office runs Sol Loop as its review stage | neither skill claims it |
| Sol Loop in Claude Code needs a user-supplied Sol route | documented by Sol Loop |
| Office's Sol reviewer pin did not hold a pure Sol reviewer across rounds at the pinned version | Auto Office reviewer routing |
| Office's hook installer ignores `CLAUDE_CONFIG_DIR` | Auto Office installer |

## Yggdrasil

No challenge is prepared. No verified finding here contradicts a curated
superiority claim for either skill; the findings are about compatibility and
additivity, which belong to Arbor. No registry change or rank adjustment is proposed.
