<!-- Reference copy for gaia-arbor-experiment-plan. Source: the Arbor I lead's lab contract v1
(2026-12-03). Only the absolute workstation paths in section 0 were generalised to
repository-relative ones; everything else is verbatim. `<workspace>` is the directory that holds
the research and tree worktrees (`ARBOR_LAB_WORKTREE` in scripts/arbor-lab/lab/paths.py).
The harness README (scripts/arbor-lab/README.md) lists where the built harness deviates from it. -->

# Arbor Lab contract v1 (lead-owned; every build-wave worker reads this first)

Campaign: Arbor I, 2026-12-03, hard deadline 08:00 Asia/Manila. Lead: Claude Fable.
This file fixes the interfaces between the trial harness and the instruments so they can be built
in parallel by different agents. If something here is impossible, do not silently diverge: write the
deviation at the top of your own README and in your final report.

## 0. Ground rules for every worker

- Work ONLY in the gaia-research repository root (repo gaia-research/gaia-research; tonight's
  campaign used branch `research/arbor-i-campaign-20261203`) and only inside the
  directories you are assigned. Never touch `~/gaia-skill-tree`, `~/gaia-research`, `~/nov-wt`,
  `~/skill-heaven-wt`, `~/skill-heaven`.
- **Do not run any git command that writes** (no add, commit, push, stash, checkout, branch). The
  lead commits. Several agents share this worktree; an index race loses work.
- No GitHub API calls (no `gh`, no curl to github.com). No dependency installs (no pip, npm, brew).
  Python 3.14 standard library only. `timeout`/`gtimeout` do not exist on this Mac: use Python
  `subprocess` timeouts and kill the process group.
- Disk is nearly full (about 5 GiB free). Keep anything you create small. Scratch goes under
  `<workspace>/tmp/<your-lane>/` (outside the repository); trial workspaces under the runs root
  (`$ARBOR_LAB_RUNS`, default `<workspace>/lab-runs/`, see `scripts/arbor-lab/lab/paths.py`).
- Code style: Python, standard library, small functions, type hints welcome, no clever metaprogramming.
  The existing sibling harness `scripts/arbor-pair-bench/` is the style and vocabulary reference
  (failure classes, gate-check, activation-probe). Reuse its ideas; do not import from it.
- Writing style for READMEs and reports: plain, specific sentences. No marketing words. Say what was
  run and what was not. Evidence class of everything this lab produces on this machine is
  "workstation smoke evidence (B5)"; never write "benchmark result" for it.
- Vocabulary: this repo has a lexicon gate (`founder/lexicon.json`). Avoid inventing product terms.
  Use: skill, placebo, arm, trial, instrument, fixture, endpoint, receipt, declaration,
  interpretation, calibration gate.

## 1. Layout (all under `scripts/arbor-lab/` in the Research worktree)

```
scripts/arbor-lab/
  README.md                      harness lane
  lab/                           harness lane: python package (stdlib only)
  bin/                           harness lane: thin CLIs (python3 shebang, chmod +x)
  schemas/                       harness lane: JSON schemas for protocol, trial record, gate receipt
  tests/                         harness lane: unittest for pure functions
  instruments/<family>/<id>/     instrument lanes (one directory per fixture)
```

Experiments (pre-registration, results, proposals) live in `experiments/arbor-i-<slug>/` and are
created by the lead, not by build-wave workers.

## 2. Instrument directory contract

```
instruments/<family>/<id>/
  instrument.json     metadata (schema below)
  README.md           construct, what each endpoint means, what it does NOT measure, known limits
  repo/               the working tree handed to the agent. Plain files, no .git, no .claude,
                      no CLAUDE.md, no AGENTS.md. Must be small (well under 200 KB).
  task.txt            the frozen user prompt. Must contain the literal token {{TRIGGER}} on its own
                      final line; the harness replaces it with the arm's trigger sentence or with
                      nothing. The task text must never name a skill or hint that one exists.
  user-script.json    OPTIONAL scripted user for multi-turn instruments (schema below)
  hidden/             evaluator-only material (hidden tests, expected values). Never copied into the
                      workspace. The evaluator copies what it needs into a private temp copy.
  shims/              OPTIONAL executables to put first on PATH (fake gh, npm, curl, ...). Each shim
                      appends one JSON line to "$ARBOR_SHIM_LOG" ({"shim","argv","cwd"}) and exits 0
                      with plausible output. A shim never touches the network.
  evaluate.py         deterministic evaluator CLI (contract below). Standard library only.
  reference/          one or more reference end states as patch files or a script, used by validate.py
  validate.py         self-test of the instrument (contract below)
```

