# GAIA | Arbor Continuation & Nova Research Infrastructure — Handover (`2026-12-08`)

> **Orchestrator:** Neon · **Worker:** Hydrogen · **Independent Verifier:** `pi-reviewer` (`openai-codex/gpt-6.1-terra:high`) · **External Research Lane:** Nova (`nova-gaia`, OpenAI Dots)

## 1. Executive Summary & Recorded Founder Verdicts

| Verdict ID | Decision | Recorded Disposition & Repository Effect |
|---|---|---|
| `FD-B5-INFRA` | **Rejected** | Unraid sandbox provisioning (`Tower`, `tower-box`, sibling containers) rejected; no VM requirement introduced. Replaced by portable non-VM 9-probe qualification (`benchmarks/contracts/sandbox-qualification.v1.schema.json`). |
| `FD-Q9` | **Approved** | Preserves Class B calibration capabilities and records the amended four-tier Steward boundaries (`gaia-skill-tree#2675`). `founder/steward/POLICY.yaml` remains unchanged pending a dedicated `S1` implementation PR. |
| `FD-Q4` | **Approved** | Records the approved `gaia.arbor-consent/v1` scoped consent, concurrency, ownership (`owned` vs `borrowed`), revocation, and session-cleanup design; `T2`/`T3`/`H2` implementation remains gated on dedicated PRs. |
| `FD-OPS-R3` | **Deferred** | Release credential migration deferred. |
| `FD-ARBOR-I` | **Hold Retained** | Coordinated Arbor I Draft PRs remain **OPEN and Draft**: `gaia-skill-tree#2660`, `gaia-skill-heaven#307`, `gaia-research#349`. |

## 2. Merged Pull Requests & Preserved Drafts

| Repo & PR | Purpose | Reviewed HEAD SHA | Merge SHA | `pi-reviewer` Verdict |
|---|---|---|---|---|
| [`gaia-research/gaia-skill-tree#2675`](https://github.com/gaia-research/gaia-skill-tree/pull/2675) | Record 2026-12-08 founder verdicts in `DECISIONS.md` and `REPORT.md` | `a4f87a480dad090de45c0b62ced658225d9fa261` | `f4526cfb5af5c1f18008060b11d02e889b378026` | `clean` ([comment](https://github.com/gaia-research/gaia-skill-tree/pull/2675#issuecomment-7520277841)) |
| [`gaia-research/gaia-research#358`](https://github.com/gaia-research/gaia-research/pull/358) | Portable Python 3.10+ harness, contracts, 3 fixture bundles, 3 requests, CI, queue protocol, onboarding & campaign charter | `c683a14d030c25c756f9034cb3b06d449ce435c0` | `586116a2ced547da0ee32a34c59bb5895f3b9436` | `clean` ([comment](https://github.com/gaia-research/gaia-research/pull/358#issuecomment-7522402713)) |
| [`gaia-research/gaia-research#362`](https://github.com/gaia-research/gaia-research/pull/362) | Wire live queue issue numbers (`#359`–`#361`), update Nova onboarding URLs, and commit durable handover record | `18440680ae8dc373a868c50d9613413ba8efada1` | `0b8be713dcc41ce72c7c2a14913838aed8572338` | `clean` (`Status: clean`) |

**Held / Preserved PRs (verified `OPEN` and `isDraft: true`):**
- [`gaia-research/gaia-skill-tree#2660`](https://github.com/gaia-research/gaia-skill-tree/pull/2660) — OPEN, Draft (unmerged)
- [`gaia-research/gaia-skill-heaven#307`](https://github.com/gaia-research/gaia-skill-heaven/pull/307) — OPEN, Draft (unmerged)
- [`gaia-research/gaia-research#349`](https://github.com/gaia-research/gaia-research/pull/349) — OPEN, Draft (status note posted at `#issuecomment-7522771126`)
- [`gaia-research/gaia-research#357`](https://github.com/gaia-research/gaia-research/pull/357) — OPEN, Draft (`NOVA-003`, untouched, zero file overlap)

## 3. Canonical Benchmark Request Queue (`gaia-research/gaia-research`)

- **Queue URL:** `https://github.com/gaia-research/gaia-research/issues?q=is%3Aopen+label%3Abenchmark-request`
- **Live `ready` Requests (`benchmark-request`, `bench-state:ready`, `bench-lane:nova`):**
  1. **`BREQ-2026-0001-SMOKE`** — [Issue #359](https://github.com/gaia-research/gaia-research/issues/359) (`benchmarks/requests/BREQ-2026-0001-SMOKE.json`, `smoke-v1` `tree-v1`: `996cb7be646ca81cc3cc2aae2dd5dc861f73f23a56b79a1dff745bc92d877625`)
  2. **`BREQ-2026-0002-NOVA-B5-QUAL`** — [Issue #360](https://github.com/gaia-research/gaia-research/issues/360) (`benchmarks/requests/BREQ-2026-0002-NOVA-B5-QUAL.json`, `b5-qual-v1` `tree-v1`: `ecc1fbfdb9bf50e9a9f82f09a243a80e85bb8e0f09f549cb75b0403bfc4373e3`)
  3. **`BREQ-2026-0003-GAIA-FUSE`** — [Issue #361](https://github.com/gaia-research/gaia-research/issues/361) (`benchmarks/requests/BREQ-2026-0003-GAIA-FUSE.json`, `gaia-fuse-v1` `tree-v1`: `3fe18666990f4e468292a9201d3a0c6e3223002681133a8bcface10c8a211cc5`, pinned `gaia-research/skill-fuse@87f8d3be73d5534d90913ed1a0eabd7cf3f53617`)

## 4. Cleanroom & Verification Summary

- **Python & Contract Suites:** `17/17` harness unit/e2e tests pass; all 3 `BREQ-*.json` pass strict validation and `tree-v1` bundle pinning; `51/51` lexicon gate self-tests + `0` new findings across `63` scanned files; `2/2` Vitest JSON Schema Draft 7 contract tests pass; GitHub Actions CI green across Python `3.10`, `3.11`, and `3.12`.
- **Cleanroom Simulation (`env -i` with `PATH`, `HOME`, `TMPDIR` only):** Verified `probe`, `qualify` (`QUAL-20261208-b7122946`), `run` on `BREQ-2026-0001-SMOKE` (`RUN-20261208154912-e073c979`, all acceptance criteria met), `validate`, synthetic `claim-check` (ready / duplicate-claim / blocked-label exit codes), and live `claim-check` against Issue `#359` (`claimable: true`).
- **Local Reference Qualification Result:** `partially-qualified`, `b5Status: not-established` (`5/9` probes `pass`, `4/9` `partial` due to single-UID sequential trial separation, unconfined userspace child FS writes, same-UID readable parent home, and unverified egress restrictions).

## 5. Remaining Limitations & Open Gates

- **Nova Integration Not Yet Qualified:** Nova (`nova-gaia`) has **not yet** executed `#359` or `#360` inside its Dots sandbox or returned live receipts. Full Nova integration cannot be claimed until live execution receipts pass review.
- **No Auto-Promotion of B5 or Held Claims:** Neither local runs nor Nova submissions may promote `b5Status` to `established`, mark an environment `formally-qualified`, ratify held Arbor I claims, admit `gaia-skill-tree` ledger records, or submit PRs to third-party skill repositories.
- **Follow-Up Policy & Consent PRs Deferred by Design:** Dedicated implementation PRs for `S1` (`founder/steward/POLICY.yaml` under `FD-Q9`) and `T2`/`T3`/`H2` (`gaia.arbor-consent/v1` under `FD-Q4`) remain separate future deliverables.
