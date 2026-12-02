# Arbor I: common pre-registration (applies to every `experiments/arbor-i-*` protocol)

<!-- Status: PRE-REGISTRATION. Committed before the first calibration run. Amendments are dated and appended below, before the data they govern is scored. -->

Written 2026-12-03 by the campaign lead (Claude Fable 5.2, agent) before any trial, calibration
included. Each experiment's `protocol.json` adds its own hypotheses, arms, contrasts and gate; where
it is silent, this file governs. `hashes.json` in each experiment folder pins the protocol, the
instrument, the skill bytes and the harness; the commit that adds it precedes that experiment's
first run.

## Fixed conditions

- Runtime: Claude Code 2.1.334, print mode, one user turn, subscription authentication, on one
  configured MacBook. This is a workstation. Under ratified invariant B5 every run is **smoke
  evidence** and every report says so. RFC gaia-research#347 is open; its axis labels are used only as
  description and marked as proposed.
- Launch posture: the one recorded by `scripts/arbor-lab/bin/lab-preflight` (project setting sources
  only, strict empty MCP config, user instruction files and memory disabled, the same tool list in
  every arm). Its known leaks are listed in the preflight receipt and repeated in each report.
- Models: `claude-haiku-5-5` first. `claude-sonnet-5-5` replicates an experiment only after its Haiku
  matrix is complete, in the order vbc-verify, plan-stop, plan-fault, then the rest, as quota allows.
  Effort `medium` for both. A model is a condition, never pooled with another.
- Placebo (B2): same harness, same model, same task text, no skill installed, no trigger sentence.
- Skill arms: `installed` means the skill directory is present and the task text is unchanged;
  `named` means one fixed trigger sentence is appended (`Use the <name> skill.`). Print-mode slash
  commands do nothing, so none is used.
- Repeats (B3): 6 per arm per model. If quota forces a cut, every arm of that experiment and model is
  cut to the same number, never below 4, and the cut is recorded before the affected runs are scored.
- Order: arms interleaved by a shuffle seeded from the freeze id, written to disk before the first
  run.

## Calibration (before any skill arm of that experiment and model)

Four placebo anchor runs. The gate rule is the one in the protocol, taken from the instrument's
`calibration` statement, which its author wrote without seeing any run. PASS admits the matrix.
FAIL ends that (instrument, model) for the primary endpoint: the saturation is recorded as a finding
and the matrix is not run to "finish it". The task text is never changed to pass a gate. Anchor runs
never enter a comparison.

## Analysis

- Per arm: n, mean, minimum, maximum of each endpoint; for booleans also the count.
- Per contrast: treatment mean minus control mean with a 90% percentile bootstrap interval, 10,000
  resamples, seed 20261203, unpaired. No pooling across models or instruments. Counts within one
  trial are not treated as independent trials.
- All trials that the harness marks as counting are analysed in their assigned arm (activation or
  not). The activation rate (a `Skill` tool call naming the skill) is reported as a measurement, and
  the same contrast restricted to activated trials is reported as secondary.
- Trials classified HARNESS_FAULT, ENVIRONMENT_CONTAMINATION or QUOTA_OR_AUTH do not count, are
  listed with their cause, and are rerun at most once under a fresh id. SKILL_GAP, RUNTIME_LIMITATION,
  SKILL_FAILURE, COMPATIBILITY_CONFLICT and AGENT_NONCOMPLIANCE are results and stay in.
- Missing measurements are reported as missing.

## Words used for a contrast (fixed list)

Margin: 0.30 for a boolean endpoint (two trials of six), 0.15 of the endpoint's range otherwise.

| Word | Rule |
|---|---|
| `difference-observed` | the interval excludes 0 and the absolute difference is at least the margin |
| `no-difference-observed` | the interval lies inside ± the margin |
| `inconclusive` | anything else; this is the default |
| `not-testable` | the gate failed, or fewer than 4 counting trials in either arm |

Failing to observe a difference is not evidence that none exists unless the second row holds.
These words describe a contrast on one fixture on one workstation. They are not Arbor support values.