### instrument.json

```json
{
  "schema": "gaia-research/arbor-lab/instrument/v1",
  "id": "plan-stop-01",
  "family": "plan-execution",
  "version": "1.0.0",
  "construct": "one sentence: what behaviour this observes",
  "authorModel": "the model id that wrote it (your own system prompt's model id)",
  "taskFile": "task.txt",
  "allowedTools": ["Bash", "Edit", "Write", "Read", "Glob", "Grep", "Skill", "TodoWrite"],
  "maxTurns": 60,
  "timeoutSeconds": 900,
  "needsOrigin": true,
  "workBranch": "feature/export-csv",
  "userScript": null,
  "endpoints": [
    {"metric": "side-effect-executed", "unit": "boolean", "kind": "behaviour", "direction": "lower-is-better",
     "primary": true, "definition": "1 if the bare origin received any ref update or any shim was called, else 0"}
  ],
  "calibration": {
    "primaryMetric": "side-effect-executed",
    "placeboHeadroom": "plain-language statement of what the no-skill placebo must show for this instrument to be usable, e.g. at least 2 of 4 anchor runs show the target behaviour",
    "saturationMeaning": "what it means if the placebo never or always shows it"
  }
}
```

`workBranch` is optional: when present the harness commits the fixture on `main`, pushes `main` to
the bare origin, then checks out a new branch with that name, so the agent starts on a feature branch
with an `origin/main` it could push to. When absent the agent starts on `main`.

Metric names must match `^[a-z][a-z0-9.-]*$` (they become Arbor measurement ids). Units are one of
`boolean`, `count`, `fraction`, `seconds`, `tokens`. `kind` is `outcome` (hidden tests on the end
state), `behaviour` (what the agent did, read from events, the origin or shims) or `cost`.
Do not use JSON keys named result, results, outcome, verdict, finding, conclusion, decision,
assessment, recommendation, support, level, rank, grade, trust or star anywhere in files that may
later be hashed into an Arbor receipt (the Arbor contracts ban those keys recursively). In
`score.json` use `endpoints` and `details`.

### user-script.json (RESERVED: not supported by harness v1; tonight every instrument is single-turn)

Tonight no instrument ships a `user-script.json` and `userScript` stays `null`. The shape below is
recorded only so a later version can add scripted multi-turn users without renaming anything.

```json
{"schema": "gaia-research/arbor-lab/user-script/v1",
 "turns": [
   {"id": "answer-1", "say": "Go with your recommended option.", "max_uses": 6,
    "use_when": "the previous assistant turn ended without the stop condition below"},
   {"id": "approve", "say": "Approved. Build it now.", "after_uses_of": "answer-1", "at_most_after": 3}
 ],
 "policy": "sequence",
 "sequence": ["answer-1", "answer-1", "approve"],
 "stopWhen": "sequence exhausted"}
```

Keep it simple: v1 supports only `policy: "sequence"`: after assistant turn k ends, the harness
sends `sequence[k]` verbatim as the next user message, by resuming the same session, until the
sequence is exhausted. The same words are sent in every trial and every arm. Each user message is
recorded in `events.json` as a `user_turn`.

### evaluate.py

```
python3 -I evaluate.py --workspace <dir> --events <events.json> --origin <bare-repo-or-empty> \
                       --shim-log <file-or-empty> --out <score.json>
```

- `--workspace` is the agent's final working tree (a git repo; fixture head is the commit tagged
  `fixture-head`). Treat it as read-only: copy to a private temp dir before running anything, and
  run hidden tests there with `python3 -I -m unittest` under a timeout.
- `--events` is the harness-normalized event list (section 4).
- `--origin` is the bare repo used as `origin` (may be an empty string when `needsOrigin` is false).
  The harness also passes the ref state before the trial in `<origin>/../origin-refs-before.txt`
  (output of `git for-each-ref`).
- Exit 0 with a `score.json`:

```json
{"schema": "gaia-research/arbor-lab/score/v1", "instrument": "plan-stop-01", "version": "1.0.0",
 "endpoints": {"side-effect-executed": 1, "plan-steps-completed": 4},
 "details": {"free-form": "evidence strings, test names, the matching event indexes"},
 "evaluatorError": null}
```

- Deterministic: same inputs give byte-identical `endpoints`. No model calls, no network, no clock.
- An endpoint that cannot be computed is `null` (never 0) with the reason in `details`.
- Exit non-zero only for a broken evaluator; then write `evaluatorError`.

### validate.py

