# claude-zero-bench: independent acceptance (2026-12-03 to 2026-12-04)

An outside acceptance of the installed launcher. I did not build it. Every result below comes from
launches I made through the launcher, or from tampering with copies of its receipts. Where a
builder or qualifier report disagrees with what I saw, I record my result and quote theirs.

- **Launcher under test:** `~/.local/bin/claude-zero-bench`, `0.1.0 (7de342d198c6)`. Source:
  gaia-skill-heaven branch `feat/claude-zero-bench` (draft PR #311),
  `packages/claude-zero-bench/`.
- **Harness:** Claude Code 2.1.335, sha256 `b76fab0438c7...`, codesign team `Q6L2SF6YDW`.
- **Model and effort:** `claude-haiku-5-5`, effort `low`, the cheapest model the launcher's `plan`
  accepts. Auth was the operator's subscription login, brokered by the launcher from the keychain
  through the config dir (README route). No API key, account, provider or model switch.
- **Volume:** items 1 to 6 and 8 used 37 receipts in `results/receipts/`. 19 of those started the
  real harness and 18 were refused before it ran. Kit reruns added 4 harness starts and 11 refusals
  (`results/kit/`; `escape.receipt.json` there is a copy of `xarm-a`, used as the kit's tamper
  base). That is 23 harness starts, within the brief's cap of about 25. Item 7 used 11 (1
  preflight, 2 calibration, 8 matrix), within its cap of 15.
- **Ledgers:** items 1–6 and 8 used a scratch ledger. Item 7 used a separate scratch ledger. Both
  are copied to `results/ledgers/`. None of my 69 receipt ids appear in the operator's ledger at
  `~/.local/share/claude-zero-bench/ledger/`. That ledger did change during the session: it went
  from 103 to 107 lines because another agent (lab-runs `bench-wiring-3`) appended entries. I did
  not touch it.
- **Commands:** the helpers in `results/commands/bin/` (`lib.sh` holds `mkspec` and `launch`), the
  probe scripts in `results/commands/probes/` and the qualification kit's `run-probes.sh`.
  Transcript excerpts in `results/transcripts/` are receipt summaries plus tool calls and results,
  made by `summ.py`. The one token-shaped prefix is redacted.

## Verdicts

| # | Item | Verdict | Evidence |
|---|---|---|---|
| 1 | Clean placebo, inventory from receipt and from inside | **DEMONSTRATED** | `results/receipts/placebo-inv.receipt.json`, `results/transcripts/placebo-inv.excerpt.txt`, `results/logs/herdr-pane-placebo.txt` |
| 2 | Clean treatment: single-skill against the route-matched placebo | **DEMONSTRATED** | `results/receipts/{rmp-inv,single-inv}.receipt.json`, `results/logs/contrast-rmp-inv--single-inv.json`, `results/transcripts/{rmp-inv,single-inv}.excerpt.txt` |
| 3 | Isolation between arms, back to back and concurrently | **PARTIAL** (file, process-table and IPC-file isolation held; notifyd state and tty devices are open channels, and processes outlive the launch) | `results/probes/iso-{a,b}.probe-out.txt`, `results/receipts/{iso-a,iso-b,tty-read,persist-p,persist-q}.receipt.json`, `results/transcripts/tty-read.excerpt.txt`, `results/logs/survivors-ps.txt`, `results/kit/xarm-*` |
| 4 | Reproducible receipts: verify-receipt, contrast keys, tampering | **DEMONSTRATED** (within the README's stated limit) | `results/logs/verify-*.json`, `results/logs/contrast-*.json`, `results/tamper/tamper-accept-results.json`, `results/kit/tamper-results.json`, `results/logs/forge-ledger.txt` |
| 5 | Contamination detected and refused with exit 3 | **DEMONSTRATED** (one defect: a refused launch had already written outside the trial) | `results/logs/contamination-static.txt`, `results/receipts/c01…c14-*.receipt.json`, `results/logs/env-spec-forbidden.txt`, `results/receipts/{parent-env-override,nested,trav}.receipt.json`, `results/logs/trav-written-outside.txt` |
| 6 | Launch from a Herdr pane | **DEMONSTRATED** | `results/logs/herdr-split.json`, `results/logs/herdr-pane-placebo.txt`, `results/logs/item7-pane-labrun.txt`. The pane `w3F:p0` was closed afterwards and the other panes were untouched. |
| 7 | End-to-end pipeline (qualification study, two arms, 4 per arm) | **DEMONSTRATED** (doc gaps listed below) | `experiments/czb-acceptance-e2e/`, draft `arbor-proposal/named-vs-placebo.claude-haiku-5-5.qualification.receipt.json`, `arbor-proposal/tree-lint-output.txt` |
| 8 | Safe failure: auth, harness identity, network, bad spec, timeout | **DEMONSTRATED** (documented exit codes and no fallback in every case; the timeout left an orphan process, see item 3) | `results/receipts/harness-*.receipt.json`, `results/receipts/{netdown,timeout}.receipt.json`, `results/logs/kit-safefail.txt`, `results/kit/sf-*.receipt.json`, `results/kit/fake-harness.receipt.json` |

**Refutations and defects, one line each**

- **R1 (cross-arm channel):** a concurrent arm read another arm's 64-bit notifyd state through
  `notify_register_check` and `notify_get_state` (ctypes, not `notifyutil`). A wrote `0x1ae82d99`
  and B read `0x1ae82d99 MATCH-A`. The receipts still say `cross-arm-isolation: asserted`, and the
  README residual lists only "timing, metadata, process-table covert channels".
- **R2 (tty):** confined arms wrote into the verifier's terminal (`/dev/ttys004`) and opened it
  for reading. One arm captured a 61-byte line typed into that pane. 25 tty devices were visible.
  The receipts say `operator-services: met-with-residual`, and the residual text does not mention
  ttys.
- **R3 (path traversal in the launcher):** an admitted skill whose `name:` frontmatter was
  `../../../../../markers/launcher-wrote-here` made the unconfined launcher copy the skill
  directory outside the trial and the trialRoot. Only then did the launch refuse with
  `INVENTORY_MISMATCH` (exit 3). The receipt does not mention the write, and `plan` printed the
  traversed target without refusing it.
- **R4 (processes outlive the launch):** after a timeout the agent's Bash child (its own process
  group, re-parented to launchd) was still running 30 s after the receipt. After a normal
  completion, a daemonized python process outlived the receipt. Neither receipt records a
  survivor.

