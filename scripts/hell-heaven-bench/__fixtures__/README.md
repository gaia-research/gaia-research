# Benchmark fixtures

Frozen inputs the benchmark code of record loads. Nothing here is edited in
place: a fixture changes only by adding a new, separately named copy.

## `check-claims/`

Self-test documents for the claims-provenance gate. Named by expectation; see
`../check-claims.test.ts`.

## `impeccable-3.9.1/`

The skill contract the M2 live demo and the KC9 three-minute demo load on their
curated arm.

| | |
|---|---|
| File | `impeccable-3.9.1/SKILL.md` |
| Source | `.agents/skills/impeccable/SKILL.md` at `9a2a3e4` (Impeccable v3.9.1) |
| sha256 | `14c4642368557af1f7bbaaac0aa184b791e6d70665dfd8fc53d8d4124f81abb8` |
| Pinned by | every `hh-ledger/v1` record whose `skillsLoaded` names `impeccable`, and `content/reports/hh-benchmark/data/kc9-demo-transcript.jsonl` |
| Loaded by | `../demo-m2-floor-live.sh`, `../demo-kc9-live.sh` |

**Why it is frozen.** Both demos originally loaded the repo's working copy of
the skill at `.agents/skills/impeccable`. That copy is tooling and follows
upstream, while the committed records name the contract by `sha256(SKILL.md)`.
When the working copy was upgraded to v4 on 2026-12-25 the two parted: v4
restructured the skill, and the KC9 answer term ("side-stripe borders", first
entry under v3's *Absolute bans*) is no longer in it. Loading the frozen bytes
keeps the published runs reproducible against the contract the records name.

Only `SKILL.md` is kept. It is the whole measured contract: the standing dose
is priced from its frontmatter listing line and the invocation dose from its
body, and both demos run with `--allowedTools Skill`, so nothing else in the
original skill directory was reachable.

Verify:

```bash
sha256sum scripts/hell-heaven-bench/__fixtures__/impeccable-3.9.1/SKILL.md
```