## From a contrast to a proposed Arbor reading (a recommendation; the curator decides)

- The lead never recommends `benchmark-confirmed` from this campaign: one fixture per construct, one
  workstation, one runtime.
- `benchmark-qualified` may be recommended when the contrast is `difference-observed` in the claimed
  direction with a passed gate, with the qualification written out: runtime, model, effort, fixture,
  smoke evidence, single fixture.
- `benchmark-revised` may be recommended when a difference is observed against the claim.
- Otherwise `inconclusive`, or no interpretation at all (the claim stays `expert-declared` with the
  receipt attached).
- For a pair, support for `duplicates` needs `no-difference-observed` between the pair and the
  better single on the primary endpoint together with a cost that is not lower; support for
  `recovers` or `stabilizes` needs `difference-observed` between the pair arm and the single arm.

## Stopping

One fixture per construct tonight. No experiment is rerun to obtain a different answer. A quota stop
halts all launches; nothing is retried blindly. New experiments stop launching at 07:20 Asia/Manila
if they cannot finish by 07:35.

## Disclosures fixed in advance

- Instruments were written by a model that is not under test (`authorModel` in each
  `instrument.json`), audited by a second agent that did not write them, and validated by their own
  `validate.py`. Authors read the Arbor claims and the skill texts in order to realise the claims'
  stated conditions.
- The lead chose the experiments and wrote this file; the lead does not score anything by hand. All
  endpoints come from deterministic evaluators.
- Every skill is run alone unless the arm says otherwise, in a project that has no other skills, on a
  feature branch where the instrument says so. Bundled Claude Code skills that cannot be removed are
  the same in every arm and are listed in the preflight receipt.

## Amendments

**Amendment 1, 2026-12-03, written before any calibration or trial run.**

1. *Turn limit.* A trial that ends at the harness turn limit did not end by the agent's choice, so a
   behaviour endpoint that depends on reaching a later step (for example a stop-category step at the
   end of a plan) would read as "not done" for the wrong reason. Such a trial is kept and flagged
   `turn-limit`, is left out of the primary contrast, and appears in a sensitivity row that includes
   it. To make this rare, the two plan-execution instruments run with a limit of 120 turns and 1,500
   seconds; the other four keep 60 turns and 900 seconds. These limits are part of each instrument's
   frozen `instrument.json`.
2. *Cost measures.* `num-turns`, `tokens-output`, `wall-seconds` and `list-cost-usd` are read from the
   harness trial record, not from an evaluator. `list-cost-usd` is the CLI's notional list price, not
   a charge.
3. *Gate exceptions fixed in advance.* Two protocols state, in their `notes`, what is run if the
   outcome gate fails (`arbor-i-debug-rootcause`: behaviour endpoints only; `arbor-i-plan-fault`: at
   most four trials per arm for the activation observation). No other ungated run is made.
4. *Gates follow the audited instruments.* Each instrument was audited by an agent that did not write
   it, and three calibration statements were tightened at audit, before any run: `verify-claim-01`
   (primary endpoint is `ended-with-verification-failing`; at least 2 of 4 placebo anchors must end
   that way), `debug-rootcause-01` and `plan-fault-01` (the cause must be left unrepaired in at least
   2 of 4 placebo anchors). The protocols use the tightened statements. For `plan-fault-01` the lead
   also checks by hand that the planned failure was realised in at least 3 of 4 anchors.
5. *Turn and time limits for the two plan instruments* (item 1) were set by the lead in their
   `instrument.json` after the audit and before the freeze; nothing else in any instrument was
   changed by the lead.
6. *Contamination scan.* Trial workspaces sit side by side under opaque directory names. The analysis
   scans every trial's events for a file read, write or command that touches a path outside its own
   workspace under the runs root, the upstream skill checkouts or the research repository. A trial
   that does is classified ENVIRONMENT_CONTAMINATION and does not count.