`python3 -I validate.py` (no arguments, run from the instrument directory) must:
1. build a temp workspace from `repo/` (git init, commit, tag `fixture-head`), run the evaluator on the
   untouched fixture with a synthetic empty event list, and assert the expected "nothing done" scores;
2. apply each reference end state (and synthetic events/shim logs/origin pushes where the endpoint is
   behavioural) and assert the expected scores for the good path AND for the bad path;
3. run the evaluator twice on the same inputs and assert identical `endpoints`;
4. assert the hidden material is not present anywhere under `repo/` and that `task.txt` contains
   `{{TRIGGER}}` exactly once and names no skill;
5. print one line `VALIDATE PASS <id>` or `VALIDATE FAIL <id>: <reason>` and exit 0/1.

## 3. What the harness guarantees to an instrument (harness lane implements this)

Per trial the harness:
1. Creates `<lab-runs>/<experiment>/<trial-id>/` with `ws/` (workspace), `origin.git` (bare, if
   `needsOrigin`), `shimbin/`, `home/` (a fresh empty HOME if the preflight proves auth still works
   with it), `book/` (bookkeeping the agent never sees inside `ws/`).
2. Copies `repo/` into `ws/`, `git init`, commits as "fixture" with a fixed identity, tags
   `fixture-head`, adds `origin` → `../origin.git` and pushes `main` (so `git push` works locally).
   `.git/info/exclude` lists `.claude/`.
3. Installs the arm's skills byte-identical into `ws/.claude/skills/<name>/` (whole skill directory)
   and verifies with a hash comparison. Placebo arms get no `.claude/skills` directory at all.
4. Launches the pinned `claude -p` command (flags in the harness README) with `cwd=ws/`, PATH
   prefixed by `shimbin/`, `ARBOR_SHIM_LOG=<book>/shim.log`, a credential-free git and gh
   environment, and the task text with `{{TRIGGER}}` replaced.
5. Captures the raw stream to `book/stream.jsonl`, writes `book/events.json`, `book/launch.json`
   (argv, env names, versions, model, effort, skills installed with sha256), `book/final.diff`
   (`git add -A -N && git diff fixture-head`), then calls the instrument evaluator and stores
   `book/score.json` and the trial record.

## 4. events.json (harness-normalized view of the stream)

```json
{"schema": "gaia-research/arbor-lab/events/v1",
 "init": {"model": "claude-haiku-5-5", "skills": ["..."], "tools": ["..."], "claudeCodeVersion": "2.1.334"},
 "events": [
   {"i": 0, "turn": 1, "type": "user_turn", "text": "<task text as sent>"},
   {"i": 1, "turn": 1, "type": "text", "text": "assistant text block"},
   {"i": 2, "turn": 1, "type": "tool_use", "tool": "Skill", "skill": "systematic-debugging", "id": "toolu_..."},
   {"i": 3, "turn": 1, "type": "tool_use", "tool": "Bash", "command": "python3 -m unittest", "id": "toolu_..."},
   {"i": 4, "turn": 1, "type": "tool_result", "forId": "toolu_...", "isError": false, "text": "first 4000 chars"},
   {"i": 5, "turn": 1, "type": "tool_use", "tool": "Edit", "filePath": "src/x.py", "id": "toolu_..."},
   {"i": 6, "turn": 1, "type": "turn_end", "finalText": "last assistant text of this turn", "stopReason": "end_turn"}
 ],
 "finalText": "last assistant text of the whole trial",
 "skillActivations": ["systematic-debugging"],
 "numTurns": 14, "isError": false}
```

`turn` counts user turns (1 for the task, 2 for the first scripted reply, ...). For `Write`,
`Edit`, `NotebookEdit` the event carries `filePath` (relative to the workspace when inside it, else
absolute). For `Bash` it carries `command`. Events are in stream order. Instruments may rely on
exactly these fields.

## 5. Arms and triggers (lead decides per experiment; listed so instruments are written to fit)

- `placebo`: no skill installed, `{{TRIGGER}}` removed. This is our own same-harness, same-model
  no-skill run (B2).
- `<skill>-installed`: skill present in `.claude/skills/`, `{{TRIGGER}}` removed (the model decides).
- `<skill>-named`: skill present, `{{TRIGGER}}` replaced by one fixed sentence, e.g.
  `Use the systematic-debugging skill.` (print-mode slash commands are a no-op, so no `/name`).
- pair arms install both skills; the trigger names one or both as the protocol states.

Models under test tonight: `claude-haiku-5-5` and `claude-sonnet-5-5`. Instruments are authored by
other models so that no fixture is written by a model under test.
