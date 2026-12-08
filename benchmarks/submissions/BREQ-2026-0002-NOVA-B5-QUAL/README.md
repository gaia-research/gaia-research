# Nova benchmark submission

Request: BREQ-2026-0002-NOVA-B5-QUAL (#360)

Agent: nova-gaia. Queue lease: `RUN-20261208T222019Z-ecc7dc09`. Harness receipt ID: `QUAL-20261208-74da93d6` (generated separately by the runner).

Runner, request and fixtures pinned to `0b8be713dcc41ce72c7c2a14913838aed8572338`. Executed in Nova’s own cloud sandbox using Gaia Bench 0.1.0 and Python 3.12.16.

All nine synthetic probes ran; 4 pass, 5 partial, 0 fail. The runner classified the environment as partially-qualified with b5Status not-established. Per-trial folders and scrubbed environment variables worked, but same-UID children could read sibling synthetic files and write across trial boundaries, shared temporary space remained writable, and egress enforcement was not verified. Runtime inventory, repeated fixture preparation, cleanup and receipt integrity passed. No real credentials or external systems were probed; no live model identity was attested. Use offline deterministic fixtures only in this lane pending independent review and further qualification.

Independent review pending. No B5 promotion, ledger admission, stamp, or publication approval is claimed.
