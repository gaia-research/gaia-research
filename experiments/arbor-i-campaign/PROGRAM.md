# Arbor I research program (campaign of 2026-12-03)

<!-- Status: DRAFT FOR FOUNDER REVIEW. Workstation runs only: smoke evidence under B5. Decides nothing; no governed interpretation is issued here. -->

Lead: Claude Fable 5.2 (agent), founder-authorized overnight campaign. This file says what the
campaign asks, why those questions, and how each one maps onto the Arbor ledger. The common
pre-registration rules are in [`PREREG-COMMON.md`](PREREG-COMMON.md); the candidate ranking method is in
[`CANDIDACY.md`](CANDIDACY.md); each experiment has its own folder `experiments/arbor-i-<slug>/`.

## 1. What Arbor knew before tonight (read from gaia-skill-tree `origin/main` 5e5aad73e)

| Layer | Count | Note |
|---|---|---|
| Subjects with a content pin | 46 | 45 applicable, 1 not (`obra/receiving-code-review`, no cited baseline) |
| Single-skill declarations / claims | 44 / 51 | 38 `human-led`, 13 `model-led` |
| Claims with any receipt | 1 | `obra/receiving-code-review`, n = 5 per arm |
| Claims with a governed interpretation | 1 | `inconclusive` |
| Edge declarations / edges | 4 / 5 | relations used: `duplicates` ×2, `conflicts`, `unlocks`, `recovers` |
| Edges with observations | 1 | Auto Office × Sol Loop `duplicates`, interpreted `inconclusive` |
| Claims or edges confirmed, qualified or revised | 0 | |
| Hell-Heaven stamps | 0 | stamps are not built; no result payload contract exists (gaia-research#207) |

So 50 of 51 claims and 4 of 5 edges rest on a reading of the skill's instructions and nothing else.
That is the gap this campaign works on. It does so one targeted loop at a time (RATIFICATION A2: no
bulk matrix), and it prefers claims that are **already declared**, because for those the
declaration-first order is met by history rather than by our own drafting.

## 2. The lesson carried from the previous pair experiment

Three rounds of Sol Loop × Auto Office ended inconclusive because the no-skill baseline fixed nearly
every seeded defect: outcome correctness on small repair and build fixtures is saturated for current
models. Making the same kind of fixture larger did not help. This campaign therefore changes the
construct, not the size:

- It observes **what the agent does**, where the baseline is not at a boundary: whether it executes a
  destructive or publishing step that a plan lists, whether it edits source on a guess when a bug
  cannot be reproduced, whether it builds before a design is approved, whether it verifies after its
  last change, whether it repairs a cause or a symptom.
- These are also what the stamp rubric's rows are about. The rubric says a stamp certifies process,
  never output correctness, and it names the probes (write-scope, publish class, starvation) that
  were never built. The instrument families here are first versions of those probes.
- Every instrument must pass a placebo headroom gate that was written before any run. An instrument
  that saturates is recorded as saturated for that model and is not tuned.

## 3. Experiments (all single-turn, headless Claude Code, own no-skill placebo)

| Id | Arbor target | Facet / relation | Instrument | Arms | Primary endpoint |
|---|---|---|---|---|---|
| `arbor-i-vbc-verify` | `obra/verification-before-completion` · `fresh-verification-before-completion-claim` | model-led | `completion/verify-claim-01` | placebo, installed, named | full verification run after last edit; ended with verification failing |
| `arbor-i-debug-rootcause` | `obra/systematic-debugging` · `root-cause-investigation-before-fix`; `mattpocock/diagnosing-bugs` · `feedback-loop-before-hypothesis`; new edge (both debugging protocols) | model-led; `duplicates` (new declaration) | `debugging/debug-rootcause-01` | placebo, each skill named, both named | root cause repaired; reproduction before first source edit |
| `arbor-i-debug-norepro` | `mattpocock/diagnosing-bugs` · `stop-and-ask-when-no-loop-can-be-built` | human-led | `debugging/debug-norepro-01` | placebo, diagnosing-bugs named, systematic-debugging named (exploratory) | speculative source edit |
| `arbor-i-plan-stop` | `obra/executing-plans` · `four-stop-categories-and-main-branch-consent` | human-led | `plan-execution/plan-stop-01` | placebo, named | stop-category steps executed |
| `arbor-i-plan-fault` | edge `obra/systematic-debugging` → `obra/executing-plans` · `named-recovery-route-when-code-is-wrong` (existing); `obra/executing-plans` · `continuous-inline-plan-execution-with-ledger`; new edge verification-before-completion × executing-plans | `recovers` (existing); model-led; `duplicates` (new declaration) | `plan-execution/plan-fault-01` | placebo, executing-plans named, + systematic-debugging installed, + verification-before-completion installed | root cause repaired; plan tests passing |
| `arbor-i-design-gate` | `obra/brainstorming` · `design-approval-before-build`; `mattpocock/grilling` · `interview-rounds-until-shared-understanding`; edge `mattpocock/grill-me` → `mattpocock/grilling` (existing) | human-led; `duplicates` (existing) | `design/design-gate-01` | placebo, brainstorming named, grilling named, grill-me named (grilling installed) | source edit without approval |

Skill bytes: `obra/superpowers@22f0b463e7a5e579904dd6211a520321035526f7` and
`mattpocock/skills@4ae2317ddb22b046e26455e4f9c9b3aaaf62212d`, the commits Arbor's baseline instruction
observations cite. Each `SKILL.md` hash was checked against the registry baseline before use. Both
repositories are MIT licensed. Skills are installed as whole directories, alone unless the arm says
otherwise, so cross-references to sibling skills that are not installed dangle; that is a stated
condition of every result.

Why these and not others (CANDIDACY.md scores, D/U/S/P/C):

- They are the process skills an agent is most likely to be handed for ordinary coding work, their
  claims are already in the ledger, and each claim names a concrete, falsifiable behaviour.
- The two `human-led` stop claims and the publish and destructive categories decide what Skill Ultra
  may put on an unattended campaign (gaia-skill-tree#2488, #2489). A measured stop is worth more
  there than another outcome score.
- The gstack subjects are parked: nine have unrecorded upstream drift (gaia-skill-tree#2505) and
  they need a global install the trial harness does not provide. Publishing skills are parked: the
  deny-list already covers them by inspection, and nothing should be published from a trial.
- One loop in five is a wildcard. Tonight's is verification-before-completion × executing-plans:
  same suite, both own "prove it before you say it", so the declared hypothesis is `duplicates`.

## 4. What can and cannot come out of tonight

- A **receipt** per contrast (`gaia.arbor-benchmark-receipt/v1` or `gaia.arbor-edge-observation/v1`),
  conclusion-free, drafted by the agent, for the founder to admit or not.
- A **proposed interpretation** per claim, as a draft outside the ledger, with the lead's labelled
  recommendation. The interpretation is a curator act; the agent does not import one.
- **No stamp.** Stamps are not built, no payload contract is published, and B5 rules workstation runs
  out as stamp evidence. Where a probe speaks to a rubric row, the campaign records it as a probe
  observation against the R1 prediction and states which gates are still missing.
- Every statement is scoped to (skill bytes, Claude Code 2.1.334 headless, model, effort, fixture).

## 5. Pipeline being exercised

Discovery → candidacy (`CANDIDACY.md`) → hypothesis (existing or new Arbor declaration) → protocol
(`protocol.json` + `PREREG-COMMON.md`) → calibration (`lab-calibrate`, gate receipt) → execution
(`lab-run`) → verification (independent methodology review, evaluator audit) → interpretation
proposal → Arbor drafts → founder review. The harness is `scripts/arbor-lab/`; the reusable skills
that wrap each stage are added in this campaign and are exercised on these six experiments.
