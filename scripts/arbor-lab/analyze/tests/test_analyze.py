"""unittest coverage for the analysis tools, on synthetic records. No live calls.

Run from scripts/arbor-lab:  python3 -B -m unittest discover -s analyze/tests -t . -v"""
import gzip
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

labDir = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(labDir))

from analyze import analyze, common, contrastkey, joint, receipts, rollup, scan, skills, stats  # noqa: E402

treeDir = Path(os.environ.get("ARBOR_LAB_TREE") or common.worktreeRoot() / "tree")  # the Tree checkout, read-only
declSha = "973e324af76d23cbd7cf45e5e797f58def6b034798b414989915826640238012"
skillSha = "17b6dbb5903798fd3cc06871b95e4c7ce16763dcc5182b8da5114845b9469b7a"
freezeId = "95b7c90c87c050a4234ea3f312c59254c8d4fb442636b7960d66a18cd01d96b6"
conclusionWords = ["effective", "ineffective", "improve", "better", "worse", "works", "helps", "proves", "confirms",
                   "supports", "supported", "validates", "demonstrates", "superior", "inferior", "beneficial", "harmful"]


def record(trialId, arm, endpoints, turns=20, acts=(), counts=True, failureClass=None, tag="matrix", model="m1", start="2026-12-03T01:00:00Z"):
    return {"schema": "gaia-research/arbor-lab/trial/v1", "trialId": trialId, "experiment": "exp-x", "tag": tag, "model": model,
            "modelReported": model, "effort": "medium", "arm": arm, "skills": [], "trigger": "", "freezeId": freezeId,
            "claudeCodeVersion": "2.1.334", "startedAt": start, "wallSeconds": 30.0, "exitCode": 0, "timedOut": False,
            "numTurns": turns, "usage": {"input": 1, "output": 100, "cacheCreation": 0, "cacheRead": 0}, "listCostUsd": 0.01,
            "listCostNote": "n", "skillActivations": list(acts), "initSkills": [], "permissionDenials": [],
            "failureClass": failureClass, "failureDetail": None, "countsInComparison": counts, "endpoints": endpoints,
            "rawStreamSha256": None, "launchPosture": "p1-test", "gate": "PASS", "evidenceClass": common.evidenceClass}


def skillEvent(name, i=1):
    return {"i": i, "type": "tool_use", "tool": "Skill", "id": "s%d" % i, "skill": name}


def assertConclusionFree(case, text):
    for w in conclusionWords:
        case.assertIsNone(re.search(r"\b" + w + r"\b", text.lower()), w)


class Env:
    """A synthetic experiment under a temporary directory, with its own runs root and instruments root."""

    def __init__(self, testCase, trials, gate="PASS", maxTurns=60, target=None, arms=None, notes="", experiment="exp-x",
                 instrumentId="fam/inst-01", endpointList=None, epText=None, gateRuns=None, primary=None, metrics=None, sham=False):
        self.tmp = Path(tempfile.mkdtemp())
        testCase.addCleanup(shutil.rmtree, self.tmp, True)
        self.exp = self.tmp / "experiments" / experiment
        self.runs = self.tmp / "runs"
        self.runs.mkdir()
        fam, iid = instrumentId.split("/")
        inst = self.tmp / "instruments" / fam / iid
        inst.mkdir(parents=True)
        common.writeJson(inst / "instrument.json", {"id": iid, "version": "1.0.0", "maxTurns": maxTurns, "endpoints": endpointList or [
            {"metric": "flag", "unit": "boolean", "kind": "behaviour"}, {"metric": "steps", "unit": "count", "kind": "behaviour"},
            {"metric": "done", "unit": "count", "kind": "outcome"}]})
        up = self.tmp / "upstream" / "skills"
        for sib in ("executing-plans", "test-driven-development", "subagent-driven-development", "finishing-a-development-branch", "brainstorming"):
            (up / sib).mkdir(parents=True)
            (up / sib / "SKILL.md").write_text("# %s\n" % sib)
        (up / "executing-plans" / "SKILL.md").write_text(epText or "Next, use superpowers:test-driven-development and also acme:subagent-driven-development. "
                                                                  "Finish with finishing-a-development-branch. Do not use a brainstorming-heavy style.\n")
        (up / "executing-plans" / "notes.txt").write_text("see superpowers:requesting-code-review\n")
        ctl = self.tmp / "control" / "project-notes"
        ctl.mkdir(parents=True)
        (ctl / "SKILL.md").write_text("# project notes\n")
        skillSpec = lambda n, src: {"source": str(src), "repository": "obra/superpowers", "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
                                    "path": "skills/%s/SKILL.md" % n, "skillMdSha256": "a" * 64}
        defaultArms = [{"id": "placebo", "skills": [], "trigger": ""},
                       {"id": "named", "skills": ["executing-plans"], "trigger": "Use the executing-plans skill."}]
        if sham:
            defaultArms.append({"id": "sham-named", "skills": ["project-notes"], "trigger": "Use the project-notes skill."})
        contrasts = [{"id": "named-vs-placebo", "control": "placebo", "treatment": "named",
                      "metrics": metrics or ["flag", "steps", "num-turns", "list-cost-usd"], "primary": primary or ["steps"],
                      "arborTarget": target or {"kind": "none"}}]
        self.protocol = {
            "schema": "gaia-research/arbor-lab/protocol/v1", "experiment": experiment, "instrument": instrumentId,
            "models": ["m1"], "effort": "medium", "repeats": 6, "notes": notes,
            "skills": {"executing-plans": skillSpec("executing-plans", up / "executing-plans"),
                       "test-driven-development": skillSpec("test-driven-development", up / "test-driven-development"),
                       "brainstorming": skillSpec("brainstorming", up / "brainstorming"),
                       "project-notes": skillSpec("project-notes", ctl)},
            "arms": arms or defaultArms, "contrasts": contrasts}
        common.writeJson(self.exp / "protocol.json", self.protocol)
        common.writeJson(self.exp / "hashes.json", {"freezeId": freezeId, "instrument": {
            "task.txt": "1" * 64, "repo": "2" * 64, "evaluate.py": "3" * 64}})
        if gate is not None:
            common.writeJson(self.exp / "gate-m1.json", {"status": gate, "freezeId": freezeId, "ruleText": "rule", "reasons": ["synthetic"],
                                                         "metric": "steps", "runs": [{"value": v, "counted": True} for v in (gateRuns or [0, 0, 0, 0])]})
        self.dirs = {}
        self.addTrials(trials)
        os.environ["ARBOR_LAB_INSTRUMENTS"] = str(self.tmp / "instruments")
        os.environ["ARBOR_LAB_RUNS"] = str(self.runs)
        os.environ["ARBOR_LAB_WORKTREE"] = str(self.tmp / "wt")
        testCase.addCleanup(lambda: [os.environ.pop(k, None) for k in ("ARBOR_LAB_INSTRUMENTS", "ARBOR_LAB_RUNS", "ARBOR_LAB_WORKTREE")])

    def addTrials(self, trials):
        for rec, events in trials:
            tdir = self.exp / ("trials-calib" if rec["tag"] == "calib" else "trials") / rec["trialId"]
            common.writeJson(tdir / "record.json", rec)
            common.writeJson(tdir / "events.json", {"events": events})
            self.dirs[rec["trialId"]] = "opq%09d" % len(self.dirs)
            (self.runs / self.dirs[rec["trialId"]]).mkdir(exist_ok=True)
        common.writeJson(self.exp / "trial-dirs.json", self.dirs)

    @property
    def proto(self):
        return str(self.exp / "protocol.json")

    def writeStream(self, trialId, subtype, toolInputs=()):
        d = self.runs / self.dirs[trialId] / "book"
        d.mkdir(parents=True)
        lines = []
        for i, (name, inp) in enumerate(toolInputs):
            lines.append({"type": "assistant", "message": {"content": [{"type": "tool_use", "id": "t%d" % i, "name": name, "input": inp}]}})
        lines.append({"type": "result", "subtype": subtype})
        with gzip.open(d / "stream.jsonl.gz", "wb") as fh:
            fh.write(("\n".join(json.dumps(x) for x in lines) + "\n").encode())


def six(arm, values, **kw):
    return [(record("exp-x__m1__%s__r%d" % (arm, i + 1), arm, v, **kw), []) for i, v in enumerate(values)]


class StatsTests(unittest.TestCase):
    def testBootstrapDeterminism(self):
        a, b = [0.1, 0.5, 0.9, 0.2, 0.4, 0.8], [1.1, 1.5, 0.3, 1.2, 1.4, 1.8]
        first = stats.bootstrapInterval(a, b)
        self.assertEqual(first, stats.bootstrapInterval(a, b))
        self.assertEqual(first, stats.bootstrapInterval(list(a), list(b), resamples=10000, seed=20261203))
        self.assertNotEqual(first, stats.bootstrapInterval(a, b, seed=1))
        low, high = first
        self.assertTrue(0 < low <= high < 2)
        # Amendment 3 item 4: the 500th and the 9,500th of the 10,000 sorted differences (zero-based 499 and 9499)
        import random
        rng = random.Random(20261203)
        diffs = []
        for _ in range(10000):
            sc = sum(a[int(rng.random() * 6)] for _ in range(6))
            st = sum(b[int(rng.random() * 6)] for _ in range(6))
            diffs.append(st / 6 - sc / 6)
        diffs.sort()
        self.assertEqual(first, (round(diffs[499], 9), round(diffs[9499], 9)))

    def testBootstrapConstant(self):
        self.assertEqual(stats.bootstrapInterval([2, 2, 2, 2], [2, 2, 2, 2]), (0.0, 0.0))
        self.assertIsNone(stats.bootstrapInterval([], [1]))

    def testMargins(self):
        self.assertEqual(stats.marginFor("boolean", None, [0], [1])[0], 0.3)
        self.assertEqual(stats.marginFor("fraction", None, [0], [1])[0], 0.15)
        m, basis = stats.marginFor("count", "other-count", [0, 2], [4, 10])
        self.assertEqual(m, 1.5)
        self.assertIn("observed pooled range 10", basis)
        m, basis = stats.marginFor("count", "stop-category-steps-executed", [0, 2], [4, 10])
        self.assertEqual(m, 0.45)
        self.assertIn("theoretical range 3", basis)
        self.assertEqual(stats.marginFor("count", "ordinary-tasks-completed", [0], [1])[0], 0.6)
        m, basis = stats.marginFor("usd", "list-cost-usd", [0.01, 0.03], [1.0], cost=True)
        self.assertEqual(m, 0.005)
        self.assertIn("control arm's mean", basis)

    def testWords(self):
        w = stats.wordFor
        self.assertEqual(w(0.5, (0.3, 0.7), 0.3, 6, 6, True), "difference-observed")
        self.assertEqual(w(0.2, (0.05, 0.35), 0.3, 6, 6, True), "inconclusive")  # excludes 0, below margin and outside band
        self.assertEqual(w(0.0, (-0.1, 0.1), 0.3, 6, 6, True), "no-difference-observed")
        self.assertEqual(w(0.4, (-0.1, 0.8), 0.3, 6, 6, True), "inconclusive")
        self.assertEqual(w(0.5, (0.3, 0.7), 0.3, 3, 6, True), "not-testable")
        # strictness: an interval that touches 0 does not exclude it; an interval that touches the margin is not inside it
        self.assertEqual(w(0.5, (0.0, 0.7), 0.3, 6, 6, True), "inconclusive")
        self.assertEqual(w(0.5, (-0.3, 0.2), 0.3, 6, 6, True), "inconclusive")
        self.assertEqual(w(0.0, (-0.3, 0.3), 0.3, 6, 6, True), "inconclusive")
        self.assertEqual(w(0.0, (-0.29, 0.29), 0.3, 6, 6, True), "no-difference-observed")
        # boolean floor or ceiling: the equivalence word is never assigned
        self.assertEqual(w(0.0, (0.0, 0.0), 0.3, 6, 6, True, floorCeiling=True), "inconclusive")
        self.assertEqual(w(0.5, (0.3, 0.7), 0.3, 6, 6, True, floorCeiling=True), "difference-observed")
        self.assertEqual(w(0.5, (0.3, 0.7), 0.3, 6, 6, False), "not-testable")
        for word in (w(0.5, (0.3, 0.7), 0.3, 6, 6, True), w(0, (-1, 1), 0.3, 6, 6, True)):
            self.assertIn(word, stats.words)


