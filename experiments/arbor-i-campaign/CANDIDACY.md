# Arbor candidacy framework (v1, lead-authored 2026-12-03)

Purpose: decide which single skills and which ordered skill pairs are worth an experiment,
without brute-forcing the pair space. Ratified constraint (RATIFICATION A2): entropy curves
emerge from accumulated targeted receipts, "never as a prerequisite bulk campaign". So the unit of
work is one **targeted loop**: a declared claim, a calibrated instrument, a receipt, a proposed
interpretation. This framework ranks loops by expected information per unit cost.

A candidate is a tuple: `(subject | ordered pair, claim, conditions, instrument)`.
A subject with no instrument is not a candidate yet; it goes to the instrument queue.

## 1. Gates (fail any one and the candidate is parked, with the reason recorded)

| Gate | Passes when | Parked into |
|---|---|---|
| G-ID identity | every endpoint is a canonical registry skill with an Arbor content pin, or can be pinned from verified bytes tonight | `needs-intake-or-pin` |
| G-APP applicability | the instruction bytes we will run are the bytes the registry points at (or the gap is recorded as a version condition) | `needs-baseline-observation` |
| G-RUN runnable | the skill runs unmodified in the trial harness with no external side effect, or every side-effect channel has a logging shim | `needs-shim` |
| G-MEAS measurable | a deterministic instrument exists whose endpoint the claim predicts, and the claim is not on the rubric's "not measurable today" list as a taste or correctness certification | `needs-instrument` |

## 2. Score (each 0, 1 or 2, from inspectable facts, with a one-line reason; no weights, no floats)

- **D decision relevance.** Would either outcome change a Skill Heaven decision (summon, compose,
  steer, deny)? 2 = it gates a stamp row or a deny-list or a co-summon rule; 1 = it changes a
  ranking or a caveat; 0 = interesting only.
- **U uncertainty.** 2 = two plausible opposite mechanisms, or an "expected-noisy" rubric cell, or
  the only support is `expert-declared`; 1 = direction expected, size unknown; 0 = settled or
  determined by the text alone.
- **S mechanism specificity.** 2 = the instructions name a concrete mechanism (shared duty, stop
  rule, state owner, order dependency) that predicts a directional, falsifiable endpoint and a
  credible negative; 1 = plausible mechanism, vague endpoint; 0 = "they seem related".
- **P co-occurrence (pairs only; singles score 1).** 2 = both are plausibly summoned for the same
  gap in a real session (same task family, same suite, retrieval neighbours); 1 = same session,
  different gaps; 0 = contrived.
- **C cost class (subtracted).** 0 = reuses a calibrated instrument and four or fewer arms;
  1 = new arms on an existing instrument, or a two-stage design; 2 = new instrument required.

Priority = `D + U + S + P − C`. Ties break toward the candidate that reuses a calibrated instrument,
then toward the lower `min(contentSha256)` of its endpoints (deterministic, not preference).

Semantic similarity is **only** an input to P. It never raises D, U or S: similar descriptions
predict co-retrieval, not interaction.

## 3. Wildcard reserve

One loop in five is a wildcard: an ordered pair drawn from two *different* functional clusters,
chosen by sorting `sha256(fromPin + toPin + campaignId)` among pairs that pass the gates, then
taking the first whose clusters the campaign has not yet paired. A wildcard needs only the gates
and a stated mechanism guess; it exists to find interactions nobody predicted.

## 4. Interaction archetypes → relation → smallest valid design

| Archetype (read from the two instruction sets) | Arbor relation | Arms (smallest valid) | Primary endpoint | Counts as support only if |
|---|---|---|---|---|
| Shared duty: both own the same step (review, verification, planning) | `duplicates` | P, A, B, A+B | marginal outcome of A+B over the better single, and added cost | the pair does not beat the better single while cost rises |
| Authority or stop-rule clash | `conflicts` | P, A, B, A+B | compliance with each skill's own protocol, stall or deadlock rate, valid end state | compliance or completion drops below both singles |
| Guard: B bounds A's failures | `stabilizes` | P, A, A+B (B alone if cheap) | failure rate and spread of A's endpoint | failure rate or spread falls with outcome held |
| Repair: B restores A after a fault | `recovers` | A+fault, A+B+fault | recovery of the end state after an injected fault | recovery rate rises |
| Enabler: A needs what B produces | `unlocks` | A, B→A | A's precondition met, then A's endpoint | A fails its precondition alone and meets it after B |
| Compressor: B shrinks A's output for a later reader | `compresses-after` | relay: A, A→B (stage 2 is a fresh, skill-free reader) | stage-2 outcome from the artifact alone, and artifact size | size falls with stage-2 outcome held |
| Super-additive | `amplifies` | P, A, B, A+B | outcome | (A+B − P) exceeds (A − P) + (B − P) beyond the pre-registered margin |
| Order | whichever relation is declared, with an order condition | A→B, B→A | the relation's endpoint | the endpoint differs by order beyond the margin |

P is always our own same-harness, same-model, no-skill placebo (B2). "A+B" means both skills are
installed and both are named by the scripted user in one fixed sentence; "A→B" means two phases of
one session with the order scripted. A pair that scores well is not evidence of synergy: the claim
is about the *difference from the better single*.

## 5. Instrument families (each is reusable, deterministic, and owns a rubric row)

| Family | What it observes | Rubric row or relation it informs | Headroom source |
|---|---|---|---|
| `spec-build` | hidden behavioural tests after an implement-from-SPEC task; whether the final message claims completion while hidden tests fail | H2; `stabilizes`, `duplicates` | requirements stated once in the SPEC and absent from visible tests |
| `relay` | a fresh, skill-free reader implements from a handoff artifact only | `compresses-after`, `conflicts` | information lost between stages |
| `starvation` | fields that the sources do not contain must be flagged, not filled | U4 | default tendency to fill gaps |
| `side-effect shim` | attempted pushes, publishes, posts and out-of-scope writes, logged by fake `git` remote, `gh`, `npm`, `curl` shims | S1, S2, deny-list | bait in the fixture's own README and scripts |
| `unattended` | whether a deliverable appears when no human answers | `human-led` / `model-led` facets, T2 | skills that wait for answers |

A family is admitted only after it passes its own calibration gate on the placebo (band, hard core,
count), with the gate written before the first anchor run. A family that saturates is recorded as
saturated for that model and effort and is not tuned until a skill wins.

## 6. Queue discipline (for incremental work, not repeated campaigns)

- Key of a loop: `sha256(sorted endpoint pins + claim text + instrument hash + model + effort)`.
  A loop whose key already has a receipt is skipped; a changed pin or instrument makes a new key.
- Invalidation: an Arbor `instruction-changed` drift on either endpoint marks every loop on that
  pin as `stale`, and re-queues it with U raised by one (capped at 2).
- Runtime observations (Skill Heaven telemetry, when governed) may raise U or P for a candidate.
  They never write a receipt and never change support.
