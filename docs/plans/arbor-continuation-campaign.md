# Arbor Continuation Campaign Charter

> Status: **Active R&D Campaign** (`2026-12-08`) · Coordinated Arbor I release hold (`FD-ARBOR-I`) **remains in force**.

## 1. Recorded 2026-12-08 Founder Verdicts

| Verdict ID | Decision | Operational Scope |
|---|---|---|
| `FD-B5-INFRA` | **Rejected** | Unraid sandbox provisioning (`Tower`, `tower-box`, sibling containers) is explicitly rejected. No VM requirement may be introduced. Candidate B5 evaluation moves to portable non-VM qualification (`benchmarks/contracts/sandbox-qualification.v1.schema.json`). |
| `FD-Q9` | **Approved** | Preserves Class B calibration capabilities and approves the amended four-tier Steward model (Observation / Class B Calibration / Class B PR-bounded Remediation / Class C Governance). `founder/steward/POLICY.yaml` remains unchanged pending a dedicated `S1` implementation PR. |
| `FD-Q4` | **Approved** | Approves the `gaia.arbor-consent/v1` scoped consent, concurrency, ownership (`owned` vs `borrowed`), revocation, and session-cleanup design; `T2`/`T3`/`H2` remain gated on dedicated PRs and conformance tests. |
| `FD-OPS-R3` | **Deferred** | Release credential (`RELEASE_PAT`) migration is deferred. |
| `FD-ARBOR-I` | **Hold Retained** | `gaia-research/gaia-skill-tree#2660`, `gaia-research/gaia-skill-heaven#307`, and `gaia-research/gaia-research#349` stay **OPEN and Draft**. |

## 2. Continuing Arbor Methodology Priorities

Arbor transitions from a blocked release cut into a durable R&D campaign focused on four methodological improvements:

1. **Informative Fixtures (`H1`–`H3`):** Escape the 27-cell baseline saturation observed in the 2026-12-03 campaign by designing structural verification traps (multi-file deferred defects, seed/env-gated intermittent failures, and schema-coupled fault branches) that challenge baseline heuristics without prompt stuffing.
2. **Route-Matched Placebos:** Always evaluate skill arms against both an explicit no-skill floor and a route-matched neutral wrapper (control skill/envelope parity) so framing/formatting overhead is separated from genuine skill efficacy.
3. **Comparator Validity & Pre-Registered Headroom:** Require pre-registered baseline headroom gates before comparative runs; retain inconclusive and negative trials alongside passes. Follow [`benchmarks/METHODOLOGY_STANDARDS.md`](../../benchmarks/METHODOLOGY_STANDARDS.md) for upstream artifact pinning, separated oracle axes, and distinguishing deterministic repeats from independent samples.
4. **Four-Axis Evidence Discipline (`RFC #347`):** Separate execution authenticity, environment integrity, experimental strength, and claim support while preserving ratified B5 (`b5.status` stays `not-established` unless all 9 isolation probes pass AND independent review approves, and SHA-256 self-seals are distinguished from external host/model attestation).

## 3. Execution Lanes & Governance Boundaries

- **Nova Execution Lane (`nova-gaia`):** Nova may discover, claim, and execute scoped requests from the GitHub queue in `gaia-research` (`benchmarks/QUEUE_PROTOCOL.md`) and submit experimental receipts and sandbox qualification batteries.
- **No Unilateral Authority:** Research outputs submitted through the Nova lane cannot ratify held Arbor claims, admit gated `gaia-skill-tree` ledger records, alter Trust Magnitude grades, or lift release holds.
- **Third-Party Attribution & Respect:** Evaluate upstream skills at pinned commits without mutating third-party repositories or filing unsolicited remediation PRs. Report constructive findings with attribution, reproducible fixtures, and pinned source hashes.
