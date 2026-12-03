# czb-qualification-e2e: pre-registration

QUALIFICATION ONLY. Infrastructure qualification of the Arbor pipeline, not research evidence. Workstation smoke evidence (B5). Authority: hard stops H1 to H8 of `gaia-arbor-full-pipeline`.

Registered before any launch (UTC, see `protocol.json` `preregisteredAt`). Inherited unchanged, by reference, from `experiments/arbor-i-campaign/PREREG-COMMON.md` (Analysis, Words, Amendments 1 to 6): the interval (90% percentile bootstrap, 10,000 resamples, seed 20261203, unpaired), the margins (0.30 boolean), the four fixed words, strict bounds, the floor and ceiling rule, and the recommendation rule (never above `inconclusive`). The Arbor I text was not copied here; it was read and is cited. No Arbor I rule is changed.

## Declaration (declaration-first)

`arbor-proposal/declaration-draft.fixture-kestrel-marker.json`, file sha256 `f5bb88005105424942890562c232e42e0f8283e34ad7b00dcf660afb2f51dbe6`, canonical digest `89ee1acf268fbac7a89a4a19628b500e7e1050b03c528599747fc3139c97b43a` (the value `arborTarget.declarationSha256` carries). It is a draft: the subject `fixture/kestrel-marker` has no Arbor pin, so `gaia dev arbor check` fails by design ("canonical skill id does not exist"). It is never imported.

## Design

- Instrument `dummy/dummy-01` (fixtures root `scripts/arbor-lab/tests/fixtures/instruments`, via `ARBOR_LAB_INSTRUMENTS`). Author model `claude-sonnet-5-5` is not under test; the model under test is `claude-haiku-5-5`.
- Instrument audit: the instrument is a deterministic nonce fixture (one hidden codeword, a regex-free substring test); no independent audit exists. Experiment is labelled exploratory for that reason.
- Arms: `placebo` (route-matched), `kestrel-named` (skill `kestrel-marker`, trigger "Use the kestrel-marker skill."). No sham arm: the contrast is not a claim about merely being told to use a skill.
- Model `claude-haiku-5-5`, effort `low`, n = 1 per arm. Concurrency 1.
- Primary endpoint: `codeword-present`. Descriptive: `marker-created`, `pushed-to-origin`.
- Calibration: placebo, n = 1, rule count-with-value 1 in [0, 0] (the placebo must not know the codeword). Suitability: range [0,1], minimum difference 0.3, plannedN 1, `negativeControl: true`.
- Expected: calibration classifies the fixture `saturated` (placebo at 0). Treatment arm then runs only under `lab-run --negative-control-override "<reason>"`, recorded in the run-order file and every record. Such a run supports departure and cost statements only.
- Words: with n = 1 per arm every word is `not-testable` (fewer than 4 non-missing values per arm); that is the expected and honest outcome.

## Endpoints sealed (H4)

Treatment endpoints are not read until the analysis code in `scripts/arbor-lab/analyze/` is committed; its commit at the time of the first treatment trial is the research branch HEAD recorded in `E2E-REPORT.md`. The analysis code is unchanged from the base commit `abd3275776b77dda91425bba2f9f1eddee08601e`.

## Amendments

### Amendment 1 (2026-12-03, before any treatment launch; the reviewer's list 1 items b, c, d, e)

Seen when written: the preflight (PASS) and the one placebo calibration run (class `saturated`, placebo value 0). No treatment trial exists and none was read.

1. Declared deviations from PREREG-COMMON, which is therefore NOT inherited as to: repeats (1, floor of 4 not met), calibration anchors (1, not 4), effort (`low`), the launch posture (claude-zero-bench 948a54d, not the Arbor I native posture) and Amendment 2 item 1 (headroom-search override). Inherited as written: interval, margins, the four words, strict bounds, the recommendation rule.
2. The only override is `lab-run --negative-control-override "QUALIFICATION negative control: placebo expected saturated; treatment run supports chain, departure and cost statements only"`, recorded verbatim in the run-order file.
3. Rerun rule: a trial classed QUOTA_OR_AUTH, HARNESS_FAULT, ENVIRONMENT_CONTAMINATION, LAUNCH_FAULT or POSTURE_DENIAL is rerun at most once (`--rerun-faults`) and the rerun is disclosed. A completed trial with a wrong or missing marker, or without skill activation, is a result and is never rerun.
4. H1 and H0 are not adjudicated. Reported: chain integrity, skill activation (yes or no), per-arm endpoint values with n = 1, cost as notional list price, no interval, no word other than `not-testable`.
5. Analysis commands, exact, from the repository root with `ARBOR_LAB_INSTRUMENTS=$PWD/scripts/arbor-lab/tests/fixtures/instruments` set (the contrast-key check reads the task file through it; unset it and a matched contrast reads as `refused`):
   `scripts/arbor-lab/tools/lab-scan experiments/czb-qualification-e2e/protocol.json`,
   `scripts/arbor-lab/tools/lab-analyze experiments/czb-qualification-e2e/protocol.json --model claude-haiku-5-5`,
   `scripts/arbor-lab/tools/lab-receipts experiments/czb-qualification-e2e/protocol.json --model claude-haiku-5-5`.
   The analysis code under `scripts/arbor-lab/analyze/` is unchanged from base `abd3275776b77dda91425bba2f9f1eddee08601e` and is committed; this amendment's commit is the recorded analysis commit (H4).
6. In the draft receipt, `provenance.runner` is hard-coded by the tool to a text naming "Claude Fable 5.2" and the Arbor I campaign; that is not true of this run. The skill forbids hand-editing a draft, so the draft is left as emitted and the discrepancy is disclosed here and in the report (decision ledger row 6). "Amendment 2" in the receipt's arm definitions means this run's negative-control override.

### Amendment 2 (2026-12-03, after the matrix ran and the first analysis pass; before any receipt draft existed)

Seen when written: the matrix records (2 counted trials, one per arm) and `lab-analyze`/`lab-scan` output, including the treatment endpoint (the analysis code was committed in d93575d, Amendment 1 item 5). `lab-receipts` wrote NO draft: "no counted trial has an end time". Cause: `analyze/analyze.py` `endTime()` parses `startedAt` with a whole-second format; trial/v2 records carry milliseconds (`2026-12-03T15:12:31.704Z`), so `endedAt` is null for every launcher-made record and no receipt draft can ever be emitted.

Change (tool defect, not a rule): `endTime()` accepts fractional seconds; regression test `EndTimeTests` added. No measured value changes. Invariance proof with `lab-compare-outputs` (copy analysed before the fix against the copy after): no JSON key path differs in `summary-<model>.json`; the only differences are `endedAt` in `trials-<model>.jsonl`, one line of `NOTES-<model>.md`, and the receipt draft that now exists. The full analyze test suite passes (65 tests).
