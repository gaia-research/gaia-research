# Arbor I: changes to the harness and analysis tools after scoring

<!-- Status: CHANGE LOG. Each entry is dated. None of these entries edits a trial record, a receipt, a PREREG amendment or
a reported result; each says what changed, why, and how it was shown that no measured value of the campaign moved. -->

The analysis tools were committed before any scoring (PREREG-COMMON, Amendments). Changes made to them afterwards are
listed here so a reader can tell which tool version produced which file. The committed `analysis/` and `arbor-proposal/`
files of the campaign were produced by the tools as they stood at commit `55a77ae` and are left as they are.

## 2026-12-03: per-model summaries depend only on that model's records (defect 1)

**What was wrong.** `analysis/summary-<model>.json` carried `contaminationOverlay.scannedTrials`, a count of every trial
record of the experiment (all models, matrix and calibration), and `contaminationOverlay.flaggedTrials`, every flagged
trial of every model. Adding Sonnet trials to an experiment therefore changed the bytes of its Haiku summary and, through
the summary's sha256 in `provenance.artifacts`, the digest of every Haiku receipt draft. The report names this under
"Threats, exclusions and disclosures". One case went further than a count: the Haiku summary of `arbor-i-plan-stop` listed
a Sonnet trial (`arbor-i-plan-stop__claude-sonnet-5-5__ep-named__r2`) as flagged. The flag never entered a Haiku row (rows
are built from the model's own trials), so no Haiku value used it.

**Change.** `analyze.modelOverlay` restricts both fields to the records of the summary's model (matrix and calibration) and
adds `scope`. The markdown line now reads "trial records of this model scanned". Test:
`analyze/tests/test_analyze.py::PerModelDigestTests::testAnotherModelsTrialsDoNotChangeThisModelsBytes` adds another
model's matrix, calibration and path-flagged trials to an experiment and checks that this model's summary JSON, summary
markdown and receipt draft stay byte-identical.

**Invariance proof.** The committed experiments directory was copied twice into a scratch directory. The tools at
`55a77ae` (`git archive`) ran `tools/lab-score-all` on copy A and the changed tools on copy B. Copy A is byte-identical
to the committed files (no file differs), so the scratch run reproduces the campaign. `tools/lab-compare-outputs A B`:

```
files differing: 63
JSON key paths that differ (number of files):
  .contaminationOverlay.flaggedTrials  x1
  .contaminationOverlay.scannedTrials  x13
  .contaminationOverlay.scope  x18
  .provenance.artifacts[summary].sha256  x27
markdown lines that differ (old prefix -> new prefix):
  '- Path scan (analysis/contamination.json)' -> '- Path scan (analysis/contamination.json)'  x18
other differences: none
```

The 18 summaries change only in the overlay; the 18 markdown summaries only in the path-scan line; the 27 drafts only in
the sha256 of the summary artifact. No `trials-<model>.jsonl`, `contamination.json`, roll-up file, measurement, interval,
word, count, gate status or recommendation differs. The committed drafts were left as recorded; a draft that is to be
admitted is regenerated with the corrected tool first, and its summary digest is then stable against later trials of
other models.

## 2026-12-03: fixture-suitability label, harness-version mix and record evidence classes in analysis and roll-up

**What changed.** Every (experiment, model) now carries exactly one fixture-suitability class (invalid, saturated,
inconclusive, informative) next to its gate: `summary-<model>.json` `.gate.suitability`, a "Fixture suitability" line in
`summary-<model>.md`, and `rows[].suitability` / `rows[].suitabilityBasis` plus a column in `results/rollup.{json,md}`.
A gate written by `lab-calibrate` since this date carries its class (basis `calibration`). Every Arbor I gate predates
the suitability rule, so it is labelled retrospectively (`lab.suitability.retrospective`, basis `retrospective`): invalid
when the gate is absent or stale or an anchor is missing or not counted; saturated when every anchor equals one bound of a
bounded endpoint (boolean or fraction 0..1, the Amendment 3 item 4 ranges for the two bounded counts); otherwise
inconclusive, because no band or minimum difference was fixed before those calibrations. Two keys are new and appear only
when there is something to flag: `harnessVersionMix` (counted trials ran more than one recorded harness; per arm, and the
contrasts across harness versions, which also get `acrossHarnessVersions` and a sentence in the markdown) and
`recordEvidenceClasses` (records not all B5). Tests: `analyze/tests/test_analyze.py::SuitabilityLabelAndHarnessMixTests`.

**Retrospective labels.** Summaries: 15 saturated, 3 inconclusive. Roll-up (31 cells): 27 saturated, 4 inconclusive; every gate whose four anchors sit
at one bound is saturated, including the PASS gates of `arbor-i-design-gate*` (anchors 1, 1, 1, 1) and
`arbor-i-debug-rootcause-confirm` (0, 0, 0, 0). The label does not change any gate status or word; it records that those
fixtures had no headroom in one direction.

**Invariance proof.** The committed experiments directory was copied twice into a scratch directory. The tools at
`0ae7b7d` (`git archive`) ran `tools/lab-score-all` on copy A and the changed tools on copy B. `tools/lab-compare-outputs A B`:

```
files differing: 65
JSON key paths that differ (number of files):
  .gate.suitability  x18
  .provenance.artifacts[summary].sha256  x27
  .rows[0..30].suitability, .rows[0..30].suitabilityBasis  x1 each (results/rollup.json, 31 rows)
```

Markdown: the 18 summaries differ only by the added "- Fixture suitability:" line (removing it gives A byte for byte);
`results/rollup.md` differs only in its gate table (lines 9 to 41: one added explanatory paragraph and the suitability
column). No `harnessVersionMix` or `recordEvidenceClasses` key appears (every counted Arbor I trial recorded Claude Code
2.1.334 and the B5 class). No `trials-<model>.jsonl`, `contamination.json`, measurement, interval, word, count, gate
status or recommendation differs. Committed analysis files were left as recorded.