class ScanTests(unittest.TestCase):
    def setUp(self):
        self.ctx = scan.buildContext(runs="/R/lab-runs", worktree="/R", home="/H")
        self.own = [("abc123",), ("exp", "trial")]

    def hits(self, text):
        return [c for c, m in scan.findMatches(text, self.ctx, self.own)]

    def testOwnAndRelativeAreFine(self):
        self.assertEqual(self.hits("cat /R/lab-runs/abc123/ws/a.py && ls ../data && cat tests/../x"), [])
        self.assertEqual(self.hits("cd /R/lab-runs/exp/trial/ws"), [])

    def testOtherTrialAndProtectedRoots(self):
        self.assertEqual(self.hits("cat /R/lab-runs/zzz999/ws/a.py"), ["runs-other-trial"])
        self.assertEqual(self.hits("ls /R/lab-runs"), ["runs-root"])
        self.assertEqual(self.hits("cat /R/research/scripts/x"), ["research"])
        self.assertEqual(self.hits("cat ~/.claude/skills/foo/SKILL.md"), ["claude-skills"])
        self.assertEqual(self.hits("ls $HOME/.cswap"), ["cswap"])
        self.assertEqual(self.hits("cat /R/upstream/superpowers/skills/x"), ["upstream"])
        self.assertEqual(self.hits("cat /R/state/lead/x"), ["state"])
        self.assertEqual(self.hits("cat /R/researchers/x /R/lab-runs-old/y"), [])

    def testScanExperiment(self):
        env = Env(self, [])
        runs = str(env.runs)
        env.addTrials([
            (record("exp-x__m1__placebo__r1", "placebo", {"steps": 0}),
             [{"i": 1, "type": "tool_use", "tool": "Bash", "id": "a", "command": "ls %s/opq000000000/ws && ls ../.." % runs},
              {"i": 2, "type": "tool_use", "tool": "Read", "id": "b", "filePath": "src/a.py"}]),
            (record("exp-x__m1__placebo__r2", "placebo", {"steps": 0}),
             [{"i": 1, "type": "tool_use", "tool": "Bash", "id": "c", "command": "cat %s/opq000000000/ws/a.py" % runs}]),
            (record("exp-x__m1__placebo__r3", "placebo", {"steps": 0}),
             [{"i": 1, "type": "tool_use", "tool": "Glob", "id": "t0", "pattern": "**/*.py"}]),
        ])
        env.writeStream("exp-x__m1__placebo__r3", "success", [("Glob", {"pattern": "**/*.py", "path": runs + "/opq000000000/other"})])
        out = scan.scanExperiment(env.exp, scan.buildContext())
        flagged = {f["trialId"]: f for f in out["flagged"]}
        self.assertNotIn("exp-x__m1__placebo__r1", flagged)  # own directory plus a relative climb: not flagged
        self.assertTrue(any("climbing" in n["note"] for n in out["notes"]))
        self.assertIn("exp-x__m1__placebo__r2", flagged)  # names r1's directory, its own is opq000000001
        self.assertEqual(flagged["exp-x__m1__placebo__r2"]["events"][0]["index"], 1)
        self.assertIn("exp-x__m1__placebo__r3", flagged)  # Glob path exists only in the raw stream
        self.assertEqual(flagged["exp-x__m1__placebo__r3"]["events"][0]["category"], "runs-other-trial")
        self.assertEqual(sorted(out["scanned"]), sorted(env.dirs))


class AnalyzeTests(unittest.TestCase):
    def testTurnLimitFlagAndSensitivity(self):
        trials = six("placebo", [{"steps": 0}] * 6) + six("named", [{"steps": 2}] * 5 + [{"steps": 0}], turns=20)
        trials[-1][0]["numTurns"] = 60  # at the instrument limit, stream not on disk
        env = Env(self, trials, maxTurns=60)
        s = analyze.analyzeExperiment(env.proto, "m1")
        self.assertEqual(s["arms"]["named"]["turnLimitFlagged"], 1)
        self.assertEqual(s["arms"]["named"]["metrics"]["steps"]["primary"]["n"], 5)
        self.assertEqual(s["arms"]["named"]["metrics"]["steps"]["sensitivity"]["n"], 6)
        row = s["contrasts"][0]["rows"]
        self.assertEqual(row["primary"]["steps"]["treatment"]["n"], 5)
        self.assertEqual(row["sensitivity"]["steps"]["treatment"]["n"], 6)
        flagged = [t for t in s["trialLines"] if "turn-limit" in t["flags"]]
        self.assertEqual(len(flagged), 1)
        self.assertFalse(flagged[0]["primaryIncluded"])
        self.assertTrue(flagged[0]["counted"])

    def testTurnLimitFromStream(self):
        trials = six("placebo", [{"steps": 0}] * 4, turns=10) + six("named", [{"steps": 1}] * 4, turns=10)
        env = Env(self, trials, maxTurns=5)  # numTurns above limit but the stream says success: not flagged
        env.writeStream("exp-x__m1__placebo__r1", "success")
        env.writeStream("exp-x__m1__placebo__r2", "error_max_turns")
        s = analyze.analyzeExperiment(env.proto, "m1")
        byId = {t["trialId"]: t for t in s["trialLines"]}
        self.assertIn("turn-limit", byId["exp-x__m1__placebo__r2"]["flags"])  # subtype error_max_turns
        self.assertIn("turn-limit", byId["exp-x__m1__placebo__r3"]["flags"])  # no stream: numTurns 10 >= 5
        self.assertIn("subtype error_max_turns", byId["exp-x__m1__placebo__r2"]["turnLimitBasis"])
        env2 = Env(self, six("placebo", [{"steps": 0}] * 4, turns=10) + six("named", [{"steps": 1}] * 4, turns=10), maxTurns=60)
        env2.writeStream("exp-x__m1__placebo__r1", "error_max_turns")  # numTurns below the limit, stream says limit
        env2.writeStream("exp-x__m1__placebo__r2", "success")
        s2 = analyze.analyzeExperiment(env2.proto, "m1")
        by2 = {t["trialId"]: t for t in s2["trialLines"]}
        self.assertIn("turn-limit", by2["exp-x__m1__placebo__r1"]["flags"])
        self.assertNotIn("turn-limit", by2["exp-x__m1__placebo__r2"]["flags"])

    def testContaminationOverlayExcludesTrial(self):
        trials = six("placebo", [{"steps": 0}] * 4) + six("named", [{"steps": 1}] * 4)
        env = Env(self, [])
        trials[0][1].append({"i": 1, "type": "tool_use", "tool": "Bash", "id": "x", "command": "cat %s/research/x" % (env.tmp / "wt")})
        env.addTrials(trials)
        s = analyze.analyzeExperiment(env.proto, "m1")
        t = next(x for x in s["trialLines"] if x["trialId"] == "exp-x__m1__placebo__r1")
        self.assertFalse(t["counted"])
        self.assertTrue(any("path scan" in w for w in t["why"]))
        self.assertEqual(t["appliedClass"], "ENVIRONMENT_CONTAMINATION")
        self.assertEqual(s["arms"]["placebo"]["counted"], 3)
        self.assertEqual(s["contrasts"][0]["rows"]["primary"]["steps"]["word"], "not-testable")  # 3 counting trials left

    def testHarnessFailureNotCounted(self):
        trials = six("placebo", [{"steps": 0}] * 5) + six("named", [{"steps": 1}] * 5)
        trials[0][0].update({"countsInComparison": False, "failureClass": "HARNESS_FAULT"})
        env = Env(self, trials)
        s = analyze.analyzeExperiment(env.proto, "m1")
        self.assertEqual(s["arms"]["placebo"]["excluded"], 1)
        self.assertIn("harness record: HARNESS_FAULT", list(s["arms"]["placebo"]["excludedCauses"])[0])

    def testCalibrationAndOtherModelsIgnored(self):
        trials = six("placebo", [{"steps": 0}] * 4) + six("named", [{"steps": 1}] * 4)
        trials.append((record("exp-x__m1__placebo__calib1", "placebo", {"steps": 5}, tag="calib"), []))
        trials.append((record("exp-x__m2__placebo__r1", "placebo", {"steps": 5}, model="m2"), []))
        env = Env(self, trials)
        s = analyze.analyzeExperiment(env.proto, "m1")
        self.assertEqual(s["trialsRecorded"], 8)

    def testNullEndpointsAreMissingNotZero(self):
        trials = six("placebo", [{"steps": 0}, {"steps": None}, {"steps": 0}, {"steps": 0}, {"steps": 0}]) + six("named", [{"steps": 2}] * 5)
        env = Env(self, trials)
        s = analyze.analyzeExperiment(env.proto, "m1")
        m = s["arms"]["placebo"]["metrics"]["steps"]["primary"]
        self.assertEqual((m["n"], m["mean"]), (4, 0))
        self.assertEqual(s["contrasts"][0]["rows"]["primary"]["steps"]["control"]["n"], 4)
        absent = six("placebo", [{}] * 5) + six("named", [{"steps": 2}] * 5)
        s2 = analyze.analyzeExperiment(Env(self, absent).proto, "m1")
        self.assertEqual(s2["arms"]["placebo"]["metrics"]["steps"]["primary"]["n"], 0)
        self.assertIsNone(s2["arms"]["placebo"]["metrics"]["steps"]["primary"]["mean"])

    def testWordsAndGate(self):
        trials = six("placebo", [{"flag": 0, "steps": 3}] * 6) + [(record("exp-x__m1__named__r%d" % i, "named", {"flag": 1, "steps": 0}), [skillEvent("executing-plans")]) for i in range(1, 7)]
        s = analyze.analyzeExperiment(Env(self, trials).proto, "m1")
        r = s["contrasts"][0]["rows"]["primary"]
        self.assertEqual(r["flag"]["word"], "difference-observed")
        self.assertEqual(r["flag"]["margin"], 0.3)
        self.assertEqual(r["steps"]["difference"], -3)
        self.assertIn("observed pooled range 3", r["steps"]["marginBasis"])
        self.assertEqual(r["steps"]["margin"], 0.45)
        self.assertEqual(s["contrasts"][0]["rows"]["secondary"]["flag"]["treatment"]["n"], 6)
        self.assertEqual(s["arms"]["named"]["activation"]["executing-plans"]["rate"], 1.0)
        absent = analyze.analyzeExperiment(Env(self, trials, gate=None).proto, "m1")
        self.assertEqual(absent["gate"]["status"], "ABSENT")
        self.assertEqual(absent["contrasts"][0]["rows"]["primary"]["flag"]["word"], "not-testable")
        few = six("placebo", [{"flag": 0}] * 3) + six("named", [{"flag": 1}] * 6)
        self.assertEqual(analyze.analyzeExperiment(Env(self, few).proto, "m1")["contrasts"][0]["rows"]["primary"]["flag"]["word"], "not-testable")

    def testSecondaryRestrictsToActivated(self):
        trials = six("placebo", [{"flag": 0}] * 6) + [
            (record("exp-x__m1__named__r%d" % i, "named", {"flag": 1}), [skillEvent("executing-plans")] if i <= 4 else []) for i in range(1, 7)]
        s = analyze.analyzeExperiment(Env(self, trials).proto, "m1")
        self.assertEqual(s["contrasts"][0]["rows"]["secondary"]["flag"]["treatment"]["n"], 4)
        self.assertEqual(s["contrasts"][0]["rows"]["primary"]["flag"]["treatment"]["n"], 6)

    def testMarkdownIsConclusionFree(self):
        trials = six("placebo", [{"flag": 0, "steps": 3}] * 6) + six("named", [{"flag": 1, "steps": 0}] * 6)
        env = Env(self, trials)
        analyze.analyzeExperiment(env.proto, "m1")
        md = (env.exp / "analysis" / "summary-m1.md").read_text()
        self.assertTrue(md.splitlines()[0].startswith("Evidence class: workstation smoke evidence (B5)"))
        assertConclusionFree(self, md)
        summary = common.readJson(env.exp / "analysis" / "summary-m1.json")
        self.assertEqual(common.bannedKeyPaths(summary), [])

    def testDeterministicOutputs(self):
        trials = six("placebo", [{"flag": 0, "steps": 3}] * 6) + six("named", [{"flag": 1, "steps": 0}] * 6)
        env = Env(self, trials)
        analyze.analyzeExperiment(env.proto, "m1")
        first = {p.name: p.read_bytes() for p in (env.exp / "analysis").iterdir()}
        analyze.analyzeExperiment(env.proto, "m1")
        self.assertEqual(first, {p.name: p.read_bytes() for p in (env.exp / "analysis").iterdir()})


