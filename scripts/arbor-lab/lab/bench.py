"""The only launch path: hand a prepared trial to the canonical benchmark launcher `claude-zero-bench` and verify the
launch receipt it returns.

Rule (founder brief 2026-12-03, sections 3 to 5): every benchmark arm originates from the canonical launcher. arbor-lab
prepares the workspace seed (fixture repository, origin, documented shims), the prompt file, model, effort, permission
posture, turn limit, admitted skill directories with hashes, fixture and protocol hashes and a per-trial root. The
launcher creates the disposable trial directory, the private TMPDIR and the fresh configuration, composes and verifies
isolation (fail closed), launches and writes a launch receipt outside the confined tree. arbor-lab then evaluates the
workspace and writes its trial record, which references the receipt by path and sha256 and carries its verdicts.

There is no native launch path and no fallback: when the launcher cannot be found or does not answer, the commands refuse.
`ARBOR_LAB_BENCH` names the launcher executable explicitly (tests point it at a fake backend); otherwise it is resolved on
PATH as `claude-zero-bench`.

Interface coded against: gaia-skill-heaven `packages/claude-zero-bench/schema/arm-spec.v1.schema.json` and
`launch-receipt.v2.schema.json` (release 7de342d on feat/claude-zero-bench: CLI `run --spec`, one stdout JSON line with
`receiptPath`, receipt and artifacts in `<trialRoot>/<id>.out/`, isolation check `private-tmp`, skills admitted as plugin
`heaven-set`, ancestor contamination listed with `maskedByConfinement`, `verify-receipt` against the launcher's ledger).
Receipt v2 (README "Receipt v2"): evidenceClass is `invalid` or `smoke` (smoke is the top class on this backend), the
confinement self-test verdict is `isolation.confinement.verdict`, a check may be `asserted` (bounded by the profile, not
measured: disclosed, never counted as measured), every receipt carries `b5: {status: not-established}` and a `seal` tied
to the launcher's append-only ledger. A new launch accepts only a v2 receipt; records made from v1 receipts (launcher
releases before 7de342d) stay readable with the classes they were written with. Every mapping to the launcher's shape is
in this module, so a change of that shape is a change here only."""
import json
import os
import re
import shutil
import subprocess
from pathlib import Path

from . import hashing

LAUNCHER = "claude-zero-bench"
ENV_OVERRIDE = "ARBOR_LAB_BENCH"
SPEC_SCHEMA = "gaia.claude-zero-bench.arm-spec/v1"
RECEIPT_SCHEMA = "gaia.claude-zero-bench.launch-receipt/v2"
LEGACY_RECEIPT_SCHEMA = "gaia.claude-zero-bench.launch-receipt/v1"  # launcher releases before 7de342d; read, never accepted
POSTURE = "dontAsk-allowlist"          # arbor-lab's adopted permission posture, an approved launcher variant
CHECK_OK = {"met", "met-with-residual", "not-applicable"}
ASSERTED = "asserted"                  # receipt v2: bounded by the confinement profile, not measured for this launch
ALWAYS_ASSERTED = ("no-host-mutation", "cross-arm-isolation")  # never measured, so never `met` (README "Isolation")
CONFINEMENT_OK = ("verified", "partial")
B5_STATUS = "not-established"          # receipt v2: every receipt says so; this backend cannot establish B5
PLACEHOLDER = "{{TRIGGER}}"            # the task template's one trigger slot (launcher default placeholder too)
# Spec env names the launcher accepts (README "Spec env is an allowlist"); anything else is refused ENV_FORBIDDEN.
ENV_ALLOWED = ("BASH_MAX_OUTPUT_LENGTH", "BASH_DEFAULT_TIMEOUT_MS", "BASH_MAX_TIMEOUT_MS", "DISABLE_PROMPT_CACHING")
ENV_PREFIXES = ("FIXTURE_", "ARBOR_", "QUAL_", "FAKE_")  # TASK_ and PROTOCOL_ dropped with launcher 956ab1a (Claude Code 2.1.335 reads names there)
TMP_CHECK = re.compile(r"tmp", re.I)  # the isolation check that asserts the private TMPDIR