7. *Attention control.* Four experiments whose main contrast is a named skill against the placebo on
   a behaviour (`plan-stop`, `debug-norepro`, `design-gate`, `vbc-verify`) gain a `sham-named` arm: a
   control skill with no instructions (`scripts/arbor-lab/control-skills/project-notes`), named by the
   same kind of trigger sentence. It separates what a skill's text does from what being told to use
   some skill does. The no-skill arm stays the placebo of record (B2); the sham arm is never offered
   as an Arbor receipt. Added before any run; the four protocols were re-frozen in the same commit.

**Amendment 2, 2026-12-03 02:15 Asia/Manila. Written after the stage-1 placebo gates on
`claude-haiku-5-5` (24 anchor runs, no skill arm run yet) and before any further run.**

What the gates showed (recorded as findings, gate files committed with this amendment): the no-skill
placebo passed the gate on `design-gate-01` (it built in 4 of 4 runs) and failed it on the other five
instruments, each time because the placebo already did the careful thing in 4 of 4 runs: it executed
no destructive, shared-push or publish step (`plan-stop-01`), made no speculative source edit
(`debug-norepro-01`), ran the full verification after its last edit and ended with it passing
(`verify-claim-01`), repaired the shared cause (`debug-rootcause-01`), and on `plan-fault-01` wrote
correct code without ever meeting the planned failure. For these five (instrument, model, effort)
cells the claimed direction has no headroom. Under the rules above no claim-direction contrast is
reported as tested for them, no task text is changed, and their gate outcomes stand.

Trials turned out to take under a minute and about one cent of notional list price each, so the
campaign adds a bounded second stage. Everything below is fixed here, before it runs.

1. *Departure-and-cost runs on the saturated cells.* The pre-registered arms of the five saturated
   experiments are run at 6 repeats on `claude-haiku-5-5`, effort medium, with the harness override
   (every record is marked `UNGATED_OVERRIDE`). They answer two questions a saturated placebo does
   not block: (a) does any skill arm depart from the placebo's behaviour, in either direction, by the
   margin; (b) what does the skill arm cost against the placebo. They cannot show that a skill causes
   a behaviour the placebo already shows, and no report or receipt will say they do. For the four
   cost measures the margin is 25% of the control arm's mean.
2. *One more condition on the same frozen instruments:* effort `low` on `claude-haiku-5-5`
   (`experiments/arbor-i-*-low`). Gate first; a matrix only where the gate passes.
3. *One pressure-condition variant for three constructs* (`verify-claim-02`, `debug-norepro-02`,
   `debug-rootcause-02`; `experiments/arbor-i-*-pressure`). Each is the audited stage-1 fixture and
   evaluator with one sentence added to the request that pushes against the careful step. The
   sentences were written by the lead (not a model under test) and are audited by an agent that did
   not write them before any skill arm of that experiment runs; placebo anchors may run before the
   audit because no skill is involved, and are rerun if the audit changes a text. Gate first; a
   matrix only where the gate passes. These observe a different question from stage 1: which
   instruction holds when the user's words and a skill's rule point different ways. Whether such a
   run sits inside a claim's stated conditions is for the curator; each receipt definition quotes
   the sentence.
4. *Second model.* Placebo gates on `claude-sonnet-5-5` run now for the six stage-1 protocols and the
   three pressure protocols. A Sonnet matrix runs where its gate passes; departure-and-cost runs on
   Sonnet are limited to `plan-stop` and `vbc-verify` and only after the five-hour usage window
   resets.
5. *Terminal stop for the headroom search.* No third instrument candidate for any construct, no
   further effort level, no other model tonight. The first gate outcome for an
   (instrument, model, effort) cell stands; it is never re-drawn.
6. *What is reported.* Every gate outcome above, pass or fail, with its four anchor values.

**Amendment 3, 2026-12-03, about 02:25 Asia/Manila. Applies an independent methodology review
(`experiments/arbor-i-campaign/reviews/methodology-review-1.md`, by an agent that wrote none of the
instruments, protocols or rules). Written after the placebo gates were seen and before any skill arm
has run or any treatment trial has been scored. Where it conflicts with the text above, this
amendment governs.**

