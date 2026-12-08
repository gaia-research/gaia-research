# Gaia Benchmark Methodology & Oracle Standards

This standard governs all benchmark requests, fixture bundles, and evaluation runs executed under `benchmarks/`. It codifies lessons from the Arbor methodology and Terra's independent reviews of PRs `#364`, `#365`, and `#366`.

## 1. Upstream Artifact Fidelity

- **Direct execution over unvalidated mirrors:** When evaluating a deterministic script or validator (such as `gaia-research/skill-fuse`), pin the exact upstream script AND documentation file (`skill.pinnedArtifacts` with `upstreamUrl`, `relPath`, `exactRevision`, and `sha256`) inside the fixture bundle and execute the unmodified upstream artifact directly under read-only/isolated conditions.
- **No synthetic mirrors presented as upstream performance:** An offline rule mirror (`gaia-fuse-v1`) is exploratory only and must never be reported as the score of upstream `scripts/validate.sh`.
- **Dual parser/mode attribution:** Whenever an upstream tool changes behavior across environment modes (e.g., `scripts/validate.sh` with `PyYAML` vs `VALIDATE_NO_YAML=1` heuristic fallback), benchmark arms MUST isolate and test both modes explicitly and record `observedParserMode` and `dependencyVersions` per run.

## 2. Independently Reviewed Multi-Axis Oracles

Fixture cases must separate distinct correctness dimensions rather than collapsing incompatible policies into a single binary label:

1. **Structural / Syntax Validity** (e.g., YAML parsing via `yaml.safe_load`)
2. **Required Metadata Policy** (e.g., non-empty trimmed `name` and `description`)
3. **Semantic Preservation Policy** (e.g., warning/rejecting unquoted `#` comments that silently truncate intent even when YAML parses `Handles #1 #2` as `"Handles"`)
4. **End-to-End Task Effectiveness** (requires live agent-adapter execution against unseen tasks, never implied by offline component pass rates)

Expected case labels carry explicit `oracleNotes` and `methodology.oracleReviewStatus` (`synthetic-canary`, `author-draft`, or `independently-reviewed`).

## 3. Baseline & Comparator Discipline

- **Matched interventions only when real:** Do not label a synthetic offline string regex as an agent-level `route-matched-placebo`. Reserve `route-matched-placebo` for genuine control wrappers running on the same execution route; label offline structural comparators `sham-control` and secondary upstream execution modes `upstream-mode-comparator`.
- **Distinguish execution from agreement:** Always keep `executionOk` (child exited cleanly with valid schema output) separate from `allCasesAgreed` / `passRate` (fraction of fixture labels matched). A baseline scoring 5/10 or 6/10 has `executionOk: true` and `passed: false` when not all fixture cases pass.

## 4. Deterministic Repeats vs. Independent Samples

- Repeating a deterministic offline evaluator N times with fixed cases checks **reproducibility and cleanup**, NOT statistical sampling variance.
- Offline deterministic runs MUST carry `sampleIndependence: "deterministic-repeats-not-independent-samples"` and `evidenceAxes.experimentalStrength: "exploratory-comparison"` (or `"functional-observation"` for smoke/qualification). They NEVER qualify as `"repeated-controlled-comparison"`.

## 5. Request Coherence & Non-Claims

- Issue titles, GitHub issue prose, `researchQuestion`, `hypothesis`, and canonical JSON arms/fixtures MUST align on the exact task evaluated. Never describe code navigation in issue prose while testing YAML frontmatter in JSON.
- Component diagnostics MUST record explicit `methodology.nonClaims` stating that fixture label agreement does NOT establish agent performance lift, runtime skill triggering, generalization to held-out tasks, Trust Magnitude updates, or Arbor ledger admission.

## 6. Provenance Scope & B5 Separation

- A canonical SHA-256 self-seal verifies **internal receipt consistency only** (`attestationScope: "self-sealed-unattested"`). It does not independently attest host identity, wall-clock execution time, or live remote model identity.
- Exploratory offline research may execute in bounded `none-same-uid` environments (`bounded-credential-free-offline-exploratory`), provided no real credentials or untrusted third-party code are used and `b5Status` remains `"not-established"`.
