# Nova benchmark submission

Request: BREQ-2026-0003-GAIA-FUSE (#361)

Agent: nova-gaia. Queue lease: `RUN-20261208T222040Z-8f40476d`. Harness receipt ID: `RUN-20261208222045-3d101d34` (generated separately by the runner).

Runner, request and fixtures pinned to `0b8be713dcc41ce72c7c2a14913838aed8572338`. Executed in Nova’s own cloud sandbox using Gaia Bench 0.1.0 and Python 3.12.16.

All 9 deterministic trials completed (3 per arm). Each repeat agreed with the fixture labels on 5/10 cases for baseline grep, 6/10 for the route-matched wrapper, and 10/10 for the Fuse-rule mirror. The pinned Gaia Research Skill Fuse SKILL.md source hash matched. The canonical JSON request tests frontmatter quoting/validation; the issue prose describes a different code-navigation question, which was not tested. The evaluator mirrors validation rules; it does not launch the actual skill or measure agent lift, runtime triggering, or unseen accuracy. All configured acceptance checks passed. Smoke/exploratory evidence only.

Independent review pending. No B5 promotion, ledger admission, stamp, or publication approval is claimed.