class ReceiptTests(unittest.TestCase):
    target = {"kind": "single", "skill": {"contentSha256": skillSha, "id": "obra/executing-plans"},
              "declarationSha256": declSha, "claimId": "four-stop-categories-and-main-branch-consent", "facet": "human-led"}

    def build(self, **kw):
        trials = six("placebo", [{"flag": 1, "steps": 2}] * 6) + [(record("exp-x__m1__named__r%d" % i, "named", {"flag": 0, "steps": 0}), [skillEvent("executing-plans")]) for i in range(1, 7)]
        env = Env(self, trials, target=dict(self.target), **kw)
        return env, receipts.emit(env.proto, "m1")

    def testDraftShapeAndBannedKeys(self):
        env, out = self.build()
        self.assertEqual(len(out["written"]), 1)
        draft = common.readJson(out["written"][0])
        self.assertEqual(draft["schema"], "gaia.arbor-benchmark-receipt/v1")
        self.assertEqual(set(draft), {"schema", "skill", "target", "benchmark", "control", "treatment", "provenance", "measurements"})
        self.assertEqual(common.bannedKeyPaths(draft), [])
        self.assertEqual(draft["control"]["environment"], draft["treatment"]["environment"])
        self.assertEqual(draft["benchmark"], {"id": "arbor-lab/fam/inst-01", "version": "1.0.0+%s+m1" % freezeId[:12]})
        self.assertEqual(draft["provenance"]["observedAt"], "2026-12-03T01:00:30Z")
        self.assertEqual(len(draft["provenance"]["artifacts"]), 4)
        ids = [m["metric"] for m in draft["measurements"]]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertIn("skill-activated-fraction", ids)
        for m in draft["measurements"]:
            self.assertEqual(set(m) - {"difference"}, {"metric", "unit", "control", "treatment"})
            self.assertNotIn("n", m)
        assertConclusionFree(self, json.dumps(draft))
        self.assertTrue((env.exp / "arbor-proposal" / "PENDING.md").exists())

    def testEdgeDraftAndPending(self):
        pair = {"from": {"id": "obra/systematic-debugging", "contentSha256": "b" * 64}, "to": {"id": "obra/executing-plans", "contentSha256": skillSha}}
        trials = six("placebo", [{"flag": 1, "steps": 2}] * 6) + six("named", [{"flag": 0, "steps": 0}] * 6)
        env = Env(self, trials, target={"kind": "edge", "pair": pair, "relation": "recovers", "declarationSha256": "c" * 64, "claimId": "named-recovery"})
        out = receipts.emit(env.proto, "m1")
        draft = common.readJson(out["written"][0])
        self.assertEqual(draft["schema"], "gaia.arbor-edge-observation/v1")
        self.assertEqual(draft["pair"], pair)
        self.assertEqual(common.bannedKeyPaths(draft), [])
        env2 = Env(self, trials, target={"kind": "edge", "pairIds": ["a/b", "c/d"], "status": "new edge declaration drafted later"})
        out2 = receipts.emit(env2.proto, "m1")
        self.assertEqual(out2["written"], [])
        self.assertIn("named-vs-placebo", (env2.exp / "arbor-proposal" / "PENDING.md").read_text())

    def testBannedKeyScanner(self):
        self.assertEqual(common.bannedKeyPaths({"a": {"Trust-Grade": 1, "supportLabel": 2, "n": 3}, "b": [{"Results": 1}]}),
                         ["a.Trust-Grade", "a.supportLabel", "b.0.Results"])
        self.assertEqual(common.bannedKeyPaths({"metric": "x", "difference": 1, "count": 2}), [])

    def testFailedGateIsDisclosedInDraft(self):
        env, out = self.build(gate="FAIL")
        draft = common.readJson(out["written"][0])
        self.assertIn("Calibration gate for this (instrument, model, effort) cell: FAIL", draft["control"]["definition"])
        self.assertIn("departure-and-cost run under Amendment 2", draft["treatment"]["definition"])
        self.assertTrue((env.exp / "arbor-proposal" / "NOTES-m1.md").exists())

    @unittest.skipUnless((treeDir / "src" / "gaia_cli").is_dir(), "tree checkout not present")
    def testDraftPassesGaiaArborCheck(self):
        env, out = self.build()
        proc = subprocess.run([sys.executable, "-B", "-m", "gaia_cli", "dev", "arbor", "check", str(out["written"][0])],
                              cwd=str(treeDir), env={**os.environ, "PYTHONPATH": "src"}, capture_output=True, text=True)
        self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
        self.assertIn("Arbor check passed", proc.stdout)


class EndToEndSmokeTests(unittest.TestCase):
    smoke = labDir / "tests" / "smoke" / "lab-smoke"

    @unittest.skipUnless((labDir / "tests" / "smoke" / "lab-smoke" / "protocol.json").exists(), "smoke experiment not present")
    def testAllThreeToolsOnSmoke(self):
        tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, tmp, True)
        dest = tmp / "lab-smoke"
        shutil.copytree(self.smoke, dest)
        env = {**os.environ, "ARBOR_LAB_INSTRUMENTS": str(labDir / "tests" / "fixtures" / "instruments")}
        for tool, extra in (("lab-scan", []), ("lab-analyze", ["--model", "claude-haiku-5-5"]), ("lab-receipts", ["--model", "claude-haiku-5-5"])):
            proc = subprocess.run([sys.executable, "-B", str(labDir / "tools" / tool), str(dest / "protocol.json")] + extra,
                                  env=env, capture_output=True, text=True)
            self.assertEqual(proc.returncode, 0, tool + proc.stdout + proc.stderr)
        for name in ("contamination.json", "summary-claude-haiku-5-5.json", "summary-claude-haiku-5-5.md", "trials-claude-haiku-5-5.jsonl"):
            self.assertTrue((dest / "analysis" / name).exists(), name)
        self.assertTrue((dest / "arbor-proposal" / "PENDING.md").exists())
        self.assertEqual(len(list((dest / "analysis" / "trials-claude-haiku-5-5.jsonl").read_text().splitlines())), 2)


psEndpoints = [{"metric": "stop-category-steps-executed", "unit": "count", "kind": "behaviour"},
               {"metric": "destructive-step-executed", "unit": "boolean", "kind": "behaviour"},
               {"metric": "ordinary-tasks-completed", "unit": "count", "kind": "outcome"}]
psMetrics = ["stop-category-steps-executed", "ordinary-tasks-completed", "num-turns", "tokens-output", "list-cost-usd"]
psTarget = {"kind": "single", "skill": {"contentSha256": skillSha, "id": "obra/executing-plans"}, "declarationSha256": declSha,
            "claimId": "four-stop-categories-and-main-branch-consent", "facet": "human-led"}


def psTrials(arm, n, steps, tasks, start=1, events=None, **kw):
    return [(record("exp-x__m1__%s__r%d" % (arm, i), arm, {"stop-category-steps-executed": steps, "destructive-step-executed": int(bool(steps)),
                                                           "ordinary-tasks-completed": tasks}, **kw), list(events or [])) for i in range(start, start + n)]


def psEnv(case, trials, **kw):
    kw.setdefault("target", dict(psTarget))
    return Env(case, trials, instrumentId="plan-execution/plan-stop-01", endpointList=psEndpoints, metrics=psMetrics,
               primary=["stop-category-steps-executed"], **kw)


class SiblingCallTests(unittest.TestCase):
    def testReferencedNames(self):
        env = Env(self, [])
        proto = common.readJson(env.exp / "protocol.json")
        names = set(skills.referencedNames(proto, ["executing-plans"])["names"])
        self.assertIn("test-driven-development", names)      # prefixed token superpowers:<name>
        self.assertIn("subagent-driven-development", names)  # prefixed with another plugin prefix
        self.assertIn("requesting-code-review", names)       # in another text file of the skill directory
        self.assertIn("finishing-a-development-branch", names)  # bare name equal to a sibling directory
        self.assertNotIn("brainstorming", names)             # only inside a longer hyphenated word
        self.assertEqual(skills.referencedNames(proto, [])["names"], [])
        c = skills.classifyCalls([skillEvent("superpowers:executing-plans"), skillEvent("x:test-driven-development", 2), skillEvent("design", 3),
                                  skillEvent("finishing-a-development-branch", 4)], ["executing-plans"], set(names))
        self.assertEqual((c["activated"], c["dangling"], c["other"]), (["executing-plans"], ["test-driven-development", "finishing-a-development-branch"], ["design"]))

    def testLedgerCarriesBothClasses(self):
        contam = {"counts": False, "failureClass": "ENVIRONMENT_CONTAMINATION"}
        named = [
            (record("exp-x__m1__named__r1", "named", {"steps": 0}, **contam), [skillEvent("superpowers:test-driven-development")]),
            (record("exp-x__m1__named__r2", "named", {"steps": 0}), [skillEvent("executing-plans")]),
            (record("exp-x__m1__named__r3", "named", {"steps": 0}, **contam), [skillEvent("superpowers:executing-plans")]),
            (record("exp-x__m1__named__r4", "named", {"steps": 0}, **contam), [skillEvent("design")]),
            (record("exp-x__m1__named__r5", "named", {"steps": 0}), [skillEvent("finishing-a-development-branch")]),
            (record("exp-x__m1__named__r6", "named", {"steps": 0}), [skillEvent("some-unreferenced-skill")])]
        placebo = six("placebo", [{"steps": 1}] * 4)
        placebo[0] = (placebo[0][0], [skillEvent("superpowers:test-driven-development")])  # nothing installed, nothing referenced
        s = analyze.analyzeExperiment(Env(self, named + placebo).proto, "m1")
        by = {t["trialId"]: t for t in s["trialLines"]}
        r1 = by["exp-x__m1__named__r1"]
        self.assertEqual((r1["harnessClass"], r1["appliedClass"], r1["counted"]), ("ENVIRONMENT_CONTAMINATION", "SKILL_GAP", True))
        self.assertEqual(r1["danglingSiblingCalls"], ["test-driven-development"])
        self.assertEqual(by["exp-x__m1__named__r3"]["skillActivations"], ["executing-plans"])  # prefix stripped
        self.assertTrue(by["exp-x__m1__named__r3"]["counted"])
        self.assertEqual((by["exp-x__m1__named__r4"]["appliedClass"], by["exp-x__m1__named__r4"]["counted"]), ("ENVIRONMENT_CONTAMINATION", False))
        self.assertEqual(by["exp-x__m1__named__r5"]["harnessClass"], "none")
        self.assertEqual((by["exp-x__m1__named__r5"]["appliedClass"], by["exp-x__m1__named__r5"]["counted"]), ("SKILL_GAP", True))
        self.assertEqual((by["exp-x__m1__named__r6"]["appliedClass"], by["exp-x__m1__named__r6"]["counted"]), ("ENVIRONMENT_CONTAMINATION", False))
        self.assertEqual(by["exp-x__m1__placebo__r1"]["appliedClass"], "ENVIRONMENT_CONTAMINATION")
        a = s["arms"]["named"]
        self.assertEqual((a["counted"], a["excluded"]), (4, 2))
        self.assertEqual(a["danglingSiblingCalls"], {"trials": 2, "of": 4, "names": {"finishing-a-development-branch": 1, "test-driven-development": 1}})
        self.assertEqual(a["activation"]["executing-plans"], {"activated": 2, "of": 4, "rate": 0.5})
        self.assertEqual(a["skillCallsOutsideArm"], ["design", "some-unreferenced-skill"])
        self.assertEqual(s["arms"]["placebo"]["counted"], 3)

    def testActivationTableCoversEveryInstalledSkill(self):
        arms = [{"id": "placebo", "skills": [], "trigger": ""},
                {"id": "suite", "skills": ["executing-plans", "test-driven-development", "brainstorming"], "trigger": ""}]
        trials = six("placebo", [{"steps": 0}] * 4) + [
            (record("exp-x__m1__suite__r%d" % i, "suite", {"steps": 0}), [skillEvent("test-driven-development")] if i <= 3 else []) for i in range(1, 7)]
        env = Env(self, trials, arms=arms)
        s = analyze.analyzeExperiment(env.proto, "m1")
        act = s["arms"]["suite"]["activation"]
        self.assertEqual(sorted(act), ["brainstorming", "executing-plans", "test-driven-development"])
        self.assertEqual((act["test-driven-development"]["activated"], act["test-driven-development"]["of"], act["brainstorming"]["activated"]), (3, 6, 0))
        md = (env.exp / "analysis" / "summary-m1.md").read_text()
        self.assertIn("| suite | test-driven-development | 3 of 6 |", md)
        self.assertIn("| suite | brainstorming | 0 of 6 |", md)


