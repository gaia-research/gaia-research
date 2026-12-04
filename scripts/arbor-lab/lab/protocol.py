"""Load and validate the experiment protocol (schema id gaia-research/arbor-lab/protocol/v1)."""
import re
from pathlib import Path

from . import paths, schemacheck, suitability

SCHEMA_ID = "gaia-research/arbor-lab/protocol/v1"
NAME_RE = re.compile(r"^[a-z0-9][a-z0-9-]*$")
METRIC_RE = re.compile(r"^[a-z][a-z0-9.-]*$")


class ProtocolError(Exception):
    pass


def validate(proto: dict) -> list:
    """Return a list of problems; empty means valid."""
    schema = paths.readJson(paths.SCHEMA_DIR / "protocol.schema.json")
    errs = schemacheck.check(proto, schema)
    if errs:
        return errs
    if proto["schema"] != SCHEMA_ID:
        errs.append(f"schema must be {SCHEMA_ID}")
    if not paths.TRIAL_ID_RE.match(proto["experiment"]) or "__" in proto["experiment"]:
        errs.append("experiment must be a simple slug without double underscore")
    if "/" not in proto["instrument"] or proto["instrument"].startswith("/"):
        errs.append("instrument must look like <family>/<id>")
    for name, sk in proto["skills"].items():
        if not NAME_RE.match(name):
            errs.append(f"skill name {name!r} must match {NAME_RE.pattern}")
        if not isinstance(sk.get("source"), str) or not sk["source"] or sk["source"].startswith("~"):
            errs.append(f"skills.{name}.source must be an absolute directory or a path relative to the repository root")
    armIds = [a["id"] for a in proto["arms"]]
    if len(set(armIds)) != len(armIds):
        errs.append("arm ids must be unique")
    for a in proto["arms"]:
        if not NAME_RE.match(a["id"]):
            errs.append(f"arm id {a['id']!r} must match {NAME_RE.pattern}")
        for s in a["skills"]:
            if s not in proto["skills"]:
                errs.append(f"arm {a['id']} names unknown skill {s}")
    for c in proto["contrasts"]:
        for k in ("control", "treatment"):
            if c[k] not in armIds:
                errs.append(f"contrast {c['id']} {k} {c[k]!r} is not an arm")
        for m in c["metrics"]:
            if not METRIC_RE.match(m):
                errs.append(f"contrast {c['id']} metric {m!r} is not a valid metric name")
    cal = proto["calibration"]
    if not isinstance(cal.get("n"), int) or isinstance(cal.get("n"), bool) or cal["n"] < MIN_CALIBRATION_N:
        errs.append(f"calibration.n must be an integer of at least {MIN_CALIBRATION_N} (the gate needs one counted anchor)")
    if cal["arm"] not in armIds:
        errs.append(f"calibration.arm {cal['arm']!r} is not an arm")
    if not METRIC_RE.match(cal["metric"]):
        errs.append("calibration.metric is not a valid metric name")
    rule = cal["rule"]
    if rule.get("type") == "count-with-value":
        for k in ("value", "min", "max"):
            if k not in rule:
                errs.append(f"calibration.rule needs {k}")
    elif rule.get("type") == "mean-in-band":
        for k in ("lo", "hi"):
            if k not in rule:
                errs.append(f"calibration.rule needs {k}")
    else:
        errs.append("calibration.rule.type must be count-with-value or mean-in-band")
    perms = proto.get("permissions")
    if perms is not None:
        ids = [c["id"] for c in perms["instrumentCommands"]]
        if len(set(ids)) != len(ids):
            errs.append("permissions.instrumentCommands ids must be unique")
        for c in perms["instrumentCommands"]:
            try:
                if not re.search(c["match"], c["probe"]):
                    errs.append(f"permissions command {c['id']}: match does not match its own probe")
            except re.error as exc:
                errs.append(f"permissions command {c['id']}: bad match pattern ({exc})")
    if proto.get("suitability") is not None:
        errs += suitability.validateSpec(proto["suitability"], cal, proto["repeats"])
    return errs


def skillMdName(path):
    """The `name:` of a SKILL.md front matter, or None."""
    lines = Path(path).read_text(encoding="utf-8", errors="replace").splitlines()
    if not lines or lines[0].strip() != "---":
        return None
    for line in lines[1:40]:
        if line.strip() == "---":
            return None
        if line.startswith("name:"):
            return line.split(":", 1)[1].strip().strip("'\"")
    return None


MIN_TESTABLE_N = 4  # analyze/stats.minTrials: below 4 counting trials per arm every word is not-testable
# Calibration anchors: the formal minimum is 1 (the gate needs at least one counted anchor run). Prescribed, not enforced:
# a qualification study calibrates with QUALIFICATION_CALIBRATION_N anchors; a research study takes n from the
# instrument's audited calibration statement (Arbor I: 4).
MIN_CALIBRATION_N = 1
QUALIFICATION_CALIBRATION_N = 2