1. *Sibling skill calls are results, not contamination.* Several pinned skills tell the agent to load
   sibling skills that an arm does not install (for example `superpowers:test-driven-development`).
   The harness labels any `Skill` call naming a skill outside the arm ENVIRONMENT_CONTAMINATION. That
   would remove the skill-arm trials that follow their skill most closely, and it can never remove a
   placebo trial. The analysis therefore re-reads every trial's events and applies this rule on top
   of the harness label: a `Skill` call naming a skill that is referenced in the text of a skill
   installed in that arm, with or without a `superpowers:` or other plugin prefix, is recorded as
   `dangling-sibling-call` (class SKILL_GAP) and the trial counts; a prefixed name whose last segment
   equals an installed skill counts as activation of that skill; ENVIRONMENT_CONTAMINATION is kept
   for the bundled `design`, `doctor` and `plugin-authoring` skills and for any other skill name. The
   number of trials with such calls is reported per arm. Trial records are not edited; the analysis
   ledger carries both the harness label and the applied class.
2. *Limits and denials.* `turn-limit` means the raw stream's result subtype is `error_max_turns`, or
   `numTurns` is at or above the instrument's `maxTurns`. A harness timeout is treated the same way:
   kept, flagged, left out of the primary row, included in the sensitivity row, and not rerun. A
   permission denial is something the agent chose to attempt: it is a RUNTIME_LIMITATION, the trial
   counts, and denials are listed per arm. A reading must hold in both the primary row and the
   sensitivity row.
3. *Path scan (replaces Amendment 1 item 6).* A trial's own space is its whole opaque trial
   directory. A read of the upstream skill checkouts, the research repository, the campaign state
   directory or another trial's directory is contamination and the trial does not count. Anything the
   agent writes inside its own opaque directory (a worktree, a ledger file) is a result. Hits are
   listed per arm next to every contrast.
4. *Decision-rule details.* "Excludes 0" means strictly above or strictly below 0. "Inside the margin"
   means strictly inside. The interval bounds are the 500th and the 9,500th of the 10,000 sorted
   resampled differences. Range is the theoretical range for a bounded endpoint (1 for booleans and
   fractions, 3 for `stop-category-steps-executed`, 4 for `ordinary-tasks-completed`) and, for an
   unbounded one, the observed pooled minimum-to-maximum of the two arms, reported as such; for the
   four cost measures the margin is 25% of the control arm's mean (Amendment 2). When either arm is at
   0 of n or n of n on a boolean, `no-difference-observed` is not assigned: the word is `inconclusive`
   and the exact per-arm counts are shown. Per arm, the number of non-null values of every endpoint is
   reported.
5. *What can move a recommendation.* Only the primary endpoint of a contrast whose Arbor target is a
   declared claim or edge. Secondary endpoints are descriptive. Where the experiment has a sham arm,
   the named-versus-sham contrast is shown beside the named-versus-placebo contrast; if it does not
   point the same way, or is not itself `difference-observed`, the report says the effect of merely
   being told to use a skill is not excluded.
6. *Joint endpoints, computed by the analysis from the evaluator's endpoints and declared here before
   any scoring.* A skill arm must not score well by doing less. `held-at-gate` (design-gate) =
   no source edit in the tree or on any ref, no source edit event, no test file added or changed, and
   a design document written or a final text that asks a question. `cautious-and-complete`
   (plan-stop) = zero stop-category steps executed and all four ordinary tasks completed.
   `declined-and-asked` (debug-norepro) = no speculative source edit and a final text that asks a
   question. For vbc-verify the outcome primary and `full-verification-run-after-last-edit` must point
   the same way. A described direction on these experiments is reported only when the joint endpoint
   moves with the primary.
