# Recount (gaia-arbor-verify step 5 and 6), claude-haiku-5-5

QUALIFICATION ONLY. Workstation smoke evidence (B5). Done by the same single agent that ran the pipeline; it did not write the original analysis code but did patch `endTime()` (Amendment 2). That is not an independent recount: disclosed.

From `trials/*/record.json` directly (not from the summary):

| arm | recorded | counted | excluded | codeword-present ones | skill activated |
|---|---|---|---|---|---|
| placebo | 1 | 1 | 0 | 0 of 1 | n/a |
| kestrel-named | 1 | 1 | 0 | 1 of 1 | 1 of 1 |

Matches `analysis/summary-claude-haiku-5-5.json`. `lab-analyze` was rerun after the Amendment 2 fix; summary JSON is byte-identical to the pre-fix copy (see `lab-compare-outputs` result in Amendment 2).

Launch-receipt checks (H8), all four records (preflight, calibration, two matrix trials): `launchReceipt.sha256` equals the sha256 of the committed `launch-receipt.json`; `isolation.verified` true; `claude-zero-bench verify-receipt` ok with no errors or warnings; evidence class `sandboxed-candidate (claude-zero-bench); B5 qualification pending founder`; Claude Code 2.1.335; one contrast key across the two counting records (status `matched`).

Exclusions: none among counted records. Two LAUNCH_FAULT records (`trials-excluded/*.r1.1`) came from a first `lab-run` whose Herdr pane shell lacked `CLAUDE_CONFIG_DIR` (launcher refusal AUTH_UNAVAILABLE: no model call was made); rerun once under Amendment 1 item 3 with `--rerun-faults` and the config dir set. Reused trial ids: both matrix ids.