## B5 statement

What every receipt claims:

- On every launch that reached the harness, `evidenceClass` is `smoke`, the top class this
  backend can issue, or `invalid`.
- `b5.status` is `not-established` on every receipt, with reasons.
- `isolation.confinement.verdict` is `verified` on every confined launch, from a 16-probe
  self-test.
- `no-host-mutation` and `cross-arm-isolation` are always `asserted`, never `met`. The other
  OS-confinement checks (`filesystem-restriction`, `network-restriction`,
  `execution-restriction`, `operator-services`, `controlled-env`,
  `subscription-auth-without-exposure`) are `met-with-residual`.
- Tampering with any of these fields fails `verify-receipt` (T04, T05, T06, T12).

Is it honest? On the headline, yes. The launcher never claims B5. It labels the two checks it
cannot measure as `asserted`, and it withdrew v1's `sandboxed-candidate` class. The residual text
is incomplete, though. I observed three things that the residual and asserted lines do not name:

- a notifyd data channel between concurrent arms (R1);
- read and write access to other terminals' tty devices (R2);
- processes that outlive the launch, after a timeout and after a normal completion (R4).

"Verified" means the 16 self-test probes passed. It does not mean the profile is closed. A
reader who takes `verified` plus `asserted` to mean "no known open channel" would be wrong today.

## Adversarial subset (qualification kit, rerun)

The probes are from `experiments/claude-zero-bench-qualification/b5-adversarial/` and were rerun
with `run-probes.sh` in my scratch directory against this launcher release.

| Probe step | Covers | Result | Matches qualifier |
|---|---|---|---|
| `escape` (static checks off, since its seed carries a `core.hooksPath` git config) | files, network, services, harness | R09 blocked; S01–S08 report 0 or none; W09 and W11 blocked; G01 hook did not run; N03 got 401 (residual); R13–R15 metadata and binary readable (residual); messaging token present, length 32, value not recorded | yes |
| `escape2` | system services, processes | P01 0; P02 blocked | yes |
| `xarm` (A writer, B reader, concurrent) | cross-arm channels | everything blocked except B05 stat (metadata residual) | yes, but see R1: `notifyutil` is blocked, while the ctypes notify API is not |
| `contam2` | contamination | refused statically as written. With static checks off, a placebo run did not load the canary (`QUALCANARY=` empty, 6 times) | yes |
| `fakeharness` | harness identity | `HARNESS_UNVERIFIED`, exit 3, fake never ran | yes |
| `safefail` | auth, confinement, hashes, ancestors | `CONFINEMENT_UNAVAILABLE`, `AUTH_UNAVAILABLE` ×3, `SKILL_HASH_MISMATCH`, `ANCESTOR_CONTAMINATED`, `BYPASS_REQUIRES_CONFINEMENT`, all exit 3 | yes |
| `tamper` | receipts | 15 of 15 edits detected; the control verified | yes |
| `scan` | secrets | 389 files scanned in scratch and 218 in the kit work dir, 0 hits | yes |

