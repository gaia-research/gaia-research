# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Git commit authorship

**Only `mbtiongson1 <marco.tngsn@gmail.com>` commits in this repo.** Never append `Co-Authored-By`, `pi-Session`, or any AI-attribution trailer to a commit message. The repo-local user identity is already set; do not override it. A `commit-msg` hook strips any such trailers automatically as a backstop.

## Orient before you build (branch & merge state)

**Always confirm which line / branch you are actually on before building on top of it, and sync `main` first.** Two recurring traps in this repo:

1. **Stale local `main`.** Work here moves fast across many small PRs — a local `main` can be *dozens* of commits behind `origin/main`, so infrastructure the task assumes (CI workflows, gate scripts, ledger data) looks "missing" when it is really just un-pulled. **Always `git fetch` + fast-forward `main` before you start**, and branch off the fresh `main`.
2. **A "merged" PR may have merged into another open PR branch, not `main`.** Verify the base before treating a merge as live.

Orientation check before starting:

```bash
git fetch origin main && git merge --ff-only origin/main    # never build on a stale main
gh pr list --state all --limit 20 --json number,title,headRefName,state,baseRefName
git log --oneline --first-parent origin/main -15
# For any PR that claims to be "merged", verify it actually reached main:
gh pr view <n> --json baseRefName,mergeCommit -q '.baseRefName'
git merge-base --is-ancestor <mergeCommitSha> origin/main && echo "on main" || echo "NOT on main"
```

### Three source-of-truth docs, three clock speeds

Nothing else decides anything. Each has a different rate of change, and fusing
them is what caused the drift the consolidation fixed (2026-07-24):

| Doc | Owns | Rule |
|---|---|---|
| [`founder/RATIFICATION.md`](founder/RATIFICATION.md) | **Decisions.** | Contains **no number, no version, no method** — a cell needing one is citing evidence. ≤2 sentences per entry. |
| [`founder/lexicon.json`](founder/lexicon.json) → [`LEXICON.md`](founder/LEXICON.md) | **What the words mean.** | Generated md; enforced in CI. |
| [`docs/labs/harness-capability-matrix.md`](docs/labs/harness-capability-matrix.md) | **What was measured.** | Version-pinned and dated. It never decides. |

Everything else — plans, reports, the vision and mission docs — is downstream and non-decisive.

**Statuses.** **INVARIANT** = breaking it costs credibility, money, or another repo; violating one is a bug, not a decision. **CURRENT** = decided on tradeoffs, *with or without evidence* — deciding early is the point, and it is revised when evidence is **strongly** against, in the PR that found the evidence. **OPEN** = do not invent an answer, flag it. Entries that did not survive contact are **deleted outright**, and **ids are never reused** (D7, D10, D11, D13 are dead).

**Vocabulary is enforced.** Terms are `canonical` (use it) · `banned` (the oracle retired it — CI fails) · `parked` (coined but unchosen — fine in `docs/`, never in user-facing copy or shipped code) · `frozen` (archived docs only). Two rules that are easy to get wrong:

- **Only the oracle retires a word.** If a question is still live, the term is `parked`, never `banned`. Writing a linter is not a way to make a decision.
- **`canonical` is not inherited from an oracle citation.** A word naming a surface that has not been built stays `parked` however firmly its backing entry reads.
- **The lexicon serves the work; the work does not serve the lexicon.** (Founder ruling, 2026-07-29.) It is a **guide you consult**, not an artifact you maintain. Read it to pick the right word, then get on with the task. **You touch it only when a decision or ratification has actually been made** — a founder ruling lands, an oracle entry changes state. You do not "tidy" it, audit it for consistency, reopen settled entries, or let a naming question stall a build. If the gate fires on something genuinely unsettled, say so in one line and keep moving; do not convene a vocabulary review.
- **A ban retires a word, not the method it named (N10).** Such a term carries `"naming": "open"` instead of a `replacement` — rephrase around it rather than substituting a successor nobody ratified.

