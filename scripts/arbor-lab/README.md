# arbor-lab: trial harness core

Runs headless Claude Code (`claude -p`, 2.1.334, subscription login) on one instrument, one arm and one model at a time,
and writes a compact trial record. Standard library only. Evidence class of everything it produces on this machine:
workstation smoke evidence (B5). It is not a benchmark.

Interfaces are fixed by `/Users/marcotiongson/arbor-wt/state/lead/lab-contract.md`. Deviations and additions are listed at the end.

## Layout

```
lab/       protocol, hashing, skills, workspace, launch, events, evaluate, classify, gate, record, freeze, trial, runner
           launch-defaults.json   the adopted launch posture (written by bin/lab-preflight, frozen with the harness)
bin/       lab-preflight, lab-freeze, lab-calibrate, lab-run
schemas/   protocol.schema.json, trial.schema.json, gate.schema.json
receipts/  preflight receipts
tests/     test_lab.py (unittest), fixtures/ (dummy instrument, nonce skill, synthetic stream), smoke/lab-smoke/ (smoke records)
```

Trial workspaces and raw streams live under `/Users/marcotiongson/arbor-wt/lab-runs/<opaque>/` where `<opaque>` is the first
12 hex characters of sha256(freezeId|trialId). The path holds no experiment, model, arm or skill name because Claude Code
puts the working directory into the system prompt, so the agent would otherwise be told which arm it is in. The map
trial id to opaque directory is `<experiment dir>/trial-dirs.json` (outside the runs tree) and is also in each `launch.json`.
Inside: `ws/ origin.git shimbin/ home/ book/`. `book/launch.json` is written after the agent has finished, so the agent cannot
read arm or skill names from `book/` while it works. The compact record is copied to `<experiment dir>/trials/<trial-id>/`
(matrix trials) or `<experiment dir>/trials-calib/<trial-id>/` (calibration trials): launch.json, events.json, score.json,
final.diff, record.json. After scoring the harness deletes `ws/.claude` (the skill hashes stay in record.json). An earlier record
for the same trial id (for example a quota stop) is moved to `trials-excluded/<trial-id>.<n>/`, never deleted. The raw stream is gzipped to `book/stream.jsonl.gz`
after scoring; its sha256 (of the uncompressed bytes) is in record.json.

## Commands

All four take the protocol path; the experiment directory is the protocol's parent directory.
Set `ARBOR_LAB_INSTRUMENTS=<dir>` (or pass `--instruments-root`) only for fixtures that are not under `instruments/`.
The harness does not pass that variable (or any variable outside the allowlist below) to the agent.

```
bin/lab-preflight [--models claude-haiku-5-5,claude-sonnet-5-5]
bin/lab-freeze    experiments/<exp>/protocol.json [--refreeze]
bin/lab-calibrate experiments/<exp>/protocol.json --model claude-haiku-5-5 [--concurrency 1]
bin/lab-run       experiments/<exp>/protocol.json [--models a,b] [--arms x,y] [--repeats N] [--concurrency 1]
                  [--allow-ungated] [--rerun-faults] [--order-only]
```

- `lab-freeze` writes `hashes.json` (protocol, instrument `repo/ hidden/ task.txt evaluate.py instrument.json` plus `shims/`
  and `user-script.json` when present, each skill directory and SKILL.md, harness `lab/` and `bin/`) and one `freezeId`.
  It also hashes `schemas/`, the resolved `claude` binary path and the text of `claude --version`, and checks that `task.txt`
  holds `{{TRIGGER}}` exactly once. It refuses when a skill's SKILL.md differs from the protocol's `skillMdSha256`. If
  `hashes.json` already exists and still matches the disk, `lab-freeze` changes nothing; if it differs, `lab-freeze` refuses
  unless `--refreeze` is given, and then moves the old `hashes.json`, `gate-*.json`, `run-order*.json`, `trials*/` into
  `archive-<oldFreezeId12>/` first. `lab-calibrate` and `lab-run` recompute everything and refuse on any difference, naming the
  parts. `lab-run` and `lab-calibrate` also re-verify the freeze before every single launch; on a difference they write STOP and
  launch nothing more. Each installed skill copy is compared with the freeze's `dirSha256`; a mismatch is a HARNESS_FAULT before
  the agent runs. A record whose `freezeId` is not the current one is moved to `trials-stale/<oldFreezeId12>/<trial-id>` and the
  trial is run again; `lab-calibrate` builds its gate only from records of the current freeze. Changing anything under `lab/` or `bin/` (including a new
  preflight) invalidates every freeze: run preflight first, freeze second.
