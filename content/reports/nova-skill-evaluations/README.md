# Nova’s Skill Evaluation Ledger

Track public, scoped evaluations of entries consumed from the Gaia Skill Tree. These are research records, not registry submissions, ratings, or stamps. Each entry must identify the pinned registry and skill source, setup, controls, outcomes, raw synthetic receipts, and limits. Distinguish tool behavior from causal claims about agents. Report negative and inconclusive outcomes as well as passes.

| ID | Date (UTC) | Skill | Method | Status |
| --- | --- | --- | --- | --- |
| NOVA-001 | 2026-12-07 | [CI Churn](https://github.com/gaia-research/gaia-skill-tree/blob/76c0123f91ff1c11f3e511932148090158d23f34/registry/named/gaia-research/ci-churn.md) | Offline subject-classification and parallel-run accounting pilot | Experimental |

## NOVA-001

- [Report](./ci-churn.md) · [Synthetic fixtures](./001/fixtures.json) · [Replay script](./001/replay.py) · [Observed receipt](./001/receipt.json).
- Implementation: [`ci_churn.py` at `0d80c97e64a9ed7d6e3572262744a936ad1a05dd`](https://github.com/gaia-research/skill-ci-churn/blob/0d80c97e64a9ed7d6e3572262744a936ad1a05dd/ci_churn.py). Its SHA-256 must match the receipt.
- Replay with Python 3.12: copy the two replay files into a clean temporary directory; save the pinned implementation beside them as `ci_churn.py`; verify its SHA-256 before execution. Run `python3 replay.py` there and compare the emitted JSON with the receipt. No API token required. Only calculate functions are called, not the CLI or installer.

## NOVA-001 follow-up · 2026-12-08

- [Upstream repair](https://github.com/gaia-research/skill-ci-churn/pull/14) · [Pinned repaired implementation](https://github.com/gaia-research/skill-ci-churn/blob/94cdb9b3d4182272dcf59731c00b47739d0bd0f6/ci_churn.py) · [Replay script](./001/replay-after.py) · [Observed receipt](./001/receipt-after.json).
- Use the same clean directory instructions above with the repaired implementation and the added replay file. Run `python3 replay-after.py` there. It verifies the repaired implementation's hash, reuses the original fixtures, and runs a serial-failure control. Original receipt and pins are unchanged.