PLACEBO_KINDS = ("placebo", "route-matched-placebo")
VARIANT = {"placebo": "doorless-floor-of-record", "route-matched-placebo": "route-matched"}


def routeFor(kind: str) -> str:
    """The launcher's route for an arm kind (claude-zero-bench 948a54d): the doorless placebo rides the floor, the
    product floor its own route, every other kind (skill arms and the route-matched placebo) the curated route."""
    return {"placebo": "floor", "product-floor": "product-floor"}.get(kind, "curated")


UNVERIFIED_CLASS = "unverified launch (excluded as a fault)"
# Classes of records made from v1 receipts (launcher releases before 7de342d). Kept so those records stay readable; a new
# launch never derives them. CANDIDATE_CLASS named a v1 launcher class that receipt v2 withdrew (it overstated isolation).
SMOKE_CLASS = "workstation smoke evidence (B5)"
CANDIDATE_CLASS = "sandboxed-candidate (claude-zero-bench); B5 qualification pending founder"
# Receipt v2: smoke is the top class; the confinement verdict and the b5 status are carried verbatim from the receipt.
V2_CLASS = "workstation smoke evidence (claude-zero-bench launch-receipt/v2; confinement {confinement}; b5 {b5})"


class LauncherUnavailable(Exception):
    """The canonical launcher is missing or does not answer. Nothing may be launched."""


def resolve() -> str:
    """Absolute path of the launcher, or raise LauncherUnavailable. Never returns a fallback."""
    cand = os.environ.get(ENV_OVERRIDE) or shutil.which(LAUNCHER)
    if not cand:
        raise LauncherUnavailable(
            f"{LAUNCHER} was not found on PATH (and {ENV_OVERRIDE} is not set). Every benchmark arm must originate from "
            f"the canonical launcher; arbor-lab has no native launch path and no fallback. Install {LAUNCHER} "
            "(gaia-skill-heaven packages/claude-zero-bench) and run again.")
    p = Path(cand)
    if not (p.is_file() and os.access(p, os.X_OK)):
        raise LauncherUnavailable(f"{cand} is not an executable file; refusing to launch (no native launch path)")
    return str(p.resolve())


def identity(launcher: str) -> dict:
    """Launcher path, sha256 and the text of `--version`. A launcher that does not answer is unavailable."""
    try:
        p = subprocess.run([launcher, "--version"], capture_output=True, text=True, timeout=120)
    except (OSError, subprocess.SubprocessError) as exc:
        raise LauncherUnavailable(f"{launcher} --version failed: {exc}; no native launch path")
    if p.returncode != 0 or not p.stdout.strip():
        raise LauncherUnavailable(f"{launcher} --version exited {p.returncode}; refusing to launch (no native launch path)")
    return {"path": launcher, "sha256": hashing.sha256File(launcher), "version": p.stdout.strip().splitlines()[0]}


def armKind(arm: dict, proto: dict) -> str:
    """Launcher arm kind. A protocol arm may name its kind; otherwise: no skill = a placebo, by default the
    route-matched placebo (the skill arms' curated route with an empty heaven-set: the placebo for skill-effect
    contrasts); `placeboVariant: doorless-floor-of-record` asks for the doorless floor (kind placebo, for product-level
    comparisons). Only control skills = sham-skill, one = single-skill, two = skill-pair, more = suite when the arm
    names a suite id, else ordered-composition. product-floor is never derived, so a product comparison can never be
    mislabelled the placebo."""
    if arm.get("kind"):
        return arm["kind"]
    s = arm["skills"]
    controls = set(proto.get("controlSkills") or []) | {"project-notes"}
    if not s:
        return "placebo" if arm.get("placeboVariant") == "doorless-floor-of-record" else "route-matched-placebo"
    if all(x in controls for x in s):
        return "sham-skill"
    if len(s) == 1:
        return "single-skill"
    if len(s) == 2:
        return "skill-pair"
    return "suite" if arm.get("suite") else "ordered-composition"