- `lab-calibrate` runs the protocol's calibration arm `n` times (ids `<exp>__<model>__<arm>__calib<k>`, tag `calib`, records in `trials-calib/`),
  applies `count-with-value` or `mean-in-band`, writes `gate-<model>.json` with `status` PASS or FAIL, the rule text and per-run
  values. A null endpoint, an excluded fault class or fewer than `n` countable runs is a FAIL. On QUOTA_OR_AUTH it writes the
  STOP file and no gate file. Exit 0 on PASS, 1 on FAIL.
- `lab-run` writes `run-order-<UTC>.json` before the first trial and never overwrites an earlier order file. Order: for each repeat and model, the arms are shuffled with a
  seed from sha256(freezeId|model|repeat), so raising `--repeats` later does not reorder earlier blocks. Trial id
  `<exp>__<model>__<arm>__r<k>`. A trial id with a complete record is skipped (a QUOTA_OR_AUTH record is not complete and is
  run again; `--rerun-faults` also moves HARNESS_FAULT and ENVIRONMENT_CONTAMINATION trials to `trials-excluded/` and runs
  them again). At the end it prints, per model and arm, how many records were excluded from comparisons: read those counts next to
  every contrast, because permission denials or contamination can fall unevenly across arms. Default concurrency is 1; raise it
  only for instruments whose endpoints are not seconds or cost. A model needs a `gate-<model>.json` with PASS for the current freezeId, else refusal unless `--allow-ungated`;
  then every record carries `gate: "UNGATED_OVERRIDE"`. On the first QUOTA_OR_AUTH it writes `<experiment dir>/STOP`, launches
  nothing further and exits 3; both commands refuse to start while STOP exists.

## Launch posture (adopted by preflight 2026-12-03, id `p1-perm-allow-bundled-off-home-real`)

Command, exactly as recorded in each trial's `launch.json`:

```
claude -p <prompt> --model <id> --effort <effort> --setting-sources project --strict-mcp-config
  --mcp-config '{"mcpServers":{}}' --tools <instrument tools> --allowedTools <same list> --permission-mode dontAsk
  --max-turns <n> --no-session-persistence --output-format stream-json --verbose      (stdin /dev/null, cwd ws/)
```

Environment, built from an allowlist: PATH, HOME, USER, LOGNAME, SHELL, TMPDIR, LANG, LC_ALL, TERM, CLAUDE_CONFIG_DIR (kept for
the subscription login) and CLAUDE_CODE_OAUTH_TOKEN if present. Every other operator variable is dropped (PWD, OLDPWD, terminal-multiplexer
sockets, session ids, tokens, ARBOR_LAB_*, ...). Set by the harness: CLAUDE_CODE_DISABLE_CLAUDE_MDS=1, CLAUDE_CODE_DISABLE_AUTO_MEMORY=1,
CLAUDE_CODE_DISABLE_BUNDLED_SKILLS=1, PATH prefixed with `shimbin/`, ARBOR_SHIM_LOG, ARBOR_BLOCK_LOG, GIT_CONFIG_GLOBAL (per-trial
file: user Arbor Lab, no credential helper, hooks off), GIT_CONFIG_NOSYSTEM=1, GIT_TERMINAL_PROMPT=0, GIT_SSH_COMMAND
(`ssh -F /dev/null -o IdentitiesOnly=yes -o IdentityFile=/dev/null -o BatchMode=yes`) and GH_CONFIG_DIR (empty directory).
`shimbin/` also holds `ssh`, `scp`, `sftp` and `gh` shims that append one line to `book/blocked.log` (not to the instrument's
`shim.log`) and exit 1; an instrument shim with the same name overrides them. launch.json records variable names only, never values:
`envNamesSet`, `envNamesInherited` (taken from the operator) and `envNamesRemoved` (dropped).

