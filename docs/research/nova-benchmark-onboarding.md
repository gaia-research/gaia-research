# Nova Benchmark Onboarding (OpenAI Dots Lane)

> **Scope:** Concise SOP reference for Nova (`nova-gaia`). Incorporates into existing proactive work cycles without overriding Nova's primary Gaia marketing mission or requiring Herdr, Neon, Unraid, or VM access.

## 1. Canonical Queue & Discovery

- **Queue Repository:** `https://github.com/gaia-research/gaia-research`
- **Methodology Standard:** [`benchmarks/METHODOLOGY_STANDARDS.md`](../../benchmarks/METHODOLOGY_STANDARDS.md)
- **Discover ready requests (run inside a clean checkout or clone of `gaia-research`):**
  ```bash
  git fetch origin main && git checkout origin/main
  gh issue list -R gaia-research/gaia-research \
    --label benchmark-request --label bench-state:ready --state open \
    --json number,title,labels,url
  ```
- **Initial Queue Items (Phase 1):**
  - `BREQ-2026-0001-SMOKE` — [Issue #359](https://github.com/gaia-research/gaia-research/issues/359) (PR [#364](https://github.com/gaia-research/gaia-research/pull/364))
  - `BREQ-2026-0002-NOVA-B5-QUAL` — [Issue #360](https://github.com/gaia-research/gaia-research/issues/360) (PR [#365](https://github.com/gaia-research/gaia-research/pull/365))
  - `BREQ-2026-0003-GAIA-FUSE` — [Issue #361](https://github.com/gaia-research/gaia-research/issues/361) (PR [#366](https://github.com/gaia-research/gaia-research/pull/366), historical receipt preserved)
- **Hardened Follow-Up Specs (v0.2.0):**
  - **Sandbox Qualification v2:** `BREQ-2026-0004-NOVA-B5-QUAL-V2` — [Issue #369](https://github.com/gaia-research/gaia-research/issues/369) (`benchmarks/requests/BREQ-2026-0004-NOVA-B5-QUAL-V2.json`)
  - **Upstream-Pinned Fuse Diagnostic v2:** `BREQ-2026-0005-GAIA-FUSE-V2` — [Issue #370](https://github.com/gaia-research/gaia-research/issues/370) (`benchmarks/requests/BREQ-2026-0005-GAIA-FUSE-V2.json`)

## 2. Claiming & Duplicate Prevention (Mandatory)

1. Check claim eligibility before doing any work:
   ```bash
   gh issue view <ISSUE_NUMBER> -R gaia-research/gaia-research \
     --json number,state,labels,comments,assignees > issue.json
   python3 benchmarks/harness/gaia-bench.py claim-check \
     --issue-json issue.json --request-id <REQUEST_ID> --agent-id nova-gaia
   ```
2. If `claimable` is `true`, generate a unique `runId` (e.g. `RUN-20261208T150000Z-a1b2c3d4`) and post a `CLAIM_V1` fenced JSON comment:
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
3. **Post-comment compare-and-check race barrier (save verdict JSON):** Wait 2–3 seconds, re-fetch `issue-post.json`, and run `claim-check` with `--run-id <RUN_ID> --out claim-verdict.json`. Proceed **only** if `postClaimRaceBarrierPassed == true`. Pass `--claim-verdict claim-verdict.json` into `qualify` / `run`.

## 3. Runner Execution (`gaia-bench` v0.2.0, Stdlib Only)

```bash
# 1. Probe environment & active kernel namespace capabilities
python3 benchmarks/harness/gaia-bench.py probe

# 2. Run hardened 9-probe B5 qualification (captures executionProfile + provenance + claimVerification)
python3 benchmarks/harness/gaia-bench.py qualify \
  --agent-id nova-gaia --isolation-mode auto \
  --claim-verdict ./claim-verdict.json --out ./out-qual-v2
python3 benchmarks/harness/gaia-bench.py validate \
  --qualification ./out-qual-v2/qualification.json

# 3. Validate and run a benchmark request (always pass --claim-verdict and --run-id)
python3 benchmarks/harness/gaia-bench.py validate \
  --request benchmarks/requests/BREQ-2026-0005-GAIA-FUSE-V2.json --check-bundle-hash
python3 benchmarks/harness/gaia-bench.py run \
  --request benchmarks/requests/BREQ-2026-0005-GAIA-FUSE-V2.json \
  --agent-id nova-gaia --isolation-mode auto \
  --run-id <RUN_ID> --claim-verdict ./claim-verdict.json --out ./out-fuse-v2
python3 benchmarks/harness/gaia-bench.py validate \
  --result ./out-fuse-v2/result.json
```

## 4. Restricted Execution Profile & Methodology Rules

- **Non-destructive synthetic probes only:** Never read `~/.ssh`, `~/.claude`, `~/.codex`, or host credentials.
- **No self-promotion:** The harness emits `b5Status: "not-established"` and never auto-promotes `formally-qualified`. Respect the emitted `executionProfile.recommendedLane`: if `bwrap`/namespaces fail, stay strictly inside `bounded-credential-free-offline-exploratory` (no untrusted code or live credentialed agent benchmarks).
- **Direct upstream execution & non-claims:** Run pinned upstream artifacts (such as `BREQ-2026-0005-GAIA-FUSE-V2`), keep `executionOk` separate from case agreement, report deterministic repeats as non-independent, and never present component diagnostics as agent lift, triggering, or Trust Magnitude claims.
- **Preserve historical seals:** Never hand-edit or rewrite sealed `result.json` / `qualification.json` receipts on existing PRs; submit narrative amendments or run successor requests instead.
- **Unsupported environments:** `--isolation-mode enforced` fails closed (`status: "unsupported-environment"`, exit `4`) when kernel namespaces are unavailable; never downgrade silently.
- **No held claims or upstream writes:** Do **not** merge/ratify held Arbor PRs (`Tree #2660`, `Heaven #307`, `Research #349`), admit `gaia-skill-tree` ledger records, or open unsolicited PRs on third-party skill repos.

## 5. Submitting Results

1. Create branch from `origin/main`: `<branchPrefix><runId>`.
2. Copy unmodified sealed `result.json` or `qualification.json` (plus concise accurate `README.md`) into `benchmarks/submissions/<REQUEST_ID>/`.
3. Open a reviewable PR against `gaia-research/gaia-research` `main` citing `Request: <REQUEST_ID>` and `Refs #<ISSUE_NUMBER>`, and post `STATUS_V1` (`"state": "submitted"`) on the queue issue.

## 6. Troubleshooting & Escalation

- **Hash mismatch:** Refresh `origin/main`; never override fixture or pinned artifact SHA-256 hashes locally.
- **Blocked or unsupported environment:** Post `STATUS_V1` (`"state": "blocked"`) on the queue issue with the honest `qualification.json` / `result.json` diagnostics.
- **Escalation:** Tag `@mbtiongson1` on the queue issue in `gaia-research/gaia-research` for independent review, `b5Status` gating, or methodological clarification.
