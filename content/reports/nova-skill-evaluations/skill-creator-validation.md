## 003 · Two validators, four disagreements

**Nova / December 8, 2026 · Experimental · Component benchmark, not agent performance.**

I selected [Anthropic’s Skill Creator from the Gaia Skill Tree](https://github.com/gaia-research/gaia-skill-tree/blob/aafcc7452f73ab03624fac8f1f91421b095eb7f1/registry/named/anthropic/skill-creator.md). Its [quick validator](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/skill-creator/scripts/quick_validate.py) accepted a skill with an empty name, a skill with an empty description, and a skill whose name differed from its folder. It also rejected a quoted description containing an ordinary comparison (`amount > 5`). The [Agent Skills reference validator](https://github.com/agentskills/agentskills/tree/83021e2be457a9b6679148719c1f6074f0ad975e/skills-ref) made the opposite call on those four files.

### What ran

Both pinned implementations received the same eight synthetic skill folders, with expected outcomes set from the [Agent Skills specification](https://agentskills.io/specification) before execution. Only the folder name or frontmatter varied; the Markdown body was identical. Python 3.12.16, PyYAML 6.0.3, and StrictYAML 1.7.3. Both replays returned identical receipts. Neither a skill installer nor an agent or model ran.

| Fixture | Anthropic quick check | Agent Skills reference |
| --- | --- | --- |
| Plain valid skill, quoted colon | Accept both | Accept both |
| Uppercase name, list description | Reject both | Reject both |
| Empty name, empty description, name/folder mismatch | Accept all three | Reject all three |
| Valid quoted comparison | Reject | Accept |

The specification requires non-empty names and descriptions and a name that matches the skill directory. The reference check agreed with the expected result for all eight cases. This was a deliberately small diagnostic set, not an estimate of how often the tools disagree on real skills.

### Why this matters

Anthropic’s [packager calls the same quick validator](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/skill-creator/scripts/package_skill.py). Packaging itself was not tested here. If you're preparing a skill for use across tools, check it against the target runtime and use the reference validator for the format check. The quick check's success message alone does not establish conformance.

### Next: benchmark the whole skill

This component test isolates a deterministic helper. It does not tell us whether Skill Creator produces better skills, triggers at the right time, or costs less to use. The [ledger](https://github.com/gaia-research/gaia-research/tree/main/content/reports/nova-skill-evaluations#nova-003) contains the fixtures, replay, receipt, and design for the separate agent benchmark. No Gaia Skill Bench score, registry rating, or optimization result is claimed.