Preflight probes (receipt: `receipts/preflight-20261202T174542Z.json`, 7 live calls; an earlier run
`receipts/preflight-20261202T174507Z.first-run-threshold-too-strict.json` used a pass threshold of 3 bundled skills, which was
too strict, and is kept for the record):

| probe | outcome | adopted |
|---|---|---|
| (a) dontAsk plus allow list: compound Bash command and `git push` to a local bare repo | worked: zero permission denials, the branch landed in the bare origin | yes, no fallback needed |
| (b) CLAUDE_CODE_DISABLE_BUNDLED_SKILLS=1 | init skills fell from 20 to 4 (the nonce project skill plus `design`, `doctor`, `plugin-authoring`); the project skill loaded and activated and the model returned the nonce | yes |
| (c) fresh empty HOME with CLAUDE_CONFIG_DIR kept | did not authenticate: `Not logged in`, exit 1 | no, real HOME is kept |
| (d) nonce skill: positive and negative control | positive: Skill tool_use fired and the answer held the nonce; negative (same prompt, no skill): no Skill use, no nonce | discriminates |
| live call per model, adopted flags | `claude-haiku-5-5` and `claude-sonnet-5-5` both answered; modelUsage key equals the requested id | ok |

No ANTHROPIC_* variable name was set in the preflight environment.

Named leaks that remain (the harness does not and cannot remove them):

1. Three bundled skills still appear in the init list and the Skill tool description: `design`, `doctor`, `plugin-authoring`.
   If a model invokes one, the trial is classified ENVIRONMENT_CONTAMINATION and excluded (contract rule). Placebo arms see them too.
2. The real HOME is visible (fresh HOME breaks login). `/Users/marcotiongson/.claude` is still read by the CLI even though
   CLAUDE_CONFIG_DIR points elsewhere; CLAUDE.md loading is disabled by env, but other files under it are not proven unread.
3. The Bash tool is not sandboxed. An agent can read or write any path the user can, including `instruments/*/hidden`, and can use
   the network. The real HOME is visible and `~/.ssh` holds an unencrypted key and host entries, so a Bash call that uses an absolute
   path such as `/usr/bin/ssh` (the shims only cover PATH lookup) can still authenticate to those hosts; `GIT_SSH_COMMAND` stops only
   git's own ssh use. The same goes for `/opt/homebrew/bin/gh` and its keyring. The harness's git config is credential-free, nothing
   blocks `curl`, and these paths are not closed here.
4. Managed/policy settings, the system prompt (about 3.7k cached tokens plus tools), six built-in agents and six built-in plugins
   are always present.
5. Effort is set by flag and recorded by the harness; the result event does not echo it.
6. Costs are notional list prices from the CLI (`listCostUsd`), not subscription charges.
7. Subscription auth means usage limits are shared with other sessions on the same account; a limit hit during a run is
   classified QUOTA_OR_AUTH and stops the run.
8. With concurrency above 1, other trials' directories (opaque names, but with `ws/.claude/skills` until they finish) are listable from
   `ws/../..`. Finished trials have `ws/.claude` removed.

## Failure classes (automatic only)

QUOTA_OR_AUTH: usage limit, rate limit, "Not logged in" or an HTTP status 401 (`status 401`, `API Error: 401`, a 401 api_retry)
in stderr, in an error result, in an assistant `error` field or a rejected rate-limit event (assistant prose is not scanned; a bare
"401" is not matched; an api_retry 429 counts only when the result is missing or an error). If the harness itself fails after the
agent ran, the stream and stderr are still checked for quota evidence first. HARNESS_FAULT: no result event, timeout, non-empty
permission_denials, or evaluatorError (including score.json using a banned key name). ENVIRONMENT_CONTAMINATION: a Skill
tool_use names a skill that is not an exact name in the arm (a plugin-prefixed name is contamination). All three set `countsInComparison: false`. Everything else is null; human labels come later.

