# Arbor proposal — scoped update to the existing pair tracking

For: gaia-skill-tree issue #2564 and draft PR #2565. Nothing here is imported,
pinned, stamped or interpreted. These are staged drafts for the curator.

## What is offered

Two `gaia.arbor-edge-observation/v1` drafts against the existing draft
declaration `arbor-pair.sol-loop-x-auto-office.v1`, claim
`sol-loop-after-office-review-overlaps` (relation `duplicates`):

| File | Stage | Control → treatment (seeded defects repaired, mean fraction) |
|---|---|---|
| `edge-observation-r2-office-alone-vs-office-then-sol-loop.json` | exploratory | 0.50 → 0.50 (3 vs 3; one shared seed) |
| `edge-observation-r6-office-alone-vs-office-then-sol-loop.json` | confirmation, held out | 0.75 → 0.80 (5 pairs; one pair gained one defect) |

`gaia dev arbor check` (read-only) accepts both records up to its declaration
lookup and then stops with "references missing declaration dc13f6b5…": the
declaration is itself an unadmitted draft in PR #2565. No throwaway store was
built and nothing was imported, so checks that run after that lookup are unverified.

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