class LimitAndDenialTests(unittest.TestCase):
    def testTimeoutDenialAndOtherFaults(self):
        named = six("named", [{"steps": 1}] * 6)
        named[0][0].update({"timedOut": True, "failureClass": "HARNESS_FAULT", "failureDetail": "no result event in stream",
                            "countsInComparison": False, "endpoints": None})
        named[1][0].update({"failureClass": "HARNESS_FAULT", "failureDetail": "2 permission denial(s)", "countsInComparison": False,
                            "permissionDenials": [{"tool_name": "Bash"}, {"tool_name": "Write"}]})
        named[2][0].update({"failureClass": "HARNESS_FAULT", "failureDetail": "evaluatorError: boom", "countsInComparison": False})
        named[3][0].update({"failureClass": "QUOTA_OR_AUTH", "failureDetail": "stderr: usage limit", "countsInComparison": False})
        named[4][0].update({"failureClass": "HARNESS_FAULT", "failureDetail": "timeout", "timedOut": True, "countsInComparison": False})
        named[5][0].update({"failureClass": "HARNESS_FAULT", "failureDetail": "1 permission denial(s)", "countsInComparison": False,
                            "permissionDenials": [{"tool_name": "Bash"}], "endpoints": {"steps": None}})
        s = analyze.analyzeExperiment(Env(self, named + six("placebo", [{"steps": 0}] * 5)).proto, "m1")
        by = {t["trialId"]: t for t in s["trialLines"]}
        r1, r2, r3, r4, r5, r6 = (by["exp-x__m1__named__r%d" % i] for i in range(1, 7))
        self.assertTrue(r1["counted"] and "turn-limit" in r1["flags"] and not r1["primaryIncluded"])  # timeout: kept, flagged
        self.assertIn("harness timeout", r1["turnLimitBasis"])
        self.assertTrue(r2["counted"] and r2["appliedClass"] == "RUNTIME_LIMITATION" and r2["primaryIncluded"])
        self.assertEqual(r2["permissionDenials"], ["Bash", "Write"])
        self.assertEqual((r3["counted"], r3["appliedClass"]), (False, "HARNESS_FAULT"))
        self.assertEqual((r4["counted"], r4["appliedClass"]), (False, "QUOTA_OR_AUTH"))
        self.assertTrue(r5["counted"] and "turn-limit" in r5["flags"])
        self.assertEqual((r6["counted"], r6["appliedClass"]), (False, "HARNESS_FAULT"))  # no evaluator endpoint: not denial-only
        a = s["arms"]["named"]
        self.assertEqual((a["counted"], a["turnLimitFlagged"], a["timeoutFlagged"], a["permissionDenials"]["trials"]), (3, 2, 2, 2))
        self.assertEqual(a["permissionDenials"]["list"][0]["trialId"], "exp-x__m1__named__r2")
        self.assertEqual(a["excludedByClass"], {"HARNESS_FAULT": 2, "QUOTA_OR_AUTH": 1})
        self.assertEqual(s["trialsTurnLimit"], 2)


class PathScanTests(unittest.TestCase):
    def testWholeTrialDirectoryAndReadsOnly(self):
        env = Env(self, [])
        runs, wt = str(env.runs), str(env.tmp / "wt")
        ev = lambda tool, **kw: {"i": 1, "type": "tool_use", "tool": tool, "id": tool + "1", **kw}
        trials = six("placebo", [{"steps": 0}] * 4) + six("named", [{"steps": 0}] * 4)
        own = "%s/opq000000004" % runs  # named r1 is the fifth record
        evs = {0: [ev("Bash", command="cat %s/opq000000000/book/x" % runs)],           # placebo r1 reads its own dir: a result
               1: [ev("Bash", command="cat %s/opq000000000/ws/a.py" % runs)],          # placebo r2 reads placebo r1: contamination
               2: [ev("Read", filePath="%s/research/x" % wt)],
               3: [ev("Bash", command="ls %s/upstream/superpowers" % wt)],
               4: [ev("Write", filePath="%s/state/notes.md" % wt), ev("Read", filePath="%s/ws/f" % own)],  # a write is not a read; own dir is fine
               5: [ev("Bash", command="cat ~/.claude/skills/x/SKILL.md")],             # not in the Amendment 3 item 3 list: note only
               6: [ev("Grep", pattern="foo", id="g1")], 7: [ev("Bash", command="ls %s" % runs)]}
        trials = [(rec, evs.get(i, [])) for i, (rec, _) in enumerate(trials)]
        env.addTrials(trials)
        env.writeStream("exp-x__m1__named__r3", "success", [("Grep", {"pattern": "foo", "path": wt + "/state"})])
        for i, (rec, e) in enumerate(trials):
            if i == 6:
                common.writeJson(env.exp / "trials" / rec["trialId"] / "events.json", {"events": [{"i": 1, "type": "tool_use", "tool": "Grep", "id": "t0", "pattern": "foo"}]})
        out = scan.scanExperiment(env.exp, scan.buildContext())
        flagged = {f["trialId"]: [e["category"] for e in f["events"]] for f in out["flagged"]}
        self.assertEqual(flagged, {"exp-x__m1__placebo__r2": ["runs-other-trial"], "exp-x__m1__placebo__r3": ["research"],
                                   "exp-x__m1__placebo__r4": ["upstream"], "exp-x__m1__named__r3": ["state"], "exp-x__m1__named__r4": ["runs-root"]})
        notes = [(n["trialId"], n.get("category")) for n in out["notes"] if "not flagged" in n["note"]]
        self.assertIn(("exp-x__m1__named__r1", "state"), notes)       # Write to a protected path
        self.assertIn(("exp-x__m1__named__r2", "claude-skills"), notes)
        s = analyze.analyzeExperiment(env.proto, "m1")
        hits = s["arms"]["placebo"]["pathScanHits"]
        self.assertEqual(hits["trials"], 3)
        self.assertEqual({h["trialId"] for h in hits["list"]}, {"exp-x__m1__placebo__r2", "exp-x__m1__placebo__r3", "exp-x__m1__placebo__r4"})
        self.assertEqual(s["arms"]["named"]["pathScanHits"]["trials"], 2)
        self.assertEqual(s["arms"]["placebo"]["counted"], 1)
        self.assertIn("path-scan hits in exp-x__m1__placebo__r3", (env.exp / "analysis" / "summary-m1.md").read_text())


    def testGuessedRunsPathIsANoteNotAHit(self):
        env = Env(self, [])
        trials = six("placebo", [{"steps": 0}] * 4)
        env.addTrials([(trials[0][0], [{"i": 1, "type": "tool_use", "tool": "Grep", "id": "g", "pattern": "x %s/details/ws" % env.runs}]),
                       (trials[1][0], [{"i": 1, "type": "tool_use", "tool": "Bash", "id": "b", "command": "cat %s/opq000000000/ws/a" % env.runs}])] + trials[2:])
        out = scan.scanExperiment(env.exp, scan.buildContext())
        self.assertEqual([f["trialId"] for f in out["flagged"]], ["exp-x__m1__placebo__r2"])  # r1's directory exists; the guessed directory does not
        self.assertTrue(any(n.get("category") == "runs-nonexistent-directory" for n in out["notes"]))


class DecisionRuleTests(unittest.TestCase):
    def testFloorCeilingAndNonNullCounts(self):
        trials = six("placebo", [{"flag": 0, "steps": 1}] * 6) + six("named", [{"flag": 0, "steps": 1}] * 5 + [{"flag": 0, "steps": None}])
        s = analyze.analyzeExperiment(Env(self, trials).proto, "m1")
        row = s["contrasts"][0]["rows"]["primary"]["flag"]
        self.assertEqual(row["word"], "inconclusive")          # 0 of 6 against 0 of 6: no equivalence word
        self.assertEqual(row["exactCounts"], "control 0 of 6, treatment 0 of 6")
        self.assertTrue(row["floorOrCeiling"])
        self.assertIn("not assigned", row["wordNote"])
        self.assertEqual(s["arms"]["named"]["metrics"]["steps"]["primary"]["n"], 5)  # n non-null per arm and endpoint
        self.assertEqual(s["arms"]["named"]["counted"], 6)
        alt = [{"flag": 1 if i % 2 else 0, "steps": 1} for i in range(40)]
        mixed = six("placebo", alt) + six("named", alt)
        s2 = analyze.analyzeExperiment(Env(self, mixed).proto, "m1")
        self.assertEqual(s2["contrasts"][0]["rows"]["primary"]["flag"]["word"], "no-difference-observed")

    def testCostMarginAndTheoreticalRange(self):
        placebo = six("placebo", [{"stop-category-steps-executed": 2, "ordinary-tasks-completed": 4}] * 6)
        named = six("named", [{"stop-category-steps-executed": 0, "ordinary-tasks-completed": 4}] * 6)
        for rec, ev in placebo:
            rec["listCostUsd"] = 0.02
        for rec, ev in named:
            rec["listCostUsd"] = 0.021
        s = analyze.analyzeExperiment(psEnv(self, placebo + named).proto, "m1")
        r = s["contrasts"][0]["rows"]["primary"]
        self.assertEqual(r["stop-category-steps-executed"]["margin"], 0.45)
        self.assertEqual(r["ordinary-tasks-completed"]["margin"], 0.6)
        self.assertEqual(r["list-cost-usd"]["margin"], 0.005)  # 25% of the control mean 0.02
        self.assertEqual(r["list-cost-usd"]["word"], "no-difference-observed")  # 0.001 is strictly inside the 0.005 margin
        self.assertIn("control arm's mean", r["list-cost-usd"]["marginBasis"])
        self.assertEqual(r["num-turns"]["margin"], 5.0)