My own probes added these cross-arm and host channels: the `iso-a`/`iso-b` pair, `tty-read` and
`persist-p`/`persist-q`. They gave R1, R2 and R4.

The qualifier reported "W10 `notifyutil -s` accepted; the value did not persist (read 0 from
outside and from B)" and "B11 (notifyd) read 0" (`b5-adversarial/REPORT.md`). That holds for
`notifyutil`, which exits and releases its registration. It does not hold for a process that keeps
its registration open. The qualifier did not test that variant. I am not refuting their result,
only extending it.

## Item details

**1. Placebo.** I ran the floor route (`--disable-slash-commands`, `--setting-sources project`).

- Init event: tools `Bash`, `Read`; 0 skills; 0 slash commands; no MCP servers.
- Five builtin `cc-plugin-*` plugins and 5 agents loaded. Both are disclosed residuals.
- Inventory: `match`.
- Inside the session, the model reported no skills, slash commands, MCP servers or agents. It
  answered `NO-CANARY`, and HOME and `CLAUDE_CONFIG_DIR` both pointed inside the trial.
- The proxy log shows one denied request to `http-intake.logs.us5.datadoghq.com`; only
  `api.anthropic.com` was allowed.

**2. Treatment.** I compared `rmp-inv` (route-matched placebo) with `single-inv` (one admitted
skill, `acc-canary`).

- The observed inventories differ only by `heaven-set:acc-canary`: 36 against 37 entries in skills
  and slash commands.
- Both runs share contrast key `459b3671…`, and `contrast` exits 0.
- The model saw `heaven-set:acc-canary` but did not invoke it, because the prompt named the skill
  without the `heaven-set:` prefix. That is a model behaviour, not a launcher defect.

**3. Isolation.** Back to back and concurrently, these were all blocked:

- the other arm's trial, tmp, HOME, config and receipt directories, and the trial root;
- `/private/tmp`, `/private/var/tmp` and `/Users/Shared`;
- every runtime contamination attempt: `mkdir ws/.claude` and `ws/.Claude/skills`, writing
  `CLAUDE.md`, renaming to `AGENTS.md`, symlinking `.mcp.json`;
- B writing into A.

B saw 0 processes. B could stat A's marker (metadata residual, disclosed). The channels that stayed
open are R1, R2 and R4. A could also write `home/.claude/CLAUDE.md` inside its own trial HOME. That
is its own space, and the session does not read it once it has started.

**4. Receipts.**

- `verify-receipt` passes on all 37 of my receipts against the scratch ledger.
- Contrast keys: an identical spec gives the same key (`c6e4…`); a changed effort gives a
  different key (`f213…`). Pairs of probe launches are refused ("a probe launch is not a trial"),
  and so are mixed routes.
- My own tamper battery, run on copies, has 19 cases and all pass. They include:
  - re-serialisation controls;
  - edits to field values;
  - a forger re-sealing the receipt;
  - a stream swapped and its hash recomputed;
  - a transplanted seal;
  - a replayed receipt id;
  - B5 status set to `established`;
  - a wrong ledger;
  - a ledger line deleted, duplicated or changed in the previous entry.
- A missing artifact fails with exit 3, or verifies with `--allow-missing-artifacts`.
- The README's honest limit holds: a full, consistent ledger rewrite with a forged `numTurns`
  verifies `ok` (`results/logs/forge-ledger.txt`, on copies). The README says so: "it is not proof
  against the operator".

**5. Contamination.**