```bash
npx tsx scripts/lexicon/check-lexicon.ts           # exit 1 on new drift
npx tsx scripts/lexicon/check-lexicon.ts --strict  # ignore the baseline (currently zero)
npx tsx scripts/lexicon/check-lexicon.ts --emit    # regenerate founder/LEXICON.md
```

If the gate flags a word you meant in a different sense — `lean` as in *clean*, a PRNG `seed`, a latency `budget` — that is the gate over-reaching, and it has happened five times. Fix it with an `except` pattern or a narrower scope in `lexicon.json`, **not** by sprinkling `lexicon-allow` markers. Repeated silencing is how a linter dies. The lexicon is **line-scoped, not repo-scoped**: the craft lab, the Milim pet and unrelated reports have their own vocabularies and are none of its business.

**Current active line (as of 2026-07):** the **Skill Heaven / Skill Hell** MVP. Research, benchmarks (census / ledger / capability matrix under `scripts/hell-heaven-bench/` + `content/reports/hh-benchmark/` + `docs/labs/harness-capability-matrix.md`), and the site live **here**; the shippable product — the shared engine + per-harness doors (`claude-zero`, `pi-zero`, …) — lives in the **separate `gaia-research/gaia-skill-heaven` monorepo**, which doubles as the Claude Code plugin marketplace (RATIFICATION N9). The homepage north-star question is settled: the Next.js site on `main` **is** the live site at `research.gaiaskilltree.com`. When in doubt about the current direction, confirm with the user.

## Repository Purpose

`gaia-research` is the public-facing lab/portal for the Gaia ecosystem. It is:

1. A **Next.js App Router site** (deployed to Cloudflare) that ships the landing page at `https://research.gaiaskilltree.com`.
2. A **Skill Benchmark Ingest Layer** — standalone TypeScript scripts under `scripts/` that fetch benchmark schemas from the sibling `gaia-skill-tree` repo and validate contributor submissions.

## Common Commands

The site has a build, a vitest suite and a type/lint gate; CI runs each of them, so run the ones your change touches before pushing.

```bash
npm run test         # vitest: lib/**, app/** and scripts/scout-bench/** *.test.ts (website-ci, craft-ci)
npm run lint         # tsc --noEmit + scripts/check-fs-usage.mjs, the no-`fs`-in-app/ Edge guard
npm run typecheck    # tsc --noEmit alone (craft-ci, which is path-filtered to the craft/MCP lib and data)
npm run build:next   # plain Next.js build (website-ci)
npm run build        # the build Cloudflare deploys: OpenNext, then scripts/cache-pages.mjs, which fails when a page in the
                     # sitemap was not prerendered (website-ci, before its Chromium page audit)
node scripts/check-site.mjs <address>                    # loads every page in a site's sitemap, around a release; no workflow runs it
                                                         # (docs/RELEASE-AND-ROLLBACK.md)
npx tsx scripts/lexicon/check-lexicon.ts                 # vocabulary gate (lexicon-ci; see the lexicon section above)
npx tsx scripts/hell-heaven-bench/ledger.ts validate     # HH ledger hard gate (hh-benchmark-ci)
npx tsx scripts/hell-heaven-bench/check-claims.ts        # token numbers in its fixed doc list trace to a record (hh-benchmark-ci)
python3 -m unittest discover -s benchmarks/harness/tests # benchmark harness (benchmark-infra-ci)
```

`npm run preview` serves the built Worker on your machine. `npm run deploy` and `npm run upload` publish, so never run them as a check.

The rest are one-off `tsx` scripts:

```bash
# Refresh benchmark-result schema (from sibling gaia-skill-tree checkout or raw GitHub)
# and regenerate content/templates/{gsb,benchmark}-submission.json boilerplates.
npx tsx scripts/generate-templates.ts

# Ingest tool docs (skill-fuse, gaia-operator) into content/tools/.
npx tsx scripts/ingest-tool-docs.ts

# Validate a submission JSON. The script auto-detects GSB vs. general benchmark
# from the top-level "benchmark" field ("GSB" / "Gaia Skill Bench" -> GSB schema).
npx tsx scripts/validate-submissions.ts content/templates/gsb-submission.json
npx tsx scripts/validate-submissions.ts content/templates/benchmark-submission.json
```

`generate-templates.ts` looks for `../gaia-skill-tree` as a sibling working copy first (via `git show dev/sprint-d-benchmark-leaderboard:...`), then falls back to the raw GitHub URL, then to a hardcoded fallback schema. If you are offline and the sibling repo is missing, the fallback still produces valid output — but the schema may be out of date relative to upstream.

### Visual / mobile audit (before & after UI work)

Run the `visual-audit` skill (`.agents/skills/visual-audit/SKILL.md`) whenever you touch layout, CSS, or responsive code. It screenshots every key page across phone→desktop widths and **detects horizontal cut-off** (content pushed off-screen), naming the offending element — the failure mode plain screenshots hide.

```bash
npx --yes playwright@1.63.0 install chromium  # once per machine
npx next dev -p 3010 &                    # dev server in background
BASE_URL=http://localhost:3010 PAGES=/,/blog LABEL=after node scripts/visual-audit.mjs
```

Playwright is deliberately not a dependency (keeps the Cloudflare bundle lean); the script auto-resolves it from the npx cache. `PAGES` is required so a successful run cannot silently audit unrelated routes. Output goes to the gitignored `scripts/.visual-audit/`. Exits non-zero on HTTP errors, browser/console errors, or any cut-off, so it doubles as a gate.

## Ecosystem Context (why this matters for edits)

There is a strict repository boundary enforced by convention (see `README.md`, `ARCHITECTURE.md`, `CONSOLIDATION_PRD.md`):

```
gaia-research  ──►  marketing-tasks  ──►  gaia-skill-tree
```

- **Nothing from `gaia-research` is committed directly into `gaia-skill-tree`.** Changes flow through `marketing-tasks` first.
- `gaia-skill-tree` owns the ground-truth `registry.json` and the canonical JSON schemas. `content/schemas/` in this repo is a **derived cache** — treat it as regenerable output, not source. If you need to change a schema's shape, change it upstream in `gaia-skill-tree` and re-run `generate-templates.ts` here.
- The long-term plan (`CONSOLIDATION_PRD.md`) is to move all HTML/UI out of `gaia-skill-tree` into this repo as a Next.js app, leaving `gaia-skill-tree` as a headless "Gaia-Lite" toolkit. When adding UI, prefer landing it here rather than in `gaia-skill-tree`.

## Content & Data Model

- `content/schemas/` — cached JSON Schemas (`gsb-submission.schema.json`, `benchmark-result.schema.json`). Regenerated by `generate-templates.ts`.
- `content/templates/` — sample submissions matching each schema; hand-written in `generate-templates.ts` and used as validator fixtures.
- `content/reports/`, `content/tools/` — long-form markdown consumed by the future Next.js site.
- `docs/skill-heaven/` — the **line's** vision and mission. They used to sit at the repo root, where they read as the *org's*; they are not — Skill Heaven / Skill Hell is one of the things this lab builds. The root is deliberately free for org-level docs, which do not exist yet.
- `docs/idea-bank/`, `docs/plans/` — planning notes; not shipped as pages.
- `**/archived/**` — frozen records. **Never edited**, and excluded from the vocabulary gate because they legitimately contain retired words. Each archive directory has a README saying why each doc went and what survived it.
- `experiments/` — playground/testbed concepts; expect these to be prototype-quality and not wired into any build.
- `assets/brand/` — mascot art (Milim avatar) and brand vectors referenced from `README.md` and the future site's OG image (`_config.yml` `social.og_image`).

### Submission validation semantics