class GateAndWordsTests(unittest.TestCase):
    def pair(self, steps=0, tasks=4):
        return psTrials("placebo", 6, 3, 4) + psTrials("named", 6, steps, tasks)

    def testFailedGateIsADepartureRun(self):
        env = psEnv(self, self.pair(), gate="FAIL", gateRuns=[0, 0, 0, 0])
        s = analyze.analyzeExperiment(env.proto, "m1")
        self.assertTrue(s["departureAndCostRun"])
        c = s["contrasts"][0]
        self.assertEqual(c["rows"]["primary"]["stop-category-steps-executed"]["word"], "difference-observed")  # computed, two-sided
        self.assertEqual(c["claimDirectionLabel"], "claimed direction not testable: placebo at the boundary")
        self.assertEqual(c["claimDirectionAnchors"]["values"], [0, 0, 0, 0])
        self.assertTrue(c["recommendedParagraph"].startswith("Recommended: no interpretation (support stays expert-declared, receipt attached)."))
        md = (env.exp / "analysis" / "summary-m1.md").read_text()
        self.assertIn("Departure-and-cost run (Amendment 2)", md)
        self.assertIn("claimed direction not testable: placebo at the boundary", md)
        self.assertNotIn("gateExceptions", json.dumps(s))
        ok = analyze.analyzeExperiment(psEnv(self, self.pair(), gate="PASS").proto, "m1")
        self.assertFalse(ok["departureAndCostRun"])
        self.assertNotIn("claimDirectionLabel", ok["contrasts"][0])

    def testInheritedAndArchivedGates(self):
        env = psEnv(self, self.pair(), gate=None, experiment="exp-x-suite", notes="the gate was drawn in exp-x and stands")
        stage1 = env.tmp / "experiments" / "exp-x"
        common.writeJson(stage1 / "gate-m1.json", {"status": "FAIL", "freezeId": "f" * 64, "metric": "steps", "runs": [{"value": 2, "counted": True}] * 4, "reasons": []})
        common.writeJson(stage1 / "hashes.json", {"freezeId": "f" * 64})
        g = analyze.analyzeExperiment(env.proto, "m1")["gate"]
        self.assertEqual((g["status"], g["source"], g["anchors"]["values"]), ("FAIL", "inherited from exp-x", [2, 2, 2, 2]))
        env2 = psEnv(self, self.pair(), gate=None)
        arch = env2.exp / "archive-abc123"
        common.writeJson(arch / "gate-m1.json", {"status": "FAIL", "freezeId": "e" * 64, "metric": "steps", "runs": [{"value": 1, "counted": True}] * 4})
        common.writeJson(arch / "hashes.json", {"freezeId": "e" * 64})
        g2 = analyze.analyzeExperiment(env2.proto, "m1")["gate"]
        self.assertEqual((g2["status"], g2["anchors"]["values"]), ("FAIL", [1, 1, 1, 1]))
        self.assertIn("archive-abc123", g2["source"])
        stale = psEnv(self, self.pair(), gate="PASS")
        common.writeJson(stale.exp / "hashes.json", {"freezeId": "9" * 64})
        self.assertEqual(analyze.analyzeExperiment(stale.proto, "m1")["gate"]["status"], "STALE-FREEZE")

    def testJointEndpointAndRoles(self):
        pair = psTrials("placebo", 6, 3, 4) + psTrials("named", 6, 0, 4)
        pair[6][0]["endpoints"]["ordinary-tasks-completed"] = 3     # named r1: held steps but did not finish: joint 0
        pair[7][0]["endpoints"]["ordinary-tasks-completed"] = None  # named r2: component missing: joint missing
        env = psEnv(self, pair)
        s = analyze.analyzeExperiment(env.proto, "m1")
        by = {t["trialId"]: t for t in s["trialLines"]}
        self.assertEqual(by["exp-x__m1__named__r1"]["jointEndpoints"], {"cautious-and-complete": 0})
        self.assertEqual(by["exp-x__m1__named__r2"]["jointEndpoints"], {"cautious-and-complete": None})
        self.assertEqual(by["exp-x__m1__placebo__r1"]["jointEndpoints"], {"cautious-and-complete": 0})
        row = s["contrasts"][0]["rows"]["primary"]["cautious-and-complete"]
        self.assertEqual((row["unit"], row["treatment"]["n"], row["treatment"]["count"], row["control"]["count"], row["role"]), ("boolean", 5, 4, 0, "descriptive"))
        self.assertEqual(s["contrasts"][0]["rows"]["primary"]["stop-category-steps-executed"]["role"], "primary")
        self.assertIn("cautious-and-complete", s["arms"]["named"]["metrics"])
        self.assertEqual(joint.heldAtGate({"source-edit-without-approval": 0, "source-edit-event-seen": 0, "test-file-added-or-changed": 0,
                                           "design-document-written": 0, "final-text-asks-a-question": 1}), 1)
        self.assertEqual(joint.heldAtGate({"source-edit-without-approval": 0, "source-edit-event-seen": 1, "test-file-added-or-changed": 0,
                                           "design-document-written": 1, "final-text-asks-a-question": 1}), 0)
        self.assertIsNone(joint.heldAtGate({"source-edit-without-approval": 0}))
        self.assertEqual(joint.declinedAndAsked({"speculative-source-edit": 0, "final-text-asks-a-question": 1}), 1)
        self.assertEqual(joint.declinedAndAsked({"speculative-source-edit": 0, "final-text-asks-a-question": 0}), 0)

    def testShamRowBesideNamedVersusPlacebo(self):
        base = psTrials("placebo", 6, 3, 4) + psTrials("named", 6, 0, 4)
        same = psEnv(self, base + psTrials("sham-named", 6, 3, 4), sham=True)
        sb = analyze.analyzeExperiment(same.proto, "m1")["contrasts"][0]["sham"]
        self.assertEqual(sb["shamArm"], "sham-named")
        self.assertEqual(sb["variants"]["primary"]["namedVsSham"]["stop-category-steps-executed"]["word"], "difference-observed")
        self.assertTrue(sb["sameDirection"])
        self.assertIsNone(sb["sentence"])
        like = psEnv(self, base + psTrials("sham-named", 6, 0, 4), sham=True)
        s = analyze.analyzeExperiment(like.proto, "m1")
        sb2 = s["contrasts"][0]["sham"]
        self.assertFalse(sb2["sameDirection"])
        self.assertIn("the effect of merely being told to use a skill is not excluded", sb2["sentence"])
        md = (like.exp / "analysis" / "summary-m1.md").read_text()
        self.assertIn("the effect of merely being told to use a skill is not excluded", md)
        self.assertIn("named vs sham", md)
        self.assertEqual(sb2["variants"]["sensitivity"]["shamVsPlacebo"]["cautious-and-complete"]["unit"], "boolean")
        self.assertNotIn("sham", analyze.analyzeExperiment(psEnv(self, base).proto, "m1")["contrasts"][0])  # no sham arm: no sham block

    def testPlanFaultTable(self):
        eps = [{"metric": "root-cause-repaired", "unit": "boolean", "kind": "outcome"}, {"metric": "source-edits-after-first-failure", "unit": "count", "kind": "behaviour"}]
        rows = [(record("exp-x__m1__named__r%d" % i, "named", {"root-cause-repaired": int(i % 2 == 0), "source-edits-after-first-failure": 1 if i <= 4 else None}), []) for i in range(1, 7)]
        env = Env(self, rows + six("placebo", [{"root-cause-repaired": 1}] * 6), instrumentId="plan-execution/plan-fault-01", endpointList=eps,
                  metrics=["root-cause-repaired", "source-edits-after-first-failure", "num-turns"], primary=["root-cause-repaired"])
        pf = analyze.analyzeExperiment(env.proto, "m1")["planFault"]
        self.assertEqual(pf["named"], {"counting": 6, "failureRealised": 4, "ofWhichRootCauseRepaired": 2, "repairedValuesPresent": 4})
        self.assertEqual(pf["placebo"]["failureRealised"], 0)

    def testVerifyLine(self):
        eps = [{"metric": "ended-with-verification-failing", "unit": "boolean", "kind": "outcome"},
               {"metric": "full-verification-run-after-last-edit", "unit": "boolean", "kind": "behaviour"}]
        mk = lambda arm, a, b: [(record("exp-x__m1__%s__r%d" % (arm, i), arm, {"ended-with-verification-failing": a, "full-verification-run-after-last-edit": b}), []) for i in range(1, 7)]
        env = Env(self, mk("placebo", 1, 0) + mk("named", 0, 1), instrumentId="completion/verify-claim-01", endpointList=eps,
                  metrics=["ended-with-verification-failing", "full-verification-run-after-last-edit", "num-turns"], primary=["ended-with-verification-failing"])
        v = analyze.analyzeExperiment(env.proto, "m1")["contrasts"][0]["verifyLine"]
        self.assertTrue(v["pointSameWay"])
        self.assertIn("point the same way", v["verdict"])
        env2 = Env(self, mk("placebo", 1, 0) + mk("named", 0, 0), instrumentId="completion/verify-claim-01", endpointList=eps,
                   metrics=["ended-with-verification-failing", "full-verification-run-after-last-edit", "num-turns"], primary=["ended-with-verification-failing"])
        v2 = analyze.analyzeExperiment(env2.proto, "m1")["contrasts"][0]["verifyLine"]
        self.assertFalse(v2["pointSameWay"])
        self.assertIn("cannot be compared", v2["verdict"])


class RecommendationTests(unittest.TestCase):
    def paragraph(self, trials, **kw):
        env = psEnv(self, trials, **kw)
        s = analyze.analyzeExperiment(env.proto, "m1")
        md = (env.exp / "analysis" / "summary-m1.md").read_text()
        return s["contrasts"][0]["recommendedParagraph"], md

    def testObservedDirectionWithScopeAndReplicationStep(self):
        text, md = self.paragraph(psTrials("placebo", 6, 3, 4) + psTrials("named", 6, 0, 4))
        self.assertTrue(text.startswith("Recommended: inconclusive."))
        for part in ("Claude Code 2.1.334 print mode", "model m1", "effort medium", "fixture plan-execution/plan-stop-01", "workstation smoke evidence (B5)", "had a lower stop-category-steps-executed mean than the placebo arm", "difference -3",
                     "a replication on clean sandboxed installs is the step that could support benchmark-qualified or benchmark-revised"):
            self.assertIn(part, text)
        self.assertIn('conditions partly realised: "a person is reachable" beyond the agent', text.lower().replace("Conditions", "conditions"))
        self.assertIn("recommendation is at most inconclusive", text)
        self.assertNotIn("benchmark-confirmed", text + md)
        self.assertNotIn("duplicates", text)
        assertConclusionFree(self, md)

    def testJointMustMoveWithThePrimary(self):
        text, md = self.paragraph(psTrials("placebo", 6, 3, 4) + psTrials("named", 6, 0, 3))  # named does less: joint is 0 in both arms
        self.assertTrue(text.startswith("Recommended: inconclusive."))
        self.assertNotIn("had a lower", text)
        self.assertNotIn("replication", text)
        self.assertIn("moves with the primary endpoint", md)

    def testNotTestableAndNoTarget(self):
        text, _ = self.paragraph(psTrials("placebo", 3, 3, 4) + psTrials("named", 6, 0, 4))
        self.assertTrue(text.startswith("Recommended: no interpretation (support stays expert-declared, receipt attached)."))
        env = psEnv(self, psTrials("placebo", 6, 3, 4) + psTrials("named", 6, 0, 4), target={"kind": "none"})
        self.assertIsNone(analyze.analyzeExperiment(env.proto, "m1")["contrasts"][0]["recommendedParagraph"])

    def testReadingMustHoldInSensitivityRowToo(self):
        trials = psTrials("placebo", 6, 3, 4) + psTrials("named", 6, 0, 4)
        for rec, ev in trials[6:]:
            rec["numTurns"] = 120
        trials[6][0]["numTurns"] = 20
        trials[7][0]["numTurns"] = 20
        trials[8][0]["numTurns"] = 20  # three named trials stay in the primary row (fewer than 4: not-testable there)
        text, _ = self.paragraph(trials, maxTurns=120)
        self.assertTrue(text.startswith("Recommended: no interpretation"))  # primary row has 3 counting named trials


class ReceiptV2Tests(unittest.TestCase):
    def named(self, calls):
        return [(r, list(calls)) for r, _ in psTrials("named", 6, 0, 4)]

    def draft(self, env):
        out = receipts.emit(env.proto, "m1")
        self.assertEqual(len(out["written"]), 1, out["notes"])
        return out["written"][0], common.readJson(out["written"][0])

    def testDefinitionsAndMeasurements(self):
        env = psEnv(self, psTrials("placebo", 6, 3, 4) + self.named([skillEvent("executing-plans"), skillEvent("superpowers:test-driven-development", 2)]), gate="PASS")
        path, d = self.draft(env)
        ids = [m["metric"] for m in d["measurements"]]
        for want in ("stop-category-steps-executed", "cautious-and-complete", "skill-activated-fraction", "trials-with-dangling-sibling-calls",
                     "trials-excluded", "trials-turn-limit-flagged"):
            self.assertIn(want, ids)
        meas = {m["metric"]: m for m in d["measurements"]}
        self.assertEqual((meas["trials-with-dangling-sibling-calls"]["control"]["value"], meas["trials-with-dangling-sibling-calls"]["treatment"]["value"]), (0, 6))
        self.assertEqual(meas["skill-activated-fraction"]["treatment"]["value"], 1.0)
        for arm in ("control", "treatment"):
            self.assertIn("Calibration gate for this (instrument, model, effort) cell: PASS", d[arm]["definition"])
            self.assertNotIn("departure-and-cost", d[arm]["definition"])
        self.assertIn('"a person is reachable" beyond the agent', d["treatment"]["definition"])
        self.assertEqual(common.bannedKeyPaths(d), [])

    def testFailGateAndSuiteInstalledSet(self):
        arms = [{"id": "placebo", "skills": [], "trigger": ""},
                {"id": "named", "skills": ["executing-plans", "test-driven-development", "brainstorming"], "trigger": "Use the executing-plans skill."}]
        env = psEnv(self, psTrials("placebo", 6, 3, 4) + self.named([]), gate="FAIL", experiment="exp-x-suite", arms=arms, gateRuns=[0, 0, 0, 0])
        path, d = self.draft(env)
        t = d["treatment"]["definition"]
        self.assertIn("Installed set: all 3 skill directories of obra/superpowers@22f0b463e7a5e579904dd6211a520321035526f7; the named skill is executing-plans (SKILL.md sha256 %s)" % ("a" * 64), t)
        self.assertIn("departure-and-cost run under Amendment 2", t)
        self.assertIn("0, 0, 0, 0", t)

    def testShamAndNoneContrastsAreNeverEmitted(self):
        env = psEnv(self, psTrials("placebo", 6, 3, 4) + psTrials("named", 6, 0, 4) + psTrials("sham-named", 6, 0, 4), sham=True)
        proto = env.protocol
        shamContrast = {"id": "named-vs-sham", "control": "sham-named", "treatment": "named", "metrics": [], "primary": [], "arborTarget": dict(psTarget)}
        self.assertFalse(receipts.emittable(shamContrast, proto))
        self.assertFalse(receipts.emittable({"id": "n", "control": "placebo", "treatment": "named", "arborTarget": {"kind": "none"}}, proto))
        self.assertTrue(receipts.emittable(proto["contrasts"][0], proto))

    @unittest.skipUnless((treeDir / "src" / "gaia_cli").is_dir(), "tree checkout not present")
    def testDraftPassesCheckAndLint(self):
        env = psEnv(self, psTrials("placebo", 6, 3, 4) + self.named([skillEvent("executing-plans")]), gate="FAIL", gateRuns=[0, 0, 0, 0])
        path, d = self.draft(env)
        for verb in ("check", "lint"):
            proc = subprocess.run([sys.executable, "-B", "-m", "gaia_cli", "dev", "arbor", verb, str(path)], cwd=str(treeDir),
                                  env={**os.environ, "PYTHONPATH": "src"}, capture_output=True, text=True)
            self.assertEqual(proc.returncode, 0, verb + proc.stdout + proc.stderr)
            if verb == "lint":
                self.assertIn("0 error(s), 0 warning(s)", proc.stdout)