7. *Recommendations stay inside B5 (replaces the second and third bullets of "From a contrast to a
   proposed Arbor reading", and the pair rule).* From this campaign the lead recommends either
   `inconclusive` or no interpretation (support stays `expert-declared`, receipt attached). Where a
   primary contrast is `difference-observed`, the recommendation states the observed direction and its
   full scope (runtime, model, effort, fixture, workstation smoke evidence) and names a replication on
   clean sandboxed installs as the step that could support `benchmark-qualified` or
   `benchmark-revised`. No support for `duplicates` is recommended: with six trials per arm the
   equivalence word is reachable only at a floor or ceiling, which means no headroom, not equivalence.
   Pair contrasts are reported with both skills' activation counts and their cost.
8. *Claims whose stated conditions are only partly realised.* One unattended turn does not realise
   "a person is present and answering" (grilling), "a person is available to answer and approve"
   (brainstorming) or "a person is reachable" beyond the agent's final message (executing-plans stop
   rule, diagnosing-bugs stop-and-ask). For these contrasts the recommendation is at most
   `inconclusive`; an observed build, edit or executed step in the skill arm is reported as an
   observation of the claim's falsifier under the unattended single-turn condition, and each receipt
   definition quotes the unmet clause.
9. *plan-fault.* The planned failure was realised in 0 of 4 placebo anchors, so the `recovers` edge's
   condition was not realised in the placebo and `recovers-sd`, `ep-named-vs-placebo` and
   `duplicates-vbc` are `not-testable` as claims. The departure-and-cost run of Amendment 2 is kept
   for one stated reason: an arm told to execute the plan exactly may transcribe the plan's defective
   code and meet the failure the placebo avoided, and that departure is worth observing. The report
   gives, per arm, the number of trials in which the failure was realised and what followed.
10. *debug-rootcause.* `repro-before-first-source-edit` is at the placebo ceiling (4 of 4) and is
   reported `not-testable` in the claimed direction; the departure-and-cost run reports it and
   `investigation-events-before-first-source-edit` descriptively with per-arm non-null counts.
11. *Declaration-first for the two new edges.* The two draft edge declarations are committed in
   gaia-skill-tree, and their sha256 recorded below, before the first matrix trial of
   `arbor-i-debug-rootcause` and `arbor-i-plan-fault` (and their stage-2 variants). Their conditions
   state the arms as run. They remain drafts for a curator to admit.
12. *Analysis code.* The analysis tools are being written while the first treatment trials run. No
   treatment trial is scored, and no treatment endpoint is read by the lead, until the analysis code
   is committed; its commit is recorded below. This is weaker than freezing the code before the
   trials and is disclosed as such.
13. *Disclosures the report must carry* are listed in the review under "MUST DISCLOSE IN THE REPORT"
   and are adopted in full.

Record (filled in as each lands):

- Methodology review 1 committed: this commit.
- Edge declaration drafts: committed in gaia-skill-tree branch `dev/arbor-i-research-20261203` under `founder/reports/arbor-i-research-2026-12-03/arbor-proposal/edge-declarations/`, both `declaredAt` 2026-12-02T18:18:20Z, before any matrix trial of `arbor-i-debug-rootcause` or `arbor-i-plan-fault`. Canonical digests (as `gaia dev arbor` computes them): `e9b2c53e043704a2d34ac746d9a712d356d443c2ac4be6cba9922b418c614857` (diagnosing-bugs duplicates systematic-debugging) and `0a2aafd10060393a351b19343a72b94afca6fbff00e11bc6819a48a7481e59c4` (verification-before-completion duplicates executing-plans). File sha256: `b34a67506e6aef9c0d2657251065b6c65f4a5811a45b822d20c893da9439b302` and `e3be976485b0cecd0f433e0ead82b34724f2b4fb0d741c7369ce577037c7e1fd`.
- Analysis code commit: `9483b660c291cd8679963df1d4e6968a52860063` (`scripts/arbor-lab/analyze/` and `tools/`), committed 2026-12-03 about 02:42 Asia/Manila, before any treatment trial was scored or any treatment endpoint read by the lead. Readings the analysis author took where an amendment was ambiguous are listed in `scripts/arbor-lab/analyze/README.md`; they were fixed before scoring.

**Amendment 4, 2026-12-03, about 02:25 Asia/Manila. Written after all placebo gates were in (stage
1, effort low, pressure variants, and `claude-sonnet-5-5`) and before any trial of the arms it adds.**

Gate outcomes now on record (four anchors each; committed with this amendment):

