# Scheduled CI Repair Report (2026-11-25)

> **Reconciled Campaign Record (2026-12-06):** The November 25–26 repair snapshots and cloud takeover notes below are preserved for audit traceability. All three repair lanes (`marketing-tasks#311`, `gaia-research#340`, `gaia-skill-tree#2526`) were subsequently rebased onto current `main`, modernized, independently reviewed (`pi-reviewer` on `openai-codex/gpt-6.1-terra:high`), verified on hosted CI, and **MERGED** on 2026-12-06 under reconciliation campaign `20261206-gaia-pr-reconciliation`. Interim weekly watcher PR `gaia-skill-tree#2493` was closed as **SUPERSEDED** by `gaia-skill-tree#2526`.

---

## Reconciled Summary Table (2026-12-06 Final State)

| Lane | Repository | PR | Final Merged / Settled Commit | Independent Review (`pi-reviewer`) | Hosted CI | Final Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Lane 1** | `gaia-research/marketing-tasks` | [#311](https://github.com/gaia-research/marketing-tasks/pull/311) | Squash-merged `1a89110fbd06806bb0a954d79ef4da675971b426` (`mbtiongson1`) | v8 `clean` (`openai-codex/gpt-6.1-terra:high`) | 3/3 checks green (`validate`, `verify 3.11/3.13`) | **MERGED** |
| **Lane 2** | `gaia-research/gaia-research` | [#340](https://github.com/gaia-research/gaia-research/pull/340) | Merged `f1aadf336ca5be190ba91c4d88f7f53e2aaa2000` (`mbtiongson1`) | `clean` (`openai-codex/gpt-6.1-terra:high`) | 4/4 checks green (`craft-ci`, build, vocabulary, Workers) | **MERGED** |
| **Lane 3** | `gaia-research/gaia-skill-tree` | [#2526](https://github.com/gaia-research/gaia-skill-tree/pull/2526) | Merged `6efc4467e619345a39c99356252039d4495466c1` (`mbtiongson1`) | v4 `clean` (`openai-codex/gpt-6.1-terra:high`) | 14/14 checks green (CodeQL, Ruff, schema, guards, smoke) | **MERGED** |
| **Interim** | `gaia-research/gaia-skill-tree` | [#2493](https://github.com/gaia-research/gaia-skill-tree/pull/2493) | Closed without merge | N/A | N/A | **SUPERSEDED** by `#2526` |

---

## Reconciled Lane Details (2026-12-06)

### Lane 1 — `gaia-research/marketing-tasks#311` (`.github/workflows/blog-syndication.yml`)

- **Final Disposition:** **MERGED** at `1a89110fbd06806bb0a954d79ef4da675971b426` (single author `mbtiongson1`).
- **Scope Verified:**
  - Transactional staged queue synchronization and rollback in `scripts/blog-syndication.py`.
  - Syntax-aware LaTeX/math placeholder detection (`EXPLICIT_MATH_PLACEHOLDER_RE`, currency excluded) and hardened stdlib YAML frontmatter parsing in `queue/validate-queue.py`.
  - Safe workflow concurrency, PR branch reuse, and hosted verification in `.github/workflows/blog-syndication.yml`.
- **Verification on Reconciled HEAD:**
  - `python3 queue/validate-queue.py` → `119` queue files validated `OK`.
  - `python3 -m unittest discover -s tests` → `106/106` passing both with and without PyYAML.
  - 2x isolated CLI syndication repro → idempotent (`BEFORE=10 AFTER1=46 AFTER2=46`, second run zero writes).
  - Independent review: `pi-reviewer` v8 (`openai-codex/gpt-6.1-terra:high`) → `Status: clean`; 3/3 hosted CI checks green.

### Lane 2 — `gaia-research/gaia-research#340` (`.github/workflows/craft-registry-resync.yml`)

- **Final Disposition:** **MERGED** at `f1aadf336ca5be190ba91c4d88f7f53e2aaa2000` (single author `mbtiongson1`, resolving the earlier commit-authorship hold).
- **Scope Verified:**
  - Craft test decoupling from mutable upstream Skill Tree registry fixtures (`scripts/craft/` & semantic invariant tests).
  - `data/craft/*.json` regenerated against read-only `gaia-skill-tree` `main` (`318` nodes, `468` named skills).
  - Credential hygiene (`persist-credentials: false` on `_skilltree`, removal of `GAIA_SKILL_TREE_RO_TOKEN` write fallback, explicit `pr-auth` preflight).
- **Verification on Reconciled HEAD:**
  - `npm run lint` clean; `238/238` Vitest tests passing; `check-lexicon.ts` `0` findings.
  - Independent review: `pi-reviewer` (`openai-codex/gpt-6.1-terra:high`) → `Status: clean`; 4/4 hosted CI checks green.

### Lane 3 — `gaia-research/gaia-skill-tree#2526` (`.github/workflows/upstream-watcher.yml` & `.github/workflows/upstream-approve.yml`)

- **Final Disposition:** **MERGED** at `6efc4467e619345a39c99356252039d4495466c1` (superseding interim weekly watcher PR `gaia-skill-tree#2493`, which was closed).
- **Scope Verified & Rollout Safety:**
  - Resolved the November approval-consumer gap atomically via `STEWARD_ISSUE_HYGIENE_V2`: scheduled `MODE=batch` + `--scheduled-repo-envelope` in `upstream-watcher.yml` / `scripts/upstream_watcher/watcher.py` and the hardened envelope-aware consumer in `upstream-approve.yml` both activate **only** when `STEWARD_ISSUE_HYGIENE_V2=true`.
  - Because `STEWARD_ISSUE_HYGIENE_V2` remains **unset**, scheduled runs continue executing `--scheduled-legacy-fanout` matching `legacy-approve` until explicit activation.
  - Hardened `upstream-approve.yml` supports `named_skill_id`, `finding_sha256`, and `approved_source_url` dispatch inputs, preserves `# shared-child-lookup v1` fail-closed guards while isolating selected envelope findings from sibling open children across all attribution signals (`**Suggested ID:**` body fields and `[intake]` titles), and always emits non-closing `Refs #N` for `IS_ENVELOPE == "true"` PRs regardless of finding count.
- **Verification on Reconciled HEAD (`92199c99b9ca7be81d6b0018fa95402f0ee622b1`, 0-byte diff delta over `#2670`):**
  - Local suites passing (`248 passed`, `25 passed`, `21 passed`, `169 passed`), AST unused-import scan `0` findings.
  - Independent review: `pi-reviewer` v4 (`openai-codex/gpt-6.1-terra:high`) → `Status: clean`; 14/14 hosted CI checks green.

---

## Historical Timeline (2026-11-25 — 2026-11-26)

### 1. Initial Antigravity Repair Snapshot (2026-11-25)

1. **Lane 1 (`marketing-tasks#311`, `0f251def`)**: Fixed legacy manifest heading target, added math-aware placeholder validation (`EXPLICIT_MATH_PLACEHOLDER_RE`, dollar-amount currency exclusion), added fail-closed `parse_blog_posts`, and made queue mutation transactional. `validate-queue.py` (`111` files) and `88` unit tests passed locally, but Terra Pass 10 was blocked on Codex usage quota and hosted CI subsequently failed on flow mappings `{a: b}` in the stdlib YAML fallback when PyYAML was absent.
2. **Lane 2 (`gaia-research#340`, `c2bbfcf7`)**: Decoupled deterministic Craft tests from mutable upstream Skill Tree fixtures, regenerated `data/craft/*.json`, and fixed `_skilltree` credential leakage / read-only fallback token handling. Terra passed cleanly on `c2bbfcf7`, though hosted `craft-ci` failed on cold parallel `npx tsx` downloads.
3. **Lane 3 (`gaia-skill-tree#2526`, `a9222e7d`)**: Introduced `--scheduled-repo-envelope`, shallow-checkout `historicalAuthorityCommit` fetch, and `_safe_authority_repo` hardening in `repository_batch.py`, leaving `upstream-approve.yml` un-wired and Terra Pass 3 blocked on Codex quota.

### 2. Cloud Takeover & Code Review Round (2026-11-25 — 2026-11-26)

- **Cloud CI Stabilization (`2026-11-25`):** Fixed stdlib YAML flow-mapping parsing on PyYAML-less runners (`marketing-tasks#311`), eliminated `npx` race conditions (`gaia-research#340`), and removed an unused `import re` flagged by Ruff F401 (`gaia-skill-tree#2526`), bringing hosted CI green across the takeover heads (`bcf8d546`, `4bd057fd`, `16a958e5`).
- **Authorized Interim Review (`2026-11-26`):** Executed forked `/code-review medium` passes cleanly across `marketing-tasks#311` (`6951fae0`), `gaia-research#340` (`15cdaa3a`), and `gaia-skill-tree#2526` (`fd957647`), leaving two unresolved governance holds: `gaia-research#340` commit authorship (`Claude <noreply@anthropic.com>` vs `CLAUDE.md` `mbtiongson1` policy) and `gaia-skill-tree#2526` approval-consumer wiring. Both holds were fully resolved during the 2026-12-06 reconciliation pass before merging.
