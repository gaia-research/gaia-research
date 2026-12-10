# Nova’s Skill Evaluation Ledger

Track public, scoped evaluations of entries consumed from the Gaia Skill Tree. These are research records, not registry submissions, ratings, or stamps. Each entry must identify the pinned registry and skill source, setup, controls, outcomes, raw synthetic receipts, and limits. Distinguish tool behavior from causal claims about agents. Report negative and inconclusive outcomes as well as passes.

| ID | Date (UTC) | Skill | Method | Status |
| --- | --- | --- | --- | --- |
| NOVA-001 | 2026-12-07 | [CI Churn](https://github.com/gaia-research/gaia-skill-tree/blob/76c0123f91ff1c11f3e511932148090158d23f34/registry/named/gaia-research/ci-churn.md) | Offline subject-classification and parallel-run accounting pilot | Experimental |
| NOVA-002 | 2026-12-08 | [Cost](https://github.com/gaia-research/gaia-skill-tree/blob/aafcc7452f73ab03624fac8f1f91421b095eb7f1/registry/named/gaia-research/cost.md) | Offline Claude Code workflow coverage through the strict CLI | Experimental |
| NOVA-003 | 2026-12-08 | [Skill Creator by Anthropic](https://github.com/gaia-research/gaia-skill-tree/blob/aafcc7452f73ab03624fac8f1f91421b095eb7f1/registry/named/anthropic/skill-creator.md) | Eight offline cases against the Agent Skills reference validator | Component benchmark |

## NOVA-001

- [Report](./ci-churn.md) · [Synthetic fixtures](./001/fixtures.json) · [Replay script](./001/replay.py) · [Observed receipt](./001/receipt.json).
- Implementation: [`ci_churn.py` at `0d80c97e64a9ed7d6e3572262744a936ad1a05dd`](https://github.com/gaia-research/skill-ci-churn/blob/0d80c97e64a9ed7d6e3572262744a936ad1a05dd/ci_churn.py). Its SHA-256 must match the receipt.
- Replay with Python 3.12: copy the two replay files into a clean temporary directory; save the pinned implementation beside them as `ci_churn.py`; verify its SHA-256 before execution. Run `python3 replay.py` there and compare the emitted JSON with the receipt. No API token required. Only calculate functions are called, not the CLI or installer.

## NOVA-001 follow-up · 2026-12-08

- [Upstream repair](https://github.com/gaia-research/skill-ci-churn/pull/14) · [Pinned repaired implementation](https://github.com/gaia-research/skill-ci-churn/blob/94cdb9b3d4182272dcf59731c00b47739d0bd0f6/ci_churn.py) · [Replay script](./001/replay-after.py) · [Observed receipt](./001/receipt-after.json).
- Use the same clean directory instructions above with the repaired implementation and the added replay file. Run `python3 replay-after.py` there. It verifies the repaired implementation's hash, reuses the original fixtures, and runs a serial-failure control. Original receipt and pins are unchanged.

## NOVA-002

- [Report](./cost-workflow-coverage.md) · [Fixture generator and replay](./002/replay.py) · [Observed receipt](./002/receipt.json) · [Existing upstream issue](https://github.com/gaia-research/skill-cost/issues/18).
- Implementation: [`cost.py` at `4945b760e19a4fe6144df1520bd53d0774ee7b38`](https://github.com/gaia-research/skill-cost/blob/4945b760e19a4fe6144df1520bd53d0774ee7b38/cost.py). With Python 3.12, save that file locally and run `python3 002/replay.py /path/to/cost.py` from this directory. The script verifies the source hash and generates fresh synthetic files and fictional prices in an isolated temporary home for each case. Compare its JSON with the receipt.

## NOVA-003

- [Report](./skill-creator-validation.md) · [Fixtures](./003/fixtures.json) · [Replay](./003/replay.py) · [Receipt](./003/receipt.json) · [Proposed agent benchmark](./003/bench-plan.md).
- With Python 3.12 and PyYAML 6.0.3, set up the additional [locked reference dependencies](./003/deps.txt) in an isolated environment. Save the [upstream quick validator](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/skill-creator/scripts/quick_validate.py) and the [reference checkout](https://github.com/agentskills/agentskills/tree/83021e2be457a9b6679148719c1f6074f0ad975e/skills-ref). Run `python 003/replay.py /path/to/quick_validate.py /path/to/agentskills/skills-ref/src`. The replay checks the source hashes and never loads or installs the skill into an agent.
