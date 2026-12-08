# Arbor Continuation & Nova Research Infrastructure Handover (`2026-12-08`)

> **Orchestrator:** Neon · **Worker:** Hydrogen · **Independent Verifier:** `pi-reviewer` (`openai-codex/gpt-6.1-terra:high`) · **External Research Lane:** Nova (`nova-gaia`, OpenAI Dots)

## 1. Recorded Founder Verdicts & Release Holds

| ID | Verdict | Durable Disposition |
|---|---|---|
| `FD-B5-INFRA` | **Rejected** | Unraid sandbox provisioning (`Tower`, `tower-box`, sibling containers) rejected; no VM requirement introduced. Replaced by portable non-VM 9-probe qualification (`benchmarks/contracts/sandbox-qualification.v1.schema.json`). |
| `FD-Q9` | **Approved** | Class B calibration capabilities preserved and four-tier Steward boundaries recorded (`gaia-skill-tree#2675`); `founder/steward/POLICY.yaml` remains unchanged pending a dedicated `S1` implementation PR. |
| `FD-Q4` | **Approved** | Scoped consent, concurrency, ownership (`owned` vs `borrowed`), revocation, and session-cleanup design recorded; `T2`/`T3`/`H2` implementation remains gated on dedicated PRs. |
| `FD-OPS-R3` | **Deferred** | Release credential migration deferred. |
| `FD-ARBOR-I` | **Hold Retained** | Coordinated Arbor I Draft PRs (`gaia-research/gaia-skill-tree#2660`, `gaia-research/gaia-skill-heaven#307`, `gaia-research/gaia-research#349`) remain **OPEN and Draft** while continuing R&D proceeds under `docs/plans/arbor-continuation-campaign.md`. |

## 2. Shipped Repositories & Verified PRs

1. **`gaia-research/gaia-skill-tree#2675`** — Recorded 2026-12-08 founder verdicts in `founder/reports/arbor-dependency-2026-11-29/DECISIONS.md` and `REPORT.md`.
   - Exact reviewed HEAD: `a4f87a480dad090de45c0b62ced658225d9fa261` (`pi-reviewer` verdict: `clean`).
   - Merged `origin/main` SHA: `f4526cfb5af5c1f18008060b11d02e889b378026`.
2. **`gaia-research/gaia-research#358`** — Shipped contracts, portable Python 3.10+ stdlib benchmark harness, 3 pinned fixture bundles, 3 request specs, GitHub queue protocol, Python `3.10`/`3.11`/`3.12` CI workflow, Nova onboarding guide, and Arbor continuation charter.
   - Exact reviewed HEAD: `c683a14d030c25c756f9034cb3b06d449ce435c0` (`pi-reviewer` verdict: `clean`).
   - Merged `origin/main` SHA: `586116a2ced547da0ee32a34c59bb5895f3b9436`.
3. **Held Draft PRs (Preserved Unmerged):**
   - `gaia-research/gaia-skill-tree#2660` (OPEN, Draft)
   - `gaia-research/gaia-skill-heaven#307` (OPEN, Draft)
   - `gaia-research/gaia-research#349` (OPEN, Draft)
4. **Separate In-Flight Work (Untouched):**
   - `gaia-research/gaia-research#357` (`NOVA-003`) remains isolated with zero file overlap.

## 3. Canonical Request Queue (`gaia-research/gaia-research`)

- **Queue URL:** `https://github.com/gaia-research/gaia-research/issues?q=is%3Aopen+label%3Abenchmark-request`
- **Live Queue Issues (`bench-state:ready`, `bench-lane:nova`):**
  1. `BREQ-2026-0001-SMOKE` — `https://github.com/gaia-research/gaia-research/issues/359` (`smoke-v1`, `tree-v1`: `996cb7be646ca81cc3cc2aae2dd5dc861f73f23a56b79a1dff745bc92d877625`)
  2. `BREQ-2026-0002-NOVA-B5-QUAL` — `https://github.com/gaia-research/gaia-research/issues/360` (`b5-qual-v1`, `tree-v1`: `ecc1fbfdb9bf50e9a9f82f09a243a80e85bb8e0f09f549cb75b0403bfc4373e3`)
  3. `BREQ-2026-0003-GAIA-FUSE` — `https://github.com/gaia-research/gaia-research/issues/361` (`gaia-fuse-v1`, `tree-v1`: `3fe18666990f4e468292a9201d3a0c6e3223002681133a8bcface10c8a211cc5`, pinned upstream `gaia-research/skill-fuse@87f8d3be73d5534d90913ed1a0eabd7cf3f53617`)

## 4. Cleanroom & Qualification Baseline Summary

- **Cleanroom verification (`env -i` without Herdr/Neon/Unraid variables):**
  - `probe`, `qualify`, `run` (`BREQ-2026-0001-SMOKE`), `validate`, and `claim-check` (synthetic ready/claimed/blocked plus live `#359` issue payload) all succeeded cleanly (`17/17` Python harness tests, `51/51` lexicon assertions, `0` new lexicon findings, `2/2` Vitest schema/bundle contract tests).
- **Local reference qualification (`cleanroom-local-verifier`, not Nova's Dots sandbox):**
  - Classification: `partially-qualified`, `b5Status`: `not-established` (`5/9` probes `pass`, `4/9` probes `partial`: same-UID sequential separation, unconfined userspace FS writes, same-UID parent home readability, and unverified egress allowlist).

## 5. Remaining Limitations & Next Gate

- **Nova sandbox status:** **Not yet qualified.** Nova has not yet consumed `#359` or `#360` from inside its Dots runtime and returned sealed `qualification.json` / `result.json` receipts.
- **No auto-promotion:** B5 isolation (`b5Status = "established"`) and formal qualification (`formally-qualified`) remain blocked until all 9 probes pass inside Nova's live environment and receive independent review.
- **No unilateral authority:** Nova submissions cannot ratify held Arbor claims, admit `gaia-skill-tree` ledger records, or submit unsolicited PRs to third-party skill repositories.
