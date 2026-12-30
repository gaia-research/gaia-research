# M0 — Harness Capability Matrix (verified)

- **Milestone:** M0 (pre-R0) of the Skill Heaven/Hell MVP —
  [`docs/plans/skill-heaven-hell-mvp-plan.md`](../plans/skill-heaven-hell-mvp-plan.md) §1,
  master RFC `marketing-tasks/deliverables/proposal/skill-heaven-hell-mvp-rfc.md` §1.2 row 1.
- **Date:** 2026-07-18
- **Method:** Claude Code cells were verified **empirically** on the version installed in this
  lab container (repro commands + observed output inline below). Codex CLI, Cursor, and pi
  cells are **doc-verified** against current vendor/maintainer documentation (citations per
  cell); their binaries were not runnable in this container, so every doc-verified cell that
  is load-bearing for M2 is flagged for a 10-minute local re-check before the pi port starts.
- **Verdict legend:** ✅ verified empirically · 📄 doc-verified (citation) · ✏️ **corrected**
  (the plan §1 working assumption was wrong or stale) · ❓ unverified / needs local re-check.

## Versions checked

| Harness | Version checked | How |
|---|---|---|
| Claude Code | **2.1.211** (`claude --version`); M2 re-check on **2.1.215** (macOS, 2026-07-19); **WS3 gate (a) on 2.1.216** (macOS, 2026-07-21, corrected 2026-07-22); **M2 floor/curated (T9/T9b) re-verified on 2.1.216** (sonnet·low, macOS, 2026-07-22); **WS3 gate (d) marketplace-from-monorepo on 2.1.216** (macOS, 2026-07-23); **skill-loading re-check on 2.1.318 / 2.1.354 / 2.1.356** (Linux, 2026-12-23, no login, no model call); **credential-free re-probe on 2.1.358** (Linux, 2026-12-28, no login, no model call) | empirical, headless `-p` runs in a throwaway project |
| Codex CLI | current docs (July 2026); **0.144.6 local** (2026-07-19, quota-limited); **0.145.0 local, quota-clear re-check** (2026-07-29, G1-rerun) | [developers.openai.com/codex/skills](https://developers.openai.com/codex/skills) + local probes |
| Cursor (cursor-agent CLI) | current docs (July 2026, CLI stable); **binary not installed locally** (2026-07-19) | [cursor.com/docs/cli](https://cursor.com/docs/cli/using) |
| pi (badlogic/pi-mono coding agent) | current docs (July 2026); **0.80.10 local, empirical** (2026-07-19); **0.82.1 local, re-check** (2026-07-29, P1-requantify + argv-order recheck) | [pi coding-agent skills docs](https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/skills.md) + live runs |
| grok (Grok Build TUI, in harness scope) | **0.2.103 local, empirical** (2026-07-19) | `grok --help`, `grok inspect`, env probes — see grok column notes |
| Claude Code (vendor changelog) | read up to **2.1.354** (2026-12-22, vendor-documented; no local run for this row) | [code.claude.com/docs/en/changelog](https://code.claude.com/docs/en/changelog) — skill/plugin loading changes in 2.1.348, 2.1.349, 2.1.353. Measured since: T9/T9b on 2.1.318, 2.1.354 and 2.1.356, see the 2026-12-23 re-check below |
| Antigravity / AGY (app + CLI) | **app v2.42.0 — unprobed** (2026-12-22, vendor-documented changelog only; no local run) | [antigravity.google/docs/changelog](https://antigravity.google/docs/changelog) — no skills-listing change documented for 2026-12-14..17; no matrix column yet |

## The checked matrix

| Capability | Claude Code | Codex CLI | Cursor | pi | grok |
|---|---|---|---|---|---|
| Skill discovery | ✅ `~/.claude/skills` (user), `.claude/skills` (project), plugins, bundled CLI skills | ✏️📄 **native skills now**: `.agents/skills` (repo, scanned cwd→root), `~/.agents/skills` (user), `/etc/codex/skills`, bundled system skills — no longer `AGENTS.md`-only | ✏️📄 `.cursor/rules/` + `AGENTS.md`; docs now also list **Skills** alongside rules/MCP in the CLI surface | ✅ (0.80.10 live) `~/.pi/agent/skills/`, `~/.agents/skills/`, `.pi/skills/`, `.agents/skills/`, `package.json` `pi.skills`, plus arbitrary dirs via settings `skills` array | ✅ (0.2.103) **yes — Claude-compat**: `grok inspect` lists 90 skills (bundled + user), user set read from `~/.claude/skills`; also loads `~/.claude/CLAUDE.md` + `~/.claude/settings.json` |
| Discovery time | ✅ session start | 📄 session start (auto-detects changes; restart to force) | 📄 session start | 📄 session start (startup scan → names+descriptions into system prompt) | ✅ session start (`grok inspect` resolves per-cwd without a model call) |
| Session-scoped config | ✅ `CLAUDE_CONFIG_DIR` env + `--settings <file-or-json>` + `--setting-sources user,project,local` — **macOS caveat (2.1.215): fresh `CLAUDE_CONFIG_DIR` = "Not logged in"; credentials are Keychain-held, `.claude.json` copy is not enough (G3)** | ✏️📄 `$CODEX_HOME` env (default `~/.codex`) + per-invocation `-c key=value` overrides; ✅ auth propagates via `auth.json` copy into a fresh `$CODEX_HOME` (G1) | ✏️📄 **`CURSOR_CONFIG_DIR` env** (default `~/.cursor/cli-config.json`) — plan said "none known" | ✅(in-the-wild)+📄 dir-based: `.pi/settings.json` paths resolve relative to `.pi`; per-session `--skill <path>` additive flags | ❓ none found: `GROK_CONFIG_DIR` env probe had no effect (G2); config is `~/.grok/config.toml`; no scoping flag in `--help` |
| Skills listing suppressible per-session? | ✏️✅ `--disable-slash-commands` suppresses all skills **including `--plugin-dir` ones — T6 NEGATIVE, see below**; curated route is `--setting-sources project` + `--plugin-dir` + `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS=1` (T9, zero residual on 2.1.215; supersedes T8) — **since 2.1.318 at the latest T9 leaves one residual, `plugin-authoring`; see the 2026-12-23 re-check** | ✅ **YES — per-skill `-c 'skills.config=[{path="…",enabled=false}]'` reaches per-session, no restart, nothing written to `config.toml`** (2/2 reproduced, 0.145.0, 2026-07-29, repro in G1-rerun below); this is a real per-session suppression route, not just the documented restart-required `config.toml` route | ❓ no documented per-session rules/skills kill-switch; config-dir scoping via `CURSOR_CONFIG_DIR` is the workaround; **binary not installed locally — ❓-deferred (G4)** | ✏️✅ `--no-skills` verified live **but intermittent**: 2 of ~9 floor runs still listed all skills (discovery race, P1 below); curated `--no-skills --skill <dir>` was clean in every run. **Re-quantified 2026-07-29 (0.82.1, argv order held fixed): 0/15 leaks — 95% CI upper bound ≈22%, statistically indistinguishable from the original ~22%; not certified fixed, see P1-requantify below** | ❓ **no suppression flag found** (`--help`, `inspect`); `--tools`/`--disallowed-tools` govern tools, not the skills listing |
| Eviction dirties git? | ✅ **no** via flags/env route (nothing on disk is touched; verified: suppression runs left the fixture repo byte-identical) | 📄 no for config-route (config.toml is user-level); yes if you delete tracked `.agents/skills` — so use the config route | 📄 **yes** for `.cursor/rules` (tracked); config-dir scoping avoids mutating them but cannot suppress them | 📄 no via `--no-skills`; yes only if deleting tracked `.pi/skills`/`.agents/skills` | ✅ no for any flags-only route; ❓ no eviction mechanism exists yet to evaluate |
| MCP support | ✅ full (`--mcp-config`, `--strict-mcp-config`) | 📄 tools | 📄 tools | 📄 yes | 📄 `grok mcp` subcommand (management CLI present; semantics unprobed) |
| Headless automation | ✅ `-p` / `--output-format json` / SDK — **note (2.1.215): `--output-format json` now emits an event array; final `type:"result"` event carries `result` + `usage`** | 📄 `codex exec`; ✅ `--json` emits JSONL events (`thread.started`/`turn.started`/… observed live, G1) | ✏️📄 `agent -p` headless mode is now stable (plan said "weakest") | ✅ `-p`/`--print` + `--mode json` live; **argv-order/race caveat P1** | ✅ flags exist: `-p/--single`, `--output-format plain\|json\|streaming-json`, `--json-schema` (existence-probed only; no model run) |
| Context/token introspection | ✅ `/context` (interactive); `--output-format json` returns full `usage` (input/output/cache tokens, cost) per run; OTEL `claude_code.token.usage` metric verified with console exporter | ✅ **resolved 2026-07-29** — `codex exec --json` emits a `turn.completed` event carrying a full `usage` object (`input_tokens`, `cached_input_tokens`, `cache_write_input_tokens`, `output_tokens`, `reasoning_output_tokens`) on every completed turn (3/3 runs, G1-rerun below) | ✏️📄 `/usage` + per-agent context meter in CLI (plan said "~none") — no documented machine-readable per-run usage; ❓ | 📄 limited; SDK exposes usage — ❓ verify locally | ❓ `--output-format json` may carry usage — unverified (no model run spent) |
| SessionStart-hook semantics | ✅ fires in `-p` mode, runs commands, injects `additionalContext`, loadable from a session-only `--settings` file (no shared state touched) | 📄 `.codex/hooks.json` exists in the wild (PostToolUse observed in `gaia-skill-tree@f07a057`); SessionStart equivalent ❓ | 📄 hooks for session start/end shipped in CLI ([changelog Jan 2026](https://cursor.com/changelog/cli-jan-16-2026)); config shape ❓ | ❓ no hook docs found; `--skill`/`--no-skills` flags make hooks unnecessary for Heaven | ❓ no hook surface found in `--help` |
| M2a prep: prompt-control flags (existence only — **no eviction claims, M2b unratified**) | ✅ `--system-prompt`, `--append-system-prompt`, `--system-prompt-file`, `--exclude-dynamic-system-prompt-sections` exist (2.1.215 `--help`) | ❓-deferred (quota) | ❓-deferred (no binary) | ✅ `--system-prompt`, `--append-system-prompt` exist (0.80.10 `--help`) | ✅ `--system-prompt-override` (alias `--system-prompt`), `--rules` exist (0.2.103 `--help`) |

## Empirical evidence — Claude Code 2.1.211 (repro commands)

All tests ran headless in a throwaway project `proj-a/` containing exactly one project skill,
`.claude/skills/test-echo-skill/SKILL.md`. Model: haiku (cheapest; the cells under test are
harness semantics, not model behavior). The listing-probe prompt used throughout:

```
Look at the list of available skills/slash-commands in your context. Reply with ONLY a
comma-separated list of their names, or NONE if no skills are listed.
```

| # | Command | Observed | Cell verified |
|---|---|---|---|
| T1b | `echo "$Q" \| claude -p --model haiku --output-format json` | `test-echo-skill` **listed** alongside user-dir + bundled skills (31 total) | project + user discovery at session start |
| T1 | same, plus `--tools ""` | listing gone (only built-in `help, fast`) | the skills listing rides with the Skill tool — disabling the tool drops the standing dose |
| T2 | same as T1b, plus `--disable-slash-commands` | **`NONE`** | full per-session skills suppression, in-harness, no files touched |
| T3 | same as T1b, with `CLAUDE_CONFIG_DIR=<fresh dir>` (credentials copied in) | user-dir-only skills (e.g. `session-start-hook`) **gone**; project skill still listed; fresh dir auto-seeded with bundled `skills/` copy; `~/.claude` untouched | session-scoped config dir; concurrent-session isolation is by construction (env-scoped, no shared mutation) |
| T4 | `--settings hook-settings.json` where the settings define a `SessionStart` command hook that touches a marker file and emits `additionalContext` | marker file created; model answered `YES` to seeing the injected context string | SessionStart hooks fire in `-p` mode, can inject context, and load from session-only settings |
| T5 | `CLAUDE_CODE_ENABLE_TELEMETRY=1 OTEL_METRICS_EXPORTER=console claude -p …` | `claude_code.token.usage` metric emitted (66 datapoint/descriptor lines) | OTEL token introspection works headless |

## Empirical evidence — M2 re-checks (2026-07-19, macOS, this workstation)

Claude Code **2.1.215**, pi **0.80.10**, codex **0.144.6**, grok **0.2.103**; `cursor-agent` not
installed. Same listing-probe prompt `$Q` as above; clean throwaway project (no project skills)
unless noted. Model: haiku for every Claude run. **Environment difference vs the M0 container:**
this machine's user `~/.claude/CLAUDE.md` names the `graphify` skill, so even a fully suppressed
skills listing can still answer `graphify` from memory-file text — that residual is a *prompt
content* leak, not a skills-listing leak (prompt eviction is M2b, unratified).

| # | Command | Observed | Cell verified |
|---|---|---|---|
| T6 | `echo "$Q" \| claude -p --model haiku --disable-slash-commands --plugin-dir <heaven-set>` | curated skill **NOT listed** (answer = `graphify` residual, twice, incl. clean room) | **NEGATIVE**: `--disable-slash-commands` suppresses plugin-provided skills too — plugin re-admission does NOT survive it (contradicts the M0 "composes with `--plugin-dir`" note, which had only been tested without a plugin loaded) |
| T6-pre | same minus `--disable-slash-commands` | `impeccable` listed | `--plugin-dir` re-admission itself works |
| T7 | `CLAUDE_CONFIG_DIR=<fresh dir + skills/ + ~/.claude.json copy> claude -p --model haiku …` | **`Not logged in`** | ❓-deferred on macOS: credentials are Keychain-held and scoped away from fresh config dirs; the container T3 result stands for Linux. Repro above; needs a credential-export or `claude setup-token` route (G3) |
| T8 | `echo "$Q" \| claude -p --model haiku --setting-sources project --plugin-dir <heaven-set>` | `heaven-set:impeccable` + 12 bundled CLI skills; **all user-dir skills AND user CLAUDE.md gone** | ~~the working curated route~~ **SUPERSEDED by T9** (owner vetoed the bundled-skills residual, PR #67): `--setting-sources project` evicts user-level customization while `--plugin-dir` re-admission stays live, but bundled CLI skills remained on this route |
| T9 | T8 command + `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS=1` | `heaven-set:impeccable` **only** — zero residual, 2/2 runs (+2 more via the launcher, incl. one recorded) | **the frozen curated route on 2.1.215**: the env knob removes the bundled-CLI-skills listing while `--plugin-dir` re-admission stays live. ⚠️ knob is **undocumented** — found by string-probing the 2.1.215 binary (alongside `disableBundledSkills`/`getBundledSkillsRoot` symbols); version-pinned, re-verify on every CLI upgrade |
| T9b | `echo "$Q" \| CLAUDE_CODE_DISABLE_BUNDLED_SKILLS=1 claude -p --model haiku --disable-slash-commands --setting-sources project --strict-mcp-config --mcp-config '{"mcpServers":{}}'` | **`NONE`**, 4/4 unrecorded runs + 1/2 recorded runs (see T10 for the miss) | **the frozen floor route**: stacking `--setting-sources project` + the env knob on the T2 floor also kills this workstation's `graphify` user-CLAUDE.md residual — first zero-residual floor observed outside the lab container |
| T10 | T9b command with the probe asking for built-in commands too; also with `CLAUDE_CODE_DISABLE_POLICY_SKILLS=1` added | `/help, /code-review, /ultrareview, /fast, /loop` listed **in both cases**; under the standard `$Q` probe the model intermittently volunteers them (1 of 6 T9b-route runs) | **NEGATIVE**: built-in CLI slash commands are not skills, survive full suppression, and `CLAUDE_CODE_DISABLE_POLICY_SKILLS` does **not** remove them. Present in every arm (incl. vanilla) so they cancel across arms; floor probes assert `^NONE$` and keep intermittent-listing runs as honest endpoint failures |
| P1 | `pi … --no-skills` floor probes, 9 runs, orders varied | 7× `NONE`, **2× full 54-skill listing** (one early hang >8 min also observed) | ✏️ `--no-skills` works but has an **intermittent discovery race** on 0.80.10 — floor runs must assert the probe and discard leak runs; not yet safe as an unattended benchmark floor |
| P2 | `pi -p "$Q" --no-skills --skill <impeccable dir>` (launcher demo d2) | `impeccable` only, every run | pi curated evict+readmit verified live end-to-end |
| G1 | `CODEX_HOME=<fresh + auth.json> codex exec --json --skip-git-repo-check "$Q"` | `thread.started`/`turn.started` JSONL, then **usage-limit error (quota until 2026-07-25)** | auth propagates into a fresh `$CODEX_HOME`; JSONL event stream confirmed; skills-scoping + usage-shape cells ❓-deferred with this exact repro |
| G2 | `grok inspect` (clean project) + `GROK_CONFIG_DIR=<bogus> grok inspect` | 90 skills listed (bundled + user from `~/.claude/skills`), identical under the env var | grok skill discovery ✅ empirical; `GROK_CONFIG_DIR` is not a scoping mechanism; no suppression flag exists in `--help` |
| G4 | `which cursor cursor-agent` | not found | every Cursor cell ❓-deferred locally: install `cursor-agent`, then rerun the T-series probes |
| G5 | `which agent && agent --version` (owner ruling said Cursor "runs as `agent`") | `/Users/…/.local/bin/agent` → **`grok 0.2.103 (Grok Build TUI)`** | **NEGATIVE**: `agent` is grok's binary, not Cursor's — **owner confirmed** (PR #67): the tool believed to be Cursor here is grok; no Cursor CLI is installed, G4 stands |
| G6 | `which agent cursor-agent && agent --version && cursor-agent --version` (2026-07-20) | `agent` → symlink to `~/.local/share/cursor-agent/versions/2026.07.16-899851b/cursor-agent`; both report **`2026.07.16-899851b`** (Cursor CLI); `grok` is its own binary at **0.2.103** | **Supersedes G4/G5** (owner reinstalled Cursor CLI 2026-07-19 evening): `agent` == `cursor-agent` == Cursor CLI now. Cursor column probes unblocked; **audit any prior cursor-column evidence sourced via `agent` for grok contamination** before trusting it — see `docs/plans/archived/2026-07-24-skill-heaven-continuation-plan.md` WS6 |

### 2026-07-29 — G1 rerun (codex, quota clear) + pi P1 requantify / argv-order recheck

Quota window from G1 (2026-07-25) has passed; codex 0.145.0 and pi 0.82.1 local. Same
listing-probe prompt `$Q` as above. Full argv/env/output detail, sandbox setup, and
zero-mutation checks are in the committed run records:
[`scripts/hell-heaven-bench/harness-probes/runs/codex-g1-2026-07-29.run.json`](../../scripts/hell-heaven-bench/harness-probes/runs/codex-g1-2026-07-29.run.json)
and
[`.../pi-race-and-argv-order-2026-07-29.run.json`](../../scripts/hell-heaven-bench/harness-probes/runs/pi-race-and-argv-order-2026-07-29.run.json).
pi runs used the founder-directed model **`google-antigravity`/`gemini-3.6-flash`, thinking
`low`** (a mid-task override of the default "cheapest model" instruction, pi-only); codex runs
used whichever model the CLI defaults to absent a `config.toml` in the fresh `$CODEX_HOME`
(no `-m` was passed — confirmed from the session rollout logs to be **`gpt-5.6-sol`**, this
account's priority-1/flagship model, **not** the cheapest available (`gpt-5.4-mini`); flagged
here as a cost deviation from the brief rather than silently reported as cheap).

| # | Command | Observed | Cell verified |
|---|---|---|---|
| G1-rerun | `CODEX_HOME=<fresh + auth.json> codex exec --json --skip-git-repo-check -C <proj w/ one fixture skill> "$Q"` | `turn.completed` with a full `usage` object (`input_tokens:18986, output_tokens:360, …`); fixture skill listed alongside 66 others | **auth propagation still holds** (no quota/login error now the window has passed); **token introspection resolved**: completed-turn `usage` object confirmed live, no longer deferred |
| G1-skills-config-override | same sandbox + `-c 'skills.config=[{path="<abs SKILL.md>",enabled=false}]'` | targeted fixture skill **absent** from the listing, all 66 others unchanged; `input_tokens:18925` both reps (2/2 reproduced, byte-identical); fresh `$CODEX_HOME` never grew a `config.toml` | **`-c` overrides DO reach `skills.config` per-session** — a real, non-persisting, per-invocation suppression route. This is the finding that can move `compileCodex`'s `execSupport` off `"recipe"` (classification change itself belongs to `gaia-skill-heaven`, out of scope here) |
| P1-requantify | `pi -p --provider google-antigravity --model gemini-3.6-flash --thinking low "$Q" --no-skills` (argv order held fixed at the documented-safe shape), **N=15** | **0/15 leaks** (all `NONE`) | Re-quantifying P1's ~22% (2/9) rate on 0.82.1: 95% CI upper bound for 0/15 ≈ **21.8%** (Clopper-Pearson-style; rule-of-three ≈20%) — **statistically indistinguishable** from the original ~22%, so this is **not** evidence the race is fixed, only that it didn't trigger in 15 bounded runs. Model changed too (confound disclosed, not controlled for) |
| argv-order-recheck | order A (documented-broken): `pi --no-skills -p … "$Q"` ×3; order B (documented-safe): `pi -p … "$Q" --no-skills` ×3 | **0/6 leaks** — both orderings returned `NONE` every time | The 0.80.10 argv-ordering landmine (`--no-skills` immediately before `-p` silently loses suppression) **did not reproduce** on 0.82.1 in 6 tries. Small n and a harness+model double-change vs. the original record — read as "not triggered", not "certified fixed"; `compilePi`'s tail-args-first mitigation was not touched (owned by `gaia-skill-heaven`, being edited elsewhere) but this is evidence toward its removability |

Also load-bearing from `claude --help` (2.1.211): `--effort <low|medium|high|xhigh|max>` — the
effort axis the postures map onto (`Heaven · Auto · Ultra · Hell`) already exists as a
per-session CLI dial; and `--plugin-dir <path>` loads a plugin **for this session only**,
which is the curated re-admission mechanism Heaven needs after suppression.

<!-- ledger-claims:begin -->
<!-- Every token number / sha below is gated by check-claims.ts against
     committed ledger + census records; tag uncommitted context with the sigil. -->
### 2026-07-22 — M2 floor/curated (T9/T9b) re-verification on 2.1.216 (sonnet·low)

**Smoke evidence (B5), not a benchmark arm.** Workstation run on Claude Code
**2.1.216 (Claude Code)**, model **`sonnet` at `--effort low`** (haiku
under-reports its own skill listing — the self-report flake that falsified the
2026-07-21 gate-(a) pass; **D12**). Per **D12** the `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS`
knob is undocumented and version-pinned, so the T9/T9b routes are **re-verified on
every CLI upgrade — this row is that re-verification** for the 2.1.215→2.1.216
step. Driver: [`scripts/hell-heaven-bench/demo-m2-floor-live.sh`](../../scripts/hell-heaven-bench/demo-m2-floor-live.sh)
(the `skill-zero` bin composes each route). Every number below is drawn from a
**committed `hh-ledger/v1` record**
([`data/ledger.jsonl`](../../scripts/hell-heaven-bench/data/ledger.jsonl),
`benchmarkId: hh-m2-smoke`, `recordedAt 2026-07-22T07:23Z`). The absolute
`perTurn` levels are this workstation's 67-skill loadout in one session and drift
with cache/cwd — the **eviction / re-admission** is the load-bearing fact, not the
absolute level (see the live-demo writeup for the native pole and the −16k delta,
which are workstation-only, uncommitted context).

| # | Command (composed by `skill-zero`, model sonnet·low) | Observed (committed record) | Cell verified |
|---|---|---|---|
| T9b·216 | floor: `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS=1 claude -p --disable-slash-commands --setting-sources project --strict-mcp-config --mcp-config '{"mcpServers":{}}'`; probe = `firecrawl-crawl` listed? YES/NO | `firecrawl-crawl` = **NO** (endpoint `/^NO/` ✓); **perTurn 30,661** tok, `skillStanding 0` (`listing-probe`/**placebo**) | **T9b floor route survives 2.1.215→2.1.216**: `firecrawl-crawl` evicted from the listing (**YES→NO**; the native-pole YES is the gate-(a) fresh pole above, uncommitted here). Token count is the hard signal (**D12**) |
| T9·216 | curated: `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS=1 claude -p --setting-sources project --strict-mcp-config --mcp-config '{"mcpServers":{}}' --plugin-dir <heaven-set:impeccable>`; probe = enumerate all skills | `impeccable` re-admitted (endpoint `/impeccable/` ✓); **perTurn 31,624** tok, `skillStanding 227` (`readmit-probe`/**heaven**); enumeration self-report = `heaven-set:impeccable` only (corroborating, per the record note — **not** the hard signal) | **T9 curated route survives the upgrade**: env knob still honored on 2.1.216 (cross-check: gate-(a) row GA0 string-probed the knob **present** on this build), single real skill re-admitted. `skillsLoaded` pins `impeccable sha256:14c4642…` = the SKILL.md bytes loaded **this run** (differs from the R0 census sha `2bc172…` — file edited since census, not the census artifact) |

<!-- ledger-claims:end -->

### 2026-12-23 — Claude Code skill-loading re-check on 2.1.318, 2.1.354 and 2.1.356

Measurements only; this section decides nothing. Linux x64, headless, throwaway `HOME`, **no login and no
model call**: each CLI ran against a recording stub of the Messages API, and the skills listing was read
from the request body it sent. Every cell ran twice per version with identical results. 2.1.354 and
2.1.356 agree in every cell. Probe script, raw results and flags per cell:
[`docs/evidence/harness-reprobe-2026-12-23/`](https://github.com/gaia-research/gaia-skill-heaven/tree/main/docs/evidence/harness-reprobe-2026-12-23)
in `gaia-skill-heaven` (issue #326).

| Cell | Status | Observed |
|---|---|---|
| T2 `--disable-slash-commands` | ✅ verified | no skills and no Skill tool in the request |
| T6 (T2 + `--plugin-dir`) | ✅ verified, still NEGATIVE | the plugin's skill is suppressed too |
| T8 (`--setting-sources project` + `--plugin-dir`) | ✅ verified | user skills gone; project, plugin and bundled skills listed |
| `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS=1` | ✅ verified | 14 built-in skills in the request → 1 (13 → 1 on 2.1.318). The survivor is `plugin-authoring`, from the built-in `cc-plugin-plugin-authoring` plugin |
| T9 curated | ✏️ verified, **corrected** | no longer zero residual: `plugin-authoring` is listed, on 2.1.318 as well. Project-scope skills are listed too, because T9 names `project` |
| T9 + `skillOverrides: {"plugin-authoring": "off"}` | ✅ verified | that residual is gone |
| T9b floor | ✅ verified | still no skills on all three versions |
| `doctor` under the knob | ✏️ verified, **corrected** | in `system:init` only; never in the request, so a model does not see it |
| Gate (a), `--resume` with T9 or T9b flags | ✅ verified, still NEGATIVE | the first turn's listing stays in the conversation history the CLI sends; T9 adds the smaller listing after it |
| Skills from a directory in `settings.local.json` | ✅ verified | loaded on 2.1.354 and 2.1.356 in a trusted git project, not on 2.1.318; T9's flags keep them out |
| Knob documentation | 📄 | now in the vendor's [environment variables page](https://code.claude.com/docs/en/env-vars), equivalent to the `disableBundledSkills` setting |
| Skills from MCP servers under T9 / T9b | ❓ not verified | the vendor turns them off with a custom API address, which this method needs |
| Signed-in session, token counts, macOS, interactive and desktop | ❓ not verified | not run |

Codex, Cursor, pi and grok were not re-run for this section; their rows keep their own dates.

### Corrections to the plan §1 working assumptions

1. **Codex CLI has native skills** (`.agents/skills` + user/admin/system locations, per-skill
   enable/disable in `config.toml`) — the matrix row "Skill discovery: `AGENTS.md`" is stale.
   Codex is now a first-class skills harness for census purposes.
2. **Cursor has `CURSOR_CONFIG_DIR`** (plan said session-scoped config "none known") and its
   CLI gained session start/end hooks and a stable headless mode (plan said "weakest").
   Rules remain tracked files, so the "eviction dirties git" cell stays **yes** — Cursor
   stays on the documented-manual-recipe track for v1.
3. **pi ships the Heaven primitive natively**: `--no-skills` + repeatable additive `--skill`
   is evict-all + curated-readmit as two flags. The pi port (M2 second target) may need *no*
   custom mechanism at all.
4. **Claude Code needs no launcher**: suppression (`--disable-slash-commands`), scoping
   (`CLAUDE_CONFIG_DIR`, `--settings`, `--setting-sources`), re-admission (`--plugin-dir`),
   hooks (SessionStart in `-p` mode), and telemetry (`usage` JSON, OTEL) are all in-harness,
   per-session, and touch no shared state.

## Go/no-go for M2 (decision A)

**GO — hooks/flags in-harness route.** The thin-launcher route is demoted to fallback-only.

Rationale, tied to the acceptance tests (RFC §2):

- **AT-H1 (concurrent sessions):** flags/env are process-scoped; nothing shared is mutated —
  verified in T2/T3 (fixture repo and `~/.claude` byte-identical across suppressed + vanilla
  runs). A launcher that stashes/restores skill dirs would have to fight this property.
- **AT-H2 (crash-safe):** passes **by construction** on the flags route — there is no evicted
  state to restore. The launcher route would need journal + `doctor` repair for parity.
- **AT-H3 (measured below-vanilla):** `--output-format json` usage + OTEL
  `claude_code.token.usage` (both verified) give the measured side; `census.ts` (M1) gives
  the by-construction cross-check.
- **AT-H4 (repeatability):** no writes → no drift. T3's only side effect was inside the
  session-scoped config dir, which is disposable per session.
- **AT-H5 (zero-server):** the whole route uses no MCP server.

Shape for the M2 spike (not started here): `claude --disable-slash-commands` +
`--plugin-dir <heaven-set>` (or a `SessionStart` hook in a `--settings` profile that curates
the listing), spiked against the thin launcher only to record the evidence gap, per the RFC
"both spikes run, winner picked by evidence." pi port: `pi --no-skills --skill <heaven-set>`.

**Caveats — resolved by the M2 spike (2026-07-19, Claude Code 2.1.215, macOS; T9 revision
same day after the owner vetoed the T8 residual):**
`--plugin-dir` re-admission does **not** work while `--disable-slash-commands` is active —
T6 came back NEGATIVE (the suppression eats the plugin's skills too). The plan's designated
fallback (T7, `CLAUDE_CONFIG_DIR` + curated `skills/`) is **auth-blocked on macOS** (Keychain-
scoped credentials; verified working only in the Linux container, T3). The interim T8 route
left bundled CLI skills as a residual; the owner vetoed that, and the residual fell to
**T9**: `--setting-sources project` + `--plugin-dir` + zero-server MCP flags +
`CLAUDE_CODE_DISABLE_BUNDLED_SKILLS=1` — curated set listed with **zero residual**. Floor is
the matching **T9b** composition (T2 suppression + `--setting-sources project` + the env
knob), observed `NONE` with zero residual. Two standing caveats: the env knob is
**undocumented** (string-probed from the 2.1.215 binary — re-verify on every CLI upgrade),
and built-in CLI slash commands (`/help`, `/code-review`, …) survive suppression in every
arm (T10 negative — `CLAUDE_CODE_DISABLE_POLICY_SKILLS` does not remove them); they cancel
across arms but intermittently fail a strict `^NONE$` floor endpoint. `DEFAULT_CLAUDE_MECHANISM`
is frozen to `plugin-dir` *meaning the T9 composition*; `--mechanism config-dir` stays
available so the T7 route remains reproducible where file-based credentials exist. Still
open: every Cursor
cell (no local binary at probe time — and `agent` on this workstation was grok,
not Cursor; G4/G5. **Superseded 2026-07-20 by G6**: Cursor CLI 2026.07.16 is now
installed as both `agent` and `cursor-agent`; column re-probe pending, WS6 of
`docs/plans/archived/2026-07-24-skill-heaven-continuation-plan.md`).
**Superseded 2026-07-29:** the two ❓ Codex cells (quota-deferred to 2026-07-25, repro in
G1) are resolved — see the G1-rerun / G1-skills-config-override rows above — the quota
window passed and both cells are now ✅ in the matrix table.

> **Note on retired ids (2026-07-24).** Gate headings and sub-questions below
> cite **D7 · D10 · D11 · D13**, which were deleted from the oracle after review.
> Those labels are kept as the historical record of *why a probe was run* —
> evidence is not rewritten when a decision is withdrawn. They are not live
> pointers: nothing below is authority for a decision, and a retired id is never
> reused.

## WS3 verification gates — gate (a): in-session profile recomposition (the posture ladder)

**Milestone:** WS3 of
[`docs/plans/archived/2026-07-24-skill-heaven-continuation-plan.md`](../plans/archived/2026-07-24-skill-heaven-continuation-plan.md)
(gate table). **Date:** 2026-07-22 (corrected). **Version:** Claude Code
**2.1.216** (macOS, this workstation). Model: haiku for every run. Clean throwaway
project (no project skills).

> ⚠️ **Correction of the 2026-07-21 first pass.** The original gate-(a) writeup
> (and the D12 lock it drove) claimed `--resume --fork-session` **recomposes the
> curated posture subtractively with zero residual**. That was **falsified**: it
> came from the "ask the model to list its skills" method, which haiku
> **under-reports** — a freshly-added marker plugin *looks* like the whole
> listing was replaced when it was not. Re-probed **deterministically** below and
> the verdict flips. See RATIFICATION.md D12 (corrected) + supersession log.

**Method (deterministic).** Ground truth = **prompt-token count** from
`claude -p --output-format json`, summing
`usage.(input_tokens + cache_creation_input_tokens + cache_read_input_tokens)`.
The one trusted binary signal is **`firecrawl-crawl`** — a real *user-scope* skill
(`~/.claude/skills/firecrawl-crawl`) probed YES/NO; reliably YES at native, NO at
the clean-room floor, so it is the proxy for "user/global-scope skills present."
Marker-plugin self-listing is **never** trusted (that is what fooled the first
pass); additive-plugin presence is inferred from token deltas only. **Curated /
T9 argv:** `--setting-sources project --strict-mcp-config --mcp-config
'{"mcpServers":{}}' --plugin-dir <heaven-set>` + `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS=1`.

**Gate question (plan):** can an in-session relaunch (`--resume` /
`--resume --fork-session`) with a *new* profile compose the **picked** posture —
in particular, can it *subtractively* recompose while preserving history?
**Verdict: ❌ NEGATIVE for subtractive recomposition.** On a **continued session**,
**no flag or flag-combination — plain `--resume`, `--resume --fork-session`, or
any tested mix — evicts user/global-scope skills**: `firecrawl-crawl` survives
every resume/fork (confirmed across 3 flag combos + reruns). The additive half
works (new `--plugin-dir` composes) and restrictive flags shed ~6k tok of
*non-skill* weight, but the user-scope skill listing is resolved at a point in the
resume pathway the subtractive flags never reach. **`--fork-session` behaves
identically to plain `--resume` on composition** — it only forks the session id;
it does **not** recompose. History carries forward on both (codeword recalled).

**Consequence:** subtractive recomposition and conversation-history survival are
**mutually exclusive** on Claude Code 2.1.216. The fully-subtractive floor is
reachable **only at boot** (fresh session, T9 route) → **`claude-zero` launcher
is the only path to the floor** (launcher-locked). The in-session `/skill-zero`
scalpel can move **upward** (additive) and shed some non-skill weight, but cannot
descend below its launch floor. This is the **posture ladder** the product ships.

**Poles (this run):** native fresh **≈25.2k tok (firecrawl YES)** · clean-room
fresh T9 **≈17.0k tok (firecrawl NO)**.

**The ladder (continued-session sweep — each flag applied on resume, both
`--resume` and `--resume --fork-session`; tokens + firecrawl):**

| Route | On a continued session | Tokens | firecrawl | Read |
|---|---|---|---|---|
| GA0 env knob | — | — | — | `strings <bin>` → `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS` **present** on 2.1.216 (+ siblings `…_CLAUDE_API_SKILL`, `…_CLAUDE_CODE_SKILL`, `…_POLICY_SKILLS`); T9 route survives the 2.1.215→.216 upgrade |
| A · `--plugin-dir` alone | **Honored** (additive) | ≈25.3k | YES | new skill admitted cleanly, fork or resume |
| B · `DISABLE_BUNDLED=1` alone | **Negligible weight here** (~50 tok) | ≈25.3k | YES | can't distinguish ignored-vs-low-impact in this env |
| C · `--setting-sources project` alone | **Partially honored** | ≈19.2–19.5k | **YES** | sheds ~6k *non-skill* tok, but user-scope skills **survive** |
| D · `--strict-mcp-config` + empty MCP | **No observable effect** | ≈25.5k | YES | no MCP servers present to evict in this env |
| E · full curated combo (A+B+C+D) | **Does NOT evict user-scope** | ≈19.2k (fork & resume; reruns 19.24k ×2) | **YES** | one initial resume run showed NO → **re-tested 2×, both YES**; treated as a haiku self-report flake, not a real mechanism |
| J1 · `--safe-mode` on resume | **Not honored** (fresh: honored) | ≈22.2k | **YES** (fresh: NO) | same signature as C/E — evicts fresh, silently fails to evict on any continued session |
| F · clean-room seed, resume with **no** flags (climb UP) | **Fully honored** | ≈25.8k | YES | omitting restrictive flags on resume restores native — the upward climb is instant/unconditional |
| G · clean-room seed **+ new `--plugin-dir`** (add at floor) | **Honored, stable** | ≈17.2k (×3) | NO | additive-from-floor = clean +233 tok delta, reproduced ×3 |
| H · `CLAUDE_CONFIG_DIR=<empty>` on resume | **Breaks resume** | ERROR | — | `"No conversation found…"` (session index is config-dir-scoped); copying the `.jsonl` in gets past that → `"Not logged in"` (Keychain auth). **Two-layer dead end** |
| J2 · `HOME=<empty>` on resume | **Breaks resume** | ERROR | — | same structural failure as H (HOME sets default config dir) |
| I · transcript re-inject via `--append-system-prompt` into a **fresh** clean-room session | N/A (new session, not a resume) | +68 tok (trivial history) … +1,745 tok (~1,400-word) over floor | NO | the one viable "subtractive + keep context" path, but it is a **new session** with **flattened text** history (no tool/turn state). Cheap; stays well below native |

> **Versioning policy (corrected 2026-07-22).** The 2026-07-21 "assume
> forward-stable, don't re-verify" relaxation is **reverted** as premature (a
> symptom surfaced on the *same* pinned version). The T9 knob and resume/fork
> behavior are **undocumented and version-pinned** → **re-run this sweep on every
> Claude Code upgrade**; always record the exact `claude --version`.

**Ladder map (authoritative):**
- **Launcher-only floor** ≈17.0k, firecrawl NO — evicts bundled *and* user/global
  skills + MCP + non-project settings. Reachable **only** via `claude-zero` at boot.
- **Scalpel floor (in-session)** ≈19.2–19.6k, firecrawl **YES** — can shed the top
  ~⅓ of the gap (via `--setting-sources project` / `--safe-mode`) but **cannot**
  evict user/global skills on any continued session.
- **Scalpel ceiling** — unbounded upward: omit flags to restore native (F);
  stack `--plugin-dir` freely (G), cheap and fully reliable.
- **Honored on a continued session:** `--plugin-dir` (additive) · omitting flags to
  climb up · adding `--plugin-dir` from a floor.
- **NOT honored (works fresh, fails on resume/fork):** `--setting-sources project`
  (partial — non-skill weight only) · `--safe-mode`. User-scope skill eviction: none.

**Escape-route verdict:** in-session user-scope eviction is **not achievable by
any route tested**. Config-dir/HOME swaps break `--resume` structurally, then hit
Keychain auth (G3). **Transcript re-inject (I) is the only viable "clean-room +
keep context" path** — but it is a *new* session with flattened text, suited to
handoff-notes continuity, **not** exact tool/turn-state resume. Net cost is cheap
(+68…+1,745 tok). **KEEP** as a clearly-labeled escape hatch, not as "resume."

> **Which stops the product exposes, and what they are called, is a decision —
> it lives in [`founder/RATIFICATION.md`](../../founder/RATIFICATION.md) (P1,
> D12) with its naming governed by
> [`founder/lexicon.json`](../../founder/lexicon.json).** A recommended-stops
> list used to sit here and it is what let `lean` and `add-ons` <!-- lexicon-allow --> enter the
> product without passing P1 — evidence proposing product names is exactly the
> side door the consolidation closed. The route table above is the evidence:
> which flags produce which composition, on a continued session, measured.
> **Whether a given route becomes a user-facing stop is not this doc's call.**

**Zero-mutation check:** `~/.claude/skills` = 67 entries, names diffed clean
before/after; `~/.claude/settings.json` SHA-256 unchanged; no
`settings.local.json` in either snapshot; only expected session-transcript files
written under `~/.claude/projects/`.

**What this gate ruled → [`founder/RATIFICATION.md`](../../founder/RATIFICATION.md)
D12** (corrected 2026-07-22, superseding the falsified 2026-07-21 lock; the
entry it amended, D10, was retired 2026-07-24). The decision text is not duplicated here: a full copy of a ruling inside
its own evidence is how the oracle came to carry token counts and version pins,
and why it had to be rewritten every time a re-probe moved a number. **This
section is the evidence D12 cites; D12 is the decision.**

## WS3 verification gates — gate (b): statusline API

**Date:** 2026-07-21. **Version:** Claude Code **2.1.216**. **Method note:** the
statusline renders only in the interactive TUI — it does **not** fire in headless
`-p`, so the settings shape and the input-JSON field set were confirmed by
**string-probing the 2.1.216 build** (`strings <bin>`) plus Claude Code's own
in-binary help text; a live stdin capture needs an interactive session (deferred,
repro below). Field *names* are authoritative from the binary; the nested
grouping follows Claude Code's documented statusLine schema.

**Gate question (plan):** the segment mechanism, its input JSON, and **where the
standing-dose number comes from** (census over the composed loadout at compile
time vs. live introspection). **Verdict:** the dose readout is
**census-derived, not live-introspected** — the statusline input **does** carry
live token counts (a `context_window` object: `total_input_tokens`,
`context_window_size`, `used_percentage`, …), but those are **running-session
usage** (whole conversation: system + skills + messages + tool results),
**not the loadout's isolated *standing* dose**. No field isolates the skills-only
standing number, so it must still come from `census.ts` over the active profile.
This resolves D10's "compile-time census vs. live introspection" sub-question in
favor of **census** for the *standing* number (consistent with B1/D4) — while the
`context_window` counts are available for a separate *running-usage* readout later
(invocation side, B1).

| # | Probe | Observed | Cell verified |
|---|---|---|---|
| GB-1 | `strings <bin> \| grep -A2 '"statusLine"'`; `--help` | settings block `"statusLine": { "type": "command", "command": "<path>" }`; convention `~/.claude/statusline-command.sh`; `/statusline` slash-command + `statusline-setup` subagent present | statusline is a **user-supplied command segment**, per-session settings — a shell command Claude pipes JSON to and renders the stdout of |
| GB-2 | `strings <bin>` field-name probe (2.1.216) | input JSON fields present: `session_id`, `transcript_path`, `cwd`, model `display_name`, workspace `current_dir`/`project_dir`, `output_style`, cost `total_cost_usd` / `total_duration_ms` / `total_lines_added` / `total_lines_removed`, `exceeds_200k_tokens`, `version`; **plus a nested `context_window` object** (`context_window_size`, `total_input_tokens`, `total_output_tokens`, `used_percentage`, `remaining_percentage`) **and a `rate_limits` object** (`five_hour` / `seven_day` `.used_percentage`) | the command receives **session + model + cost + live context-window token counts + rate-limit usage** on stdin (richer than the boolean threshold alone) |
| GB-3 | inspect GB-2 for a per-loadout *standing*-token field | `context_window.total_input_tokens` **is** a live token count, but it is **whole-session running usage** (system + skills + messages + tool results), **not** the skills-only *standing* dose; **no field isolates the standing number** | **dose-source = census over the composed loadout at (re)compile time**, NOT live introspection. The `⚡ native · 14.2k standing` number must come from `census.ts` over the active profile; `context_window.total_input_tokens` (or `transcript_path`) yields a *running-usage* readout later (invocation side, B1), but **never** the isolated **standing** dose. Correction: the earlier "only `exceeds_200k_tokens`, boolean not a count" claim understated the input — counts exist; they're just the wrong *scope* for the standing readout |

**Blocks:** WS4 step-1 statusline segment. The segment computes its standing-dose
number by censusing the profile it launched with (`claude-zero` launcher floor,
or the posture the upward scalpel composed — D12), never from Claude's statusline
input. The `context_window` counts are usable for a **second, distinct** readout
(live running usage), clearly labeled apart from the standing dose.
**Deferred (needs interactive session):** a live stdin capture to confirm the
exact nested JSON shape at runtime (the field set above is from the 2.1.216
binary + in-binary help text; not yet observed live) — repro: set
`statusLine.command` to a script that appends stdin to a file, open an
interactive `claude`, read the file.

## WS3 verification gates — gate (c): plugin self-dose (D4)

**Date:** 2026-07-21. **Method:** the ratified census method — `makeListingLine`
(`- <id>: <description>`, whitespace-collapsed) + `tokenize` (chars4) from
`scripts/hell-heaven-bench/census.ts`, the same proxy every R0 number uses.
`/skill-zero` and `/skill-hell` have no committed command definitions yet
(WS4), so **representative draft descriptions** are priced; final WS4 copy
re-prices with the same method and must stay under the ceiling this sets.

**Gate question (plan):** the standing tokens the `/skill-zero` + `/skill-hell`
commands themselves add to every session (the tool must not be its own bloat).
**Verdict:** combined **≈57 tok/session** (chars4) with tight draft copy —
**negligible** (~0.4 % of the 14.2k native standing dose in the D10 mock). The
tool is not its own bloat, and the number is disclosed.

| Command | Listing line (chars) | Standing dose (chars4) |
|---|---|---|
| `/skill-zero` | `- skill-zero: Switch skill posture — floor, curated, or native; composes the profile and prints the fork-relaunch command.` (124) | ≈31 tok |
| `/skill-hell` | `- skill-hell: Locked door: Hell-mode benchmark status and ledger link; opens only when Hell is proven safe.` (107) | ≈26 tok |
| **combined self-dose** | | **≈57 tok / session** |

**Caveats:** chars4 is a proxy, not the Claude tokenizer (as everywhere in R0 —
recorded, swappable when a counted backend lands); descriptions are **draft** —
WS4 re-prices; if the listed id carries a plugin-name prefix
(`heaven-set:skill-zero`), add ~4 chars/line (≈1 tok, negligible). **Discipline
(D4/B1):** this self-dose is disclosed and subtracted in every claim — it is the
only standing cost `claude-zero`'s doors add (Heaven's purest form uses no
server). **Blocks:** WS4 steps 2–3 copy + README claims; the final command
descriptions must price at or below this ceiling.

## WS3 verification gates — gate (d): marketplace-from-monorepo (D10)

**Date:** 2026-07-23. **Version:** Claude Code **2.1.216** (macOS, this
workstation). **Method:** live install probe against the **public** monorepo, run
in a **throwaway `CLAUDE_CONFIG_DIR`** (zero mutation to the real `~/.claude`;
verified afterward — no `gaia-skill-heaven` marketplace present in the real config).
The artifact under test is the root `.claude-plugin/marketplace.json` that landed
on `gaia-research/gaia-skill-heaven` `main` via the WS2 manifest merge
(`gaia-skill-heaven@29afbc7`).

**Gate question (plan / D10):** does the *marketplace-from-monorepo layout* work —
can a user add the monorepo as a Claude Code marketplace and install the
per-harness Claude door (`claude-zero`) from it, with the **relative** plugin
`source` (`./packages/claude-zero/plugin`) resolving correctly under the
repo-root `.claude-plugin/` (N9: the monorepo *"doubles as the Claude Code plugin
marketplace"*)? **Verdict: ✅ POSITIVE.** `marketplace add` clones and validates
the catalog; `claude-zero@gaia-skill-heaven` installs and enables; the relative
source resolves against `packages/claude-zero/plugin`. pi-zero and other
harness doors are **not** in this manifest by design (N9 — they ship through their
own harness's channel), so the Claude Code marketplace lists `claude-zero` only.

| # | Command | Observed | Cell verified |
|---|---|---|---|
| GD-1 | `claude plugin marketplace add gaia-research/gaia-skill-heaven` | `✔ Successfully added marketplace: gaia-skill-heaven (declared in user settings)` (clones repo, "validating marketplace" → OK) | repo-root `.claude-plugin/marketplace.json` is a valid Claude Code marketplace catalog; add-from-GitHub-monorepo works |
| GD-2 | `claude plugin marketplace list` | `gaia-skill-heaven` · `Source: GitHub (gaia-research/gaia-skill-heaven)` | the monorepo is registered as a marketplace source |
| GD-3 | `claude plugin install claude-zero@gaia-skill-heaven` | `✔ Successfully installed plugin: claude-zero@gaia-skill-heaven (scope: user)` | the relative `source: ./packages/claude-zero/plugin` resolves + installs from a subdirectory of the marketplace root |
| GD-4 | `claude plugin list` | `claude-zero@gaia-skill-heaven` · `Version: 0.0.0` · `Status: ✔ enabled` | installed door is enabled; cache at `plugins/cache/gaia-skill-heaven/claude-zero`, marketplace clone at `plugins/marketplaces/gaia-skill-heaven/packages/claude-zero` |
| GD-5 | `claude plugin validate .` (in a fresh clone of `main`) | `Validating marketplace manifest: …/.claude-plugin/marketplace.json` → `✔ Validation passed` (no warnings) | the manifest + the referenced `plugin.json` pass the harness's own validator on the merged tree |

**Repro (throwaway config, ~30s):**

```bash
export CLAUDE_CONFIG_DIR="$(mktemp -d)/gd-probe"
claude plugin marketplace add gaia-research/gaia-skill-heaven
claude plugin marketplace list
claude plugin install claude-zero@gaia-skill-heaven
claude plugin list                       # claude-zero@gaia-skill-heaven, enabled
rm -rf "$CLAUDE_CONFIG_DIR"               # leaves the real ~/.claude untouched
```

**Caveats:** version-pinned — the `/plugin` CLI surface and cache layout are
Claude-Code-internal and undocumented as a contract; **re-run on Claude Code
upgrades** (record the exact `claude --version`). `claude-zero` is a **WS4
scaffold** — it installs and enables but wires **no commands/skills yet** (its own
`plugin.json` says so), so this gate proves *distribution*, not door behavior; the
`/skill-zero` + `/skill-hell` behavior rides gate (a)/(c) + WS4. The install
succeeding does **not** itself add standing dose (gate (c) prices the eventual
command self-dose separately). **Unblocks:** WS4 slice 1 (statusline segment →
`/skill-zero` picker → `/skill-hell` locked door) can now assume a
real, installable-from-monorepo Claude Code door; closes the last **pending** D10
verification gate (a/b/c already green; e is research-track).

## WS3 verification gates — gate (e): behavioral restraint (D13) — ❓ UNVERIFIED, research-pending

**Status:** ❓ **NOT YET RUN — research track (gaia-skill-tree).** Load-bearing
copy must not rely on this cell until it passes. Recorded here per D13 so the
claim is disclosed as unverified rather than assumed (M0 discipline; D8's
"will-not-work ledger is first-class").

**What D13 needs verified.** The physical posture ladder (gate (a)) is
launcher-gated below the launch floor. D13 posits a **second, ungated downward
track**: a *heaven-native skill* (the `grilling` / "grill-me" class) that reaches
a posture **a rung below vanilla behaviorally** by **restraining the model's
*use* of skills that remain physically in context** — an intentional shift, not a
context purge. This is a **behavioral / prompt-adherence claim**, not a
context-composition one, so tokens won't measure it.

**Gate question:** does a heaven-native restraint skill **reliably suppress
invocation of other in-context skills** (and hold under adversarial "please use
skill X" pressure), across models (esp. the cheap tier), without a physical
purge? **Proposed method (when run):** compose a session with N known skills in
context + a restraint skill; issue tasks that would normally trigger those skills;
measure invocation rate with vs. without the restraint skill (objective:
suppression rate, false-restraint rate); repeat ×runs, report CIs (no
determinism). **Depends on:** gaia-skill-tree producing the heaven-native skill
set first (repo boundary: authored upstream, flows through marketing-tasks).
**Blocks:** any WS4 copy that promises "below-vanilla in-session" behavior; the
behavioral rung in the `/skill-zero` ladder UI. Until green, the MVP ladder
ships **physical-only** (gate (a)); the behavioral rung renders as
"coming — research" and never as a working stop.

## Desktop gate (f): Living Tree host surface — Claude Code 2.1.294 (2026-10-09)

**Status: static only — no desktop paint observed.** Feeds the Living Desktop plan
([`docs/plans/living-desktop/`](../plans/living-desktop/README.md), HQ #286) and the capability matrix
owned by gaia-skill-heaven #192. Live cells are probe P1-H
([`B-ACCEPTANCE.md` §6](../plans/living-desktop/B-ACCEPTANCE.md)).

Legend for this gate: 📄 declared in the engine-written API declarations (first line "Written by Claude
Code 2.1.294") · 🧪 engine test kit — `claude plugin validate` / `claude plugin test` accepted or refused
the tree or handler; **the kit never paints** · ✅ live, logged-in session · ❓ not probed.

| Cell | Claim | Verdict | Evidence |
|---|---|---|---|
| f1 | Desktop element table: `Box Text Button Input Select Svg Link Code Markdown Client`; terminal lacks `Svg`, adds `Raster Image` | 📄 | `Elements` |
| f2 | An interactive `Svg` inside a desktop `Pane` is accepted at 10,000, 110,000 and 131,072 characters | 🧪 | [`lt-probe`](../plans/living-desktop/probe/README.md), 7/7 |
| f3 | At 131,073 characters it is refused: "ui.render (Pane) refused: Svg source longer than 131072 characters; the engine drew its own" | 🧪 | same |
| f4 | `Svg` never runs script: an image, or a sandboxed frame with `:hover`, SMIL and `<title>` when `isInteractive`; presses only on an enclosing element | 📄 | `SvgProps` |
| f5 | An absolutely positioned `Box` holding a Button over the `Svg` is pressable on desktop | 🧪 | `lt-probe` (`{"element":"node-0"}`) |
| f6 | A `Client` surface module on desktop receives a pointer `down` in cells (x=3, y=0) and redraws; it cannot draw `Svg` | 🧪 · 📄 | `lt-probe`; `ClientElements` |
| f7 | On the terminal surface the same Pane draws no `Svg`; its Buttons remain | 🧪 | `lt-probe` |
| f8 | `skill.prompt` fires when the engine expands a skill for `/name`, the Skill tool or a subagent preload; input `{ skill, text }`, no agent field | 📄 | `SkillPromptInput` |
| f9 | `$.session.usage({ breakdown: "summary" })` returns the session's skill listing `{ totalSkills, includedSkills, skillFrontmatter[{ name, source, pluginName?, tokens }] }`, counted locally | 📄 | `SessionUsage`, `ContextSkills` |
| f10 | `$.fs` read/list/stat (4 MiB per read); `$.store` is a plugin-owned JSON file under the user's Claude config dir; `$.http.fetch` goes through the host; `$.process` is CLI only | 📄 | engine nouns |
| f11 | Console observations: summon result `{ ref, result, text }`, `Read` of the materialized `SKILL.md`, `agentId` on subagent calls | ✅ **terminal only** | gaia-skill-heaven #187 |
| f12 | Desktop paint of the above — **live run 2026-10-09** (see f14–f24) | ✅ for the cells listed below; the rest still ❓ | P1-H, [`lt-desktop-probe`](../plans/living-desktop/probe/lt-desktop-probe/) |
| f13 | DeepSeek Harness Claude Code Mods bridge (doc tracks 2.1.287): `ui.render` raised for the prompt band only; `Pane` not placed; `skill.prompt` never raised; no `Svg` mentioned; mods unsandboxed; no validate/test | 📄 vendor doc, read 2026-10-09 | `deepseek-harness/docs/subsystems/claude-code-mods.md` |

**Live desktop run (2026-10-09).** Claude desktop app, Code tab, macOS, owner-attended; the desktop
engine reported **2.1.293** while the installed CLI was 2.1.294. Probe mod loaded through the
plugin-authoring hot reload (session-only, no plugin-registry write); hard signals were the probe's own
on-screen readouts and toasts, reported through owner-attended screenshots (not committed in this PR).

| Cell | Claim | Verdict | Evidence |
|---|---|---|---|
| f14 | A `Pane` opened from a command docks beside the transcript and paints; `placement` and `bodyColumns` are **not reported** on desktop | ✅ / ❌ (props) | probe readout |
| f15 | An `Svg` configured with `isInteractive` paints at 10,000, 60,000 and 110,000 characters; SVG node clicks were not verified | ✅ paint / ❓ SVG node clicks | owner screenshots |
| f16 | The host backs the `Svg` frame **white**; explicit `width`/`height` props letterbox it. Setting the SVG root background (`svg{background:…}`, per `prefers-color-scheme`) themes the whole frame | ✅ with the root-background fix | screenshots, before/after |
| f17 | `prefers-color-scheme: dark` reaches the sandboxed frame | ✅ | probe readout "scheme: dark" |
| f18 | CSS `:hover` works; CSS keyframe and SMIL animation both run continuously | ✅ (tooltip not confirmed) | owner observation |
| f19 | **Every change of `source` flickers once**, and resizing the pane flickers | ❌ → live marks must animate inside the SVG; redraw only on real graph changes, coalesced | owner observation |
| f20 | A `Button` absolutely positioned over the `Svg` paints on top and is pressable | ✅ | press counter |
| f21 | A `Client` region receives pointer `move` and `down` events | ✅ | `downs=11 moves=37` |
| f22 | `$.session.usage({ breakdown: "summary" })` returns the skill listing: **186/186**, sources `userSettings`, `projectSettings`, `plugin`, `built-in` | ✅ | probe readout |
| f23 | `skill.prompt` fires for a typed `/simplify` and for a model Skill-tool call (`anthropic-skills:computer-use`) | ✅ | probe readout |
| f24 | Button response improved after wrapping an async `onPress` callback **and** changing its key in the same edit; cause not isolated | ⚠️ inconclusive | owner toast |

Still ❓ on desktop: Skill Zero boot (H9), summon/`Read`/`agentId` (H10), local scan (H12), `$.store`
(H13), VoiceOver (H15), session end and compaction (H16), console paint (H17), observe-only file hashes
(H18).

**Unblocks:** Living Desktop P2 may design on an SVG in a docked Pane with separate native controls;
the engine test kit caps SVG source at 131,072 characters (target ≤110,000), while this desktop run
confirmed paint up to 110,000. The per-session skill listing and typed/model-called `skill.prompt` were
observed here. **Still blocked:** claims that the **complete B product** paints, that external Skill Heaven
summon/body-read events work on desktop (H10), that all skill sources can be enumerated, or that a
DeepSeek bridge can carry B. Owner screenshots are not independently published probe artifacts.

## Credential-free drift re-probe — 2026-12-21 (Linux x64, Node 22, no login, no model call)

Measurements only; this section decides nothing. Each harness was installed into a scratch npm
prefix and run under a throwaway `HOME` / config home. Full commands and the *Unprobed* list:
[`docs/evidence/harness-reprobe-2026-12-21/PROBE.md`](https://github.com/gaia-research/gaia-skill-heaven/blob/main/docs/evidence/harness-reprobe-2026-12-21/PROBE.md)
in `gaia-skill-heaven` (PR #323, issue #322).

The Claude Code skill counts here come from `system:init`. The 2026-12-23 re-check above read the request sent to
the model instead, which never lists `doctor` or `design`, so its counts with the knob on are lower (1, not 2 or 3).
The two agree.

| Harness | Version | Cell | Observed | Level |
|---|---|---|---|---|
| Claude Code | **2.1.353** | `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS=1` suppresses bundled skills | `system:init` skills: 20 default → 2 with the knob (`doctor`, `plugin-authoring`). On **2.1.318**, same method: 19 → 3 (`design`, `doctor`, `plugin-authoring`) | ✅ hard signal (`stream-json` init, killed at init, `apiKeySource: none`) |
| Claude Code | **2.1.353** | builtin plugins at init | 7 (`cc-plugin-agents-md`, `-telemetry`, `-privacy`, `-plugin-authoring`, `-flag-gate`, `-flag`, `-verbs`); 2.1.318 listed 4 | ✅ |
| Claude Code | **2.1.353** | slash commands, default / knob | 52 / 34 (2.1.318: 52 / 36) | ✅ |
| Claude Code | **2.1.353** | live cells (#123 S1/S1p/S6, release-acceptance phase 5) | ❓ not run: need an authenticated model call | ❓ unprobed |
| codex | **0.179.0** | `app-server skills/list`, fresh `CODEX_HOME` | 6 skills (`create-statusline`, `imagegen`, `openai-docs`, `review-agent`, `skill-creator`, `skill-installer`); 0.166.0: the same minus `create-statusline` (5) | ✅ structural |
| codex | **0.179.0** | per-path `[[skills.config]] enabled = false`, then `skills/list` with `forceReload` | 6 → 0 enabled (0.166.0: 5 → 0) | ✅ structural |
| pi | **1.10.0** | `--version`, `--no-skills --no-context-files --no-prompt-templates` and `--extension` present in `--help`, `pi-zero --print` | all present / exits 0 | ✅ structural. Context-drop effect of `--no-skills`: ❓ unprobed |
| grok | **1.0.116** | `grok inspect` with a clean `GROK_HOME` carrying `[compat.claude] skills = false`, `[compat.cursor] skills = false`, `[skills] ignore = []` | `Skills (None)`, `Plugins (None)`, 3 builtin agents; identical to 1.0.77 apart from three unset `Login Policy` fields | ✅ structural. Post-first-turn `bundled/skills` seeding: ❓ unprobed |
| agy | **1.6.1** | install | ❓ not installed: the sandbox proxy refused the vendor manifest host (HTTP 403). CI `latest` job reported `--version` 1.6.1, door `--print` exit 0, 1 door flag in `--help` | ❓ unprobed locally |

## Credential-free drift re-probe — 2026-12-28 (Linux x64, Node 22, no login, no model call)

Measurements only; this section decides nothing. Same method as the 2026-12-21 re-probe above: each harness in a scratch
npm prefix, a throwaway `HOME` / config home, Claude Code against a recording stub of the Messages API. Commands, probe
scripts and the *Unprobed* list:
[`docs/evidence/harness-reprobe-2026-12-28/PROBE.md`](https://github.com/gaia-research/gaia-skill-heaven/blob/main/docs/evidence/harness-reprobe-2026-12-28/PROBE.md)
in `gaia-skill-heaven`.

| Harness | Version | Cell | Observed | Level |
|---|---|---|---|---|
| Claude Code | **2.1.358** | `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS=1` | request listing: 14 built-in skills → 1 (`plugin-authoring`); same as 2.1.357 | ✅ hard signal (request body the CLI sent to the stub) |
| Claude Code | **2.1.358** | 19-cell skill-loading probe of 2026-12-23, compared field by field with the 2.1.356 lines | 18 of 19 identical; `product-floor` differs only because the plugin's five commands are now `disable-model-invocation: true` (present at `system:init`, absent from the request). A control on 2.1.357 with the same checkout gives the same result | ✅ |
| Claude Code | **2.1.358** | benchmark floor (T9b) | no skill and no Skill tool in the request | ✅ |
| Claude Code | **2.1.358** | built-in plugins at `system:init` | 7, the same set as 2.1.353 | ✅ |
| Claude Code | **2.1.358** | #123 S0, S6, S6b (stub API answers one turn with a `summon` call; the `tool_result` is read back) | S0: `Hooks (0)`, 1 MCP server. S6 (cut on): refused, no hook event. S6b (cut unset): answered, no hook event. Same on 2.1.357 | ✅ launcher route only; the marketplace route (S1, S1p) needs a model turn |
| Claude Code | **2.1.358** | live cells (release-acceptance phase 5, #123 S1/S1p, console L1–L5) | not run: need an authenticated model call | ❓ unprobed |
| Claude Code | **2.1.358** | launcher pin in `gaia-skill-heaven` CI | held at 2.1.357: no live-session receipt was recorded on 2.1.358, so the credential-free cells above do not move it | note |
| codex | **0.180.0** | `app-server skills/list`, fresh `CODEX_HOME` | 6 skills, the same six as 0.179.0 | ✅ structural |
| codex | **0.180.0** | per-path `[[skills.config]] enabled = false`, then `skills/list` with `forceReload` | 6 → 0 enabled | ✅ structural. A live `codex exec` turn under the cut: ❓ unprobed |
| pi | **1.12.0** | version, door flags in `--help`, `pi-zero --print`, plugin install, five typed commands in three modes with and without `--no-skills`, summon server with and without the cut | 38 of 38 pass (stand-in model) | ✅ structural. Context-drop effect of `--no-skills`: ❓ unprobed |
| grok | **1.0.122** (npm `alpha`; `latest` is 1.0.116) | version, door flags, plugin install, five typed commands, summon server with and without the cut | 13 of 13 pass (stand-in model) | ✅ structural |
| agy | **1.6.4** (CI `latest`) | install | ❓ not installed: the vendor manifest host answered HTTP 403 through the sandbox network policy, so the tarball address was unknown | ❓ unprobed locally |
| hermes | **1.1.2** (CI `latest`) | build from the release tag | ❓ not built: the upstream source repository is outside this sandbox's allowed set | ❓ unprobed locally |

## Sources

- Claude Code 2.1.211 `--help` + empirical runs above (this container, 2026-07-18).
- Claude Code 2.1.294 engine-written Mods API declarations (`claude-code.d.ts`, written 2026-10-09) and
  `claude plugin validate` / `claude plugin test` runs of `docs/plans/living-desktop/probe/lt-probe`
  (macOS, 2026-10-09) — gate (f).
- DeepSeek Harness, [Claude Code Mods compatibility bridge](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/claude-code-mods.md)
  (read 2026-10-09) — gate (f) f13.
- Codex skills: [developers.openai.com/codex/skills](https://developers.openai.com/codex/skills);
  [Skills in OpenAI Codex (fsck.com)](https://blog.fsck.com/2025/12/19/codex-skills/);
  [Codex CLI skills install guide (agensi.io)](https://www.agensi.io/learn/codex-cli-skills-install-skill-md).
- Cursor CLI: [Using Agent in CLI](https://cursor.com/docs/cli/using);
  [Headless CLI](https://cursor.com/docs/cli/headless);
  [CLI configuration (`CURSOR_CONFIG_DIR`, `cli-config.json`)](https://cursor.com/docs/cli/reference/configuration);
  [CLI changelog Jan 2026 (hooks, /usage)](https://cursor.com/changelog/cli-jan-16-2026);
  [Rules](https://cursor.com/docs/rules).
- pi: [coding-agent skills docs (`--no-skills`, `--skill`, discovery paths)](https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/skills.md);
  [settings docs](https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/settings.md);
  [pi-skills README](https://github.com/badlogic/pi-skills/blob/main/README.md).
- In-the-wild configs: `gaia-skill-tree@f07a057` `.codex/hooks.json` (PostToolUse hook),
  `.pi/settings.json` (`"skills": [".claude/skills"]` cross-harness reuse), `.claude/skills/`
  + `.agents/skills/` dual skill dirs.