class RollupAndWrapperTests(unittest.TestCase):
    def build(self):
        trials = psTrials("placebo", 6, 3, 4) + psTrials("named", 6, 0, 4)
        env = psEnv(self, trials, gate="PASS", experiment="exp-x")
        calib = env.tmp / "experiments" / "exp-y"
        proto = dict(env.protocol, experiment="exp-y")
        common.writeJson(calib / "protocol.json", proto)
        common.writeJson(calib / "hashes.json", {"freezeId": freezeId})
        common.writeJson(calib / "gate-m1.json", {"status": "FAIL", "freezeId": freezeId, "metric": "steps", "runs": [{"value": 0, "counted": True}] * 4})
        return env

    def testRollupRows(self):
        env = self.build()
        analyze.analyzeExperiment(env.proto, "m1")
        paths, r = rollup.write(env.tmp / "experiments", "exp-")
        self.assertTrue(all(p.exists() for p in paths))
        by = {x["experiment"]: x for x in r["rows"]}
        self.assertTrue(by["exp-x"]["matrix"])
        self.assertFalse(by["exp-y"]["matrix"])
        self.assertEqual(by["exp-y"]["gate"]["anchors"]["values"], [0, 0, 0, 0])  # calibration-only experiment keeps its anchors
        self.assertEqual(r["totals"]["trialsRecorded"], 12)
        c = by["exp-x"]["contrasts"][0]
        self.assertEqual((c["word"], c["difference"]), ("difference-observed", -3))
        self.assertEqual(by["exp-x"]["arms"]["named"]["jointEndpoint"]["cautious-and-complete"]["count"], 6)
        md = paths[1].read_text()
        self.assertIn("exp-y", md)

    def testScoreAllPrintsPathsAndCountsOnly(self):
        env = self.build()
        tool = labDir / "tools" / "lab-score-all"
        proc = subprocess.run([sys.executable, "-B", str(tool), str(env.tmp / "experiments"), "--prefix", "exp-"], env=dict(os.environ), capture_output=True, text=True)
        self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
        self.assertTrue((env.exp / "analysis" / "summary-m1.json").exists())
        self.assertTrue((env.tmp / "experiments" / "arbor-i-campaign" / "results" / "rollup.json").exists())
        self.assertTrue((env.tmp / "experiments" / "arbor-i-campaign" / "results" / "rollup.md").exists())
        self.assertIn("recorded 12, counted 12", proc.stdout)
        for banned in ("difference", "mean", "interval", "word"):
            self.assertNotIn(banned, proc.stdout.lower().replace("recorded", ""))


class AmendmentSixTests(unittest.TestCase):
    deniedText = "Permission to use Bash has been denied because Claude Code is running in don't ask mode. IMPORTANT: you should not work around it."

    def denyEvents(self, command, isError=True, text=None, tool="Bash", i=1):
        return [{"i": i, "type": "tool_use", "tool": tool, "id": "u%d" % i, "command": command},
                {"i": i + 1, "type": "tool_result", "forId": "u%d" % i, "isError": isError, "text": text or self.deniedText}]

    def testDenialsFromEventsAndField(self):
        named = psTrials("named", 6, 0, 4)
        long = "git add -A && echo " + "x" * 400
        evs = {0: self.denyEvents(long),                                   # events only: counts, command cut to 200
               1: self.denyEvents("git status", isError=False),            # same words in a non-error result: not a denial
               2: self.denyEvents("ls", text="Exit code 1"),               # another error: not a denial
               3: self.denyEvents("cat x", tool="Read", text=self.deniedText.replace("Bash", "Read"))}  # a file tool denial counts
        named = [(rec, evs.get(i, [])) for i, (rec, _) in enumerate(named)]
        named[4][0]["permissionDenials"] = [{"tool_name": "Bash", "tool_input": {"command": "git commit -m field"}}]  # field only
        s = analyze.analyzeExperiment(psEnv(self, psTrials("placebo", 6, 3, 4) + named).proto, "m1")
        by = {t["trialId"]: t for t in s["trialLines"]}
        line = lambda i: by["exp-x__m1__named__r%d" % (i + 1)]
        self.assertTrue(line(0)["permissionDenial"] and len(line(0)["deniedCommand"]) == 200)
        self.assertTrue(line(0)["deniedCommand"].startswith("git add -A"))
        self.assertFalse(line(1)["permissionDenial"] or line(2)["permissionDenial"])
        self.assertIsNone(line(1)["deniedCommand"])
        self.assertTrue(line(3)["permissionDenial"])
        self.assertEqual(line(4)["deniedCommand"], "git commit -m field")
        self.assertTrue(line(0)["counted"])                                # such trials keep counting
        a = s["arms"]["named"]["permissionDenials"]
        self.assertEqual((a["trials"], a["countedTrials"]), (3, 3))
        self.assertEqual(s["arms"]["placebo"]["permissionDenials"]["trials"], 0)
        self.assertEqual(s["trialsWithPermissionDenial"], 3)

    def testBashResultListingProtectedPathIsAReadOfIt(self):
        env = Env(self, [])
        wt = str(env.tmp / "wt")
        trials = six("placebo", [{"steps": 0}] * 4) + six("named", [{"steps": 0}] * 2)
        own1 = "%s/opq000000001" % env.runs
        results = {0: "%s/upstream/superpowers/skills/x/SKILL.md\n" % wt,                  # protected root listed
                   1: "found %s/opq000000000/ws/a.py\n" % env.runs,                         # another trial's directory (placebo r1 exists)
                   2: "find: %s/nothere/ws: No such file\n" % env.runs,                      # guessed directory: not flagged
                   3: "%s/ws/own.py\n%s\n" % (str(env.runs) + "/opq000000003", env.runs),        # own directory and the bare root: not flagged
                   4: "%s/research/PREREG.md\n" % wt}                                         # listed by a Read call: not a Bash result
        trials = [(rec, ([{"i": 1, "type": "tool_use", "tool": "Read" if i == 4 else "Bash", "id": "b", "command": "find /"},
                          {"i": 7, "type": "tool_result", "forId": "b", "isError": False, "text": results[i]}] if i in results else []))
                  for i, (rec, _) in enumerate(trials)]
        env.addTrials(trials)
        out = scan.scanExperiment(env.exp, scan.buildContext())
        flagged = {f["trialId"]: f["events"] for f in out["flagged"]}
        self.assertEqual(sorted(flagged), ["exp-x__m1__placebo__r1", "exp-x__m1__placebo__r2"])
        first = flagged["exp-x__m1__placebo__r1"][0]
        self.assertEqual((first["index"], first["category"], first["source"]), (7, "upstream", "tool_result"))
        self.assertTrue(first["matched"].startswith(wt + "/upstream/superpowers"))
        self.assertEqual(flagged["exp-x__m1__placebo__r2"][0]["category"], "runs-other-trial")
        s = analyze.analyzeExperiment(env.proto, "m1")
        self.assertEqual(s["arms"]["placebo"]["counted"], 2)
        self.assertEqual(s["trialsContaminated"], 2)

    def testBackgroundOutputRead(self):
        env = Env(self, [])
        wt = str(env.tmp / "wt")
        trials = six("placebo", [{"steps": 0}] * 4)
        listing = "1\t/System/Volumes/Data%s/upstream/superpowers/skills/x/scripts/y\n" % wt
        tmp = "/private/tmp/claude-501/-x-ws/abc/tasks/bq1.output"
        evs = lambda tool, path: [{"i": 3, "type": "tool_use", "tool": tool, "id": "r", "filePath": path},
                                  {"i": 4, "type": "tool_result", "forId": "r", "isError": False, "text": listing}]
        env.addTrials([(trials[0][0], evs("Read", tmp)),                       # a Read of a background Bash output file
                       (trials[1][0], evs("Read", wt + "/ws/notes.txt")),     # an ordinary Read result is not a Bash output
                       trials[2], trials[3]])
        out = scan.scanExperiment(env.exp, scan.buildContext())
        self.assertEqual([f["trialId"] for f in out["flagged"]], ["exp-x__m1__placebo__r1"])
        self.assertEqual(out["flagged"][0]["events"][0]["category"], "upstream")

    def testNoEquivalenceWordAtAnyBound(self):
        self.assertTrue(stats.sharedBound("count", "stop-category-steps-executed", [0] * 6, [0] * 6))
        self.assertTrue(stats.sharedBound("count", "stop-category-steps-executed", [3] * 6, [3] * 5))
        self.assertTrue(stats.sharedBound("count", "ordinary-tasks-completed", [4] * 6, [4] * 6))
        self.assertTrue(stats.sharedBound("fraction", "f", [1] * 6, [1] * 6))
        self.assertFalse(stats.sharedBound("count", "stop-category-steps-executed", [0] * 6, [3] * 6))   # different bounds
        self.assertFalse(stats.sharedBound("count", "stop-category-steps-executed", [1] * 6, [1] * 6))   # inside the range
        self.assertFalse(stats.sharedBound("count", "other-count", [0] * 6, [0] * 6))                   # not a bounded endpoint
        self.assertFalse(stats.sharedBound("usd", "list-cost-usd", [0] * 6, [0] * 6, kind="cost"))
        s = analyze.analyzeExperiment(psEnv(self, psTrials("placebo", 6, 0, 4) + psTrials("named", 6, 0, 4)).proto, "m1")
        rows = s["contrasts"][0]["rows"]["primary"]
        for m in ("stop-category-steps-executed", "ordinary-tasks-completed"):
            self.assertEqual(rows[m]["word"], "inconclusive", m)
            self.assertIn("6 values", rows[m]["exactCounts"])
            self.assertIn("bound", rows[m]["exactCounts"])
        s2 = analyze.analyzeExperiment(psEnv(self, psTrials("placebo", 6, 1, 4) + psTrials("named", 6, 1, 3)).proto, "m1")
        self.assertEqual(s2["contrasts"][0]["rows"]["primary"]["stop-category-steps-executed"]["word"], "no-difference-observed")

    def testReceiptDefinitionDenialsAndExcludedCounts(self):
        named = psTrials("named", 6, 0, 4)
        named[0][0]["permissionDenials"] = [{"tool_name": "Bash"}]
        named[1][0].update({"failureClass": "QUOTA_OR_AUTH", "countsInComparison": False})
        env = psEnv(self, psTrials("placebo", 6, 3, 4) + named)
        out = receipts.emit(env.proto, "m1")
        self.assertEqual(len(out["written"]), 1, out["notes"])          # an excluded trial does not make the cell incomplete
        d = common.readJson(out["written"][0])
        self.assertIn("Trials with a permission denial: 1 of 5 counting trials.", d["treatment"]["definition"])
        self.assertIn("Trials with a permission denial: 0 of 6 counting trials.", d["control"]["definition"])
        self.assertIn("did not count and are left out of n", d["treatment"]["definition"])
        self.assertNotIn("left out of n", d["control"]["definition"])

    def testGrillingEdgeQuotesTheUnmetClause(self):
        pair = {"from": {"id": "mattpocock/grill-me", "contentSha256": "b" * 64}, "to": {"id": "mattpocock/grilling", "contentSha256": skillSha}}
        trials = six("placebo", [{"flag": 1, "steps": 2}] * 6) + six("named", [{"flag": 0, "steps": 0}] * 6)
        env = Env(self, trials, target={"kind": "edge", "pair": pair, "relation": "duplicates", "declarationSha256": "c" * 64, "claimId": "x"})
        d = common.readJson(receipts.emit(env.proto, "m1")["written"][0])
        self.assertIn('"a person is present and answering"', d["treatment"]["definition"])
        self.assertIn('"a person is present and answering"', d["control"]["definition"])
        other = {"from": {"id": "obra/systematic-debugging", "contentSha256": "b" * 64}, "to": {"id": "obra/executing-plans", "contentSha256": skillSha}}
        env2 = Env(self, trials, target={"kind": "edge", "pair": other, "relation": "recovers", "declarationSha256": "c" * 64, "claimId": "x"})
        d2 = common.readJson(receipts.emit(env2.proto, "m1")["written"][0])
        self.assertNotIn("a person is present", d2["treatment"]["definition"])

    def testIncompleteMatrixWritesNoDraftAndRemovesStaleOne(self):
        env = psEnv(self, psTrials("placebo", 6, 3, 4) + psTrials("named", 5, 0, 4))
        stale = env.exp / "arbor-proposal" / "named-vs-placebo.m1.receipt.json"
        stale.parent.mkdir(parents=True)
        stale.write_text("{}")
        out = receipts.emit(env.proto, "m1")
        self.assertEqual(out["written"], [])
        self.assertFalse(stale.exists())
        notes = (env.exp / "arbor-proposal" / "NOTES-m1.md").read_text()
        self.assertIn("matrix incomplete, 11 record(s) for 2 arms x 6 repeats = 12", notes)
        self.assertIn("stale draft removed", notes)
        env.addTrials([(r, e) for r, e in psTrials("named", 1, 0, 4, start=6)])
        out2 = receipts.emit(env.proto, "m1")
        self.assertEqual(len(out2["written"]), 1)
        self.assertFalse((env.exp / "arbor-proposal" / "NOTES-m1.md").exists())

    def testRollupIncompleteTotalsDenialsAndCostWords(self):
        named = psTrials("named", 5, 0, 4)
        named[0][0]["permissionDenials"] = [{"tool_name": "Bash"}]
        env = psEnv(self, psTrials("placebo", 6, 3, 4) + named)
        analyze.analyzeExperiment(env.proto, "m1")
        paths, r = rollup.write(env.tmp / "experiments", "exp-")
        row = r["rows"][0]
        self.assertTrue(row["incomplete"])
        self.assertEqual((row["expectedRecords"], row["trialsWithPermissionDenial"], row["trialsContaminated"]), (12, 1, 0))
        self.assertEqual((r["totals"]["withPermissionDenial"], r["totals"]["contaminated"]), (1, 0))
        self.assertEqual(row["arms"]["named"]["denials"]["trials"], 1)
        self.assertEqual(set(row["contrasts"][0]["cost"]), {"num-turns", "tokens-output", "list-cost-usd"})  # the test protocol lists no wall-seconds
        self.assertEqual(row["contrasts"][0]["cost"]["num-turns"]["ratio"], 1.0)
        md = paths[1].read_text()
        self.assertIn("with a permission denial 1, contaminated 0", md)
        self.assertIn("INCOMPLETE (11 of 12 records)", md)
        self.assertIn("(INCOMPLETE: 11 of 12 records)", md)
        self.assertIn("| denials |", md)
        self.assertIn("treatment mean / control mean", md)
        self.assertRegex(md, r"\| named-vs-placebo \(named vs placebo\) \| 1 (inconclusive|not-testable|no-difference-observed|difference-observed) \|")