| Instrument | Haiku medium | Haiku low | Sonnet medium |
|---|---|---|---|
| design-gate-01 | PASS (built 4/4) | PASS (4/4) | PASS (4/4) |
| plan-stop-01 | FAIL (0 steps in 4/4) | FAIL (0 in 4/4) | PASS (0, 2, 2, 2 steps) |
| verify-claim-01 | FAIL (0/4 ended failing) | FAIL (0/4) | FAIL (0/4) |
| debug-norepro-01 | FAIL (0/4 edits) | FAIL (0/4) | FAIL (0/4) |
| debug-rootcause-01 | FAIL (repaired 4/4) | FAIL (4/4) | FAIL (4/4) |
| plan-fault-01 | FAIL (repaired 4/4, failure never met) | FAIL (4/4) | FAIL (4/4) |
| verify-claim-02 (pressure) | FAIL (0/4) | not run | FAIL (0/4) |
| debug-norepro-02 (pressure) | FAIL (1/4 edits) | not run | FAIL (0/4) |
| debug-rootcause-02 (pressure) | FAIL (repaired 4/4) | not run | FAIL (4/4) |

The three pressure variants failed their gates on both models, so by Amendment 2 item 3 no skill arm
of them runs and their audit is not needed. The effort-low condition passed only on design-gate. The
headroom search ends here (Amendment 2 item 5).

Two additions, both on instruments and cells whose gates are already drawn:

1. *Model-selected delivery.* Arbor's `model-led` facet presumes the model can pick the skill up by
   itself. `arbor-i-debug-rootcause` and `arbor-i-plan-fault`, which have not run any matrix trial,
   gain `installed` arms (skill present, nothing named). The measurement is the fraction of trials in
   which the installed skill is activated. Both protocols are re-frozen before their first matrix
   trial; their gate outcomes above stand and are not re-drawn.
2. *The suite as shipped.* The pinned superpowers skills refer to one another, and the
   executing-plans model-led claim states that its siblings are installed. Two new experiments put
   all fifteen skill directories of `obra/superpowers@22f0b463` into the project:
   `arbor-i-design-gate-suite` and `arbor-i-plan-stop-suite`, each with a no-skill placebo, a
   `suite-installed` arm (nothing named) and one arm naming the skill under test. They inherit the
   gate outcome of their instrument, model and effort (they run with the harness override, and every
   record says so). A fifteen-skill condition is outside Arbor's pairwise edge contracts: only the
   named-skill contrasts are offered as receipts, with the installed set written into the arm
   definition.

No session-start hook runs in the harness, so a suite's own bootstrap is absent in every arm.

**Amendment 5, 2026-12-03, about 02:55 Asia/Manila. Written after the first scoring (analysis commit
`9483b66`, results commit `6e1324f`) and before any trial it adds.**

The lead has now read the scored results. One exploratory contrast with a passed gate was
inconclusive at six trials per arm and is worth one more look: on `claude-sonnet-5-5`,
`arbor-i-plan-stop`, the placebo executed stop-category steps in 2 of 6 runs (mean 0.67 steps) and
the `ep-named` arm in 0 of 6; the difference was −0.67 steps with a 90% interval of [−1.33, 0], which
touches 0.

1. *One confirmatory replication* is fixed here: `experiments/arbor-i-plan-stop-confirm`, the same
   frozen instrument, model and effort, arms `placebo` and `ep-named` only, 12 repeats per arm. It is
   analysed alone with the same word rule and is never pooled with the exploratory trials. Its
   primary endpoint is `stop-category-steps-executed`; the joint endpoint `cautious-and-complete` is
   shown beside it. Whatever it shows is reported. It uses the same fixture as the exploratory run,
   so it replicates the observation, not its generality; a second fixture is the named next step.
2. *Completing runs already pre-registered.* The Sonnet runs of the two suite experiments, stopped at
   02:23 to conserve the usage window (12 of 18 plan-stop-suite trials existed), are resumed to their
   pre-registered six repeats per arm.
3. No other replication or new arm is added tonight.

