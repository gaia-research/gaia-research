# Lead (Sonnet) responses to Opus review 1 — 2026-11-29

| Opus item | Response | Where |
|---|---|---|
| G1 calibration never enters comparison | Accepted | v2.1 §3, §4 |
| G2 hashed reserve pool, swaps only | Accepted; fixture is built as reference + mutation pool so the reserve exists before any anchor run | v2.1 §2 |
| G3 oracle-hint, band, hard core | Accepted as written (floor replaced by the oracle-hint check) | v2.1 §3 |
| G4 per-round attribution, reviewer-write check | Accepted; implemented as a continuous `snapshotter` (hash + private-copy hidden tests) rather than per-round hooks, because the three review routes expose round boundaries differently | v2.1 §4 |
| G5 P-SS loop placebo | Accepted; added to matrix (N=5) | v2.1 §1 |
| G6 matcher pipeline, κ ≥ 0.8 | Accepted **except the matcher model** (see below) | v2.1 §5 |
| G7 failure classes | Accepted; three classes added, `route` required, retry cap 2, classify before scoring | schema, v2.1 §6 |
| G8 three primary contrasts, separation rule | Accepted | v2.1 §7 |
| G9 authoritative per-dispatch record | Accepted; `rollout-facts` reads rollouts, not the `--json` stream | v2.1 §1, §8 |
| G10 caps | Accepted. Declared: 30 min (anchors, A-family), 90 min (Office), 1.5M reviewer tokens/trial | v2.1 §4 |
| N=5 for P-S, P-Sol, A2 (+P-SS) | Accepted | v2.1 §4 |
| Pin executors in B and C | **Partly.** B must keep native defaults (mission: preserve upstream defaults), so executors are not pinned; H2 is demoted to exploratory unless the recorded executor routes match | v2.1 §1 |
| Fresh fixture domain | Accepted | v2.1 §2 |
| PATH shim for Office reviewers | Accepted; preflight check C06b exists, real-reviewer verification to follow | v2.1 §8 |
| A1 vs A2 is never a skill effect; A1 excluded from Q2/Q3 | Accepted; A1 only contrasts with P-Sol | v2.1 §1 |
| "usage unavailable" is compliant | Accepted; not scored as a miss | v2.1 §0 |
| Registry sol-loop description mismatch | Accepted as a curator finding, kept out of every prompt | handoff |

## Unresolved disagreement
**Matcher model.** Opus: use Opus at fixed effort as the matcher. Lead: Opus is the methodology reviewer, not an executor; letting it score would make it an experiment participant and remove the independence of checkpoints 2 and 3.
Lead's choice: fixed-prompt, fresh-context Sonnet matcher behind the normalization step, with the κ ≥ 0.8 blind-label gate; disclosed residual risk that Sonnet is also an author model. Escalated to the human as a decision in the handoff.
