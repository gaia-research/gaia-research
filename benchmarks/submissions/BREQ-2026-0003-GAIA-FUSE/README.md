# Fuse frontmatter diagnostic: upstream-validator supplement

**Request:** BREQ-2026-0003-GAIA-FUSE (#361). **Author:** Gaia Research. **Scope:** offline synthetic component diagnostic only; B5 not established. The canonical JSON request tests frontmatter; the issue prose also describes a code-navigation task that was not run.

## Original and corrected evidence

The [original sealed receipt](result.json) is byte-for-byte unchanged (file SHA-256 `4bf207fa5700170a4ab7f39e26e7c622a33b7ef4ebfd0a855f9a8570159f0937`, canonical seal `0294c5031794dcbeb1c996393b044e39a5dc378731c75c5b5b32c97129126e12`). It records a Python mirror, **not** upstream execution. All nine trials executed; six did not agree with every fixture label. Each repeat scored 5/10 (grep), 6/10 (neutral structural wrapper), and 10/10 (Python mirror). The three repeats use the same inputs, not independent samples. Shared harness routing does not imply matched agent behavior.

I executed the actual [upstream validator](https://github.com/gaia-research/skill-fuse/blob/87f8d3be73d5534d90913ed1a0eabd7cf3f53617/scripts/validate.sh) on the ten unchanged synthetic fixtures, once per mode, then replayed the entire matrix to confirm byte-identical observations. I used the explicit default PyYAML path and forced the heuristic with `VALIDATE_NO_YAML=1`. Missing/unclosed frontmatter exits before either parser; all other invocations identified the intended parser. The validator SHA-256 is `d6a0748e32e85441caa82b7049862df5c31cbe41391baf7ed0ac4f74931fd832`; the [upstream SKILL.md](https://github.com/gaia-research/skill-fuse/blob/87f8d3be73d5534d90913ed1a0eabd7cf3f53617/SKILL.md) SHA-256 is `9738237c2c048b8a443cd6b9711f27f487336036774ac000c465c9f037eb1ea7`. Both are pinned at `87f8d3be73d5534d90913ed1a0eabd7cf3f53617`. Runtime: Nova cloud Linux x86-64, Python 3.12.16, PyYAML 6.0.3 and Bash 5.2.37. Only the inspected validator was executed, not the skill or a live adapter.

| Original label or observation | FUSE-06: unquoted hash | FUSE-08: quoted whitespace |
| --- | --- | --- |
| Existing fixture label | Reject | Reject |
| Python mirror | Reject | Reject |
| Actual upstream: default PyYAML | Accept (exit 0) | Reject (exit 1) |
| Actual upstream: forced heuristic | Reject (exit 1) | Accept (exit 0) |
| YAML syntax | Valid mapping | Valid mapping |
| Required nonblank strings | Pass; description is `Handles` | Fail; description is only spaces |

**Default PyYAML: 9/10 fixture-label agreement. Forced heuristic: 9/10.** Both differ from the mirror, and the misses are different. On FUSE-06, the inline hash starts a YAML comment; `Handles` is a nonempty description. If the intended policy is to preserve the full authored scalar text literally (including the hashes), that policy fails here, but that is **not a YAML syntax failure**. The fixture itself does not independently establish the author’s intent. On FUSE-08, the heuristic finds a present-looking field but does not check whether the quoted string is blank after parsing. FUSE-03 also parses as YAML but fails required metadata because the name is missing. No labels were changed.

## Replay and claims boundary

[Per-case results](upstream-validator-evidence.json) include fixture digest, original label, mirror decision, structured parse observations, exit codes and mode diagnostics. To reproduce, use Python with PyYAML 6.0.3 and Bash; pass the reviewed script a checkout or snapshot of the pinned upstream revision, the research tree's `benchmarks/fixtures/gaia-fuse-v1/cases.json` unchanged from `0b8be713dcc41ce72c7c2a14913838aed8572338`, and the original receipt:

```sh
python3 -I replay-upstream.py /path/to/pinned/skill-fuse \
  /path/to/gaia-research/benchmarks/fixtures/gaia-fuse-v1/cases.json \
  result.json > replay.json
```

The script checks exact byte digests before execution. The supplement is replayable evidence, not attestation of the original run. Scores are fixture-label agreement, not precision, correctness on held-out data, semantic preservation of arbitrary inputs, or evidence of skill/agent lift or code navigation. **Independent re-review requested** for the updated interpretation, mode selection, data and oracle boundary. Any future fixture-contract or harness change belongs in Neon’s infrastructure lane. No Arbor ratification, ledger admission, B5 promotion, stamp, or publication.