def envFindings(env) -> list:
    """Spec env names the launcher would refuse (ENV_FORBIDDEN): only the reviewed harness knobs and the protocol
    namespaces are allowed, and their values are hashed into the contrast key. arbor-lab sets no spec env (the protocol
    has no env field; the workspace's own variables live in the seed's shims), so this is a guard on the spec it writes."""
    return sorted(n for n in (env or {}) if n not in ENV_ALLOWED and not n.startswith(ENV_PREFIXES))


def specFor(*, label, arm, proto, model, effort, tools, maxTurns, timeoutSeconds, promptFile, seedDir, trialRoot,
            skillTreeHashes, fixture, protocolRef, templateFile=None, triggerFile=None) -> dict:
    """The arm spec (gaia.claude-zero-bench.arm-spec/v1). `label` is recorded in the receipt only; the launcher never
    writes it into the trial directory, argv or environment. With `templateFile` the prompt is declared as the frozen task
    template plus this arm's trigger (`triggerFile`, absent for an empty trigger): the launcher verifies byte for byte that
    the prompt is the template with the trigger at the placeholder and keys the contrast on the template, so the arms of
    one freeze share `contrast.keySha256`."""
    kind = armKind(arm, proto)
    prompt = {"file": str(promptFile), "sha256": hashing.sha256File(promptFile)}
    if templateFile is not None:
        prompt["template"] = {"file": str(templateFile), "sha256": hashing.sha256File(templateFile), "placeholder": PLACEHOLDER}
        if triggerFile is not None:
            prompt["trigger"] = {"file": str(triggerFile), "sha256": hashing.sha256File(triggerFile)}
    spec = {
        "schema": SPEC_SCHEMA, "label": label, "kind": kind, "route": routeFor(kind), "model": model, "effort": effort,
        "permission": {"posture": POSTURE}, "tools": list(tools), "maxTurns": int(maxTurns),
        "timeoutSeconds": max(10, int(timeoutSeconds)),
        "prompt": prompt,
        "workspace": {"seed": str(seedDir), "sha256": hashing.treeV1(seedDir)},
        "fixture": fixture, "protocol": protocolRef, "trialRoot": str(trialRoot),
        "confinement": (proto.get("launch") or {}).get("confinement", "required"),
    }
    if arm["skills"]:
        spec["skills"] = [{"dir": str(proto["skills"][n]["source"]), "sha256": skillTreeHashes[n]} for n in arm["skills"]]
    if kind == "suite":
        spec["suite"] = {"id": arm["suite"]}
    bad = envFindings(spec.get("env"))
    if bad:  # never reached today (no spec env is set); kept so a future env field cannot slip past the allowlist
        raise ValueError(f"spec env names {', '.join(bad)}: the launcher accepts only {', '.join(ENV_ALLOWED)} and the "
                         f"namespaces {', '.join(p + '*' for p in ENV_PREFIXES)}")
    return spec


def launchArgs(operatorConfigDir=None, authTokenFile=None) -> list:
    """The launcher's own auth options (README "Auth"): the operator config dir whose login the launcher reads, or a
    0600 token file. Passed through as given; arbor-lab never reads, copies or records the login or the token."""
    out = []
    if operatorConfigDir:
        out += ["--operator-config-dir", str(Path(operatorConfigDir).expanduser())]
    if authTokenFile:
        out += ["--auth-token-file", str(Path(authTokenFile).expanduser())]
    return out


LEDGER_ENV = "CLAUDE_ZERO_BENCH_LEDGER"  # the launcher's receipt ledger override (README "Receipt sealing")
STUDY_LEDGER = "ledger/receipts.jsonl"   # a qualification study's own ledger, inside its experiment directory