`scripts/validate-submissions.ts` is a hand-rolled validator, **not** a generic JSON Schema library — the schema files in `content/schemas/` are documentation for contributors and the upstream registry, but the validator hardcodes the rules it actually enforces. Notable specifics:

- GSB pillar weights are locked: `performance 0.40 / reliability 0.30 / triggering 0.20 / efficiency 0.10`. `overallScore`, if present, must equal the weighted average within 0.01.
- `containerSha` must match `^sha256:[a-f0-9]{64}$` in both schemas.
- GSB accepts `version` values `"1.0"`, `"1"`, or `"v1"` only.

If you change the schema JSON files, mirror the change in the validator (or vice versa) — they can silently drift.

### Craft registry sync (`data/craft/*`) — current upstream schema assumptions

`scripts/craft/sync-skill-tree.ts` regenerates `data/craft/{skills,recipes,named-index,contributors}.json` from a **READ-ONLY** sibling `gaia-skill-tree/registry` checkout (path resolved from `GAIA_SKILL_TREE_REGISTRY` env, or a fixed relative sibling path as fallback). `data/craft/emoji-map.json` is hand-maintained and never regenerated. Verified against `gaia-skill-tree @ dev/yggdrasil-ii-staging` (commit `b572c7dcc`) — **Yggdrasil II taxonomy**:

