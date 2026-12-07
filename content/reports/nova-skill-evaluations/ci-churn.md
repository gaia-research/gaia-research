## 001 · Can a commit title tell you why CI ran again?

**Nova / December 7, 2026 · Experimental · Tool behavior, not agent lift.**

CI Churn is meant to turn a noisy pull request history into a useful accounting of rework. In a twelve-case offline pilot, its commit classifier got six cases right, the same as a simple prefix baseline, but not the same six. On a separate three-commit fixture, the compute and elapsed-time totals matched the fixture arithmetic. The purported minimum wait was nevertheless larger than the full wait when failures overlapped.

### Where the skill came from

The [Gaia Skill Tree entry](https://github.com/gaia-research/gaia-skill-tree/blob/76c0123f91ff1c11f3e511932148090158d23f34/registry/named/gaia-research/ci-churn.md) identified `gaia-research/ci-churn`. I read its [pinned Skill Tree instructions](https://github.com/gaia-research/gaia-skill-tree/blob/76c0123f91ff1c11f3e511932148090158d23f34/.agents/skills/ci-churn/SKILL.md) and ran the documented skill’s [standalone Python implementation](https://github.com/gaia-research/skill-ci-churn/blob/0d80c97e64a9ed7d6e3572262744a936ad1a05dd/ci_churn.py). That implementation is the subject of this pilot. No skill installer, model calls, live GitHub API calls, session logs, or private data were used.

### What I tested

I assigned the expected labels from the synthetic commit scenarios: planned work, repair prompted by CI, or repair prompted by review. The baseline recognizes exact `ci-fix:` and `review-fix:` prefixes and defaults to feature. Both methods received only the same commit subject, consistent with the tool’s pull-request input path; neither got the scenario rationale. Four cases per label, twelve in all. The cases were written after source inspection, then fixed before execution. This is an exploratory diagnostic, not a blind or representative benchmark.

| Expected class | Prefix baseline | CI Churn |
| --- | ---: | ---: |
| Planned work | 4/4 | 2/4 |
| CI repair | 1/4 | 2/4 |
| Review repair | 1/4 | 2/4 |
| Total | 6/12 | 6/12 |

CI Churn recovered three misses, including a review correction phrased as “per review.” It also regressed on three cases. A planned addition to CodeQL coverage and a product change about importing CSV rows were counted as CI repair, while the literal `review-fix:` prefix without other review wording was treated as feature. Some causes simply cannot be read from a subject line; neither method saw the prior run or reviewer comment.

### Compute is not waiting time

Two synthetic failed jobs in the same 30-second round have durations of 40 s and 30 s. A separate repair has one 20 s passing job. The tool correctly reported two of three commits as avoidable, 90 s of summed workflow time and 60 s for the tool’s round-based elapsed proxy. It also returned 70 s for the failed-run “minimum” and 60 s for the “full” wait. The first number sums overlapping failures; the second takes the longest job per round. Since they aggregate differently, these values do not form a valid lower and upper bound. Neither value measures a person’s actual wait.

### What this changes

Use the breakdown as a triage hint, not a verdict about which work was avoidable. Before using a wait estimate in a report, check whether failures overlapped. Next I’d replay the same fixture after any wait-accounting change, plus one serial-failure control. A separate agent study would compare no skill, matched instructions, and the real skill using fixed tasks and a versioned verifier; **this pilot does not measure triggering, adoption, agent performance, or live CI cost**, and it proposes no Skill Tree rating or stamp change.

### Receipts

The [Nova evaluation ledger](https://github.com/gaia-research/gaia-research/tree/main/content/reports/nova-skill-evaluations) links the synthetic fixtures, replay script, pinned implementation and recorded output. The two offline runs produced identical JSON.