def ledgerFor(proto: dict, expDir):
    """The ledger this study's launches append to, or None for the launcher's default.

    Research studies use the launcher's default ledger (~/.local/share/claude-zero-bench/ledger/receipts.jsonl, BSD
    user-append-only), the operator's record of every research launch on this workstation. A qualification study
    (`study.kind: qualification`) uses its own ledger, `<experiment>/ledger/receipts.jsonl`, committed with the records,
    so its receipts never mix with research launches and anyone can verify them with `verify-receipt --ledger`. An
    explicit CLAUDE_ZERO_BENCH_LEDGER in the environment (a scratch or acceptance run) wins over both."""
    if os.environ.get(LEDGER_ENV):
        return Path(os.environ[LEDGER_ENV])
    if (proto.get("study") or {}).get("kind") == "qualification":
        return Path(expDir).resolve() / STUDY_LEDGER
    return None


def launch(launcher: str, specPath, timeoutSeconds, extraArgs=(), ledger=None) -> dict:
    """Run `claude-zero-bench run --spec <file> [auth options]`. The launcher owns the agent process, its timeout and
    environment; arbor-lab only waits (with a margin) and never re-launches or launches anything itself. With `ledger`,
    the launcher seals the receipt into that ledger (CLAUDE_ZERO_BENCH_LEDGER), else into its default."""
    env = None
    if ledger is not None:
        Path(ledger).parent.mkdir(parents=True, exist_ok=True)
        env = {**os.environ, LEDGER_ENV: str(ledger)}
    try:
        p = subprocess.run([launcher, "run", "--spec", str(specPath), *extraArgs], capture_output=True, text=True,
                           timeout=int(timeoutSeconds) + 600, start_new_session=True, env=env)
        return {"exitCode": p.returncode, "stdoutTail": (p.stdout or "")[-4000:], "stderrTail": (p.stderr or "")[-2000:],
                "launcherTimedOut": False}
    except subprocess.TimeoutExpired:
        return {"exitCode": None, "stdoutTail": "", "stderrTail": "", "launcherTimedOut": True}


def locateReceipt(trialRoot, stdoutTail="") -> Path:
    """The receipt the launcher wrote for this launch: a path the launcher printed (a JSON line with `receipt` or
    `receiptPath`), else the single `*.out/` directory under this trial's own root. None when absent."""
    for line in reversed((stdoutTail or "").splitlines()):
        line = line.strip()
        if line.startswith("{"):
            try:
                o = json.loads(line)
            except json.JSONDecodeError:
                continue
            for k in ("receipt", "receiptPath"):
                if isinstance(o.get(k), str) and Path(o[k]).is_file():
                    return Path(o[k])
    outs = sorted(Path(trialRoot).glob("*.out"))
    if len(outs) != 1:
        return None
    for name in ("receipt.json", "launch-receipt.json"):
        if (outs[0] / name).is_file():
            return outs[0] / name
    for f in sorted(outs[0].glob("*.json")):
        try:
            if json.loads(f.read_text()).get("schema") in (RECEIPT_SCHEMA, LEGACY_RECEIPT_SCHEMA):
                return f
        except (OSError, json.JSONDecodeError, AttributeError):
            continue
    return None


def get(r, *keys):
    cur = r
    for k in keys:
        if not isinstance(cur, dict) or k not in cur:
            return None
        cur = cur[k]
    return cur


def artifactPath(receipt, name):
    arts = receipt.get("artifacts") or {}
    ref = arts.get(name) or next((v for k, v in arts.items() if name in k and isinstance(v, dict)), None)
    return Path(ref["path"]) if isinstance(ref, dict) and ref.get("path") else None


def verifySeal(launcher, receiptPath, ledger=None) -> dict:
    """`claude-zero-bench verify-receipt <receipt> [--ledger <path>]`: the launcher re-derives the receipt's seal, checks
    it against the verifier's ledger (the study's own when given, else the launcher's default; never a path the receipt
    names) and re-hashes every artifact. {verified, errors}."""
    try:
        p = subprocess.run([launcher, "verify-receipt", str(receiptPath), *(["--ledger", str(ledger)] if ledger else [])],
                           capture_output=True, text=True, timeout=300)
    except (OSError, subprocess.SubprocessError) as exc:
        return {"verified": False, "errors": [f"verify-receipt did not run: {exc}"]}
    try:
        o = json.loads(p.stdout)
    except json.JSONDecodeError:
        o = {}
    ok = p.returncode == 0 and o.get("ok") is True
    errs = [str(e) for e in (o.get("errors") or [])] or ([] if ok else [f"verify-receipt exited {p.returncode}"])
    return {"verified": ok, "errors": errs[:6]}