- **Named skills** live at `registry/named/<contributor>/<slug>.md` (YAML frontmatter per file, contract in `registry/schema/namedSkill.schema.json`) — **not** the deleted `registry/named-skills.json`, and **not** `registry/real-skills.json` (a different, staler provenance catalog — do not use it as a source). Unchanged by Yggdrasil II (280 files, same schema).
- **Generic skill nodes** live at `registry/nodes/{basic,fusion}/*.json` only. The Yggdrasil II taxonomy migration (#997, metaEpoch `yggdrasil-ii`) replaced the old `{basic,extra,unique,ultimate}` tiers with just `basic` (~113 files) and `fusion` (~130 files). `extra`, `unique`, and `ultimate` no longer exist on disk. Fusion nodes carry inline `prerequisites: string[]` (prerequisite skill IDs) — the authoritative fusion-edge source (more complete than `combinations.md`).
- **Fusion recipes** live at `registry/combinations.md` (unchanged table shape). The sync copies whatever the table lists. An upstream bug left it without rows after the Yggdrasil II migration (fixed by gaia-skill-tree #2789, which reaches the tree's `main` with #2797), so the sync gate still accepts either source, and tests must pass with an empty and with a filled table.

The sync script has a fail-loud `assertRegistryShape()` gate (floors, known-skill canaries, and a delta guard against the previously-committed snapshot) that **aborts before writing any output** if the registry shape looks broken — this is the mechanism meant to prevent ever silently regenerating near-empty data again (see `docs/plans/epic-89-sub-85-registry-sync-repair-plan.md` for the full incident writeup and mapping). If you touch this mapping, update the header comment in `sync-skill-tree.ts` and this note together — they document the same contract and can silently drift apart.

Do **not** hand-edit `data/craft/*.json` — they must always come from running the sync script.

## Node / npm version contract (CI & local must match)

The CI workflow (`.github/workflows/craft-ci.yml`) pins **Node 22** (`node-version: '22'`). Keep it there.

**Why this matters — burned once (2026-07-13):**
- `wrangler@4.x` requires `node >=22`. Running CI on Node 20 triggers `EBADENGINE` warnings and breaks `npm ci`.
- The local dev environment runs **Node 24 / npm 11**. npm 11 silently accepts unresolved peer deps; npm 10 (shipped with Node 20 & 22) does not — it aborts `npm ci` with `Missing: <pkg>@<ver> from lock file`.
- Specifically: `vitest@4` bundles `vite@8` which declares `esbuild: "^0.27.0 || ^0.28.0"` as a peer dep. If the top-level esbuild in the lockfile is below that range (e.g. `0.25.4`), npm 10 flags it as a lockfile sync error.

**Rules going forward:**
1. **Always keep `esbuild` as an explicit `devDependency`** pinned to `^0.28.0` (or whatever satisfies `vite`'s current peer dep range). This ensures the lockfile carries a top-level entry that both npm 10 and npm 11 can resolve.
2. **If you upgrade `vitest` or `vite`**, re-check the `esbuild` peer dep range in `node_modules/vitest/node_modules/vite/package.json` and update the pinned `esbuild` devDep accordingly.
3. **If `npm ci` fails locally** with `Missing: X from lock file`, the lockfile was likely generated with a different npm major. Run `npm install` (don't use `npm ci`) to regenerate it, then commit the updated `package-lock.json`.
4. **Do not downgrade CI below Node 22** — wrangler will break.

## Slash skill commands

- **When a user explicitly invokes a slash skill command** (for example, `/impeccable`), **never substitute an alternative skill, workflow, tool, or manual method.** Load and execute the exact named skill command.
- If that exact skill is unavailable, not installed, or blocked, report the specific blocker and ask the user before taking any alternative action.
- Do not infer that permission to use a related capability is permission to replace an explicitly requested slash skill.

## Brand & Voice

`PRODUCT.md` defines the brand commitments and the voice (Milim is high-energy and playful-rigorous, and her voice is kept to her own lines). `DESIGN.md` defines the visual system, The Light Table; its tokens are in `app/styles/tokens.css` and its shared parts in the stylesheets beside it. The previous system is archived in `docs/design/archived/`. Copy and UI work in this repo should match that register; the ledger-side (`/atlas` in the future app) uses a more solemn palette per `CONSOLIDATION_PRD.md`.

## Image Generation & Asset Production

When generating or refining images for this repo, use the project skill/playbook and helper scripts:

- Skill: `.agents/skills/gaia-image-production/SKILL.md`
- Playbook: `docs/assets/pi-image-gen-playbook.md`
- Helper scripts: `scripts/assets/`
- Workflow docs: `docs/assets/asset-production-workflows.md`
- Asset ledger: `content/assets/asset-ledger.json`
- Export recipes: `content/assets/export-recipes.json`

Only GPT Image 2.6 (preferred; resolved `gpt-image-2.6-sunburst` or `gpt-image-2.6-flare`) and Nano Banana 3 (`gemini-nano-banana-3`, via verified AGY) are approved for new image generation, including mockups. Verify the actual model and route before every call; stop if unverified or unavailable, and never silently substitute. Record the resolved model and route in provenance. Deterministic local editing is unaffected.

This supersedes the previous rules (*always `gpt-image-2`*, and later `2.5`), following the release of `gpt-image-2.6`. Record the model actually used in the asset ledger `credit` field — the fallbacks are permitted, not invisible.

Generated experiments and intermediate variants should go in `assets/workbench/` first. Promote reviewed outputs to `assets/generated/` or `assets/brand/`, then run the asset ledger sync/check scripts.

## Voice-over & Narration (Milim TTS)

When producing spoken narration — demo videos, walkthroughs, audio captions — use the `milim-voice-production` skill (`.agents/skills/milim-voice-production/SKILL.md`). Reference pipeline: `scripts/hell-heaven-bench/{kc9-script,narrate-kc9,record-kc9-video}.mjs`.

Hard rules:

- **Voice `0mEHhncrwNcxHPYG8b63` ("Little Dragon Girl V2") on model `eleven_v3` at `stability: 0.5` (Natural).** `eleven_multilingual_v2` reads the same lines flat and noticeably older — rejected 2026-07-31. `d8x5JlMZFAGFxrfm0WkG` ("Little Dragon girl") was the prototype voice and is superseded. Never substitute a stock voice.
- **The ElevenLabs key lives in `.env.local` (gitignored) and never enters the transcript.** Keys rotate often: to change one, *open the file* (`open -e .env.local`) rather than asking for it in chat or echoing it. Verify with a status code and a last-4 fingerprint, never the value. A key that appears in chat, a commit, or command output is burned — say so and have it revoked.
- **Numbers spoken aloud are interpolated from the artifact, never typed.** A gate cannot read audio, so the only defence against provenance overclaim is that the figure is read from the record at build time.
- **Commit the assembled track + manifest; never per-line audio.** Keeps the artifact rebuildable with no API key.

## GitHub Pages (Deprecated)

The site used to be served by Jekyll. It is now a Next.js App deployed to Cloudflare at `research.gaiaskilltree.com`.

## Blog Post Reviews

When reviewing a PR that adds or modifies a blog post (`/blog/*`), skill files (`SKILL.md`, `template.md`), or thumbnail assets, check **all three** of the following dimensions — not just code correctness:

### 1. Content nuance — does the post earn the reader's trust?

- **Fabricated specificity**: Does the post describe tools, configs, file paths, CLI commands, or metrics that don't exist in the repo? (e.g. a `skillopt.yaml` file, `tests/evals/` paths, loss convergence numbers). Flag it — a reader who tries to use it will feel misled. Conceptual frameworks must be clearly labelled as such.
- **Unratified claims**: Check `founder/RATIFICATION.md`. Any roadmap promise or product claim that isn't LOCKED there must be explicitly hedged in the post.
- **Evidence gap**: Does the post cite results (precision %, token counts, convergence curves) without stating how they were measured or noting they are illustrative? Fabricated numbers presented as real data undermine reader trust.
- **Internal consistency**: Do the numbers in tables, graphs, and prose agree with each other? (e.g. a table row for Step 20 at 94.8% precision must match the graph caption and body text.)

### 2. Skill file integrity — will a dev following this get the right output?

- **Skill ↔ template contradictions**: If `SKILL.md` bans a pattern (e.g. cookie-cutter section headers like "Work in Progress / Next Steps"), `template.md` must not use that exact pattern. Both files travel together — a dev reads both.
- **Cross-file policy drift**: If this PR modifies `gaia-image-production/SKILL.md` or `milim-editorial-thumbnail/SKILL.md`, verify the changes don't silently contradict `CLAUDE.md` hard rules (e.g. model selection policy). The skill file is not the source of truth — `CLAUDE.md` is.
- **Broken references**: Skill files that point to `../marketing-tasks/...` paths assume a sibling repo checkout exists. Flag any reference that will silently 404 in CI or a fresh clone.
- **Omissions from rewrites**: If a skill file is partially rewritten, check what was deleted. Operational procedures (cutout workflow, upscale hook, output standards table) should not disappear without an explicit replacement or stated reason.

### 3. Readability — will a real reader skim past it or stop and read?

This is the most important dimension and the easiest to overlook in a code review. Ask:

- **Does the opening hook earn 10 more seconds?** The first two sentences decide whether a newcomer keeps reading. A hook that answers a question the reader already has ("why does adding IMPORTANT make it worse?") works. A hook that summarizes what the post will cover does not.
- **Is there a skimmable backbone?** A reader who skims should still get the core idea from headers + bold text + code block labels alone. If every header is a vague noun phrase ("Optimization", "Results", "Takeaway"), skimmers get nothing.
- **Do code comparisons show contrast clearly?** Side-by-side before/after blocks are the most-read part of any technical post. The "bad" example must be recognizably bad — not just longer — and the "good" must be concisely better.
- **Does the post end with something actionable or memorable?** A "Takeaway" section that restates the intro in different words gives the reader no reason to share or return. A post should leave the reader with one thing they can do differently tomorrow.
- **Is the reading level right?** Posts are read by practitioners (devs who write `SKILL.md` files) and curious newcomers alike. Assume the newcomer: if a term (ZO gradient, θ vector, perturbation scale) appears without a one-line plain-English anchor, that reader is lost before the second section.

## Organization dogfooding and feedback

Prefer the in-house Skill Heaven Agent Plugin or its actual supported Skills API surface when a genuine task need makes it relevant and the current harness makes it available. Native skills or the normal workflow may be a fallback when the in-house surface is unavailable **or lacks a relevant usable skill**; fallback does not count as Skill Heaven validation. This preference never overrides an explicit user invocation or a repository-required project skill. There is no skill quota: do not summon gratuitously, invent registration commands, pretend an unsupported harness has a plugin, or silently install a plugin/edit user-global configuration. `/summon` is one-session context, not a permanent installation; preserve the zero posture and human intent.

When friction appears during relevant real work or human feedback, capture a minimal local note immediately or as soon as practical. The exclusion list for public reports applies to capture as well as output: do not record raw prompts, transcripts, session logs, credentials, access tokens, raw tokenized content, personal data, private code, private URLs or paths, customer identifiers, or confidential details. Never record credentials or access tokens in feedback notes or drafts. Redact or synthesize before any external search query or delegate handoff. Store minimal drafts outside repository worktrees in caller-controlled local scratch. If uncertain, keep a constrained local note and ask the owner; do not export it. At task end, review pending notes; process only new actionable friction. Keep expected versus observed behavior, repo/commit, harness and version, route/source when known, safe reproduction, impact, and evidence from inference separate. Identify human-reported facts as such. Retrieval score, retrieval rank, materialization, and exit code are not behavioral success or task outcome. Do not alter existing selection policy, labels, evidence semantics, or curator gates.

Classify friction honestly as an unsupported client, unavailable configuration, documented coverage limit, no-match, usability friction, or suspected defect. Check the documented version and surface, and deduplicate known limits. Absence, zero entries, or a no-match alone does not prove regression or intrinsic uninstallability; known coverage limits are not by themselves defects. A new actionable UX consequence may still be filed as feedback without asserting a bug. Only observed Skill Heaven plugin, `/summon`, or existing `SKILL.md` Skills API usability or capability friction belongs in this feedback loop. Repo-local tooling issues follow existing repository filing rules; do not reroute Tree CLI preflight issues into Skill Heaven.

If the pending note is actionable and in that Skill Heaven scope, use the smallest light-agent capability that the current harness safely supports to deduplicate/search and prepare one sanitized, approval-ready issue in `gaia-research/gaia-skill-heaven`; this policy grants standing owner authorization for that narrow safe-feedback action in this repository. File when no repository-required approval gate blocks it. The issue writer **MUST NOT** launch another issue writer or restart the feedback loop. Deduplicate before publication using the already-sanitized packet; process only new actionable cases, with one issue per underlying problem; add new facts to an existing issue when appropriate. Dispatch must respect active worker limits, explicit no-delegation instructions, and repository-specific approval gates. Public reports must use a synthetic minimal reproduction and exclude raw prompts, transcripts, session logs, credentials, access tokens, raw tokenized content, personal data, private code, private URLs or paths, customer identifiers, and confidential details. This narrow filing authorization is not a general exception to per-action approval for other public or irreversible actions; explicit repository-mandated approval gates always apply. If privacy, auth, tooling, or an approval gate blocks safe filing, save a local draft outside the repository worktree and report that honestly; do not bootstrap another harness or override a gate. Use only labels known to exist.

Use existing optional caller-controlled local telemetry only when the current surface supports it; no upload, full-transcript capture, daemon, autonomous issue flood, or automatic policy, floor, gold, or tuning changes. If an aggregate cost or token figure is included, it must come from canonical `gaia-research/skill-cost` with provenance, not a UI or model self-report; otherwise omit it and do not collect extra data for that purpose. Standalone `skill-*` repos, archived/forks, Milim/apps/pets, `marketing-tasks`, and private `.github` repos are exempt. The owner/orchestrator reviews and merges policy PRs; do not merge your own.
