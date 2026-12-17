# <study or campaign>: pre-registration

> **TEMPLATE: FILL BEFORE COMMIT.** Replace every `<<EXP>>` with this experiment's directory name
> (for example `czb-acceptance-e2e`) and every other `<...>` with its value, then delete this box.
> Check before committing: `grep -n '<<EXP>>' PREREG.md` must print nothing.

<!-- Template (gaia-arbor-experiment-plan, E2E finding F9). Copy to experiments/<<EXP>>/PREREG.md (or
experiments/<campaign>/PREREG-COMMON.md for a campaign), replace every <...>, delete nothing in
"Inherited rules" (strike a rule only through the deviations table), and commit it with protocol.json
and hashes.json before the first calibration run. Source of the inherited rules:
experiments/arbor-i-campaign/PREREG-COMMON.md with Amendments 1 to 9 folded in, updated for the
claude-zero-bench launcher (2026-12-03). -->

Status: PRE-REGISTRATION. Written <UTC date and time> by <who: lead agent and model, or person>
under <authorization: brief, ruling, or PROGRAM.md path>, before any trial, calibration included.
What had been seen when this was written: <nothing / gate files only / ...>.

## Study

- Kind: <research | qualification (subject qualification/<fixture>; protocol `study` block)>.
  A qualification study also states: its launches seal into the study-local ledger
  `experiments/<<EXP>>/ledger/receipts.jsonl` (set by arbor-lab, committed with the records;
  never the operator's default ledger); calibration n 2; it is exempt from the loop-key skip; a
  fixture where the skill is necessary is saturated by design, so `negativeControl` is true; and,
  in a one-agent run with no separate reviewer, the methodology review is a deviation row (rule
  23) written now.
- Question: <one sentence; what can and cannot come out>.
- Declaration: <declarationSha256 (canonical digest from `gaia dev arbor lint --json`) and claimId,
  or the draft path under experiments/<<EXP>>/arbor-proposal/ with its digest and file sha256>.
- Protocol: `experiments/<<EXP>>/protocol.json`; freeze: `hashes.json` (freezeId <filled after lab-freeze>).
- Models and effort: <model ids>, effort <effort>. A model is a condition, never pooled.
- Arms: <ids, skills, triggers>; placebo variant <route-matched (default) | doorless-floor-of-record,
  product-level contrasts only>.
- Primary endpoint per contrast: <metric>; joint endpoint where an arm could win by doing less: <...>.
- Repeats: <n per arm> (at least 4 after exclusions unless negative-control or qualification;
  about 15 for an informative 0/1 endpoint at minimum difference 0.3).
- Suitability rule: metric <...>, range <...>, minimumDifference <...>, plannedN <n>, band <...>,
  negativeControl <true|false, and why>.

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

8. Placebo anchor runs (`calibration.n` from the protocol, at least 1; a qualification study uses
   2; a research study takes n from the instrument's audited calibration statement) under the
   protocol's gate rule, written without seeing any run.
9. Every calibration ends in one suitability class: invalid, saturated, inconclusive or
   informative. Only informative opens treatment arms; the exception is a pre-registered
   negative-control study (`--negative-control-override`, recorded in every record). A fixture
   where the skill is necessary (placebo 0 of n) is saturated at every n and runs only under the
   override.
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
17. Launcher-made trials are compared only within one contrast key: the launcher's
    `contrast.keySha256`, which covers the frozen task template plus each arm's trigger (each
    trigger is checked against this pre-registration); for v1 receipts, the arm key without the
    prompt. A mixed key is a recorded refusal and a rerun of the named trials, never pooled.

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
    and the recount (and whether the recount was independent). A methodology review that could not
    be done by a separate agent is recorded as NOT PERFORMED, never done by the lead
    (`gaia-arbor-verify` step 5).

### Outputs written by the tools

`lab-receipts` always writes `experiments/<<EXP>>/arbor-proposal/PENDING.md`, with the fixed header
"Arbor drafts not emitted for <<EXP>>" and a fixed paragraph, followed by one line per contrast it
could not draft (an `arborTarget` with no `declarationSha256` or claim id). A file with the header
and no lines means nothing is pending; its presence is not a finding.

## Deviations from the inherited rules

Fill one row per inherited rule this study does not meet. Leave the table empty only if every rule
above holds; then, and only then, write "inherited unchanged".

| Rule # | What this study does instead | Why | Consequence for the words and drafts |
|---|---|---|---|
| <n> | <...> | <...> | <...> |

## Amendments

Dated, appended, never editing earlier text, each committed before the data it governs is scored,
saying what had and had not been seen when it was written.