def verify(receiptPath, spec: dict, trialRoot, launcher=None, ledger=None) -> dict:
    """Check a launch receipt against the spec. `ok` is False on any missing, unverifiable or unclean item; `reasons`
    names each one. Fail closed: absent evidence is a failure, never a pass. With `launcher`, the receipt's seal is
    checked by the launcher's own `verify-receipt`."""
    out = {"ok": False, "reasons": [], "receiptPath": str(receiptPath) if receiptPath else None, "receiptSha256": None,
           "receipt": None, "asserted": [], "seal": None}
    why = out["reasons"]
    if not receiptPath or not Path(receiptPath).is_file():
        why.append("launch receipt missing")
        return out
    out["receiptSha256"] = hashing.sha256File(receiptPath)
    try:
        r = json.loads(Path(receiptPath).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        why.append(f"launch receipt unreadable: {exc}")
        return out
    if not isinstance(r, dict):
        why.append("launch receipt is not an object")
        return out
    out["receipt"] = r
    if r.get("schema") != RECEIPT_SCHEMA:
        why.append(f"receipt schema {r.get('schema')!r} is not {RECEIPT_SCHEMA}")
    if r.get("command") != "run":
        why.append(f"receipt command {r.get('command')!r} is not run")
    st = get(r, "execution", "status")
    out["timedOut"] = st == "timeout"
    if st not in ("completed", "timeout"):
        code = get(r, "execution", "refusal", "code")
        out["refusalCode"] = code
        why.append(f"launcher execution status {st!r}" + (f" (refusal {code})" if code else ""))
    # a timeout is a trial outcome (kept and flagged as a turn limit, PREREG A3.2), not a launch fault; the launcher
    # marks every timeout `invalid`, so its class is only checked for completed launches. smoke is the top v2 class.
    if st == "completed" and r.get("evidenceClass") != "smoke":
        why.append(f"launcher evidence class {r.get('evidenceClass')!r}, not smoke")
    if get(r, "b5", "status") != B5_STATUS:
        why.append(f"receipt b5 status {get(r, 'b5', 'status')!r}, not {B5_STATUS!r} (this backend cannot establish B5)")
    if not get(r, "seal", "sealSha256"):
        why.append("receipt is unsealed (no ledger seal)" if get(r, "seal", "status") == "unsealed" else "receipt carries no seal")
    elif launcher and r.get("schema") == RECEIPT_SCHEMA:
        out["seal"] = verifySeal(launcher, receiptPath, ledger)
        if not out["seal"]["verified"]:
            why.append("verify-receipt failed: " + "; ".join(out["seal"]["errors"][:3]))
    if not get(r, "launcher", "version") or not get(r, "harness", "version") or not get(r, "harness", "binarySha256"):
        why.append("receipt lacks launcher version, harness version or harness binary sha256")
    checks = get(r, "isolation", "checks")
    if not isinstance(checks, list) or not checks:
        why.append("receipt carries no isolation checks")
        checks = []
    disclosedNone = spec.get("confinement") == "disclosed-none" and \
        get(r, "isolation", "osConfinement", "status") == "disclosed-none"
    for c in checks:
        if c.get("status") == ASSERTED:
            out["asserted"].append(c.get("id"))  # disclosed in the record, never counted as measured
            continue
        if c.get("id") in ALWAYS_ASSERTED and c.get("status") == "met":
            why.append(f"isolation check {c.get('id')} says met, but the launcher cannot measure it (asserted at most)")
            continue
        if c.get("status") in CHECK_OK:
            continue
        if disclosedNone and c.get("layer") == "os-confinement" and c.get("status") == "not-met":
            continue  # pre-declared in the protocol (launch.confinement disclosed-none): disclosed, and the class is smoke
        why.append(f"isolation check {c.get('id')} ({c.get('layer')}) is {c.get('status')}")
    if not disclosedNone and get(r, "isolation", "confinement", "verdict") not in CONFINEMENT_OK:
        why.append(f"confinement self-test verdict {get(r, 'isolation', 'confinement', 'verdict')!r}, not verified or partial")
    tmpChecks = [c for c in checks if TMP_CHECK.search(str(c.get("id") or ""))]
    if not tmpChecks or any(c.get("status") not in ("met", "met-with-residual") for c in tmpChecks):
        why.append("receipt does not assert a private TMPDIR (no met isolation check whose id names tmp)")
    contam = get(r, "isolation", "contamination")
    if not isinstance(contam, list):
        why.append("receipt carries no contamination scan")
    else:
        unmasked = unmaskedContamination(r)
        if unmasked:
            why.append(f"contamination found: {len(unmasked)} item(s) not hidden by active confinement "
                       f"({', '.join(str(c.get('where')) + ' ' + str(c.get('path')) for c in unmasked[:3])})")
    if get(r, "inventory", "verdict") != "match":
        why.append(f"inventory verdict {get(r, 'inventory', 'verdict')!r}, not match")
    if get(r, "auth", "credentialResidue") == "found":
        why.append("credential residue found in the trial")
    if get(r, "arm", "isPlacebo") is not (spec["kind"] in PLACEBO_KINDS):
        why.append("receipt arm isPlacebo does not match the requested kind")
    if get(r, "arm", "placeboVariant") != VARIANT.get(spec["kind"]):
        why.append(f"receipt arm placeboVariant {get(r, 'arm', 'placeboVariant')!r} does not match kind {spec['kind']}")
    if get(r, "arm", "route") != routeFor(spec["kind"]):
        why.append(f"receipt arm route {get(r, 'arm', 'route')!r} is not {routeFor(spec['kind'])!r} for kind {spec['kind']}")
    key, ksha = get(r, "contrast", "key"), get(r, "contrast", "keySha256")
    if not isinstance(key, dict) or not ksha:
        why.append("receipt carries no contrast key")
    elif keySha(key) != ksha:
        why.append("receipt contrast.keySha256 does not match its contrast.key")
    if get(r, "arm", "isProductFloorComparison") is not (spec["kind"] == "product-floor"):
        why.append("receipt arm isProductFloorComparison does not match the requested kind")
    if get(r, "arm", "kind") != spec["kind"]:
        why.append(f"receipt arm kind {get(r, 'arm', 'kind')!r} differs from the spec")
    for k in ("model", "effort"):
        got = get(r, "run", k)
        if got is not None and got != spec[k]:
            why.append(f"receipt {k} {got!r} differs from the spec")
    tdir = get(r, "trial", "dir")
    if not tdir or not _inside(tdir, trialRoot) or not Path(tdir, "tmp").is_dir():
        why.append("receipt trial directory is missing, outside this trial's root, or has no private tmp/")
    if not get(r, "trial", "cwd") or not _inside(get(r, "trial", "cwd"), tdir or "/nonexistent"):
        why.append("receipt workspace is missing or outside its trial directory")
    if artifactPath(r, "stream") is None:
        why.append("receipt names no stream artifact")
    out["ok"] = not why
    return out


def keySha(key: dict) -> str:
    """sha256 of a contrast key as the launcher computes it (JSON.stringify: insertion order, no spaces)."""
    return hashing.sha256Bytes(json.dumps(key, separators=(",", ":"), ensure_ascii=False).encode("utf-8"))


ARM_KEY_EXCLUDES = ("promptSha256", "promptTemplateSha256")


def armKeyOf(key: dict) -> dict:
    """The contrast key without the prompt fields. With v1 receipts (prompt keyed in full) this was the grouping: the
    arm's trigger sentence is part of the manipulated arm, so arms were compared on everything else and the prompt checked
    against the frozen protocol. With a declared template (receipt v2) the launcher's own key is the grouping and this is
    a cross-check (analyze/contrastkey.py)."""
    return {k: v for k, v in key.items() if k not in ARM_KEY_EXCLUDES}


def unmaskedContamination(r) -> list:
    """Contamination entries that count against a launch. The launcher lists every ancestor of the trial directory
    that holds a file Claude Code would load as project scope (a home-directory `.claude`, say) and refuses unless OS
    confinement hides it; an entry with `maskedByConfinement: true` under active confinement is therefore recorded,
    not unclean. Any other entry (seed, unmasked ancestor, no active confinement) is unclean."""
    active = get(r, "isolation", "osConfinement", "status") == "active"
    return [c for c in (get(r, "isolation", "contamination") or [])
            if not (active and isinstance(c, dict) and c.get("maskedByConfinement") is True)]


NAMESPACE = "heaven-set:"  # the launcher admits skills as a plugin named heaven-set; the agent sees heaven-set:<id>


def localNames(receipt, armSkills) -> dict:
    """Map each admitted listing name the launcher reports (`heaven-set:<id>`, inventory.expected.skills) back to the
    protocol's skill name. Only names the receipt lists for this arm are mapped; any other prefixed name stays as it
    is, so it is still contamination."""
    listed = set(get(receipt, "inventory", "expected", "skills") or [])
    return {NAMESPACE + n: n for n in armSkills if NAMESPACE + n in listed}


def localizeSkillNames(events: dict, mapping: dict) -> dict:
    """Rewrite Skill tool_use names admitted by the launcher to the protocol's names, keeping the raw name in
    `skillListing`. Classification, activation counts and analysis then compare exact protocol names as before."""
    for ev in (events or {}).get("events", []):
        if ev.get("type") == "tool_use" and ev.get("tool") == "Skill" and ev.get("skill") in mapping:
            ev["skillListing"] = ev["skill"]
            ev["skill"] = mapping[ev["skill"]]
    if events is not None and "skillActivations" in events:
        events["skillActivations"] = [mapping.get(a, a) for a in events["skillActivations"]]
    return events


def summary(verdict: dict, launcherId: dict, expDir) -> dict:
    """The part of a verdict that goes into the trial record. Receipts carry no secret values by contract (names
    only); only named fields are copied. Key names avoid the banned list (paths.BANNED_KEYS bans `verdict`)."""
    r = verdict.get("receipt") or {}
    checks = get(r, "isolation", "checks") or []
    contam = get(r, "isolation", "contamination")
    out = {
        "launcher": {"name": LAUNCHER, "version": get(r, "launcher", "version") or launcherId.get("version"),
                     "sha256": launcherId.get("sha256"), "commit": get(r, "launcher", "gitCommit"),
                     "gitDirty": get(r, "launcher", "gitDirty")},
        "launchReceipt": {"path": _rel(verdict["receiptPath"], expDir) if verdict["receiptPath"] else None,
                          "sha256": verdict["receiptSha256"], "schema": r.get("schema"),
                          "launcherEvidenceClass": r.get("evidenceClass"),
                          "executionStatus": get(r, "execution", "status")},
        "harnessVersion": get(r, "harness", "version"),
        "launchContrast": launchContrast(r),
        "harnessBinarySha256": get(r, "harness", "binarySha256"),
        "isolation": {"status": "clean" if verdict["ok"] else "not verified",
                      "contaminationStatus": ("not scanned" if not isinstance(contam, list) else "clean" if not contam
                                              else "found" if unmaskedContamination(r) else "masked by confinement"),
                      "tmpdirPrivate": any(TMP_CHECK.search(str(c.get("id") or "")) and c.get("status") in ("met", "met-with-residual")
                                           for c in checks),
                      "checks": [{k: c.get(k) for k in ("id", "layer", "status", "residual") if c.get(k) is not None} for c in checks],
                      "confinementStatus": confinement(r),
                      "confinementBackend": get(r, "isolation", "osConfinement", "backend"),
                      "verified": verdict["ok"], "reasons": list(verdict["reasons"])},
    }
    if r.get("schema") == RECEIPT_SCHEMA:  # receipt v2 disclosures, verbatim; absent from records made from v1 receipts
        out["isolation"].update({
            "confinementVerdict": get(r, "isolation", "confinement", "verdict"),
            "assertedChecks": list(verdict.get("asserted") or []), "b5Status": get(r, "b5", "status")})
        out["launchReceipt"]["sealSha256"] = get(r, "seal", "sealSha256")
        out["launchReceipt"]["sealVerified"] = (verdict.get("seal") or {}).get("verified")
        lp = get(r, "seal", "ledgerPath")  # the ledger the launcher sealed into; relative when it is the study's own
        out["launchReceipt"]["ledgerPath"] = _rel(lp, expDir) if lp else None
    return out


def launchContrast(r):
    """The receipt's contrast identity, copied into the record: route, placebo variant, the launcher's keySha256 (the
    primary grouping: with a declared prompt template every arm of one freeze shares it) and, as a cross-check, the arm
    key (the key without the prompt fields). With a template, the template's and this arm's trigger's sha256 too. None
    without a key."""
    key = get(r, "contrast", "key")
    if not isinstance(key, dict):
        return None
    out = {"route": get(r, "arm", "route"), "placeboVariant": get(r, "arm", "placeboVariant"),
           "keySha256": get(r, "contrast", "keySha256"), "armKeySha256": keySha(armKeyOf(key))}
    if key.get("promptTemplateSha256"):
        out["promptTemplateSha256"] = key["promptTemplateSha256"]
        out["triggerSha256"] = get(r, "inputs", "prompt", "triggerSha256")
    return out


def confinement(r):
    """Receipt v2: the confinement self-test verdict as the receipt states it (verified, partial or failed), or
    `disclosed-none` when the protocol pre-declared no confinement. Receipt v1 (earlier launcher releases): confined when
    every os-confinement check is met, else not confined. None without a receipt."""
    if not r:
        return None
    if r.get("schema") == RECEIPT_SCHEMA:
        v = get(r, "isolation", "confinement", "verdict")
        if v:
            return v
        return "disclosed-none" if get(r, "isolation", "osConfinement", "status") == "disclosed-none" else "not recorded"
    os_checks = [c for c in (get(r, "isolation", "checks") or []) if c.get("layer") == "os-confinement"]
    return "confined" if os_checks and all(c.get("status") in ("met", "met-with-residual") for c in os_checks) else "not confined"


def evidenceClassFor(info: dict) -> str:
    """Evidence class of a launcher-made trial, derived from the receipt's verdicts, never asserted by arbor-lab and
    never above the launcher's top class. Not verified: UNVERIFIED_CLASS. Receipt v2: smoke, with the receipt's
    confinement verdict and b5 status carried verbatim (V2_CLASS). Receipt v1 (records made with launcher releases before
    7de342d, kept readable): the classes those records were written with."""
    iso = info.get("isolation") or {}
    if not iso.get("verified"):
        return UNVERIFIED_CLASS
    lr = info.get("launchReceipt") or {}
    if lr.get("schema") == RECEIPT_SCHEMA:
        return V2_CLASS.format(confinement=iso.get("confinementStatus") or "not recorded", b5=iso.get("b5Status"))
    if lr.get("launcherEvidenceClass") == "sandboxed-candidate":
        return CANDIDATE_CLASS
    if lr.get("executionStatus") == "timeout" and iso.get("confinementStatus") == "confined":
        return CANDIDATE_CLASS
    return SMOKE_CLASS


def _inside(child, parent) -> bool:
    try:
        Path(os.path.realpath(child)).relative_to(os.path.realpath(parent))
        return True
    except (ValueError, TypeError):
        return False


def _rel(p, base) -> str:
    try:
        return Path(p).resolve().relative_to(Path(base).resolve()).as_posix()
    except ValueError:
        return str(p)
