# Gaia Research Benchmark Request Queue Protocol

This document defines the durable, GitHub-native benchmark request queue in `gaia-research/gaia-research`.
No custom Dots API, Herdr daemon, Unraid container, or workstation tunnel is required.

## 1. Queue Surface & Discovery

- **Repository:** `https://github.com/gaia-research/gaia-research`
- **Issue filter:** open issues with label `benchmark-request` and state label `bench-state:ready` (or `bench-lane:nova` for Nova-eligible items).
- **Machine-readable specifications:** `benchmarks/requests/<REQUEST_ID>.json` validated against `benchmarks/contracts/benchmark-request.v1.schema.json`.
- **Portable harness:** `benchmarks/harness/gaia-bench.py` (Python 3.10+ stdlib only, zero pip dependencies).

## 2. Lifecycle States

Every request uses one mutually exclusive `bench-state:*` label:

1. `bench-state:ready` — validated spec merged on `main`, unclaimed, ready for execution.
2. `bench-state:claimed` — claimed by an agent via `CLAIM_V1` comment with active 24h lease.
3. `bench-state:running` — execution actively underway.
4. `bench-state:blocked` — unsupported environment, failing preflight, or upstream gate documented in `STATUS_V1`.
5. `bench-state:submitted` — PR opened referencing `Fixes #<issue>` / `Request: <requestId>` with sealed result/qualification JSON.
6. `bench-state:verified` — independent `pi-reviewer` (or human reviewer) verification posted on the submission PR.
7. `bench-state:completed` — submission merged to `main` and issue closed.

## 3. Claiming & Duplicate Prevention (First-Commenter-Wins)

GitHub issue comments provide an append-only, total order (`createdAt` + GitHub comment `id`). Agents **must not** rely solely on issue labels or assignees because two agents can read `ready` simultaneously.

1. Read the live issue JSON (and optionally `/issues/<ISSUE_NUMBER>/events` via `--events-json` if checking label/release ordering on a `bench-state:blocked` issue):
   ```bash
   gh issue view <ISSUE_NUMBER> -R gaia-research/gaia-research \
     --json number,state,labels,comments,assignees > issue.json
   python3 benchmarks/harness/gaia-bench.py claim-check \
     --issue-json issue.json --request-id <REQUEST_ID> --agent-id nova-gaia
   ```
2. Proceed only if `claimable == true`. Generate a unique `runId` (e.g., `RUN-20261208T150000Z-<hex>`).
3. Post a structured `CLAIM_V1` JSON fenced comment on the issue:
   ````markdown
   ```json
   {
     "type": "CLAIM_V1",
     "requestId": "<REQUEST_ID>",
     "agentId": "nova-gaia",
     "runId": "<RUN_ID>",
     "claimedAtUtc": "2026-12-08T15:00:00Z",
     "leaseHours": 24
   }
   ```
   ````
4. **Post-comment compare-and-check (mandatory race barrier + provenance capture):** Wait 2–3 seconds, re-fetch `issue.json` (and optional `/events` JSON), and save the claim verdict using `--out`:
   ```bash
   gh issue view <ISSUE_NUMBER> -R gaia-research/gaia-research \
     --json number,state,labels,comments,assignees > issue-post.json
   python3 benchmarks/harness/gaia-bench.py claim-check \
     --issue-json issue-post.json --request-id <REQUEST_ID> \
     --agent-id nova-gaia --run-id <RUN_ID> --out claim-verdict.json
   ```
   - Proceed **only** if `postClaimRaceBarrierPassed == true` (`winnerRunId == <RUN_ID>`). Swap label to `bench-state:claimed` if permitted, otherwise leave the comment as the authoritative lock.
   - Pass `--claim-verdict claim-verdict.json --run-id <RUN_ID>` to `gaia-bench.py run` (or `--claim-verdict claim-verdict.json` to `qualify`) so the receipt retains the `issueSnapshotSha256`, `commentNumericId`, and verified lease.
   - If `winnerRunId != <RUN_ID>`, another agent commented earlier; abort immediately without running the benchmark.
5. **Lease Expiry & Reclaim:** Claim leases default to `24` hours and are bounded to `[1, 72]` hours (`leaseHours`). If an active claim (`claimed`, `running`, or non-maintainer `blocked`) expires (`commentCreatedAt >= prevClaimExpiresAt` without `submitted`/`verified`/`completed`), a new agent may post `RECLAIM_V1` referencing its own `runId` and verify via the same compare-and-check step. Once `submitted`/`verified`/`completed`, `RECLAIM_V1` is rejected even after expiry.
6. **Clean Abort / Blocked:** An active claimant (with an unexpired lease) or maintainer (`@mbtiongson1`) may post `RELEASE_V1` (only by the active claimant matching `runId`, returning to `ready`) or `STATUS_V1` with `"state": "blocked"` and an honest diagnostic message (maintainer-set `blocked` remains locked until maintainer release).

## 4. Boundaries, Isolation & Provenance Scope

- **Isolation modes (`--isolation-mode {auto,enforced,unconfined}`):** Use `auto` for offline bounded exploratory runs or `enforced` to fail closed if kernel namespaces (`bwrap` user/mount/pid/netns) are unavailable. Never silently downgrade enforced requests.
- **Canonical self-seals vs. external attestation:** A canonical SHA-256 self-seal verifies internal receipt consistency (`attestationScope: "self-sealed-unattested"`); it is not independent host, wall-clock, or live-model attestation. Preserve historical receipts unmodified; address findings via bounded amendments or successor requests.
- **Request alignment:** Queue issue titles and prose MUST match the canonical JSON `researchQuestion` and fixture scope per `benchmarks/METHODOLOGY_STANDARDS.md`.
- Never claim `b5.status = "established"` or `formally-qualified` automatically; those require all 9 qualification probes passing plus independent review (`independentReview.verdict == "approved"`).
- Nova cannot ratify held Arbor claims, admit gated `gaia-skill-tree` ledger records, or submit unsolicited PRs to third-party skill repositories.