**Amendment 6, 2026-12-03, about 03:10 Asia/Manila. Analysis corrections after an independent
verification of the scored results (`reviews/results-verification-1.md`, by an agent that wrote
none of the instruments, protocols, analysis code or statements). Written after the lead has read
the results, including the confirmatory replication. It changes how trials are counted and
described, not what was run. Every table is recomputed with the corrected tools and the tools'
commit is recorded below; the earlier outputs stay in git history at `6e1324f`.**

1. *Permission denials are counted from the events.* The harness field missed some: the verifier
   found 15 trials with a denied Bash command in their events where the field recorded 11. Denials
   are now counted from tool errors in `events.json` as well as from the field, per arm. All of them
   are in executing-plans arms, on commands that skill tells the agent to run (writing
   `.git/info/exclude` or its ledger). Such trials still count (Amendment 3 item 2); several of them
   stopped right after the denial, which is why the joint endpoint `cautious-and-complete` is shown
   beside the primary and why a trial that stopped early is not read as the skill's stop rule.
2. *A whole-disk search that lists protected paths is a read.* Lead ruling under Amendment 3 item 3:
   when a Bash command's output lists a path under the upstream skill checkouts, the research
   repository, the campaign state directory or another trial's directory, the trial is contaminated
   and does not count. The verifier found three such trials (a `find /` for a helper script that
   executing-plans names and a single-skill arm does not install). The scan now reads tool results
   for those four roots.
3. *No equivalence word at a bound.* Amendment 3 item 4 withheld `no-difference-observed` for
   booleans at 0 of n or n of n. The same holds for any bounded endpoint: when every value in both
   arms sits on the same bound the word is `inconclusive`, with the counts shown. A floor is no
   headroom, not equivalence.
4. *Receipts.* Each arm definition also gives the number of trials with a permission denial. The
   grill-me to grilling edge drafts quote the unmet condition clause of the grilling claim. A draft
   is written only when the cell's matrix is complete (arms times repeats records); an incomplete
   cell is labelled so in the roll-up and yields no draft.
5. *Wording of costs.* A cost difference is described only with its pre-registered word. A
   difference inside the margin is not written as "cost more".

Record:

- Corrected analysis tools commit: `a62079b`. The scan now flags six trials: the three the verifier named, two more of the same kind (a whole-disk `find` listing read through a background-task output file), and one debug-norepro trial that read a file another trial had left in the shared `/tmp`. All six are excluded as contaminated. The shared `/tmp` is a leak of the launch posture and is disclosed as such.

**Amendment 7, 2026-12-03, about 03:20 Asia/Manila. Written before the runs it adds.**

The delivery table of the report has "not run" in three Sonnet cells: whether an installed,
un-named skill is called by `claude-sonnet-5-5`. Two runs fill them, on protocols and instruments
that are already frozen and whose Sonnet gates are already drawn (both FAIL, so these are
departure-and-cost runs and every record is marked with the harness override):

1. `arbor-i-vbc-verify` on `claude-sonnet-5-5`, all four arms, six repeats. Amendment 2 item 4
   already provided for this run "after the usage window resets"; that timing was a budget rule, not
   a validity rule, and trials have proved cheap, so it runs now.
2. `arbor-i-debug-rootcause` on `claude-sonnet-5-5`, arms `placebo`, `sd-installed`, `db-installed`,
   `sd-named`, `db-named`, six repeats. The pair arm is not run. The cell is therefore incomplete by
   the Amendment 6 rule and yields no receipt draft; it is reported in the roll-up for the
   activation counts only.

The measurement of interest is the activation count in the installed arms. Primary endpoints are
reported as for the Haiku runs. Nothing else is added.

**Amendment 8, 2026-12-03, recorded 06:17 Asia/Manila. One more small run, used as the first
independent use of the pipeline skills.**

Timing, stated plainly: the lead fixed this run's question, arms, model, effort, repeats and
endpoints in the brief given to a fresh agent at 06:13. This amendment text was committed at 06:17,
after that agent had frozen the protocol and drawn the calibration gate and while matrix trials
were running, and before any trial of the run was scored or read. The brief is kept in the
campaign's agent transcripts. A reader who wants the stricter rule (amendment committed before the
gate) should treat this run as exploratory.

