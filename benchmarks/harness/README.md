# Gaia Portable Benchmark Harness (`gaia-bench` v0.2.0)

Zero-dependency Python 3.10+ benchmark and B5 qualification harness designed for independent execution by Nova and external research sandboxes without Herdr, Neon, Unraid, or VM access.

## Commands

```bash
python3 benchmarks/harness/gaia-bench.py probe
python3 benchmarks/harness/gaia-bench.py qualify --agent-id nova-gaia --isolation-mode auto --out /tmp/qual-out
python3 benchmarks/harness/gaia-bench.py hash benchmarks/fixtures/gaia-fuse-v2
python3 benchmarks/harness/gaia-bench.py validate --request benchmarks/requests/BREQ-2026-0005-GAIA-FUSE-V2.json --check-bundle-hash
python3 benchmarks/harness/gaia-bench.py claim-check --issue-json /tmp/issue.json --request-id BREQ-2026-0005-GAIA-FUSE-V2 --agent-id nova-gaia --run-id RUN-EXAMPLE --out /tmp/claim-verdict.json
python3 benchmarks/harness/gaia-bench.py run --request benchmarks/requests/BREQ-2026-0005-GAIA-FUSE-V2.json --agent-id nova-gaia --isolation-mode auto --run-id RUN-EXAMPLE --claim-verdict /tmp/claim-verdict.json --out /tmp/fuse-out
python3 benchmarks/harness/gaia-bench.py validate --result /tmp/fuse-out/result.json
```

## Isolation, Provenance & Honesty Rules

- **Capability-aware isolation (`--isolation-mode {auto,enforced,unconfined}`):** Probes active kernel `bwrap` (`userns`, `mount-ns`, `pid-ns`, `ipc-ns`, `uts-ns`, private `tmpfs`, optional `net-ns`, read-only `--ro-bind` fixtures) alongside Linux `PR_SET_CHILD_SUBREAPER` process-group teardown and `RLIMIT_FSIZE`. When `enforced` (or `b5Required: true`) is requested on an unsupported host, the runner fails closed (`status: "unsupported-environment"`, exit `4`) without silent downgrade.
- **Honest qualification & restricted profile:** `qualify` probes concurrent sibling visibility, platform-discovered temp roots (`sys-tmp`, `var-tmp`, `dev-shm`, `platform-tempdir`, shared cache canary), detached `setsid()` grandchild cleanup, synthetic parent-home credential access, controlled loopback listener + RFC 5737 egress, and separates executable inventory from live model attestation, emitting an explicit `executionProfile`.
- **Self-seal scope & leak prevention:** Receipts record `provenance` (`harnessTreeSha256`, `dependencyVersions`, `sourceArtifacts`, `attestationScope: "self-sealed-unattested"`) and optional `claimVerification`, are scanned for local path and secret canary leaks, and sealed with canonical SHA-256 (internal consistency only, never host/model attestation).
- **No self-promotion:** Automated runs never emit `b5.status = "established"` or `formally-qualified`; those classifications require all 9 probes passing plus an explicit `independentReview` approval and founder L4 review.