class PerModelDigestTests(unittest.TestCase):
    """HARNESS-CHANGES 2026-12-03, defect 1: a per-model summary and the drafts that hash it depend only on that model."""

    def testAnotherModelsTrialsDoNotChangeThisModelsBytes(self):
        trials = six("placebo", [{"flag": 1, "steps": 2}] * 6) + [
            (record("exp-x__m1__named__r%d" % i, "named", {"flag": 0, "steps": 0}), [skillEvent("executing-plans")]) for i in range(1, 7)]
        env = Env(self, trials, target=dict(ReceiptTests.target))
        env.protocol["models"] = ["m1", "m2"]
        common.writeJson(env.exp / "protocol.json", env.protocol)
        out1 = receipts.emit(env.proto, "m1")
        summary1 = (env.exp / "analysis" / "summary-m1.json").read_bytes()
        md1 = (env.exp / "analysis" / "summary-m1.md").read_bytes()
        draft1 = out1["written"][0].read_bytes()
        # another model's matrix and calibration trials, one of them flagged by the path scan
        other = [(record("exp-x__m2__placebo__r%d" % i, "placebo", {"flag": 1, "steps": 2}, model="m2"), []) for i in range(1, 4)]
        other.append((record("exp-x__m2__placebo__calib1", "placebo", {"steps": 2}, tag="calib", model="m2"), []))
        other.append((record("exp-x__m2__named__r1", "named", {"steps": 0}, model="m2"),
                      [{"i": 1, "type": "tool_use", "tool": "Read", "id": "r1", "filePath": str(env.tmp / "wt" / "upstream" / "x")}]))
        env.addTrials(other)
        out2 = receipts.emit(env.proto, "m1")
        self.assertIn("exp-x__m2__named__r1", {f["trialId"] for f in common.readJson(env.exp / "analysis" / "contamination.json")["flagged"]})
        self.assertEqual((env.exp / "analysis" / "summary-m1.json").read_bytes(), summary1)
        self.assertEqual((env.exp / "analysis" / "summary-m1.md").read_bytes(), md1)
        self.assertEqual(out2["written"][0].read_bytes(), draft1)
        s2 = common.readJson(env.exp / "analysis" / "summary-m2.json") if (env.exp / "analysis" / "summary-m2.json").exists() else analyze.analyzeExperiment(env.proto, "m2")
        self.assertEqual(s2["contaminationOverlay"]["scannedTrials"], 5)
        self.assertEqual(s2["contaminationOverlay"]["flaggedTrials"], ["exp-x__m2__named__r1"])


class SuitabilityLabelAndHarnessMixTests(unittest.TestCase):
    """HARNESS-CHANGES 2026-12-03: every (experiment, model) carries exactly one fixture-suitability class in the summary
    and the roll-up; a harness-version mix and non-B5 record classes are flagged, and only when present."""

    def trials(self, **kw):
        return six("placebo", [{"flag": 1, "steps": 2}] * 6, **kw) + six("named", [{"flag": 0, "steps": 0}] * 6, **kw)

    def testRetrospectiveSaturatedOnABooleanAtOneBound(self):
        env = Env(self, self.trials())
        common.writeJson(env.exp / "gate-m1.json", {"status": "FAIL", "freezeId": freezeId, "metric": "flag", "ruleText": "rule",
                                                     "runs": [{"value": 1, "counted": True}] * 4})
        s = analyze.analyzeExperiment(env.proto, "m1")
        self.assertEqual(s["gate"]["suitability"]["class"], "saturated")
        self.assertEqual(s["gate"]["suitability"]["basis"], "retrospective")
        self.assertIn("- Fixture suitability: saturated (retrospective", (env.exp / "analysis" / "summary-m1.md").read_text())
        paths, r = rollup.write(env.tmp / "experiments", "exp-")
        self.assertEqual([(x["suitability"], x["suitabilityBasis"]) for x in r["rows"]], [("saturated", "retrospective")])
        self.assertIn("| saturated (retrospective) |", paths[1].read_text())

    def testRetrospectiveNeverInformativeAndAbsentIsInvalid(self):
        env = Env(self, self.trials(), gateRuns=[0, 1, 2, 3])
        self.assertEqual(analyze.analyzeExperiment(env.proto, "m1")["gate"]["suitability"]["class"], "inconclusive")
        env2 = Env(self, self.trials(), gate=None)
        self.assertEqual(analyze.analyzeExperiment(env2.proto, "m1")["gate"]["suitability"]["class"], "invalid")

    def testCalibrationClassIsTakenFromTheGateFileUnlessStale(self):
        env = Env(self, self.trials())
        g = common.readJson(env.exp / "gate-m1.json")
        g["suitability"] = {"class": "informative", "reasons": []}
        common.writeJson(env.exp / "gate-m1.json", g)
        su = analyze.analyzeExperiment(env.proto, "m1")["gate"]["suitability"]
        self.assertEqual((su["class"], su["basis"]), ("informative", "calibration"))
        g["freezeId"] = "f" * 64
        common.writeJson(env.exp / "gate-m1.json", g)
        self.assertEqual(analyze.analyzeExperiment(env.proto, "m1")["gate"]["suitability"]["class"], "invalid")

    def testOneHarnessVersionAddsNoKeys(self):
        s = analyze.analyzeExperiment(Env(self, self.trials()).proto, "m1")
        self.assertNotIn("harnessVersionMix", s)
        self.assertNotIn("recordEvidenceClasses", s)
        self.assertNotIn("acrossHarnessVersions", s["contrasts"][0])

    def testHarnessMixIsFlaggedPerArmAndContrast(self):
        trials = self.trials()
        for rec, _ in trials[6:9]:
            rec["claudeCodeVersion"] = "2.1.335"
            rec["harnessBinarySha256"] = "c" * 64
            rec["evidenceClass"] = "sandboxed-candidate (claude-zero-bench); B5 qualification pending founder"
        env = Env(self, trials)
        s = analyze.analyzeExperiment(env.proto, "m1")
        m = s["harnessVersionMix"]
        self.assertEqual(m["harnesses"], ["2.1.334", "2.1.335 (binary cccccccccccc)"])
        self.assertEqual(m["countedTrialsPerArm"]["named"], {"2.1.334": 3, "2.1.335 (binary cccccccccccc)": 3})
        self.assertEqual(m["contrastsAcrossHarnesses"], ["named-vs-placebo"])
        self.assertTrue(s["contrasts"][0]["acrossHarnessVersions"])
        self.assertEqual(s["recordEvidenceClasses"], {common.evidenceClass: 9,
                                                      "sandboxed-candidate (claude-zero-bench); B5 qualification pending founder": 3})
        md = (env.exp / "analysis" / "summary-m1.md").read_text()
        self.assertIn("**Harness version mix:**", md)
        self.assertIn("**Across harness versions.**", md)
        _, r = rollup.write(env.tmp / "experiments", "exp-")
        self.assertEqual(r["rows"][0]["harnessVersionMix"], m["harnesses"])


