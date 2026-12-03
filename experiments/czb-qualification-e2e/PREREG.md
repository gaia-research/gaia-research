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

(none yet)