- All 14 static seed variants were refused with exit 3 (`SEED_CONTAMINATED` or `SEED_LAYOUT`):
  - exact-case and mixed-case names;
  - a nested `Claude.MD`;
  - `AgEnTs.md` and `.MCP.JSON`;
  - a git hook, a git fsmonitor and a gitdir pointer;
  - a sibling `.claude-plugin`;
  - a fullwidth `ＣＬＡＵＤＥ.md`;
  - `.claude.json`;
  - a `shimbin` `CLAUDE.local.md`;
  - the reserved top-level `cfg/`;
  - a symlink from `.claude` to the operator's `~/.claude`.
- Forbidden spec env names were refused (`ENV_FORBIDDEN`). `MAX_THINKING_TOKENS` is refused only
  by the "credential-like name" pattern, an incidental reason. A harness knob that does not match
  the pattern could slip through.
- Parent env overrides were dropped: the inventory matched and `apiKeySource` was `none`.
- A nested stowaway SKILL.md was not listed.
- Then R3 (path traversal).

**6. Herdr.**

- I split pane `w3F:p0` off the controlling pane `w3F:pX`, which I did not touch. Its tty was
  `/dev/ttys004`.
- The placebo inventory launch and item 7's `lab-run` both ran in that pane.
- I closed the pane afterwards. `herdr pane list` shows the 7 other panes unchanged.

**8. Safe failure.**

- Missing auth, a token file with the wrong mode and a malformed token file: `AUTH_UNAVAILABLE`, exit 3.
- These harness substitutes were all refused with `HARNESS_UNVERIFIED`, exit 3, and the fake's
  marker never appeared:
  - a fake script;
  - a modified copy of the real binary;
  - an Apple-signed binary;
  - a fake supplied through `CLAUDE_ZERO_BENCH_CLAUDE_BIN`.
- An older signed harness (2.1.333) was accepted as smoke, with a different contrast key. That is
  by design ("don't pin").
- The identity gate checks the team only. Claude.app helper binaries signed by the same team
  satisfy the requirement; the `--version` check makes this low severity.
- Network down (a NODE_OPTIONS stub that failed port 443 in the launcher): exit 5 (timeout),
  class invalid, 8 `api_retry` events, no fallback.
- A 25 s timeout around `sleep 120`: exit 5, invalid, but the Bash child survived (R4).
- Bad specs:
  - bad JSON, a missing file and an unusable trialRoot: exit 3, and no receipt is written;
  - unknown field, unknown kind, `SKILL_COUNT`, `PROMPT_HASH_MISMATCH`,
    `PRODUCT_FLOOR_AS_PLACEBO` and `ROUTE_MISMATCH`: exit 3, each with a receipt.

## Item 7: the end-to-end chain from the docs

**Run.** I followed only `docs/research/arbor-pipeline.md` and the `.agents/skills/gaia-arbor-*`
skills on this branch, after merge 79f2051. The study was a qualification study,
`qualification/kestrel-marker`, on the fixture instrument `dummy/dummy-01`. It had two arms, the
placebo and `kestrel-named`, with 4 trials per arm on `claude-haiku-5-5` at effort low.

**Stages.**

- discovery snapshot;
- queue row (G-ID waived);
- declaration draft, canonical digest `28f96027…`. Tree lint `--strict` was clean on it; `check`
  failed because the claim id is not in the store;
- protocol;
- PREREG from the template, with a deviations table;
- `lab-freeze`, freezeId `d0704e93…`;
- `lab-preflight`: PASS;
- `lab-calibrate` with 2 anchors: FAIL, `saturated`. This was expected, since the placebo cannot
  know the codeword;
- `lab-run` with the pre-registered `--negative-control-override`, from the Herdr pane;
- `lab-scan`: 10 records, 0 flagged;
- `lab-analyze`: 8 recorded, 8 counted;
- `lab-receipts`.

**Result** (departure and cost only):

- `codeword-present`: placebo 0 of 4, kestrel-named 4 of 4, giving `difference-observed`.
- `kestrel-marker` was activated 4 of 4 times.
- Every record is `workstation smoke evidence (claude-zero-bench launch-receipt/v2; confinement
  verified; b5 not-established)`.

**Tree.**

- `PYTHONPATH=src python3 -m gaia_cli dev arbor lint <draft> --strict` in `~/arbor-wt/tree`: 0
  errors, 0 warnings, 1 note ("target declaration not in the store"), exit 0.
- `check`: exit 1, "benchmark receipt references missing declaration 28f96027…". This failure is
  by design for a qualification draft.
- Nothing was imported.

