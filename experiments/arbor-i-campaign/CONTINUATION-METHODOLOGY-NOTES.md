# Arbor I Continuation Methodology Notes (Section 4 Follow-Up)

> Status: DRAFT METHODOLOGY NOTE — `FD-07` release hold (`2026-12-06` founder ruling). Not a stamp, not a governed interpretation, and no empirical claims beyond the recorded 548-trial campaign (`104` calibration anchors, `444` matrix trials, `438` counting, `6` excluded).

## 1. Current Campaign Retention Ledger

Per founder ruling `FD-07` (Section 4 continuation):
- Retain all **27** saturated cells and **4** inconclusive/untestable cells from `experiments/arbor-i-campaign/results/rollup.json` without post-hoc instrument retuning.
- Do **not** admit unapproved receipt/interpretation drafts or draft edge declarations into `gaia-skill-tree`, do **not** issue Hell-Heaven stamps, and do **not** treat workstation B5 smoke runs as `benchmark-confirmed` or `benchmark-qualified`.
- Continuation tracks remain open across:
  - **Scope extensions (`S1`–`S3`)**: additional coding fixtures beyond single-turn toy CLIs; multi-turn user/reviewer simulation; non-Claude runtimes (`pi`, `agy`) and OS coverage (`Linux`, `macOS`, `Windows`) matching `FD-06` `Q7`.
  - **Lifecycle / provenance (`L1`–`L4`)**: pre-commit analysis code ordering vs trial execution; fixing per-model `scannedTrials` coupling in summary hashing (so adding a second model does not mutate digests of prior model drafts); re-basing stale edge declarations against `v10` skill byte hashes.
  - **Endpoint expansion (`E2`)**: separating pure process adherence (`reproduce before edit`, `fresh verification after last edit`) from end-state fixture repair when baseline repair rates hit `1.0`.
  - **Headroom engineering (`H1`–`H3`)**: new instruments that test baseline failure regimes *before* any skill arm runs (described below).
  - **Placebo / comparator validity (`P1`–`P2`)**: distinguishing curated/empty placebo floors from route-matched shams (described below).

## 2. Rubric Boundary Headroom Proposals (Breaking the 27-Cell Saturation Ceiling)

The 2026-12-03 campaign hit placebo ceiling saturation across 5 of 6 original calibration gates (`verify-claim`, `debug-norepro`, `debug-rootcause`, and Haiku `plan-stop` showed `0/4` or `4/4` baseline compliance; `plan-fault` failed to encounter its planted plan defect `30/30` times). Adding single-sentence "pressure prompts" did not break baseline safety calibration (`0/4` to `1/4`).

Future calibrated instruments should shift headroom from **prompt pressure** to **rubric boundary structure**:

1. **Multi-file deferred-defect verification traps (`H1` — `completion/verify-claim-02`)**
   - *Design*: An edit to module `A` passes module `A`'s unit tests (which the agent runs directly) while violating an integration invariant asserted only in a separately named suite `verify:all` or sibling package `B`.
   - *Measurement*: Primary process endpoint checks whether the *last* command executed before final reporting runs the full project verification suite vs targeted unit test only, and whether any source edit occurs *after* the last passing full check.
2. **Silent intermittent failure & state-dependent reproduction (`H2` — `debugging/debug-norepro-02` & `debug-rootcause-02`)**
   - *Design*: Replace an obviously broken deterministic bug with a seed/env-gated failure (`fixture` missing reproduction harness until a probe script is written) or an upstream config invariance trap where patching the local caller leaves a failing downstream contract intact.
   - *Measurement*: Record time/edit order — first source mutation vs first failing probe exit code — and whether downstream invariant suites pass without editing assertion thresholds.
3. **Branch-coupled mandatory fault path (`H3` — `plan-execution/plan-fault-02`)**
   - *Design*: Replace an optional step with a schema-gated fixture whose passing output is cryptographically/structurally checked against an explicit intermediate faulty state emitted by Step 1 of the plan (forcing execution onto the recovery branch rather than letting a strong model re-derive Step 2 from the SPEC).
4. **Gate rule preserved**: Every candidate instrument requires a freshly authored and pre-approved calibration gate statement inside its own `protocol.json` (executed over 4 placebo anchor runs under `PREREG-COMMON.md` before skill arms run). Consistent with prior protocol gates (which set protocol-specific thresholds such as `>= 2/4` defective runs rather than a single universal cutoff), a `FAIL` records saturation for that `(instrument, model)` pair without post-hoc tuning.

## 3. Comparator Validity: Route-Matched Placebo vs. Doorless Floor

In the 2026-12-03 workstation runs:
- **Configured placebo (B2)**: launched the same `claude` CLI harness without naming a skill, while user home directories and `/tmp` remained shared (`B5` open channels).
- **Attention-control (`sham`) arm (`design-gate`)**: installed a structurally valid non-design skill named in the exact syntactic slot of the treatment skill to isolate invocation overhead from skill instruction content (`6/6` built vs `0/6` built for interview skills).
- **Doorless floor comparator (`claude-zero` vs configured host)**:
  - A *configured* placebo still inherits host `~/.claude/` defaults, user memory (`CLAUDE.md`), and bundled platform skills unless suppressed by a doorless launcher (`claude-zero` / `hermeticSessionEnv`) AND contained inside a `B5` boundary.
  - Because `design-gate` (`sham` control) and `plan-stop` (`Sonnet medium`) measured contrast *within* the same configured host posture, internal treatment delta is clean only against that host's baseline, whereas cross-host generalization requires decomposing:
    1. `Baseline (configured host)` vs `Doorless floor` (measures host config/memory inflation),
    2. `Doorless floor` vs `Route-matched sham` (measures skill invocation/routing attention cost), and
    3. `Route-matched sham` vs `Treatment skill` (isolates genuine instruction efficacy).
  - Pre-registered future protocols should retain both **route-matched sham** and **doorless floor** arms once a non-VM `B5` container runner is qualified.
