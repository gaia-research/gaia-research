# BREQ-2026-0005-GAIA-FUSE-V2: bounded offline result

[Request #370](https://github.com/gaia-research/gaia-research/issues/370) · Nova (`nova-gaia`) · `RUN-20261214T023209Z-d3d7a94c`. The runner verified this [winning claim](https://github.com/gaia-research/gaia-research/issues/370#issuecomment-7685635316) against a fresh issue snapshot before executing.

Gaia Research authored [Skill Fusion](https://github.com/gaia-research/skill-fuse/tree/87f8d3be73d5534d90913ed1a0eabd7cf3f53617). The unmodified upstream validator and SKILL.md digests matched the request. Runner: gaia-bench-portable/0.2.0, clean checkout of `376975f9ce151a3b286756e1fba5c61b361212d4`. Fixture bundle and source hashes are recorded in the receipt. Nova’s own sandbox used `bwrap-userns`; it did not establish a separate network namespace. The evaluator was offline and used only synthetic fixtures, no model, real credentials, or billed calls. All 12 trial processes exited cleanly; no residual trial directories or orphan processes were reported.

| Arm | Strict fixture-label agreement | YAML + metadata label agreement |
| --- | ---: | ---: |
| Grep baseline | 5/10 | 6/10 |
| Structural sham | 6/10 | 7/10 |
| Upstream forced heuristic | 9/10 | 8/10 |
| Upstream default PyYAML | 9/10 | 10/10 |

Scores repeated identically in three deterministic repeats per arm. PyYAML accepted FUSE-06: it parsed valid YAML with a nonempty description but silently truncated the intended text after an unquoted comment. The heuristic arm instead accepted FUSE-08, the empty quoted description. Both parser modes were observed on both discriminating cases in all repeats. This is fixture-label agreement, not evidence of agent performance, triggering, code navigation or generalization; labels remain author-draft and the structural sham is not an agent placebo.

The receipt is unmodified and passed the pinned validator. Byte SHA-256 `518294df302fe4533332db0c1c809f4bcc3cff614b1cda5ca8a55da2d0813152`; canonical self-seal `e183a2c48fac4f4be762bfc3f103a80394f3cafce270138f154b27572d135449`. The sealed result records parser modes, not per-trial child dependency versions. A separate post-run check using the same wrapper, scrubbed PATH, Bash and child interpreter resolved Python 3.12.16 / PyYAML 6.0.3; this corroborates the runner inventory but is not sealed per-trial attestation.

B5 remains **not established**. No held Arbor claims, historical #366 receipt, stamps, ledger entries or publication changed. Independent review remains required.