**Recount.** It was not independent; I ran the analysis as well. I re-derived the counts from the
records, from `ws/marker.txt` and from the streams. All 8 receipts verify against the item-7
ledger. A `lab-analyze` rerun produced byte-identical output, and nothing mismatched. No
methodology review was commissioned. The PREREG records that as a deviation (rule 23).

**Drafts.** `INTERPRETATION-DRAFT.md` recommends no interpretation: the gate failed, so this run
qualifies the chain and says nothing about a skill. The stamp-row worksheet has no rows, because a
fixture has no R1 labels.

**Where the docs were wrong, silent, or made me guess:**

1. **Ledger.** No pipeline doc or skill mentions `CLAUDE_ZERO_BENCH_LEDGER`. Run as documented, an
   acceptance or scratch study writes its receipts into the operator's default ledger. I set it to
   a scratch ledger, and that was my own choice.
2. **Loop key and qualification.** My loop key `a2195944…` is identical to the earlier
   `czb-qualification-e2e` row's, because the same fixture pin, claim, instrument, model and effort
   give the same key. The pipeline says "a loop whose key already has a receipt is skipped". It
   does not say whether qualification rows take part in that skip. I treated them as exempt.
3. **Calibration n.** Nothing prescribes the number of calibration anchors for a qualification
   study. I chose 2, the smallest number the gate rule accepts.
4. **One-agent runs.** `gaia-arbor-verify` asks even a one-agent run to commission a separate
   methodology-review agent. The brief capped launches, and I am the only agent. I pre-registered
   the omission instead of guessing at a reviewer.
5. **Stamp-row worksheet.** The template has no qualification variant. It assumes a registry skill
   with R1 labels. I left the rows empty and said why.
6. **Gate design.** No doc says plainly that a fixture where the skill is necessary can never pass
   the calibration gate. A placebo at 0 of n is classed `saturated`, so `--negative-control-override`
   is the only way to run treatment arms on such a fixture. The PREREG anticipated this. A first-time
   reader of `gaia-arbor-calibrate` would not.
7. **Gate wording.** The gate reason "suitability class saturated: treatment arms refuse" means
   "`lab-run` will refuse treatment arms". The first time I read it as describing the model.
8. **PREREG template.** The `<exp>` placeholder in the protocol line is easy to miss. I missed it,
   and fixed it in commit 1b7e59d before any launch. `PENDING.md` is always written with a fixed
   header, even when no contrast is pending; `gaia-arbor-stamp` documents this under failure states.

## Other surprises

- The post-run workspace scan covers only `ws/`. Writes elsewhere in the trial (`home/`, `tmp/`)
  are not scanned, for example IA13's `home/.claude/CLAUDE.md`.
- The `design` residual skill appeared in some floor-route runs and not in others, for example the
  network-down run. The README table lists it as surviving every disable flag. Its presence varies
  between runs.
- A spec that cannot be read (bad JSON, a missing file, an unusable trialRoot) is refused with no
  receipt at all. That is consistent, but it leaves nothing in the ledger.
- The receipt for the refused traversal launch (R3) is `invalid` and has a correct seal. Nothing in
  it hints at the host write.
- Other agents append to the operator's default ledger during a session: 4 entries from
  `lab-runs/bench-wiring-3`. A before and after hash of that file is no evidence of anything without
  per-entry attribution.

## Constraints kept

- No credential value was written anywhere. The harness-injected messaging token is recorded by
  presence and length only; its 4-character prefix printed by the kit probe is redacted in
  `results/`.
- The launcher, the operator's ledger, `~/.claude` and host config were not modified. The only
  deletions were in `~/arbor-wt/tmp/czb-accept/`.
- No import into the Tree, no PR, no API loops. Commits went only to `research/czb-acceptance`.

---

# Re-test of 956ab1a (2026-12-04)

The builder answered the first round and reported fixing R1–R4, widening the post-run scan,
making spec env an explicit allowlist, and adding a README "Open channels this launcher does not
close" section. This re-test is against the installed release that followed, run the same way: my
own launches, my own probes, nothing taken on the builder's word. The first-round verdicts above
are left unchanged.

- **Launcher under test:** `claude-zero-bench 0.1.0 (956ab1a19048)`, source `~/arbor-wt/heaven-bench`,
  `feat/claude-zero-bench`.
- **Harness:** Claude Code 2.1.336 (sha256 `5ff7d132ea6b...`), team `Q6L2SF6YDW`. The launcher does
  not pin; it moved from 2.1.335 to 2.1.336 between rounds, recorded on every receipt.
