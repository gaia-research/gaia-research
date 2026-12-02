"""Gate status of an (experiment, model) cell (PREREG-COMMON Amendment 2 items 1 and 5, Amendment 4).

The cell's own gate file (gate-<model>.json in the experiment directory) when present; otherwise the gate the protocol
notes name as inherited (the stage-1 experiment on the same instrument); otherwise a gate file kept in an archive-* directory
of this experiment (an earlier freeze whose outcome stands under Amendment 4). The gate file must carry the freeze id of the
hashes.json that sits beside it."""
import re
from pathlib import Path

from . import common


def locate(expDir, proto, model):
    """(source label, directory holding the gate file, gate file path) or None."""
    expDir = Path(expDir)
    own = expDir / ("gate-%s.json" % model)
    if own.exists():
        return "own gate file", expDir, own
    names = [n for n in re.findall(r"arbor-i-[a-z0-9-]+", proto.get("notes") or "") if n != proto["experiment"]]
    if proto["experiment"].endswith("-suite"):
        names.append(proto["experiment"][:-len("-suite")])
    for n in names:
        d = expDir.parent / n
        f = d / ("gate-%s.json" % model)
        if f.exists():
            return "inherited from %s" % n, d, f
    archived = sorted(expDir.glob("archive-*/gate-%s.json" % model))
    if archived:
        return "archived gate file of an earlier freeze (%s); the outcome stands under Amendment 4" % archived[-1].parent.name, archived[-1].parent, archived[-1]
    return None


def gateInfo(expDir, proto, model) -> dict:
    found = locate(expDir, proto, model)
    if not found:
        return {"status": "ABSENT", "source": None, "file": None, "detail": "no gate file for this model", "anchors": None}
    label, srcDir, f = found
    g = common.readJson(f)
    status = g.get("status")
    detail = "; ".join(g.get("reasons") or []) or None
    hashes = common.loadHashes(srcDir)
    if hashes and g.get("freezeId") != hashes.get("freezeId"):
        status, detail = "STALE-FREEZE", "gate freezeId differs from the hashes.json beside it"
    runs = g.get("runs") or []
    return {"status": status, "source": label, "file": f.name, "path": str(f), "rel": str(f.relative_to(Path(expDir).parent)), "detail": detail, "ruleText": g.get("ruleText"),
            "freezeId": g.get("freezeId"),
            "anchors": {"metric": g.get("metric"), "values": [r.get("value") for r in runs],
                        "counted": [bool(r.get("counted")) for r in runs]}}


def anchorText(gate) -> str:
    a = gate.get("anchors")
    if not a or not a.get("values"):
        return "no anchor values on record"
    return "%s over %d placebo anchor runs: %s" % (a.get("metric"), len(a["values"]),
                                                    ", ".join("missing" if v is None else str(v) for v in a["values"]))
