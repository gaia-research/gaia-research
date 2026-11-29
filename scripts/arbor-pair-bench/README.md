# arbor-pair-bench — controlled skill-pair benchmark harness (lab tool)

Harness, frozen fixtures, pre-registered protocol, run records and evidence for the first Gaia Arbor skill-pair
experiment ([report](../../content/reports/arbor-pair-bench/sol-loop-x-auto-office.md),
[runbook for the next pair](../../content/reports/arbor-pair-bench/skill-pair-runbook.md)).
Evidence class: **workstation smoke evidence** (ratification B5). Research stays here (D6); Arbor records live in `gaia-skill-tree`.

| Path | What |
|---|---|
| `protocol/` | `PROTOCOL.md` (pre-registered, three dated amendments), frozen task texts, `artifacts.json` (every pin and hash), `O4-deny-agy.txt` |
| `fixtures/` | `ledgerlite-F1.bundle`, `ledgerlite-F2.bundle`: git bundles of the two seeded-defect branches (exact shas in `artifacts.json`). F1 is retired as saturated. |
| `eval/F1`, `eval/F2` | Hidden acceptance tests (`D*` defects, `R*` guards), `defects.json` inventory, `run-eval.mjs`, and `reference-fix.patch` used only to validate the instrument |
| `bin/` | The harness: trial creation, Claude launch, task delivery, completion monitors, collectors, the Sol route shim (`sol-delegate`, declared adapter R1) |
| `data/runs.jsonl` | One `arbor-pair-run/v1` record per trial, valid and void. This is a research record, **not** a canon or Arbor schema; it exists so every number in the report traces to a file. |
| `data/VOID.md` | Trials excluded for harness faults, each with its cause |
| `evidence/<trial>/` | Raw reviewer replies, Office convergence records, orchestrator final reports, launch commands, scripted-user turns. Home paths sanitized. |

## Rebuild

The scripts assume the layout `~/arbor-bench/{bin,tools,upstream,fixture,eval,eval2,protocol,state,arena,meta,results,briefs}`; copy `bin/` and `protocol/` there and put the
two pinned skill repos under `upstream/` (`t3dotgg/tstack@11e37a7`, `Hikari9/auto-office@68f4278`). Install Auto Office into a scoped uv tool dir with
`office install --no-hooks` and per-trial `OFFICE_DATA_HOME`, `OFFICE_STATE_HOME`, `OFFICE_USER_CONFIG`. Create each trial from a bundle (`git clone -b <branch> fixtures/ledgerlite-F2.bundle`), then
`start-trial` (Claude arms) or `start-office-trial` (Office arms), `send-task`, `wait-settled` / `wait-office`, `collect-trial`, `tally-tokens`.
Subscription auth only; no API keys are read or written by any script.

Auto Office is licensed Proprietary: nothing from its repository is copied here.

## Round 2 additions (2026-11-29)
Protocol v2.1 (`protocol/PROTOCOL-v2.md`, pre-registration hashes in `PREREG.json` and `PREREG-R2.json`), Amendment 1, three verbatim Opus reviews with lead responses, dated `CORRECTIONS.md`. Tools in `bin/`: `pair-preflight`, `activation-probe`, `rollout-facts`, `snapshotter`, `gate-check` (hard stop), `pair-trial` (anchor runner). Fixtures `fixtures/R` (repair, candidate R1 with a hashed 18-mutation pool) and `fixtures/R2` (build, 15 hidden tests, ambiguity audit, traceability). Data: `data/failures.jsonl` (ten-class attribution, schema in `schemas/`), `data/runs-v2.jsonl` (four calibration anchor runs, none comparison-eligible). Evidence: `evidence/calibration/{R1,R2}`, `evidence/probes/`, `evidence/preflight/`. Result: both candidates failed admission; the comparative matrix was not run.