def isQualification(proto: dict) -> bool:
    return (proto.get("study") or {}).get("kind") == "qualification"


def sizeFindings(proto: dict):
    """(errors, warnings) for the planned n (E2E finding F7). Rule: the analysis assigns a word other than not-testable
    only with at least MIN_TESTABLE_N counting trials per arm (PREREG-COMMON Analysis; analyze/stats.minTrials), so
    `repeats` below it is refused, unless the protocol pre-registers suitability.negativeControl true or is a
    qualification study, which may run smaller and is then warned that every word will be not-testable."""
    errs, warns = [], []
    n = proto.get("repeats")
    if isinstance(n, int) and n < MIN_TESTABLE_N:
        why = (f"repeats {n} is below {MIN_TESTABLE_N}, the fewest counting trials per arm for which the analysis can "
               "assign any word but not-testable")
        if (proto.get("suitability") or {}).get("negativeControl") or isQualification(proto):
            warns.append(why + "; allowed only because the protocol is a negative-control or qualification study: every "
                               "word will be not-testable")
        else:
            errs.append(why + f"; raise repeats (and suitability.plannedN) to at least {MIN_TESTABLE_N}, about 15 for an "
                              "informative 0/1 endpoint at minimum difference 0.3")
    cn = (proto.get("calibration") or {}).get("n")
    if isQualification(proto) and isinstance(cn, int) and cn != QUALIFICATION_CALIBRATION_N:
        warns.append(f"calibration.n {cn}: a qualification study calibrates with {QUALIFICATION_CALIBRATION_N} anchor runs "
                     f"(the formal minimum is {MIN_CALIBRATION_N}); say why in the pre-registration's deviations table")
    return errs, warns


def requireRunnable(proto: dict) -> list:
    """What a protocol must declare before the launcher may be used for it (2026-12-03): the permissions block (the
    commands the instrument needs and the denial rule) and the suitability block (the rule fixed before calibration).
    Historical protocols without them stay readable by the analysis tools but cannot be run."""
    errs = []
    for k in ("permissions", "suitability"):
        if proto.get(k) is None:
            errs.append(f"protocol has no {k} block; launcher-made runs require it (README: Protocol additions)")
    for name, sk in proto["skills"].items():  # the agent invokes the SKILL.md name; a mismatch would read as contamination
        md = Path(sk["source"]) / "SKILL.md"
        declared = skillMdName(md) if md.is_file() else None
        if declared is not None and declared != name:
            errs.append(f"skill {name}: its SKILL.md declares name {declared!r}; the protocol name must equal it")
    if not any(not a["skills"] for a in proto["arms"]):
        errs.append("protocol has no arm without skills (the placebo used for calibration and preflight)")
    errs += sizeFindings(proto)[0]
    st = proto.get("study") or {}
    if st.get("kind") == "qualification" and not (str(st.get("subject") or "").startswith("qualification/")
                                                  and st.get("authorization")):
        errs.append("a qualification study needs study.subject (qualification/<fixture>) and study.authorization "
                    "(where the run is authorized, e.g. the campaign PROGRAM.md)")
    from . import bench  # local import: bench imports hashing only, but keep protocol importable on its own
    route = {a["id"]: bench.routeFor(bench.armKind(a, proto)) for a in proto["arms"]}
    for a in proto["arms"]:
        if a.get("placeboVariant") and a["skills"]:
            errs.append(f"arm {a['id']}: placeboVariant applies only to an arm without skills")
    for c in proto["contrasts"]:
        rc, rt = route.get(c["control"]), route.get(c["treatment"])
        if rc != rt and c.get("comparison") != "product-level":
            errs.append(f"contrast {c['id']}: {c['control']} rides the {rc} route and {c['treatment']} the {rt} route; a "
                        "skill-effect contrast must stay on one route (use the route-matched placebo, the default for an "
                        "arm without skills) or declare comparison product-level")
    return errs


def load(path) -> dict:
    """Read and validate; relative skill sources come back resolved against the repository root."""
    proto = paths.readJson(path)
    errs = validate(proto)
    if errs:
        raise ProtocolError("invalid protocol: " + "; ".join(errs))
    for sk in proto["skills"].values():
        sk["source"] = str(paths.resolveSource(sk["source"]))
    return proto


def armById(proto: dict, armId: str) -> dict:
    for a in proto["arms"]:
        if a["id"] == armId:
            return a
    raise ProtocolError(f"unknown arm {armId}")


def instrumentDir(proto: dict, root=None) -> Path:
    family, ident = proto["instrument"].split("/", 1)
    return paths.instrumentsRoot(root) / family / ident
