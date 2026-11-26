# Scheduled CI Repair Report (2026-11-25)

> **Superseded status — cloud takeover addendum at the end of this file.** The table below is the Antigravity snapshot. Hosted CI was actually **red on all three inherited heads**, including #340, which this table marks READY FOR REVIEW. See [§ Cloud takeover](#cloud-takeover--2026-11-25-claude-code-cloud-session) for the current heads, CI results and blockers.

All three repair PRs are **OPEN** for founder review (`autoMergeRequest: null`, zero merges, zero direct pushes to `main`, zero Steward interference).

---

## Summary Table

| Lane | Repository | PR | HEAD SHA | Terra Verdict | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Lane 1** | `gaia-research/marketing-tasks` | [#311](https://github.com/gaia-research/marketing-tasks/pull/311) | `0f251def6ee7c7e10b702b959b0aa7fb0f83d538` | Pass 9 (`180c9f84`): `issues_found` (2 warnings, fixed in `0f251def`); Pass 10 (`0f251def`): **BLOCKED** (`Codex error: The usage limit has been reached`) | **BLOCKED** *(awaiting Terra pass 10 after Codex quota reset)* |
| **Lane 2** | `gaia-research/gaia-research` | [#340](https://github.com/gaia-research/gaia-research/pull/340) | `c2bbfcf7baae1a90b46d1cb85fcc8fcd8d692978` | **`clean`** (bound to `c2bbfcf7`, read-only limits noted) | **READY FOR REVIEW** |
| **Lane 3** | `gaia-research/gaia-skill-tree` | [#2526](https://github.com/gaia-research/gaia-skill-tree/pull/2526) | `a9222e7d14140bd66c802caeaa855a3970ba74ee` | Pass 2 (`e6e2462c`): `issues_found` (2 warnings); Pass 3 (`a9222e7d`): **BLOCKED** (`Codex error: The usage limit has been reached`) | **BLOCKED** *(approval consumer route / Steward custody + Terra pass 3 quota)* |

---

## Lane 1 — `gaia-research/marketing-tasks` (`.github/workflows/blog-syndication.yml`)

- **PR:** `#311` — https://github.com/gaia-research/marketing-tasks/pull/311 (`OPEN`, `autoMergeRequest: null`)
- **HEAD Commit SHA:** `0f251def6ee7c7e10b702b959b0aa7fb0f83d538` (branch `fix/blog-syndication-ci-durability`, base `844a57ab5a2ad19d4d16c1c4e35c8e1cb4c0dc09`)
- **Durable Handoff:** [`docs/handovers/2026-11-25-blog-syndication-ci-repair.md`](https://github.com/gaia-research/marketing-tasks/blob/0f251def6ee7c7e10b702b959b0aa7fb0f83d538/docs/handovers/2026-11-25-blog-syndication-ci-repair.md)
- **Root Cause:** (1) `queue/validate-queue.py` flagged valid LaTeX closing braces (`\frac{P_{\text{write}}}{P_{\text{read}}}` in `orchestrator-tax-cold-cache` and `skill-evaluator-vs-skillopt`) as unresolved `{{...}}` placeholders; (2) `scripts/blog-syndication.py` targeted a legacy manifest heading removed from `queue/manifest.md`; (3) non-transactional validation/commit blocked `queue/state.json` from landing on `main`, so every scheduled run regenerated the same 36 tasks and failed identically; (4) workflow used auto-merge/force-push and did not run `tests/test_blog_syndication.py`.
- **Previous Repair Gap:** Prior patches did not add syntax-aware math parsing, left `validate-queue.py` decoupled from `GAIA_OPERATOR_VALIDATE_CMD`, lacked staged transactional rollback, and had no regression tests for LaTeX math, TS parser edge cases, or retry idempotency.
- **Implemented Fix:**
  - `queue/validate-queue.py`: syntax-aware math/code-fence placeholder detection (`EXPLICIT_MATH_PLACEHOLDER_RE`, currency `$5` excluded), hardened stdlib YAML frontmatter parser (`_member()` for unhashable values, strict `placeholders` typing), fail-closed `GAIA_OPERATOR_VALIDATE_CMD` reconciliation.
  - `scripts/blog-syndication.py`: fail-closed `parse_blog_posts` (`BlogParseError` on missing/unbalanced array, non-object tokens, spread properties, computed/concatenated required or optional fields, unsupported escapes; full JS/TS escape decoding), insertion under `## Active Pending Tasks`, staged validate-then-atomic commit with rollback, dedup by state/file/`source_slug`+channel, `human_gate: review`, `media: ""`, `media_required: true`.
  - `.github/workflows/blog-syndication.yml`: removed auto-merge and force-push, added `concurrency`, safe open-PR branch reuse + clean `origin/main` branching, runs `tests/test_blog_syndication.py`.
- **Validation Results (Offline Local Simulation — Not Hosted CI / Not Scheduled Production):**
  - `python3 queue/validate-queue.py` → `OK: 111 task files pass the engine schema.`
  - `python3 -m unittest discover -s tests` → `Ran 88 tests in 8.015s`, `OK`.
  - 2x isolated syndication repro against local `gaia-research/data/blog.ts` (23 posts) + `content/blog/`: Run 1 created `36` tasks (`blog-*.md`: `10 → 46`), validated `147` files (`OK`); Run 2 performed `0` disk writes with byte-identical `manifest.md` (`67af36e9...`) and `state.json` (`5ddd1fff...`) SHA-256 digests.
- **Terra Verdict:** Pass 9 on `180c9f84` returned `issues_found` (2 warnings: JS escape decoding in `_unescape_ts_string`, computed optional fields). Both were fixed with regression tests in `0f251def`. Pass 10 on `0f251def` failed with `Codex error: The usage limit has been reached` (exit 1). No substitute model was used.
- **Status:** **BLOCKED** — re-run Terra (`pi-reviewer`) against `0f251def6ee7c7e10b702b959b0aa7fb0f83d538` once Codex quota resets before merging.

---

## Lane 2 — `gaia-research/gaia-research` (`.github/workflows/craft-registry-resync.yml`)

- **PR:** `#340` — https://github.com/gaia-research/gaia-research/pull/340 (`OPEN`, `autoMergeRequest: null`)
- **HEAD Commit SHA:** `c2bbfcf7baae1a90b46d1cb85fcc8fcd8d692978` (branch `fix/craft-registry-resync-durability`, base `1063f873c4afc097cc696b7f30424ae5a1b23b0e`)
- **Durable Handoff:** [`docs/plans/2026-11-25-craft-registry-resync-repair-handoff.md`](https://github.com/gaia-research/gaia-research/blob/c2bbfcf7baae1a90b46d1cb85fcc8fcd8d692978/docs/plans/2026-11-25-craft-registry-resync-repair-handoff.md)
- **Root Cause:** Six Craft tests coupled deterministic assertions to mutable upstream Skill Tree registry state (generic-intermediate reachability, `architecture-diagram` unreachability fixture, similarity-shim tie-breaking, stale `orchestkit-rag` reference), plus an independent Git auth failure in `craft-registry-resync.yml` caused by `persist-credentials` leakage from `_skilltree` checkout and fallback to read-only `GAIA_SKILL_TREE_RO_TOKEN` for PR creation.
- **Previous Repair Gap:** PR #168 patched individual fixture values without decoupling deterministic tests from mutable upstream data or fixing token precedence/credential persistence in the resync workflow.
- **Implemented Fix:** Similarity-shim token dedupe + deterministic tie-break + optional `catalog` parameter; `STARTER_RECIPES` migration with floor ≥36 preserved; reachability/coverage-gate tests converted to semantic invariants; R3 auto-reach fixture decoupled; `data/craft/*.json` regenerated; workflow sets `persist-credentials: false` on `_skilltree`, removes `GAIA_SKILL_TREE_RO_TOKEN` write fallback, adds `pr-auth` preflight (`CRAFT_RESYNC_PR_TOKEN` → `github.token`), adds `workflow_dispatch: {}` to `craft-ci.yml`, and adds `resync-workflow.test.ts`.
- **Validation Results (Offline Local Simulation — Not Hosted CI / Not Scheduled Production):**
  - `tsc --noEmit` exit `0`; `check-lexicon.ts --strict` clean (`81` terms / `58` files / `0` findings); `npm run test` → `33` files / `314` tests passed.
  - 2x isolated `sync-skill-tree.ts` against `gaia-skill-tree @ 5eafdeb71a` produced byte-identical SHA-256 across all 6 generated `data/craft/*.json` files.
- **Terra Verdict:** **`## Status: clean`** bound to `c2bbfcf7baae1a90b46d1cb85fcc8fcd8d692978` (Findings: None; read-only verification limits noted: no test execution, no git verification, generated JSON partially inspected).
- **Status:** **READY FOR REVIEW**

---

## Lane 3 — `gaia-research/gaia-skill-tree` (`.github/workflows/upstream-watcher.yml`)

- **PR:** `#2526` — https://github.com/gaia-research/gaia-skill-tree/pull/2526 (`OPEN`, `autoMergeRequest: null`)
- **HEAD Commit SHA:** `a9222e7d14140bd66c802caeaa855a3970ba74ee` (branch `fix/watcher-repo-envelope-2512`, base `5eafdeb71ae1b706afd5e83035eb6ac5f5c626df`)
- **Durable Handoff:** [`founder/handovers/2026-11-25-upstream-watcher-repo-envelope-2512.md`](https://github.com/gaia-research/gaia-skill-tree/blob/a9222e7d14140bd66c802caeaa855a3970ba74ee/founder/handovers/2026-11-25-upstream-watcher-repo-envelope-2512.md)
- **Root Cause:** Scheduled runs still executed the legacy single-skill fanout issuer (`issuer.py`), which fails closed (exit 3, zero writes) on multi-skill upstream repos (`garrytan/gstack`, `ruvnet/ruflo`). Additionally, shallow `schedule` checkouts skipped fetching `historicalAuthorityCommit`, and `repository_batch.py`'s `inspect_history` raised on unrelated registry entries without release authority (26 live entries).
- **Previous Repair Gap:** `repository_batch.py` existed for batch mode, but scheduled runs were never routed to it and manual `workflow_dispatch --apply` remained plan-only.
- **Implemented Fix:** Added pre-poll-gated `--scheduled-repo-envelope` in `watcher.py` routing `schedule` + `STAGING=off` to `repository_batch.run_repository_batch(..., plan_only=False)`; fetched `historicalAuthorityCommit` on `schedule` in `upstream-watcher.yml`; added `_safe_authority_repo` in `repository_batch.py:inspect_history` without weakening `group_findings`/`envelope.read`; improved fail-closed conflict diagnostic in `issuer.py`; added `test_scheduled_repo_envelope_2512.py` and updated workflow/safety/fanout tests.
- **Validation Results (Offline Local Simulation — Not Hosted CI / Not Scheduled Production):**
  - `pytest tests/upstream_watcher/ scripts/upstream_watcher/tests/test_workflow_input_safety.py tests/test_repository_envelope_workflow.py -q` → `1,197 passed, 2 skipped` (env-gated bounded cache) on `e6e2462c` (code identical to `a9222e7d`, which only adds 7 lines to the handover).
  - 2x offline 24-suite scheduled simulation: Run 1 created 1 native umbrella (`actualIssuesCreated == 1`) while holding legacy `#1833`/`#2203`/`#2226` untouched (`outcome: "held"`); Run 2 exited `0` with `0` writes.
- **Steward Overlap Assessment:** **Zero overlap.** Active Steward workspaces (`~/gaia-skill-tree` on `steward-2449`, `~/.gaia-worktrees/steward-campaign-2026-11-22` on `dev/steward-continuation-2026-11-23`, PR `#2524`) verified untouched. Zero modifications to Steward branches, `registry/`, `origin/steward/ledger`, `founder/steward/`, Trust Magnitude stamps, `upstream-approve.yml`, or workflow variables.
- **Terra Verdict:**
  - Pass 2 (`e6e2462c`): `issues_found` — 2 warnings: (1) `upstream-approve.yml` lacks per-named envelope selector support (Terra recommends holding scheduled envelope writes until an envelope-aware consumer route is wired end-to-end; touching `upstream-approve.yml` is Steward-adjacent); (2) `watcher` job does not pass `vars.GAIA_CHALLENGE_WATCH_ENABLED` to process env (explicitly forbidden by repo-pinned `test_workflow_input_safety.py:83` so `watcher.py` cannot push the ledger itself).
  - Pass 3 (`a9222e7d`, documenting both limitations in the handover): **BLOCKED** — `Codex error: The usage limit has been reached` (exit 1).
- **Status:** **BLOCKED** — requires founder decision on staging the writer ahead of the Steward-adjacent `upstream-approve.yml` consumer route (or holding until coordinated), plus Terra pass 3 re-run once Codex quota resets.

Control is returned to the founder with all three PRs open and unmerged.

---

## Cloud takeover — 2026-11-25 (Claude Code cloud session)

Antigravity is decommissioned. This takeover worked only from the GitHub-persisted handoffs, in a clean cloud container, on the existing PR branches. No merges, no auto-merge, no production writes, no bypasses, and no change to Steward #2524 or any Steward-owned surface.

| Lane | PR | Inherited head / hosted CI | Root cause | Fix commit | Current head | Hosted CI on current head | Independent review | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | [marketing-tasks#311](https://github.com/gaia-research/marketing-tasks/pull/311) | `0f251def` — `validate`, `verify (3.11/3.13)` ❌ | stdlib YAML fallback (hosted runners have no PyYAML) rejected flow mappings `{a: b}`, so the field-type errors never fired | `93d0ac76` | `bcf8d546` | ✅ all green (validate, verify 3.11, verify 3.13) | **BLOCKED** — Terra quota; no substitute | **BLOCKED** (review) |
| 2 | [gaia-research#340](https://github.com/gaia-research/gaia-research/pull/340) | `c2bbfcf7` — `craft-ci` ❌ | `tsx` not installed; parallel `npx tsx` cold-downloads raced in `~/.npm/_npx` | `ea691432` | `4bd057fd` | ✅ all green (craft-ci, build, vocabulary, Workers) | **BLOCKED** — Terra `clean` was bound to `c2bbfcf7` and does not cover the new commits | **BLOCKED** (review) |
| 3 | [gaia-skill-tree#2526](https://github.com/gaia-research/gaia-skill-tree/pull/2526) | `a9222e7d` — Ruff ratchet ❌ | unused `import re` (F401) in a new test file | `4668b06e` | `16a958e5` | ✅ all green (Ruff, tests/build/smoke, schema, guards, CodeQL, author identity) | **BLOCKED** — Terra pass 3 quota; no substitute | **BLOCKED** (review + approval-consumer hold) |

Updated durable handoffs (on each PR branch):
- `marketing-tasks`: `docs/handovers/2026-11-25-blog-syndication-ci-repair.md` § Cloud takeover
- `gaia-research`: `docs/plans/2026-11-25-craft-registry-resync-repair-handoff.md` § Cloud takeover
- `gaia-skill-tree`: `founder/handovers/2026-11-25-upstream-watcher-repo-envelope-2512.md` § Cloud takeover

**Decisions the founder needs to make:**
1. **Review route.** Terra (`pi-reviewer` / Codex) is quota-blocked, and this cloud session has no `pi`/Codex harness. Either re-run Terra against each current head once quota resets, or name an authorized alternate reviewer. No substitute was used.
2. **#2526 merge hold.** The PR stays unmerged until `upstream-approve.yml` can select per-named envelope findings, and that consumer has been independently verified. That work is Steward-adjacent and needs separate authorization. Nothing in that area was touched.

---

## Independent review round — 2026-11-26 (`/code-review medium`)

On 2026-11-26 the founder authorized `/code-review medium` in the Claude cloud session as the independent reviewer in place of Terra, which is quota-blocked and has no pi harness in the cloud. The reviews ran as forked reviewer contexts and reviewed the diff only. Each pass's findings were fixed and then the fix delta was re-reviewed. Full receipt tables are in each PR's handoff.

| Lane | PR | Final head | Review passes | Hosted CI on final head | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | [marketing-tasks#311](https://github.com/gaia-research/marketing-tasks/pull/311) | `6951fae05f37ad679f0bef37f3da8e8895b7bd10` | 6; 17 important findings, all fixed (the last fix, `2b9ad659`, is small and test-covered and had no further pass) | ✅ validate, verify 3.11/3.13 | **READY FOR REVIEW** |
| 2 | [gaia-research#340](https://github.com/gaia-research/gaia-research/pull/340) | `15cdaa3a382a05b640bc96efa311993e8d6ed91a` | 4; 4 important, all fixed; final pass nits only, fixed | ✅ craft-ci, build, vocabulary, Workers | **READY FOR REVIEW**, with one founder decision on commit authorship (below) |
| 3 | [gaia-skill-tree#2526](https://github.com/gaia-research/gaia-skill-tree/pull/2526) | `fd957647638d9b7e9f4cbdab6be1dbec7ac4a6f4` | 3; 3 important (2 fixed in-lane; 1 is the approval-consumer gap); final pass nits only, fixed | ✅ all checks | **BLOCKED**: approval-consumer merge hold |

**Founder decisions outstanding:**
1. **#2526:** authorize, under Steward custody, an envelope-aware `upstream-approve.yml` consumer, then verify it independently. Until then #2526 stays unmerged (directive 4). Steward #2524 and Steward-owned surfaces were not touched.
2. **#340 authorship:** this repo's CLAUDE.md says only `mbtiongson1` commits, but the cloud session's commits carry the environment's configured identity (`Claude <noreply@anthropic.com>`). The session did not rewrite authorship to the founder's identity or force-push the shared branch. Accept as-is, or re-author before merge.
3. **#340:** the PAT dry-run-push probe could not be exercised against GitHub from the cloud proxy. Confirm that a valid PAT passes it on the first scheduled run.
4. **#311 design calls recorded in its handoff:** one open bot batch at a time; template-language fences exempt; the run fails when every needed post fetch failed.

No merges, no auto-merge, no production writes, no gate bypasses.