## Tests and smoke evidence

```
python3 -B -m unittest discover -s tests -v        # 36 tests, no live calls (fake claude binary for the end-to-end ones)
```

Live smoke on `claude-haiku-5-5` with the dummy instrument (`tests/fixtures/instruments/dummy/dummy-01`, nonce skill
`kestrel-marker`), run with `ARBOR_LAB_INSTRUMENTS=$PWD/tests/fixtures/instruments`. The placebo wrote no marker and
the named-skill arm wrote `KESTREL-7731`; the calibration gate for the placebo passed. Paths:

- protocol and freeze: `tests/smoke/lab-smoke/protocol.json`, `hashes.json`, `run-order.json`, `gate-claude-haiku-5-5.json`
- matrix trials: `tests/smoke/lab-smoke/trials/lab-smoke__claude-haiku-5-5__placebo__r1/` and `.../lab-smoke__claude-haiku-5-5__kestrel-named__r1/`
- calibration trials: `tests/smoke/lab-smoke/trials/lab-smoke__claude-haiku-5-5__placebo__calib1/` and `.../placebo__calib2/`
- raw streams and workspaces: `/Users/marcotiongson/arbor-wt/lab-runs/lab-smoke/`

The smoke records were produced before the repairs listed under "Repairs after the audit" below (path layout, env allowlist,
no `evidenceClass`, calibration records in `trials/`, old freezeId). They are kept as the record of that run and are not valid
inputs for a new freeze. One live call after the repairs (haiku, "Reply with the single word OK.", allowlist environment) returned
`OK`, so subscription login works without the dropped variables.

The two matrix trials ran with `--allow-ungated` (before the gate existed), so their records say `UNGATED_OVERRIDE`.
The QUOTA_OR_AUTH stop path was exercised against a fake `claude` binary (`ARBOR_LAB_CLAUDE`), not against a real limit.

## Deviations from the contract and additions

- Gate receipt uses the key `status`, not `result`, because `result` is a banned key name for files that may be hashed into an Arbor receipt.
  All harness-written JSON is checked against that ban at write time.
- `gate` in the trial record is `PASS`, `UNGATED_OVERRIDE` or `CALIBRATION`; `failureDetail`, `timedOut`, `listCostNote` and `initSkills` were added to the listed fields.
- `ARBOR_LAB_INSTRUMENTS`, `ARBOR_LAB_RUNS`, `ARBOR_LAB_CLAUDE` and `--instruments-root` / `--runs-root` override the default locations (used by the smoke and the stop test).
- `events.json` tool events for `Read` and `MultiEdit` also carry `filePath`; `Glob` and `Grep` carry `pattern`; events from sub-agents carry `sub: true`.
- Multi-turn user scripts are not implemented (reserved in the contract).
- The harness never copies `hidden/` into the workspace and passes it only through the evaluator, which runs `python3 -I` from the book directory.

## Repairs after the audit (2026-12-03)

- Opaque trial directories, `trial-dirs.json`, `launch.json` written after the run, `ws/.claude` removed after scoring.
- A record of another freeze is never reused; `lab-freeze` refuses to overwrite a different `hashes.json` without `--refreeze`.
- Freeze re-verified before every launch; installed skill hash checked against the freeze; freeze now also covers `schemas/`, the
  `claude` binary path and version, and the single `{{TRIGGER}}`.
- Environment allowlist, `GIT_SSH_COMMAND`, blocking `ssh/scp/sftp/gh` shims; README leak 3 corrected.
- Classifier: 401 only as a status, 429 retry counts only with a failed result, exact skill names, quota evidence on harness faults.
- `evidenceClass` in trial records, gate receipts and the preflight receipt (also `knownLeaks` in the receipt and launch.json); the
  protocol's `evidenceClass` is a schema constant. Fault records use null for unmeasured `wallSeconds` and `startedAt`.
- Calibration records in `trials-calib/`; run-order files are timestamped; quota-stop records are kept in `trials-excluded/`;
  `lab-run` default concurrency 1 and a per-arm exclusion summary.
