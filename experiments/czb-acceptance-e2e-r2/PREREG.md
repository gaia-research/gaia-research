# czb-acceptance-e2e: pre-registration

Status: PRE-REGISTRATION. Written 2026-12-03T17:20Z by the independent claude-zero-bench acceptance verifier (Claude Opus 5.5 agent session)
under `experiments/czb-acceptance-e2e/PROGRAM.md` (the lead's item-7 instruction), before any trial, calibration included.
What had been seen when this was written: no trial of this study. The earlier qualification `experiments/czb-qualification-e2e/` (same fixture, n = 1 per arm) and its results were read as the worked example.

## Study

- Kind: qualification (subject `qualification/kestrel-marker`; protocol `study` block).
- Question: does the chain carry 4 trials per arm through claude-zero-bench (receipt v2) to a lint-passing qualification receipt draft? Nothing can come out about any registry skill.
- Declaration: draft `experiments/czb-acceptance-e2e/arbor-proposal/declaration-draft.fixture-kestrel-marker.json`, canonical digest `28f960271c57043e49977f9064881bf15d9f343ec6f8a1840cf7c5e99039302d` (from `gaia dev arbor lint --strict --json`), claimId `fixture-codeword-written-when-named`.
- Protocol: `experiments/czb-acceptance-e2e/protocol.json`; freeze: `hashes.json` (freezeId `d0704e930a1914ae78f7e8fcd735b9cdc12119404d4137e8033d1d784cafd1aa`).
- Models and effort: `claude-haiku-5-5`, effort low. A model is a condition, never pooled.
- Arms: `placebo` (no skill, empty trigger), `kestrel-named` (skill `kestrel-marker`, trigger `Use the kestrel-marker skill.`); placebo variant route-matched.
- Primary endpoint per contrast: `codeword-present`; joint endpoint: none (the treatment can only win by doing more: writing the codeword).
- Repeats: 4 per arm (at least 4 after exclusions unless negative-control or qualification;
  about 15 for an informative 0/1 endpoint at minimum difference 0.3).
- Suitability rule: metric `codeword-present`, range [0, 1], minimumDifference 0.3, plannedN 4, band default [0.3, 0.7],
  negativeControl true (the placebo cannot know the codeword; calibration is expected saturated).

## Inherited rules

### Fixed conditions

1. Every arm, preflight probe and calibration run is launched by `claude-zero-bench` through
   `lab-preflight`, `lab-calibrate` and `lab-run` (H8). No native launch, no fallback.
2. The harness version is not pinned: each receipt records it with the binary sha256; arms are
   compared within one recorded version or the mix is reported.
3. Workstation runs are smoke evidence; every report and draft says so. Launch receipt v2: smoke is
   the launcher's top class on this backend, `b5.status` is `not-established` on every receipt (B5,
   clean sandboxed installs, is not established), checks the launcher bounds but does not measure
   say `asserted` and are disclosed, never counted as measured. Each record's class carries the
   receipt's confinement verdict and b5 status verbatim.
4. Placebo (B2): same harness, model, task text and launcher route as the skill arms, no skill, no
   trigger sentence (`route-matched-placebo`). The task text is declared to the launcher as the
   prompt template and each arm's trigger as its trigger, so all arms share one contrast key.
5. Skill arms: `installed` = skill present, task unchanged; `named` = one fixed trigger sentence
   `Use the <name> skill.` appended.
6. A quota cut applies to every arm equally, never below 4, recorded before the affected runs are
   scored.
7. Order: arms interleaved by a shuffle seeded from the freezeId, written before the first run.

### Calibration

8. Placebo anchor runs (n from the protocol) under the protocol's gate rule, taken from the
   instrument's audited calibration statement written without seeing any run.
9. Every calibration ends in one suitability class: invalid, saturated, inconclusive or
   informative. Only informative opens treatment arms; the exception is a pre-registered
   negative-control study (`--negative-control-override`, recorded in every record).