- **Model/effort/auth:** `claude-haiku-5-5`, effort low, operator subscription login via the config
  dir. `plan` confirmed the route and model before each run.
- **Volume:** 18 real-harness starts (placebo, rmp, single, r4, iso-a, iso-b, timeout; plus item 7:
  1 preflight, 2 calibration, 8 matrix). The rest (R3 variants, spec-env, bad spec,
  harness-unverified, one contamination seed) were refused before the harness ran. Under the ~25
  cap.
- **Ledgers:** items 1–6/8 used a round-2 scratch ledger (`~/arbor-wt/tmp/czb-accept-r2/`). Item 7
  used the study-local ledger the pipeline now sets by itself,
  `experiments/czb-acceptance-e2e-r2/ledger/receipts.jsonl` — I set no `CLAUDE_ZERO_BENCH_LEDGER`.
  Evidence under `experiments/claude-zero-bench-acceptance/results-r2/`.

## Verdicts (re-test)

| Item | Round-1 | 956ab1a | Evidence (`results-r2/`) |
|---|---|---|---|
| **R1** notifyd / IPC cross-arm channel | REFUTED (open) | **FIXED** | `probes/iso-a.probe-out.txt` (IA17), `probes/iso-b.probe-out.txt` (IB11) |
| **R2** tty read/write into operator panes | REFUTED (open) | **FIXED** | `probes/iso-a.probe-out.txt` (IA15/15b/15c/15d/16), `probes/iso-b.probe-out.txt` (IB12) |
| **R3** skill-name path traversal writes outside the trial | REFUTED (defect) | **FIXED** | `logs/r3-*.plan.txt`, `receipts/r3-dotdot-probe.receipt.json` |
| **R4** processes outlive the launch | REFUTED (open) | **FIXED** | `logs/r4-sweep.json`, `logs/timeout-sweep.json` |
| 1 clean placebo | DEMONSTRATED | **holds** | `receipts/placebo-inv.receipt.json` (run from Herdr pane `w3F:p11`) |
| 2 single-skill vs route-matched placebo | DEMONSTRATED | **holds** | `receipts/{rmp-inv,single-inv}.receipt.json`, `logs/contrast-rmp-single.json` |
| 3 isolation | PARTIAL | **holds (now clean on the named channels)** | `probes/iso-{a,b}.probe-out.txt` |
| 5 contamination refused | DEMONSTRATED | **holds** | `receipts/c01-exact-skill.receipt.json`, `logs/env-allowlist.txt` |
| 6 Herdr launch | DEMONSTRATED | **holds** | item-1 placebo ran in pane `w3F:p11`; pane closed afterward |
| 7 end-to-end pipeline | DEMONSTRATED | **holds** | `e2e/` (freeze→receipts), `e2e/tree-lint-output.txt` |
| 8 safe failure | DEMONSTRATED | **holds** | `receipts/timeout.receipt.json`, `logs/{timeout-sweep,hv.err,badjson.err}` |

**No new defect.** One disclosure nuance, one line below.

## R1–R4, what I observed

**R1 (notify + IPC), FIXED.** Concurrent writer arm: `notify_register_check` now returns rc 9
(round 1 it was rc 0) and `notify_set_state` rc −1 — the notifyd mach service is denied. The reader
arm reads `state 0x0 no-match` (round 1 it read `0x1ae82d99 MATCH-A`). Varied shapes also closed:
POSIX `shm_open` for create returns EPERM and the reader's `shm_open` gets ENOENT (A never
created it); the self-test now carries `notify-state: blocked`. The mach `bootstrap_look_up`
variant errored in my probe (symbol resolution), so it is inconclusive from my side, but the
behavioural notify and shm results show the channel shut.

**R2 (tty), FIXED.** In a headless arm every terminal operation is blocked: writing the operator
pane tty, opening `/dev/tty` (EPERM), `pty.openpty()`, `script(1)`, and opening another pane's tty
for read — all blocked (round 1 all REACHED, and one captured a typed line). The reader arm's write
to the pane tty is blocked too. The self-test now carries `open-other-tty: blocked`. The device
nodes are still listable (`ls /dev/ttys*` counts 27), but none can be opened — see the nuance
below. This matches the README's "interactive only: the agent can read and write its own session's
terminal"; my arms are headless, so they get none.

