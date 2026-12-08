"""Entry points for tools/lab-scan, tools/lab-analyze, tools/lab-receipts."""
import argparse
import os
import sys
from pathlib import Path

from . import analyze, common, receipts, rollup, scan


def instrumentsOption(ap):
    ap.add_argument("--instruments-root", metavar="DIR",
                    help="instrument root for fixtures outside scripts/arbor-lab/instruments/ (same as ARBOR_LAB_INSTRUMENTS; "
                         "use the root the experiment was frozen with)")


def applyInstruments(args):
    if getattr(args, "instruments_root", None):
        os.environ["ARBOR_LAB_INSTRUMENTS"] = str(Path(args.instruments_root).resolve())


def warnInstrument(protoPath) -> None:
    """E2E F11: an instrument outside the default root, without ARBOR_LAB_INSTRUMENTS, cannot be read; say so instead of
    letting endpoint tables and the contrast-key prompt check fail quietly."""
    proto, _ = common.loadProtocol(protoPath)
    if common.loadInstrument(proto) is None:
        print("warning: instrument %s not found under %s; set ARBOR_LAB_INSTRUMENTS or pass --instruments-root (the root "
              "the experiment was frozen with)" % (proto["instrument"], common.instrumentsRoot()), file=sys.stderr)


def scanMain(argv) -> int:
    ap = argparse.ArgumentParser(prog="lab-scan", description="path scan (PREREG-COMMON Amendment 3, item 3)")
    ap.add_argument("protocol")
    instrumentsOption(ap)
    args = ap.parse_args(argv)
    applyInstruments(args)
    proto, expDir = common.loadProtocol(args.protocol)
    out = scan.writeScan(expDir)
    print("scanned %d trial records; flagged %d; wrote %s" % (len(out["scanned"]), len(out["flagged"]), expDir / "analysis" / "contamination.json"))
    for f in out["flagged"]:
        print("  flagged %s: %d event(s), first: %s" % (f["trialId"], len(f["events"]), f["events"][0]["matched"]))
    return 0


def analyzeMain(argv) -> int:
    ap = argparse.ArgumentParser(prog="lab-analyze")
    ap.add_argument("protocol")
    ap.add_argument("--model", required=True)
    instrumentsOption(ap)
    args = ap.parse_args(argv)
    applyInstruments(args)
    warnInstrument(args.protocol)
    s = analyze.analyzeExperiment(args.protocol, args.model)
    proto, expDir = common.loadProtocol(args.protocol)
    print("recorded %d matrix trials for %s, counted %d; gate %s; wrote summary, markdown and trials files under %s" % (
        s["trialsRecorded"], args.model, s["trialsCounted"], s["gate"]["status"], expDir / "analysis"))
    return 0


def receiptsMain(argv) -> int:
    ap = argparse.ArgumentParser(prog="lab-receipts")
    ap.add_argument("protocol")
    ap.add_argument("--model", required=True)
    ap.add_argument("--runner", metavar="TEXT",
                    help="who led the run, for provenance.runner (overrides the protocol's `runner`), e.g. "
                         "'lead agent <model name> under <authorization>'")
    instrumentsOption(ap)
    args = ap.parse_args(argv)
    applyInstruments(args)
    warnInstrument(args.protocol)
    out = receipts.emit(args.protocol, args.model, runner=args.runner)
    for p in out["written"]:
        print("wrote %s" % p)
    for n in out["notes"]:
        print("note: %s" % n, file=sys.stderr)
    if not out["written"]:
        print("no drafts written")
    return 0


def rollupMain(argv) -> int:
    ap = argparse.ArgumentParser(prog="lab-rollup", description="one campaign table from the per-experiment summaries and gate files")
    ap.add_argument("experiments")
    ap.add_argument("--prefix", default="arbor-i-")
    args = ap.parse_args(argv)
    paths, r = rollup.write(args.experiments, args.prefix)
    for p in paths:
        print("wrote %s" % p)
    print("rows %d, with a matrix %d" % (len(r["rows"]), sum(1 for x in r["rows"] if x["matrix"])))
    return 0


def scoreAllMain(argv) -> int:
    """Scan, analyze for every model with matrix trials, receipts, then one roll-up. Prints file paths and counts only."""
    import json
    ap = argparse.ArgumentParser(prog="lab-score-all", description="run lab-scan, lab-analyze, lab-receipts and lab-rollup; prints paths and counts only")
    ap.add_argument("experiments")
    ap.add_argument("--prefix", default="arbor-i-")
    instrumentsOption(ap)
    args = ap.parse_args(argv)
    applyInstruments(args)
    failures = 0
    for d in rollup.experimentDirs(args.experiments, args.prefix):
        proto = common.readJson(d / "protocol.json")
        refs = common.loadTrialRefs(d)
        models = [m for m in proto["models"] if any(r["record"].get("tag") == "matrix" and r["record"].get("model") == m for r in refs)]
        if not models:
            continue
        try:
            out = scan.writeScan(d)
            print("%s: scan of %d trial records, flagged trials %d -> %s" % (d.name, len(out["scanned"]), len(out["flagged"]), d / "analysis" / "contamination.json"))
            for m in models:
                s = analyze.analyzeExperiment(str(d / "protocol.json"), m)
                print("%s %s: recorded %d, counted %d -> %s" % (d.name, m, s["trialsRecorded"], s["trialsCounted"], d / "analysis" / ("summary-%s.json" % m)))
                res = receipts.emit(str(d / "protocol.json"), m)
                print("%s %s: %d draft(s) written, %d note(s)" % (d.name, m, len(res["written"]), len(res["notes"])))
                for p in res["written"]:
                    print("  %s" % p)
        except Exception as exc:  # report and continue: one broken experiment must not hide the others
            failures += 1
            print("%s: FAILED %s: %s" % (d.name, type(exc).__name__, exc), file=sys.stderr)
    paths, r = rollup.write(args.experiments, args.prefix)
    for p in paths:
        print("wrote %s" % p)
    print("roll-up rows %d, with a matrix %d, experiments failed %d" % (len(r["rows"]), sum(1 for x in r["rows"] if x["matrix"]), failures))
    return 1 if failures else 0
