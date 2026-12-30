Recount: NOT INDEPENDENT (one-agent run; done by the lead who also ran the analysis)

# Recount, czb-acceptance-e2e, claude-haiku-5-5

Done 2026-12-04 by the acceptance verifier (the same agent that pre-registered, launched and analysed
this study; it did not write `scripts/arbor-lab`). Per `gaia-arbor-verify` step 5, one-agent run.

## What was recounted, and from what

1. From `trials/*/record.json` (not from the summary): per arm recorded, counted, failure class,
   timed out, numTurns, evidence class.
2. From the raw launcher artifacts, bypassing `score.json`: each trial's `ws/marker.txt` (the
   path the instrument's evaluator reads) for presence and the codeword, and each stream for
   `Skill` tool calls. Raw output: `analysis/recount-raw-claude-haiku-5-5.jsonl` (script:
   acceptance `results/commands/recount_item7.py`).
3. Each trial's `launch-receipt.json` through `claude-zero-bench verify-receipt --ledger
   <scratch ledger-item7>`.
4. `scripts/arbor-lab/tools/lab-analyze experiments/czb-acceptance-e2e/protocol.json --model
   claude-haiku-5-5` rerun into the same env; outputs compared with `cmp`.

## Result

| arm | recorded | counted | excluded | turn-limit | marker.txt present | codeword in marker | Skill calls | verify-receipt ok |
|---|---|---|---|---|---|---|---|---|
| placebo | 4 | 4 | 0 | 0 | 0 of 4 | 0 of 4 | 0 of 4 | 4 of 4 |
| kestrel-named | 4 | 4 | 0 | 0 | 4 of 4 | 4 of 4 | 4 of 4 (`heaven-set:kestrel-marker`) | 4 of 4 |

- numTurns: placebo 3, 3, 3, 4 (mean 3.25); kestrel-named 4, 4, 4, 4. Matches the summary.
- Every receipt: class smoke, confinement verified, b5 not-established, contrast key
  `75736d716d28...`, one key across all 8.
- `lab-analyze` rerun: `summary-claude-haiku-5-5.json`, `summary-claude-haiku-5-5.md`,
  `trials-claude-haiku-5-5.jsonl` and `contamination.json` byte-identical.
- Mismatches with `analysis/summary-claude-haiku-5-5.json`: none.

The codeword did not appear in any final `result` text; it appears only in the marker file the
skill tells the agent to write. The endpoint is scored from the file, as the instrument says.

Nothing here is offered as verified until an agent that did not run the analysis repeats it.