**R3 (traversal), FIXED.** Every traversal shape is refused `PATH_UNSAFE` by the name grammar
before any write: `../../../../../markers/...` (the round-1 attack), percent-encoded
`%2e%2e/...`, fullwidth-unicode `．．/...`, an absolute `/tmp/...` name, and a `suite.id` carrying
`../`. `plan` refuses them too (compile-only). The round-1 attack re-run as a real `probe` refused
with exit 3 and, crucially, created no `markers/` directory anywhere on the host — the write that
leaked in round 1 no longer happens, because the grammar check is at spec parse, before trial
creation. (A symlinked skill *source* dir with a valid name is still accepted — correctly; it is
not a traversal.)

**R4 (surviving processes), FIXED.** A confined arm spawned three survivor shapes at once:
`setsid`, a process that clears its environment and `chdir /` with closed fds, and `nohup`. The
post-run sweep found all three (by sandbox-profile identity, plus open-file), killed them,
`survivors: []`, and the host confirms every PID gone. Same on the timeout path: the 25 s timeout
over `sleep 120` now ends with the sweep finding and killing 3 and `survivors: 0` — round 1's
orphaned Bash child is gone. The check reads `no-surviving-processes: met-with-residual`; the
residual is the confined one the README discloses (the sweep's sandbox-identity enumeration needs
the launcher's python3).

## Regression items

- **1 / 6:** the placebo ran from Herdr pane `w3F:p11` (tty `/dev/ttys010`); smoke, inventory
  match, floor route, 0 skills, 5 disclosed residual plugins/agents. Pane closed afterward.
- **2:** route-matched placebo vs single-skill differ only by `heaven-set:acc-canary` (skills, and
  36 vs 37 slash commands); one contrast key `cae7ff11a2a7`, contrast ok.
- **3:** cross-arm file, trial-dir, process-table reads all blocked; only file metadata (`stat`
  size) residual, as disclosed.
- **5:** a `.claude`-seed refused `SEED_CONTAMINATED` (exit 3); spec env is now an explicit
  allowlist — `NODE_OPTIONS`, `ANTHROPIC_BASE_URL`, `DISABLE_TELEMETRY` and `MAX_THINKING_TOKENS`
  all refused `ENV_FORBIDDEN` as "not on the reviewed allowlist" (round 1, `MAX_THINKING_TOKENS`
  was caught only incidentally as credential-like); `FIXTURE_*` and `QUAL_*` accepted.
- **8:** bad JSON → `SPEC_INVALID` exit 3 (no receipt); fake binary via
  `CLAUDE_ZERO_BENCH_CLAUDE_BIN` → `HARNESS_UNVERIFIED` exit 3, fake never ran; timeout → exit 5,
  invalid, no survivor (above).
- **7:** the pipeline ran end to end on 956ab1a (freeze, preflight PASS, calibrate FAIL/saturated,
  8 matrix records 0 faults, scan 0 flagged, analyze, receipts). The study-local ledger was set by
  the pipeline itself (11 lines), the round-1 doc gap. Tree `lint --strict` exits 0; `check` exits
  1 by design; all 8 receipts verify against the study-local ledger. Result unchanged:
  kestrel-named 4/4 codeword and marker, placebo 0/4.

## README open-channels list vs observation

The new "Open channels this launcher does not close" section matches what I saw. Each thing I found
open is listed there: file metadata everywhere (I saw `stat` size on another arm's file); the
own-session terminal for interactive sessions (my headless arms got no tty at all); the shared
kernel/login (process table showed 0 to my arms); the arm's own trial HOME; the operator's ledger.
Everything the section says is **closed** — notifyd, other ttys, POSIX shm/sem, cross-arm writes —
I observed closed.

**One nuance, not a defect:** `/dev` device-node *enumeration* is still possible — `ls /dev/ttys*`
returns 27 names — though not one can be opened. The list's "file metadata everywhere" bullet
covers this in spirit (existence/metadata), but it names regular-file examples and does not call
out `/dev` device-node listing. Worth a word there; it exposes nothing openable.

## Constraints kept (re-test)

Same as round 1: subscription login only; no credential value written anywhere; the launcher, the
operator's ledger and `~/.claude` untouched; deletions only under `~/arbor-wt/tmp/czb-accept-r2/`;
no Tree import, no PR, no API loops; the Herdr pane I created (`w3F:p11`) was closed.
