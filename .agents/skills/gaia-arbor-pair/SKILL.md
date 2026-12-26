---
name: gaia-arbor-pair
description: >-
  Pair and suite designs for the Arbor research pipeline: the arms for each interaction archetype,
  composition rules (both skills installed; which one is named; order arms only when order is the
  hypothesis), what a pair contrast may and may not support at small n (no duplicates support from
  floor or ceiling equivalence), declaration-first for a new edge, and why an N-skill suite sits
  outside the pairwise edge contracts. Runs with the same lab-run commands as a single skill,
  through the canonical launcher claude-zero-bench, only on an informative fixture.
  Use for "test these two skills together", "design the pair arms", "run the suite condition".
---

# gaia-arbor-pair

Stage 6 of `gaia-arbor-full-pipeline` for pairs and suites, plus the design rules stage 4 needs for
them. Sources: CANDIDACY section 4 (archetypes and smallest designs), the pair runbook with its
round-two addendum (`content/reports/arbor-pair-bench/skill-pair-runbook.md`), Arbor I Amendment 3
items 7 and 11 and Amendment 4 item 2. Running and scoring use the commands in
`gaia-arbor-benchmark`; this skill adds only what differs.

Every arm is launched by `claude-zero-bench` (H8). arbor-lab maps protocol arms to launcher kinds:
no skills is `route-matched-placebo` (the curated route with an empty `heaven-set`; the doorless
floor `placebo` only when the arm declares `placeboVariant: doorless-floor-of-record` for a
product-level contrast), the project-notes sham is `sham-skill`, one skill `single-skill`, two
`skill-pair`, more `suite`. Both skills of a pair are admitted to the same session as
`heaven-set:<name>`. Every arm of a pair study then shares one route and one launcher contrast key
(the prompt is declared as the task template plus each arm's trigger, so the key holds the
template); the analysis refuses a contrast whose trials span more than one key. Treatment arms run only when the calibration class is `informative`
(`gaia-arbor-calibrate`); a pair designed on a saturated fixture runs only as a pre-registered
negative-control study (`lab-run --negative-control-override "<reason>"`).

## When to use

- The queue row is an ordered pair or a suite, or a single-skill experiment adds a pair arm.

## Inputs

- The ordered pair `(from, to)` with pins, the archetype and relation from `gaia-arbor-hypothesize`,
  and the instrument.

## Preconditions

- An edge declaration covers the pair: an admitted one (`gaia dev arbor status --subject <id>`), or
  a draft committed with its sha256 recorded in a dated amendment **before the first matrix trial
  of the experiment**, single arms included (they decide the "better single"; Amendment 3 item 11).
- Both skills pass the candidacy gates on their own.

## Steps

1. **Pick arms from the archetype** (CANDIDACY section 4). P is always the same-harness no-skill
   placebo (B2), route-matched (`placeboVariant: route-matched`, the default):

   | Relation | Smallest valid arms | Primary endpoint |
   |---|---|---|
   | `duplicates` | P, A, B, A+B | A+B against the better single, plus added cost |
   | `conflicts` | P, A, B, A+B | each skill's own protocol compliance; stall rate; valid end state |
   | `stabilizes` | P, A, A+B (B alone if cheap) | failure rate and spread of A's endpoint |
   | `recovers` | A+fault, A+B+fault | recovery of the end state after the injected fault |
   | `unlocks` | A, B→A | A's precondition, then A's endpoint |
   | `compresses-after` | relay: A, A→B, stage 2 a fresh skill-free reader | stage-2 outcome from the artifact alone; artifact size |
   | `amplifies` | P, A, B, A+B | outcome beyond the additive sum by the margin |

2. **Compose the pair arm.** "A+B" means both skill directories are installed and the trigger names
   both in one fixed sentence, or names exactly the one the protocol says (state which in the arm
   definition). An `<skill>-installed` arm names nothing and measures whether the model picks the
   skill up. Every arm installs only what it lists; cross-references to absent siblings dangle, and
   that is a stated condition of the result.
3. **Order arms only when order is the hypothesis.** "A→B" is two scripted phases of one session.
   The harness today runs one user turn (`user-script.json` is reserved, not implemented), so a
   two-phase order design needs a harness change first; do not fake it with one prompt that lists
   both phases unless the protocol says that is the condition.
4. **Measure both activations.** Report, per pair arm, the activation count of each skill (a
   `Skill` call naming it) and the cost measures. A pair where neither skill activates says nothing
   about their interaction.
5. **Run and score** as in `gaia-arbor-benchmark` steps 1 to 7. The pair's controls (the single
   arms) are not gated by the placebo gate; a passed gate does not guarantee headroom in them, and
   the report says so.

### What a pair contrast may and may not support

- A pair that scores well is not evidence of synergy. The claim is about the difference from the
  better single (higher observed primary mean; on a tie, both singles).
- **No `duplicates` support from this design at small n.** With six trials per arm, the
  equivalence word is reachable only at 0 of n or n of n, which means no headroom, not equivalence
  (Amendment 3 item 7, review finding 4). The recommendation is `inconclusive`, and the report
  states what a future design needs: the better single `difference-observed` against placebo, both
  activations reported, and enough trials to reach `no-difference-observed` away from the floor and
  ceiling.
- `recovers` and `stabilizes` need `difference-observed` between the pair arm and the single arm in
  the claimed direction, and only where the condition was realised (a recovery claim whose fault
  never occurred in the placebo is `not-testable`; Amendment 3 item 9).
- Every pair recommendation stays inside B5 and the rules of `gaia-arbor-stamp`.

### Suites (N skills)

An arm that installs a whole suite (Amendment 4 item 2: all fifteen `obra/superpowers` skill
directories) observes the suite as shipped. It is outside Arbor's pairwise edge contracts: no edge
observation is drafted from it. Only a named-skill contrast inside the suite condition may be
offered as a single-skill receipt, with the installed set written into the arm definition. The
suite's own bootstrap (a session-start hook) does not run in the harness; say so.

## Outputs

As `gaia-arbor-benchmark`, plus the activation counts per skill per pair arm in the analysis
summary, and, for a new edge, the committed draft and its sha256 in the amendment record.

## Failure states

- **The edge draft is not committed when the first matrix trial is due.** Do not launch. Commit it
  (the lead) and record the sha256 first; otherwise the arms are exploratory and disclosed as such.
- **A sibling `Skill` call appears in a pair arm.** A call to a skill referenced in an installed
  skill's text is a `dangling-sibling-call` (SKILL_GAP) and counts (Amendment 3 item 1); a call to
  any other skill is contamination.
- **One skill disables model invocation** (for example `disable-model-invocation`). Its installed
  arm is not expected to activate it; report what the named arm does, and say that the two arms
  differ in more than the trigger when their installed sets differ.

## Authority and hard stops

H1 to H8 of `gaia-arbor-full-pipeline`. An edge interpretation is a curator act (H5); the pair
runbook section 9 maps each artifact to its contract and owner.

## Ownership

gaia-research owns pair and suite designs and runs; gaia-skill-tree owns edge declarations and
observations once admitted.

## Next stage

`gaia-arbor-verify`.