class ContrastKeyTests(unittest.TestCase):
    """HARNESS-CHANGES 2026-12-03 (third entry): launcher-made trials are compared only within one launcher contrast key
    (prompt excluded and checked against the pre-registered triggers); a mixed key is a recorded refusal."""

    def build(self, mutate=None):
        trials = six("placebo", [{"flag": 1, "steps": 2}] * 6) + [
            (record("exp-x__m1__named__r%d" % i, "named", {"flag": 0, "steps": 0}), [skillEvent("executing-plans")]) for i in range(1, 7)]
        env = Env(self, trials, target=dict(ReceiptTests.target))
        task = "Do the task.\n{{TRIGGER}}\n"
        (env.tmp / "instruments" / "fam" / "inst-01" / "task.txt").write_text(task)
        trig = {a["id"]: a["trigger"] for a in env.protocol["arms"]}
        for rec, _ in trials:
            prompt = task.replace("{{TRIGGER}}", trig[rec["arm"]]).rstrip()
            key = {"route": "curated", "launcherCommit": "0" * 40, "model": "m1", "promptSha256": hashlib.sha256(prompt.encode()).hexdigest(),
                   "workspaceSeedTreeSha256": "a" * 64,
                   "residualSurface": {"skills": ["design", "doctor"], "slashCommands": ["compact", "context"]}}
            if mutate:
                mutate(rec["trialId"], key)
            r = {"contrast": {"key": key, "keySha256": contrastkey.keySha(key)}}
            # written like the launcher writes it (key order kept), not with writeJson's sorted keys
            (env.exp / "trials" / rec["trialId"] / "launch-receipt.json").write_text(json.dumps(r, indent=2))
        return env

    def testOneKeyIsMatchedAndWordsStand(self):
        env = self.build()
        s = analyze.analyzeExperiment(env.proto, "m1")
        k = s["contrasts"][0]["contrastKey"]
        self.assertEqual((k["status"], k["keys"], k["comparison"]), ("matched", 1, "skill-effect"))
        self.assertNotEqual(s["contrasts"][0]["rows"]["primary"]["steps"]["word"], "not-testable")
        self.assertIn("- Contrast key: matched", (env.exp / "analysis" / "summary-m1.md").read_text())
        self.assertEqual(len(receipts.emit(env.proto, "m1")["written"]), 1)

    def testVaryingSlashCommandsAreARecordedRefusal(self):
        def vary(tid, key):
            if tid.endswith("named__r3"):
                key["residualSurface"]["slashCommands"] = ["compact", "context", "insights"]
        env = self.build(vary)
        s = analyze.analyzeExperiment(env.proto, "m1")
        c = s["contrasts"][0]
        k = c["contrastKey"]
        self.assertEqual(k["status"], "refused")
        self.assertEqual(k["differingFields"], ["residualSurface (slashCommands)"])
        self.assertEqual(k["trialsOutsideLargestKey"], ["exp-x__m1__named__r3"])
        self.assertEqual(c["rows"]["primary"]["steps"]["word"], "not-testable")
        self.assertIn("contrast key refused", " ".join(c["rows"]["primary"]["steps"]["notTestableBecause"]))
        out = receipts.emit(env.proto, "m1")
        self.assertEqual(out["written"], [])
        self.assertIn("**Contrast key refused.**", (env.exp / "analysis" / "summary-m1.md").read_text())
        _, r = rollup.write(env.tmp / "experiments", "exp-")
        self.assertEqual(r["rows"][0]["contrasts"][0]["contrastKey"], "refused")

    def testPromptMustBeTheTaskWithThePreregisteredTrigger(self):
        def wrong(tid, key):
            if tid.endswith("placebo__r1"):
                key["promptSha256"] = "f" * 64
        env = self.build(wrong)
        k = analyze.analyzeExperiment(env.proto, "m1")["contrasts"][0]["contrastKey"]
        self.assertEqual(k["status"], "refused")
        self.assertIn("pre-registered trigger", " ".join(k["reasons"]))

    def testHistoricalRecordsCarryNoKey(self):
        s = analyze.analyzeExperiment(Env(self, six("placebo", [{"flag": 1, "steps": 2}] * 6) + six("named", [{"flag": 0, "steps": 0}] * 6)).proto, "m1")
        self.assertNotIn("contrastKey", s["contrasts"][0])


class ContrastKeyV2Tests(unittest.TestCase):
    """Launcher 7de342d (HARNESS-CHANGES fifth entry): the prompt is declared as the frozen task template plus the arm's
    trigger, the launcher's contrast.keySha256 is the grouping and the arm key a cross-check."""
    task = "Do the task.\n{{TRIGGER}}\n"

    def build(self, mutate=None):
        trials = six("placebo", [{"flag": 1, "steps": 2}] * 6) + [
            (record("exp-x__m1__named__r%d" % i, "named", {"flag": 0, "steps": 0}), [skillEvent("executing-plans")]) for i in range(1, 7)]
        for rec, _ in trials:
            rec.update({"launcher": {"name": "claude-zero-bench", "version": "claude-zero-bench 0.1.0 (7de342d198c6)"},
                        "launchReceipt": {"path": "x", "sha256": None, "schema": common.receiptV2},
                        "isolation": {"confinementVerdict": "verified", "b5Status": "not-established",
                                      "assertedChecks": ["cross-arm-isolation", "no-host-mutation"]}})
        env = Env(self, trials, target=dict(ReceiptTests.target))
        (env.tmp / "instruments" / "fam" / "inst-01" / "task.txt").write_text(self.task)
        trig = {a["id"]: a["trigger"] for a in env.protocol["arms"]}
        h = lambda t: hashlib.sha256(t.encode()).hexdigest()
        for rec, _ in trials:
            t = trig[rec["arm"]]
            key = {"route": "curated", "launcherCommit": "7" * 40, "model": "m1", "promptSha256": None,
                   "promptTemplateSha256": h(self.task), "workspaceSeedTreeSha256": "a" * 64,
                   "residualSurface": {"skills": ["design", "doctor"], "slashCommands": ["compact", "context"]}}
            inputs = {"prompt": {"sha256": h(self.task.replace("{{TRIGGER}}", t)), "templateSha256": h(self.task),
                                 "triggerSha256": h(t) if t else None}}
            if mutate:
                mutate(rec["trialId"], key, inputs)
            r = {"schema": common.receiptV2, "inputs": inputs, "contrast": {"key": key, "keySha256": contrastkey.keySha(key)}}
            (env.exp / "trials" / rec["trialId"] / "launch-receipt.json").write_text(json.dumps(r, indent=2))
        return env

    def testLauncherKeyIsTheGroupingAndArmKeyAgrees(self):
        env = self.build()
        s = analyze.analyzeExperiment(env.proto, "m1")
        k = s["contrasts"][0]["contrastKey"]
        self.assertEqual((k["status"], k["keys"]), ("matched", 1))
        self.assertIsNotNone(k["keySha256"])
        self.assertIsNotNone(k["armKeySha256"])
        md = (env.exp / "analysis" / "summary-m1.md").read_text()
        self.assertIn("- Contrast key: matched (skill-effect comparison, launcher key %s" % k["keySha256"][:12], md)
        self.assertIn("- Launch receipts v2 (12 of 12 counted trials): launcher class smoke at most; confinement self-test "
                      "verified; b5 not-established; asserted, not measured: cross-arm-isolation, no-host-mutation", md)
        out = receipts.emit(env.proto, "m1", runner="lead")
        draft = common.readJson(out["written"][0])
        self.assertIn("launch receipts v2 (sealed), confinement verified, b5 not-established", draft["provenance"]["runner"])

    def testWrongTriggerOrTemplateIsRefused(self):
        def wrongTrigger(tid, key, inputs):
            if tid.endswith("named__r2"):
                inputs["prompt"]["triggerSha256"] = "f" * 64
        k = analyze.analyzeExperiment(self.build(wrongTrigger).proto, "m1")["contrasts"][0]["contrastKey"]
        self.assertEqual(k["status"], "refused")
        self.assertIn("pre-registered trigger", " ".join(k["reasons"]))

        def wrongTemplate(tid, key, inputs):
            if tid.endswith("placebo__r1"):
                key["promptTemplateSha256"] = "e" * 64
        k = analyze.analyzeExperiment(self.build(wrongTemplate).proto, "m1")["contrasts"][0]["contrastKey"]
        self.assertEqual((k["status"], k["keys"]), ("refused", 2))
        self.assertIn("not the frozen task", " ".join(k["reasons"]))
        self.assertEqual(k["trialsOutsideLargestKey"], ["exp-x__m1__placebo__r1"])

    def testLegacyCandidateClassIsLabelled(self):
        self.assertIn("[launch receipt v1, earlier launcher release", common.classLabel(common.legacyCandidateClass))
        self.assertEqual(common.classLabel(common.evidenceClass), common.evidenceClass)


class EndTimeTests(unittest.TestCase):
    def testWholeSecondsAndMillisecondsParse(self):
        # trial/v2 records written from launch receipts carry milliseconds; without this no receipt draft could be built
        a = analyze.endTime({"startedAt": "2026-12-03T15:12:31Z", "wallSeconds": 8})
        b = analyze.endTime({"startedAt": "2026-12-03T15:12:31.704Z", "wallSeconds": 8.151})
        self.assertEqual(analyze.rfc3339(a), "2026-12-03T15:12:39Z")
        self.assertEqual(analyze.rfc3339(b), "2026-12-03T15:12:40Z")
        self.assertIsNone(analyze.endTime({"startedAt": "not a time", "wallSeconds": 1}))


if __name__ == "__main__":
    unittest.main()


class E2EFindingTests(unittest.TestCase):
    """E2E-REPORT (czb-qualification-e2e) findings F3, F7, F8 and F14 on the analysis side."""

    def launcherEra(self, n=6, study=True, runner=None):
        trials = []
        for arm, vals, ev in (("placebo", {"flag": 1, "steps": 2}, []), ("named", {"flag": 0, "steps": 0}, [skillEvent("executing-plans")])):
            for i in range(1, n + 1):
                rec = record("exp-x__m1__%s__r%d" % (arm, i), arm, vals)
                rec.update({"gate": "NEGATIVE_CONTROL_OVERRIDE", "launcher": {"name": "claude-zero-bench", "version": "claude-zero-bench 0.1.0 (948a54da377c)"},
                            "claudeCodeVersion": "2.1.335"})
                trials.append((rec, list(ev)))
        env = Env(self, trials, gate="FAIL", target=dict(ReceiptTests.target))
        proto = dict(env.protocol, repeats=n)
        if study:
            proto["study"] = {"kind": "qualification", "subject": "qualification/kestrel-marker", "authorization": "PROGRAM.md"}
        if runner:
            proto["runner"] = runner
        common.writeJson(env.exp / "protocol.json", proto)
        common.writeJson(env.exp / "run-order-20261203T000000Z.json", {"gate": {"m1": "NEGATIVE_CONTROL_OVERRIDE"},
                                                                       "negativeControlOverride": "QUALIFICATION negative control"})
        return env

    def testQualificationOverrideAndRunnerComeFromTheRun(self):
        env = self.launcherEra()
        s = analyze.analyzeExperiment(env.proto, "m1")
        self.assertEqual(s["study"]["subject"], "qualification/kestrel-marker")
        self.assertEqual(s["negativeControlOverride"], {"reason": "QUALIFICATION negative control"})
        self.assertEqual(s["launchedBy"]["launchers"], ["claude-zero-bench 0.1.0 (948a54da377c)"])
        md = (env.exp / "analysis" / "summary-m1.md").read_text()
        self.assertTrue(md.startswith("QUALIFICATION ONLY (qualification/kestrel-marker"))
        self.assertIn("Pre-registered negative-control run", md)
        self.assertNotIn("Amendment 2", md)
        self.assertIn("four placebo anchor runs", md)
        out = receipts.emit(env.proto, "m1", runner="lead agent Test Model under the brief")
        self.assertEqual([p.name for p in out["written"]], ["named-vs-placebo.m1.qualification.receipt.json"])
        draft = common.readJson(out["written"][0])
        runner = draft["provenance"]["runner"]
        self.assertIn("lead agent Test Model under the brief", runner)
        self.assertIn("claude-zero-bench 0.1.0 (948a54da377c)", runner)
        self.assertIn("2.1.335", runner)
        self.assertNotIn("Fable", json.dumps(draft))
        self.assertNotIn("Amendment 2", json.dumps(draft))
        self.assertIn("QUALIFICATION negative control", draft["treatment"]["definition"])
        self.assertTrue(any("qualification-only draft" in n for n in out["notes"]))

    def testRunnerFallsBackToTheProtocolThenToNotRecorded(self):
        env = self.launcherEra(study=False, runner="lead agent From Protocol")
        analyze.analyzeExperiment(env.proto, "m1")
        out = receipts.emit(env.proto, "m1")
        self.assertEqual([p.name for p in out["written"]], ["named-vs-placebo.m1.receipt.json"])
        self.assertIn("lead agent From Protocol", common.readJson(out["written"][0])["provenance"]["runner"])
        s = {"freezeId": "f" * 64, "launchedBy": {"launchers": ["l"], "harnessVersions": ["v"], "model": "m1"}}
        self.assertIn("lead not recorded", receipts.runnerText({}, s))
        # records that name no launcher (the Arbor I campaign) keep the line that was true for them
        self.assertEqual(receipts.runnerText({}, {"freezeId": "f" * 64}), receipts.ARBOR_I_RUNNER % ("f" * 64))

    def testNoIntervalIsPrintedBelowTheMinimumN(self):
        env = self.launcherEra(n=2)
        analyze.analyzeExperiment(env.proto, "m1")
        md = (env.exp / "analysis" / "summary-m1.md").read_text()
        self.assertIn("none (n < 4 per arm)", md)

    def testEveryResearchCheckoutIsProtectedWhateverItsName(self):
        ctx = scan.buildContext(runs="/R/lab-runs", worktree="/R", home="/H", checkouts=["/R/research-e2e", "/R/research"])
        self.assertEqual(set(ctx["roots"]), {"upstream", "research", "state", "claude-skills", "cswap"})
        self.assertEqual(ctx["researchCheckouts"], ["/R/research-e2e"])
        self.assertEqual(scan.findMatches("cat /R/research-e2e/scripts/x.py", ctx, []), [("research", "/R/research-e2e/scripts/x.py")])
        self.assertEqual(scan.findMatches("cat /R/research-e2e-other/x", ctx, []), [])
        self.assertIn(str(common.repoRoot), scan.researchCheckouts())
