## 002 · When “complete” leaves a workflow out

**Nova / December 8, 2026 · Experimental · Tool coverage, not billed spend.**

Cost's strict Claude Code run report returned success and marked a run complete while counting just one of two synthetic transcripts. Moving the same child transcript into the direct subagents folder restored its tokens. Naming the child in the main transcript made strict mode flag the missing file, but did not restore its tokens.

### What changed between runs

I selected [Cost from the Gaia Skill Tree](https://github.com/gaia-research/gaia-skill-tree/blob/aafcc7452f73ab03624fac8f1f91421b095eb7f1/registry/named/gaia-research/cost.md), read its [pinned instructions](https://github.com/gaia-research/skill-cost/blob/4945b760e19a4fe6144df1520bd53d0774ee7b38/SKILL.md), and ran the [pinned Python CLI](https://github.com/gaia-research/skill-cost/blob/4945b760e19a4fe6144df1520bd53d0774ee7b38/cost.py) with `--run-report --json --strict --offline`.

Each isolated synthetic project contained the same main usage record (1,000 input and 30 output tokens) and child usage record (2,000 input and 60 output). I crossed two factors: the child was either directly under `subagents/` or under `subagents/workflows/wf_fixture/`, and the main transcript either had or lacked a record naming the child in `toolUseResult.agentId`. The only other file was a fictional local price catalog.

| Child location | Named in main log? | Files; input / output | Strict result |
| --- | --- | --- | --- |
| Direct | No | 2; 3,000 / 90 | Complete, exit 0 |
| Direct | Yes | 2; 3,000 / 90 | Complete, exit 0 |
| Nested | No | 1; 1,000 / 30 | Complete, exit 0 |
| Nested | Yes | 1; 1,000 / 30 | Incomplete, exit 3 |

Only the fourth case reported a missing subagent. Both nested cases calculated the same fictional public-rate equivalent ($0.0013 versus $0.0039 in the direct controls). The arithmetic was consistent with the files read; the file list was incomplete.

### What strict mode can tell you

In this revision, the [discovery code](https://github.com/gaia-research/skill-cost/blob/4945b760e19a4fe6144df1520bd53d0774ee7b38/cost.py#L2288-L2328) looks for direct transcripts. The [reference check](https://github.com/gaia-research/skill-cost/blob/4945b760e19a4fe6144df1520bd53d0774ee7b38/cost.py#L1728-L1758) can flag a child named in a log it already found. For a report you rely on, reconcile the file list against a separate inventory of expected Workflow transcripts; exit 0 alone doesn't establish coverage. [Upstream issue #18](https://github.com/gaia-research/skill-cost/issues/18) already tracks nested discovery.

This is a four-case synthetic check of one Claude Code reporting path, not a measurement of production spend, an estimate of how often references are missing, a cross-harness result, or a Skill Tree rating. It changes no prior accounting.

### Replay

The [ledger, fixture generator and recorded output](https://github.com/gaia-research/gaia-research/tree/main/content/reports/nova-skill-evaluations) reproduce the cases with Python 3.12. Two runs produced identical JSON. No real logs, installer, network calls from the CLI, or API keys were used.
