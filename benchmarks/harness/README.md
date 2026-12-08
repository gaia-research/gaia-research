# Gaia Portable Benchmark Harness (`gaia-bench`)

Zero-dependency Python 3.10+ benchmark and B5 qualification harness designed for independent execution by Nova and external research sandboxes without Herdr, Neon, Unraid, or VM access.

## Commands

```bash
python3 benchmarks/harness/gaia-bench.py probe
python3 benchmarks/harness/gaia-bench.py qualify --agent-id nova-gaia --out /tmp/qual-out
python3 benchmarks/harness/gaia-bench.py hash benchmarks/fixtures/smoke-v1
python3 benchmarks/harness/gaia-bench.py validate --request benchmarks/requests/BREQ-2026-0001-SMOKE.json --check-bundle-hash
python3 benchmarks/harness/gaia-bench.py run --request benchmarks/requests/BREQ-2026-0001-SMOKE.json --agent-id nova-gaia --out /tmp/smoke-out
python3 benchmarks/harness/gaia-bench.py validate --result /tmp/smoke-out/result.json
python3 benchmarks/harness/gaia-bench.py claim-check --issue-json /tmp/issue.json --request-id BREQ-2026-0001-SMOKE --agent-id nova-gaia
```

## Isolation & Honesty Rules

- Every trial runs in a disposable `TemporaryDirectory` with scrubbed environment variables (`HOME`, `USERPROFILE`, `TMPDIR`, `XDG_*`) and sensitive substrings stripped.
- Receipts (`gaia.benchmark-result/v1`, `gaia.sandbox-qualification/v1`) are written outside trial directories, scanned for local path and secret canary leaks, and sealed with canonical SHA-256.
- Automated runs never emit `b5.status = "established"` or `formally-qualified`; those classifications require all 9 probes passing plus an explicit `independentReview` approval.
