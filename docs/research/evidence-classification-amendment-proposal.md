# Proposal: separating four evidence axes (a proposal to the founder; decides nothing)

Status: **PROPOSAL, DRAFT 2026-11-29.** This document explains and proposes; per `founder/README.md` rule 2 it never decides. It changes no ratified entry. B2–B5 (all INVARIANT) stand exactly as written until the founder acts in a PR that edits `founder/RATIFICATION.md`. Terms below are *proposed distinctions*, not canonical vocabulary, and are not to be promoted automatically into any Arbor graph.

Origin: the first Arbor skill-pair experiment (Sol Loop × Auto Office, PR #346) produced live, real-runtime observations on a configured workstation. Under B5 they are "smoke evidence", which is correct, but one word carried four different questions. This proposal separates them so a live workstation observation is neither inflated into a comparative claim nor discarded.

## Why B5 as written is not enough on its own
B5: *Benchmark arms run on clean sandboxed harness installs. A user-configured local install is native-posture evidence at best; workstation runs are smoke evidence and must say so.*
It conflates (1) whether a real runtime ran, (2) how clean the environment was, (3) how strong the experimental design was, and (4) how far a claim may go. Consequences seen in practice: a functional fact ("the skill activates natively in Codex and obtains a separate Sol child") is true on a workstation and useful to Arbor, yet carries the same label as a weak comparison; and a clean sandbox does not repair a saturated fixture (all three fixtures used so far let the no-skill baseline fix every seeded defect).

## The four axes (proposed)

| Axis | Values | Question it answers |
|---|---|---|
| **Execution authenticity** | `simulated` · `live-real-runtime` | Did the real harness and the real model route run, or was something stood in? |
| **Environment integrity** | `clean-isolated` · `partially-isolated` · `native-configured` · `contaminated-or-unknown` | What else could have influenced the run? `clean-isolated` is the ratified B5 standard. Partial isolation names its leaks (e.g. shared skill directories, a child process that did not inherit the scoped config). |
| **Experimental strength** | `functional-observation` · `exploratory-comparison` · `repeated-controlled-comparison` · `independently-reproduced` | How strong is the design? `repeated-controlled` requires an own-placebo (B2) that passed a headroom check, repeats (B3), recorded negatives (B4), and fixtures hashed before any run. |
| **Claim support** | `unsupported` · `inconclusive` · `qualified` · `supported-under-stated-conditions` | How far may the resulting statement go? Always scoped to a (skill, runtime, route) tuple, never to a skill alone. |

## What each combination may support (proposed)

| Use | Minimum axes |
|---|---|
| **Functional receipt** (an existence fact: "activates on route X", "obtains a separate child", "child inherits workspace-write") | `live-real-runtime` + integrity any **except** `contaminated-or-unknown` + `functional-observation`. Limitation text attached. |
| **Comparative statement** (arm vs arm, with the three required qualifiers: conditions, uncertainty, what was not tested) | `live-real-runtime` + at least `partially-isolated` with leaks named + `repeated-controlled-comparison`. Claim support at most `qualified`. |
| **Input to a governed Arbor interpretation** (curator act; Arbor remains the only owner of the verdict) | everything above, plus a passed pre-registered headroom gate. `supported-under-stated-conditions` requires `clean-isolated` + `independently-reproduced`. |
| **Anything with `contaminated-or-unknown`** | none beyond a labelled observation. |

A live workstation run therefore stays a real empirical observation with its limitations attached (the user's wish), but cannot by itself reach `supported`. A clean sandbox is necessary for the top of the ladder, not sufficient for it.

## Implications for B2–B4 (no change proposed to their text)
- **B2 (own-placebo).** Add by reading, not by amendment: the placebo is only a valid anchor if the fixture leaves it headroom (a pre-registered ceiling and floor). A saturated placebo makes the comparison *inconclusive*, and that is a recordable result.
- **B3 (repeats).** Repeats of one fixture are not independent samples of defects; pooling defect×rep into one interval is pseudo-replication. Per-defect tables and a pre-registered separation rule are the honest summary at small N.
- **B4 (negatives).** Failure attribution (ten diagnostic classes; `harness_fault` is only one) is the recording discipline B4 asks for: a skill gap or compatibility conflict is a first-class negative, an infrastructure fault is not.
- **B5.** Unchanged pending your decision. The smallest change that fits this proposal would keep B5's first sentence for headline benchmarks and replace "workstation runs are smoke evidence" with "workstation runs are `live-real-runtime` at most `native-configured` or `partially-isolated`, and carry the axis labels". That is a founder choice; this PR does not make it.

## Open questions for the founder (not for an agent to answer)
1. Do you want four axes, or fewer (e.g. merge authenticity into integrity)?
2. Should `supported-under-stated-conditions` require independent reproduction, or is a pre-registered clean-isolated repeat enough?
3. Where do these labels live (a research doc, a receipt field in `gaia-skill-tree`, neither)? This proposal adds no Arbor schema field.
4. Is a RFC issue in `gaia-research` the right vehicle (founder/README rule 5), or a PR editing `RATIFICATION.md`?

Prepared with the experiment evidence in `scripts/arbor-pair-bench/` and reviewed by an independent methodology reviewer (review text and unresolved disagreements are in the handoff).