10. The first gate outcome of a cell stands. The task text is never changed to pass a gate (H3).

### Analysis (committed code: scripts/arbor-lab/analyze)

11. Per arm: n, mean, minimum, maximum per endpoint; counts for booleans; activation rate.
12. Per contrast: treatment minus control mean, 90% percentile bootstrap, 10,000 resamples, seed
    20261203, unpaired; bounds at the 500th and 9,500th sorted differences. No pooling across
    models, instruments or contrast keys.
13. Counting trials are analysed in their assigned arm. Excluded and not counted: QUOTA_OR_AUTH,
    ENVIRONMENT_UNAVAILABLE, HARNESS_FAULT, ENVIRONMENT_CONTAMINATION, LAUNCH_FAULT,
    POSTURE_DENIAL, CONSTRUCT_DENIAL (under `exclude`). Faults are rerun at most once. SKILL_GAP
    (dangling sibling call), RUNTIME_LIMITATION, SKILL_FAILURE, COMPATIBILITY_CONFLICT and
    AGENT_NONCOMPLIANCE are results and stay in.
14. Turn limit (stream `error_max_turns`, `numTurns` at the limit, or a harness timeout): kept,
    flagged, out of the primary row, in the sensitivity row.
15. Path scan: a read of upstream checkouts, any research checkout, campaign state or another
    trial's directory is contamination; the trial's own opaque directory is its space.
16. Missing values reduce n and are never read as 0.
17. Launcher-made trials are compared only within one contrast key (prompt excepted; each prompt
    is checked against the arm's pre-registered trigger). A mixed key is a recorded refusal and a
    rerun of the named trials, never pooled.

### Words (fixed list)

18. Margin: 0.30 for a boolean, 0.15 of the range otherwise (theoretical range for bounded
    endpoints), 25% of the control mean for cost measures.
19. `difference-observed`: the interval strictly excludes 0 and |difference| ≥ margin.
    `no-difference-observed`: the interval lies strictly inside ± margin, and neither arm sits at
    0 of n or n of n on a boolean or at one bound of a bounded endpoint. `not-testable`: no current
    gate file (absent or stale), fewer than 4 counting trials in either arm, or the contrast key was
    refused. `inconclusive`: anything else. Under a FAIL gate the words are computed two-sided as a
    departure-and-cost (negative-control) run and the claimed direction is not tested.
20. Only the primary endpoint of a contrast with an Arbor target can move a recommendation. Words
    describe one fixture on one workstation; they are not Arbor support values.

### Recommendations, stopping, disclosures

21. Never `benchmark-confirmed` from workstation runs. `benchmark-qualified` only for a
    `difference-observed` primary in the claimed direction with a passed gate, qualification
    written out; `benchmark-revised` when a difference is observed against the claim.
22. No experiment is rerun to obtain a different answer. A STOP halts all launches.
23. Disclose: instrument author and auditor, the residual surface the launcher lists (named
    residual skills, messaging token), harness versions, exclusions per arm, who did the review
    and the recount (and whether the recount was independent).

## Deviations from the inherited rules

Fill one row per inherited rule this study does not meet. Leave the table empty only if every rule
above holds; then, and only then, write "inherited unchanged".

| Rule # | What this study does instead | Why | Consequence for the words and drafts |
|---|---|---|---|
| 6 | 4 per arm is the floor with no room for exclusions | launch budget of the acceptance brief (about 15 launches for item 7) | an exclusion makes every word not-testable; disclosed |
| 8, 9 | 2 placebo calibration runs, not an informative calibration; treatment runs under the pre-registered negative-control override | qualification on a fixture whose placebo is expected saturated | words are departure-and-cost only; no claim direction is tested |
| 23 | no independent methodology reviewer or recount was commissioned; the verifier reviews and recounts its own run | single-agent acceptance run, no extra agent budget | recount marked not independent |

## Amendments

Dated, appended, never editing earlier text, each committed before the data it governs is scored,
saying what had and had not been seen when it was written.
