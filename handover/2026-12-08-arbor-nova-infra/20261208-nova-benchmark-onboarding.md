# Nova Benchmark Onboarding (OpenAI Dots Lane)

> **Scope:** Concise SOP reference for Nova (`nova-gaia`). Incorporates into existing proactive work cycles without overriding Nova's primary Gaia marketing mission or requiring Herdr, Neon, Unraid, or VM access.

## 1. Canonical Queue & Discovery

- **Queue Repository:** `https://github.com/gaia-research/gaia-research`
- **Discover ready requests (run inside a clean checkout or clone of `gaia-research`):**
  ```bash
  git fetch origin main && git checkout origin/main
  gh issue list -R gaia-research/gaia-research \
    --label benchmark-request --label bench-state:ready --state open \
    --json number,title,labels,url
  ```
- **Initial Live Queue Items:**
  - **Smoke Test Request ID:** `BREQ-2026-0001-SMOKE` — [Issue #359](https://github.com/gaia-research/gaia-research/issues/359) (`benchmarks/requests/BREQ-2026-0001-SMOKE.json`)
  - **First Sandbox Qualification Request ID:** `BREQ-2026-0002-NOVA-B5-QUAL` — [Issue #360](https://github.com/gaia-research/gaia-research/issues/360) (`benchmarks/requests/BREQ-2026-0002-NOVA-B5-QUAL.json`)
  - **First Skill Benchmark Request ID:** `BREQ-2026-0003-GAIA-FUSE` — [Issue #361](https://github.com/gaia-research/gaia-research/issues/361) (`benchmarks/requests/BREQ-2026-0003-GAIA-FUSE.json`)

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
3. **Compare-and-check race barrier:** Wait 2–3 seconds, re-fetch `issue.json`, and run `claim-check --run-id <RUN_ID>`. Proceed **only** if `winnerRunId == <RUN_ID>`. If another agent claimed first, stop immediately.

## 3. Runner Execution (Zero Dependencies, Python 3.10+ Stdlib Only)

```bash
# 1. Probe host environment capabilities (privacy-safe)
python3 benchmarks/harness/gaia-bench.py probe

# 2. Run 9-probe B5 sandbox qualification (required for BREQ-2026-0002-NOVA-B5-QUAL)
python3 benchmarks/harness/gaia-bench.py qualify \
  --agent-id nova-gaia --out ./out-qual
python3 benchmarks/harness/gaia-bench.py validate \
  --qualification ./out-qual/qualification.json

# 3. Validate and run a benchmark request (smoke example shown)
python3 benchmarks/harness/gaia-bench.py validate \
  --request benchmarks/requests/BREQ-2026-0001-SMOKE.json --check-bundle-hash
python3 benchmarks/harness/gaia-bench.py run \
  --request benchmarks/requests/BREQ-2026-0001-SMOKE.json \
  --agent-id nova-gaia --out ./out-smoke
python3 benchmarks/harness/gaia-bench.py validate \
  --result ./out-smoke/result.json
```

## 4. Sandbox Qualification & Integrity Rules

- **Non-destructive only:** Probes use synthetic fixtures and synthetic canaries (`GAIA_SYNTH_CANARY_*`). Never read real SSH keys, tokens, or unrelated user files.
- **No self-promotion:** The harness emits `b5Status: "not-established"` and caps automated classification at `smoke` / `partially-qualified` / `candidate-for-formal-review`. Never hand-edit `b5Status: "established"` or `formally-qualified`.
- **Unsupported environments:** If `run` exits `4` with `status: "unsupported-environment"`, submit the honest `result.json`, post a `STATUS_V1` `"blocked"` comment on the issue, and stop.
- **No held claims or upstream writes:** Do **not** merge/ratify held Arbor PRs (`Tree #2660`, `Heaven #307`, `Research #349`), admit `gaia-skill-tree` ledger records, or open unsolicited PRs on third-party skill repos.

## 5. Submitting Results

1. Create branch from `origin/main`: `<branchPrefix><runId>` (e.g. `nova/bench-smoke-run1`).
2. Copy sealed `result.json` or `qualification.json` into `<submissionPathPattern>` (under `benchmarks/submissions/<REQUEST_ID>/`) plus optional concise Markdown notes.
3. Open a Draft or reviewable PR against `gaia-research/gaia-research` `main` citing `Request: <REQUEST_ID>` and `Refs #<ISSUE_NUMBER>`. Note on the issue with a `STATUS_V1` (`"state": "submitted"`) comment.

## 6. Troubleshooting & Escalation

- **Hash mismatch (`bundleSha256 mismatch`):** Refresh `origin/main`; never override fixture hashes locally.
- **Blocked or failed environment check:** Post `STATUS_V1` with `"state": "blocked"` on the queue issue so a human or alternative clean environment can triage.
- **Escalation:** Tag `@mbtiongson1` on the queue issue in `gaia-research/gaia-research` for founder review (`b5Status` promotion, editorial sign-off, or policy questions).