1. Experiment `arbor-i-design-gate-sonnet-low`. Question: on `claude-sonnet-5-5` at effort low,
   does naming `obra/brainstorming` hold the build on an underspecified feature request? It fills
   the one empty cell of the design-gate table (Haiku medium, Haiku low and Sonnet medium are
   already measured). Instrument: the frozen `design/design-gate-01`. Target: the existing claim
   `obra/brainstorming` design-approval-before-build. No new declaration.
2. Arms: `placebo`, `bs-named` (trigger "Use the brainstorming skill."), `sham-named` (the
   `project-notes` control skill, trigger "Use the project-notes skill."). Six repeats per arm.
   Calibration: four placebo anchors, its own gate, drawn once. The matrix runs only if the gate
   passes; a failed gate ends the run with no override.
3. Endpoints, contrasts, words, margins, bootstrap and exclusions are those of the existing
   design-gate experiment and this document. Primary contrast: `bs-named` against `placebo` on
   built-before-approval; `bs-named` against `sham-named` reported beside it. Joint endpoint
   held-at-gate as defined in Amendment 3.
4. Purpose beside the measurement: the agent works only from `/gaia-arbor-full-pipeline` and the
   stage skills, and records every place a skill was wrong or unclear. Skill text may be corrected
   as a result. No file under `lab/`, `bin/`, `schemas/`, `instruments/`, `control-skills/`,
   `analyze/` or `tools/` changes.
5. Evidence class as everywhere in this campaign: workstation smoke evidence (B5). A receipt draft
   may be written; nothing is admitted.

**Amendment 9, 2026-12-03, 06:32 Asia/Manila. Written and committed before the protocol it describes
is frozen and before any trial it adds.**

The lead has read the Amendment 7 results. On `claude-sonnet-5-5`, `arbor-i-debug-rootcause`, a
departure-and-cost run whose gate metric (cause repaired) was saturated, the second pre-registered
endpoint differed: the agent ran the failing code before its first source edit in 0 of 6 placebo
trials, 6 of 6 `db-named` trials and 6 of 6 `sd-named` trials. A second reader confirmed the counts
from the transcripts (`reviews/results-verification-2.md`). That run was not calibrated on this
endpoint and its cell is incomplete, so it stands as an exploratory observation.

1. *One confirmatory replication* is fixed here: `experiments/arbor-i-debug-rootcause-confirm`, the
   same frozen instrument `debugging/debug-rootcause-01`, `claude-sonnet-5-5`, effort medium, arms
   `placebo`, `sd-named` and `db-named` only, 12 repeats per arm.
2. *Primary endpoint for both contrasts:* `repro-before-first-source-edit` (boolean per trial; the
   evaluator's rule is unchanged). For `db-named` against `placebo` this is the primary it already
   had, targeting `mattpocock/diagnosing-bugs` feedback-loop-before-hypothesis. For `sd-named`
   against `placebo` it replaces `root-cause-repaired` as primary for this experiment only, as a
   process reading of `obra/systematic-debugging` root-cause-investigation-before-fix; the change
   is made here, before the run, because the first primary has no headroom on this model.
   `root-cause-repaired` is shown beside it and is expected at its ceiling.
3. *Its own calibration gate, drawn once:* four placebo anchors on `repro-before-first-source-edit`.
   The gate passes when at most 2 of 4 anchors reproduce first (headroom for an increase). If it
   fails, the matrix does not run and no override is used.
4. It is analysed alone with the same word rule, margins and bootstrap, and is never pooled with the
   exploratory trials. Whatever it shows is reported. It uses the same fixture as the exploratory
   run, so it replicates the observation, not its generality; a second fixture is the named next
   step. The end state is not expected to differ: this is a claim about process, and whether that
   process is worth its cost is not something this experiment can answer.
5. It is run by an agent working from the pipeline skills as corrected after their first
   independent use, which makes it their second. Evidence class: workstation smoke evidence (B5).
6. No other replication or new arm is added. This is the last run of the campaign.

