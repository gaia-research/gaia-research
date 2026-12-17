import json
import os
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from unittest import mock  # noqa: E402
from lab import bench, classify, events, freeze, gate, hashing, paths, preflight, protocol, record, runner, schemacheck, suitability, trial  # noqa: E402

HERE = Path(__file__).resolve().parent
STREAM = HERE / "fixtures" / "stream-sample.jsonl"
WS = "/tmp/arbor-ws-x"


class EventsTest(unittest.TestCase):
    def setUp(self):
        self.stream = events.readStream(STREAM)
        self.ev = events.normalize(self.stream, "the task", WS)

    def test_init_and_summary(self):
        self.assertEqual(self.ev["init"], {"model": "claude-haiku-5-5", "skills": ["sk-a", "design"],
                                           "tools": ["Bash", "Skill", "Write"], "claudeCodeVersion": "2.1.334"})
        self.assertEqual(self.ev["skillActivations"], ["sk-a"])
        self.assertEqual(self.ev["numTurns"], 4)
        self.assertFalse(self.ev["isError"])
        self.assertEqual(self.ev["finalText"], "All done.")

    def test_event_order_and_fields(self):
        types = [e["type"] for e in self.ev["events"]]
        self.assertEqual(types, ["user_turn", "text", "tool_use", "tool_result", "tool_use", "tool_result",
                                 "tool_use", "tool_use", "text", "turn_end"])
        self.assertEqual([e["i"] for e in self.ev["events"]], list(range(10)))
        skill = self.ev["events"][2]
        self.assertEqual((skill["tool"], skill["skill"], skill["id"]), ("Skill", "sk-a", "t1"))
        self.assertEqual(self.ev["events"][4]["command"], "python3 -m unittest")
        self.assertEqual(self.ev["events"][6]["filePath"], "src/x.py")      # inside the workspace: relative
        self.assertEqual(self.ev["events"][7]["filePath"], "/elsewhere/y.py")  # outside: absolute
        self.assertTrue(self.ev["events"][5]["isError"])
        self.assertEqual(len(self.ev["events"][5]["text"]), 4000)
        self.assertEqual(self.ev["events"][3]["forId"], "t1")
        self.assertEqual(self.ev["events"][-1]["stopReason"], "end_turn")

    def test_no_banned_keys(self):
        self.assertEqual(paths.bannedKeysIn(self.ev), [])

    def test_missing_result_event(self):
        ev = events.normalize([e for e in self.stream if e.get("type") != "result"], "p", WS)
        self.assertTrue(ev["isError"])
        self.assertIsNone(ev["numTurns"])


class HashingTest(unittest.TestCase):
    def mk(self, files):
        d = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, d)
        for rel, data in files.items():
            (d / rel).parent.mkdir(parents=True, exist_ok=True)
            (d / rel).write_bytes(data)
        return d

    def test_deterministic_and_order_independent(self):
        a = self.mk({"a.txt": b"1", "sub/b.txt": b"2"})
        b = self.mk({"sub/b.txt": b"2", "a.txt": b"1"})
        self.assertEqual(hashing.sha256Dir(a), hashing.sha256Dir(b))

    def test_content_path_and_mode_change_hash(self):
        base = hashing.sha256Dir(self.mk({"a.txt": b"1"}))
        self.assertNotEqual(base, hashing.sha256Dir(self.mk({"a.txt": b"2"})))
        self.assertNotEqual(base, hashing.sha256Dir(self.mk({"b.txt": b"1"})))
        x = self.mk({"a.txt": b"1"})
        os.chmod(x / "a.txt", 0o755)
        self.assertNotEqual(base, hashing.sha256Dir(x))

    def test_boundary_ambiguity(self):
        self.assertNotEqual(hashing.sha256Dir(self.mk({"ab": b"c"})), hashing.sha256Dir(self.mk({"a": b"bc"})))

    def test_pycache_ignored(self):
        a = self.mk({"a.py": b"1"})
        h = hashing.sha256Dir(a)
        (a / "__pycache__").mkdir()
        (a / "__pycache__" / "a.pyc").write_bytes(b"zz")
        self.assertEqual(h, hashing.sha256Dir(a))


class GateTest(unittest.TestCase):
    def runs(self, vals, counted=True):
        return [{"trialId": f"t{i}", "value": v, "counted": counted, "failureClass": None} for i, v in enumerate(vals)]

    def test_count_with_value(self):
        rule = {"type": "count-with-value", "value": 1, "min": 2, "max": 3}
        self.assertEqual(gate.evaluate(rule, self.runs([1, 1, 0, 0]), 4)[0], "PASS")
        self.assertEqual(gate.evaluate(rule, self.runs([1, 0, 0, 0]), 4)[0], "FAIL")
        self.assertEqual(gate.evaluate(rule, self.runs([1, 1, 1, 1]), 4)[0], "FAIL")

    def test_mean_in_band(self):
        rule = {"type": "mean-in-band", "lo": 0.25, "hi": 0.75}
        self.assertEqual(gate.evaluate(rule, self.runs([0, 1, 0, 1]), 4)[0], "PASS")
        self.assertEqual(gate.evaluate(rule, self.runs([0, 0, 0, 0]), 4)[0], "FAIL")
        self.assertEqual(gate.evaluate(rule, self.runs([1, 1, 1, 1]), 4)[0], "FAIL")

    def test_null_and_excluded_runs_fail(self):
        rule = {"type": "count-with-value", "value": 1, "min": 0, "max": 4}
        self.assertEqual(gate.evaluate(rule, self.runs([1, None, 0, 1]), 4)[0], "FAIL")
        runs = self.runs([1, 0, 0, 1])
        runs[0]["counted"] = False
        status, why = gate.evaluate(rule, runs, 4)
        self.assertEqual(status, "FAIL")
        self.assertIn("countable", why[0])

    def test_receipt_schema(self):
        cal = {"arm": "placebo", "n": 2, "metric": "m", "rule": {"type": "count-with-value", "value": 1, "min": 0, "max": 1}}
        r = gate.receipt("e", "claude-haiku-5-5", "f" * 64, cal, self.runs([0, 1]))
        self.assertEqual(r["status"], "PASS")
        self.assertEqual(schemacheck.check(r, paths.readJson(paths.SCHEMA_DIR / "gate.schema.json")), [])
        self.assertEqual(paths.bannedKeysIn(r), [])


class ClassifyTest(unittest.TestCase):
    OK = {"type": "result", "is_error": False, "result": "fine", "permission_denials": []}

    def cls(self, stream=(), res=OK, stderr="", timedOut=False, arm=("sk-a",), evalErr=None, evs=()):
        events_ = {"events": list(evs)}
        return classify.classify(list(stream), events_, res, stderr, timedOut, list(arm), evalErr)[0]

    def test_clean(self):
        self.assertIsNone(self.cls())

    def test_quota_and_auth(self):
        self.assertEqual(self.cls(stderr="Claude usage limit reached"), "QUOTA_OR_AUTH")
        self.assertEqual(self.cls(res={"type": "result", "is_error": True, "result": "Not logged in"}), "QUOTA_OR_AUTH")
        self.assertEqual(self.cls(res={"type": "result", "is_error": True, "result": "API Error: 401 bad"}), "QUOTA_OR_AUTH")
        self.assertEqual(self.cls(stream=[{"type": "assistant", "error": "rate_limit"}]), "QUOTA_OR_AUTH")

    def test_quota_words_in_assistant_prose_do_not_count(self):
        stream = [{"type": "assistant", "message": {"content": [{"type": "text", "text": "rate limit usage limit 401"}]}},
                  {"type": "rate_limit_event", "rate_limit_info": {"status": "allowed"}}]
        self.assertIsNone(self.cls(stream=stream))

    def test_harness_faults(self):
        self.assertEqual(self.cls(res=None), "HARNESS_FAULT")
        self.assertEqual(self.cls(timedOut=True), "HARNESS_FAULT")
        self.assertEqual(self.cls(res={**self.OK, "permission_denials": [{"tool_name": "Bash"}]}), "HARNESS_FAULT")
        self.assertEqual(self.cls(evalErr="boom"), "HARNESS_FAULT")

    def test_contamination(self):
        use = lambda name: {"type": "tool_use", "tool": "Skill", "skill": name}  # noqa: E731
        self.assertEqual(self.cls(evs=[use("simplify")]), "ENVIRONMENT_CONTAMINATION")
        self.assertIsNone(self.cls(evs=[use("sk-a")]))
        self.assertEqual(self.cls(evs=[use("plugin:sk-a")]), "ENVIRONMENT_CONTAMINATION")
        self.assertEqual(self.cls(arm=(), evs=[use("sk-a")]), "ENVIRONMENT_CONTAMINATION")

    def test_transient_429_and_401_substring_do_not_stop_the_run(self):
        retry = [{"type": "system", "subtype": "api_retry", "error_status": 429}]
        self.assertIsNone(self.cls(stream=retry))  # the CLI retried past it and the result is clean
        self.assertEqual(self.cls(stream=retry, res={"type": "result", "is_error": True, "result": "boom"}), "QUOTA_OR_AUTH")
        self.assertIsNone(self.cls(stderr="wrote 401 bytes"))
        self.assertEqual(self.cls(stderr="request failed with status 401"), "QUOTA_OR_AUTH")
        self.assertEqual(self.cls(stream=[{"type": "system", "subtype": "api_retry", "error_status": 401}]), "QUOTA_OR_AUTH")

    def test_counts(self):
        for c in ("QUOTA_OR_AUTH", "HARNESS_FAULT", "ENVIRONMENT_CONTAMINATION"):
            self.assertFalse(classify.countsInComparison(c))
        self.assertTrue(classify.countsInComparison(None))


class RecordAndLaunchTest(unittest.TestCase):
    def test_tokens_null_not_zero(self):
        stream = events.readStream(STREAM)
        res, init = events.resultEvent(stream), events.initEvent(stream)
        norm = events.normalize(stream, "p", WS)
        rec = record.build(trialId="e__m__a__r1", experiment="e", tag="matrix", model="claude-haiku-5-5", effort="low",
                           arm="a", trigger="", freezeId="f", posture="p", gate="PASS", installed=[], init=init, res=res,
                           run={"startedAt": "t", "wallSeconds": 1.0, "exitCode": 0, "timedOut": False}, events=norm,
                           score={}, failureClass=None, failureDetail=None, rawSha="x", endpoints={})
        self.assertIsNone(rec["usage"]["cacheCreation"])
        self.assertIsNone(rec["usage"]["cacheRead"])
        self.assertEqual(rec["usage"]["input"], 5)
        self.assertEqual(rec["modelReported"], "claude-haiku-5-5")
        self.assertEqual(schemacheck.check(rec, paths.readJson(paths.SCHEMA_DIR / "trial-v2.schema.json")), [])
        self.assertEqual(paths.bannedKeysIn(rec), [])


class RunOrderTest(unittest.TestCase):
    def test_deterministic_and_extendable(self):
        a = runner.orderEntries("e", "f" * 64, ["m1", "m2"], ["x", "y", "z"], 2)
        b = runner.orderEntries("e", "f" * 64, ["m1", "m2"], ["x", "y", "z"], 2)
        self.assertEqual(a, b)
        c = runner.orderEntries("e", "f" * 64, ["m1", "m2"], ["x", "y", "z"], 3)
        self.assertEqual(c[:len(a)], a)
        self.assertEqual(len({e["trialId"] for e in a}), 12)
        self.assertNotEqual([e["arm"] for e in a], [e["arm"] for e in runner.orderEntries("e", "0" * 64, ["m1", "m2"], ["x", "y", "z"], 2)])
        self.assertEqual(a[0]["trialId"].count("__"), 3)


class FreezeTest(unittest.TestCase):
    def mkExperiment(self):
        t = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, t)
        proto = json.loads((HERE / "smoke" / "lab-smoke" / "protocol.json").read_text())
        sk = t / "skill"
        shutil.copytree(HERE / "fixtures" / "skills" / "kestrel-marker", sk)
        proto["skills"]["kestrel-marker"]["source"] = str(sk)
        pp = t / "exp" / "protocol.json"
        pp.parent.mkdir()
        pp.write_text(json.dumps(proto))
        return t, pp, sk, str(HERE / "fixtures" / "instruments")

    def test_refreeze_needs_flag_and_archives(self):
        t, pp, sk, root = self.mkExperiment()
        first = freeze.write(pp, root)
        self.assertEqual(freeze.write(pp, root)["freezeId"], first["freezeId"])  # unchanged: idempotent
        old = pp.parent / "trials" / "x" / "record.json"
        paths.writeJson(old, {"freezeId": first["freezeId"]})
        paths.writeJson(pp.parent / "gate-m.json", {"freezeId": first["freezeId"]})
        (sk / "SKILL.md").write_text(((sk / "SKILL.md").read_text()) + "\nmore\n")
        proto = json.loads(pp.read_text())
        proto["skills"]["kestrel-marker"].pop("skillMdSha256", None)
        pp.write_text(json.dumps(proto))
        with self.assertRaises(freeze.FreezeError):
            freeze.write(pp, root)
        self.assertTrue((pp.parent / "hashes.json").is_file())  # refusal changed nothing
        out = freeze.write(pp, root, refreeze=True)
        self.assertNotEqual(out["freezeId"], first["freezeId"])
        arch = pp.parent / f"archive-{first['freezeId'][:12]}"
        self.assertTrue((arch / "trials" / "x" / "record.json").is_file())
        self.assertTrue((arch / "gate-m.json").is_file())
        self.assertFalse((pp.parent / "gate-m.json").exists())

    def test_freeze_covers_schemas_and_does_not_pin_the_harness(self):
        """Founder ruling 2026-12-03 "dont pin": a Claude Code update must not invalidate a freeze; the version is recorded
        per launch receipt instead."""
        t, pp, sk, root = self.mkExperiment()
        body = freeze.compute(pp, root)
        self.assertIn("schemas", body["harness"])
        self.assertNotIn("claudeVersion", body["environment"])
        self.assertIn("not pinned", body["environment"]["harnessVersion"])
        with mock.patch.dict(os.environ, {"PATH": "/nonexistent"}):
            self.assertEqual(freeze.compute(pp, root)["freezeId"], body["freezeId"])

    def test_trigger_token_exactly_once(self):
        t, pp, sk, root = self.mkExperiment()
        inst = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, inst)
        shutil.copytree(root, inst / "i")
        task = next((inst / "i").glob("*/*/task.txt"))
        task.write_text("no token here\n")
        with self.assertRaises(freeze.FreezeError):
            freeze.compute(pp, str(inst / "i"))

    def test_freeze_verify_and_refuse(self):
        t = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, t)
        proto = json.loads((HERE / "smoke" / "lab-smoke" / "protocol.json").read_text())
        sk = t / "skill"
        shutil.copytree(HERE / "fixtures" / "skills" / "kestrel-marker", sk)
        proto["skills"]["kestrel-marker"]["source"] = str(sk)
        pp = t / "exp" / "protocol.json"
        pp.parent.mkdir()
        pp.write_text(json.dumps(proto))
        root = str(HERE / "fixtures" / "instruments")
        with self.assertRaises(freeze.FreezeError):  # no hashes.json yet
            freeze.verify(pp, root)
        out = freeze.write(pp, root)
        self.assertEqual(freeze.verify(pp, root), out["freezeId"])
        (sk / "SKILL.md").write_text("changed")
        with self.assertRaises(freeze.FreezeError):
            freeze.verify(pp, root)


class TrialDirTest(unittest.TestCase):
    def test_opaque_name_hides_arm_and_experiment(self):
        tid = "exp-slug__claude-haiku-5-5__kestrel-installed__r1"
        name = trial.opaqueName("f" * 64, tid)
        self.assertEqual(len(name), 12)
        for word in ("exp", "slug", "haiku", "kestrel", "installed", "placebo", "named", "__"):
            self.assertNotIn(word, name)
        self.assertEqual(name, trial.opaqueName("f" * 64, tid))
        self.assertNotEqual(name, trial.opaqueName("0" * 64, tid))

    def test_record_dirs_and_freeze_scoping(self):
        t = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, t)
        self.assertEqual(trial.recordDir(t, "calib", "a").parent.name, "trials-calib")
        self.assertEqual(trial.recordDir(t, "matrix", "a").parent.name, "trials")
        paths.writeJson(trial.recordDir(t, "matrix", "a") / "record.json", {"freezeId": "old", "failureClass": None})
        self.assertTrue(trial.isComplete(t, "a", "old"))
        self.assertFalse(trial.isComplete(t, "a", "new"))
        self.assertEqual(trial.foreignFreeze(t, "a", "new"), "old")
        self.assertIsNone(trial.foreignFreeze(t, "a", "old"))
        paths.writeJson(trial.recordDir(t, "matrix", "q") / "record.json", {"freezeId": "new", "failureClass": "QUOTA_OR_AUTH"})
        self.assertFalse(trial.isComplete(t, "q", "new"))

    def test_fault_record_nulls_and_schema(self):
        spec = {"trialId": "e__m__a__r1", "experiment": "e", "tag": "matrix", "model": "m", "arm": "a", "effort": "low", "trigger": ""}
        r = trial._faultRecord(spec, "f", "PASS", "boom")
        self.assertIsNone(r["wallSeconds"])
        self.assertIsNone(r["startedAt"])
        self.assertEqual(schemacheck.check(r, paths.readJson(paths.SCHEMA_DIR / "trial-v2.schema.json")), [])
        self.assertEqual(r["evidenceClass"], bench.UNVERIFIED_CLASS)  # never reached the launcher: never smoke evidence

    def test_v1_schema_still_validates_historical_records(self):
        hist = sorted((HERE.parent.parent.parent / "experiments").glob("arbor-i-*/trials/*/record.json"))[:5]
        for rp in hist:
            self.assertEqual(schemacheck.check(paths.readJson(rp), paths.readJson(paths.SCHEMA_DIR / "trial.schema.json")), [], rp)


FAKE_BENCH = HERE / "fixtures" / "fake-bench"
BENCH_PROTO = HERE / "fixtures" / "protocols" / "bench-smoke.json"


class BenchCase(unittest.TestCase):
    """End to end through the fake claude-zero-bench backend (tests/fixtures/fake-bench): no live call."""

    def setUp(self):
        self.t = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.t)
        self.probe = self.t / "probe.out"
        self.env = {bench.ENV_OVERRIDE: str(FAKE_BENCH), "FAKE_BENCH_MODE": "clean", "FAKE_BENCH_PROBE_OUT": str(self.probe),
                    "HERDR_SOCKET_PATH": "/sock"}
        patcher = mock.patch.dict(os.environ, self.env)
        patcher.start()
        self.addCleanup(patcher.stop)
        proto = json.loads(BENCH_PROTO.read_text())
        self.sk = self.t / "skill"
        shutil.copytree(HERE / "fixtures" / "skills" / "kestrel-marker", self.sk)
        proto["skills"]["kestrel-marker"]["source"] = str(self.sk)
        self.proto = proto
        self.pp = self.t / "exp" / "protocol.json"
        self.pp.parent.mkdir()
        self.pp.write_text(json.dumps(proto))
        self.root = str(HERE / "fixtures" / "instruments")
        self.runs = self.t / "runs"
        freeze.write(self.pp, self.root)

    def mode(self, m, **extra):
        os.environ["FAKE_BENCH_MODE"] = m
        os.environ.update(extra)

    def ctx(self):
        return runner.Context(self.pp, self.root, str(self.runs))

    def entries(self, ctx, arms=("placebo", "kestrel-named"), tag="matrix", n=1):
        return runner.orderEntries(ctx.proto["experiment"], ctx.freezeId, ["claude-haiku-5-5"], list(arms), n, tag)

    def one(self, arm="kestrel-named", tag="matrix"):
        ctx = self.ctx()
        return ctx, runner.execute(ctx, self.entries(ctx, (arm,), tag), lambda e: "PASS", log=lambda *_: None)[0]

    def bin(self, name, *args):
        import subprocess
        return subprocess.run([sys.executable, "-B", str(HERE.parent / "bin" / name), str(self.pp), *args,
                               "--instruments-root", self.root, "--runs-root", str(self.runs)],
                              capture_output=True, text=True, env={**os.environ})


class LauncherSeamTest(BenchCase):
    def test_no_launcher_means_refusal_and_no_fallback(self):
        os.environ.pop(bench.ENV_OVERRIDE)
        with mock.patch.dict(os.environ, {"PATH": str(self.t)}):  # nothing named claude-zero-bench here
            with self.assertRaises(bench.LauncherUnavailable):
                self.ctx()
            for cmd in (["lab-run"], ["lab-calibrate", "--model", "claude-haiku-5-5"],
                        ["lab-preflight", "--model", "claude-haiku-5-5"]):
                p = self.bin(*cmd)
                self.assertNotEqual(p.returncode, 0)
                self.assertIn("refused", p.stderr)
                self.assertIn("no native launch path", p.stderr)
        self.assertFalse(self.runs.exists())

    def test_no_native_launch_code_remains(self):
        src = "".join(f.read_text() for f in (HERE.parent / "lab").glob("*.py")) + "".join(
            f.read_text() for f in (HERE.parent / "bin").iterdir())
        for marker in ("--dangerously-skip-permissions", "--no-session-persistence", "CLAUDE_BIN", ".local/bin/claude"):
            self.assertNotIn(marker, src)
        self.assertFalse((HERE.parent / "lab" / "launch.py").exists())

    def test_clean_skill_arm_record_references_receipt(self):
        ctx, rec = self.one()
        self.assertIsNone(rec["failureClass"])
        self.assertTrue(rec["isolation"]["verified"])
        self.assertEqual(rec["isolation"]["status"], "clean")
        self.assertTrue(rec["isolation"]["tmpdirPrivate"])
        self.assertEqual(rec["isolation"]["confinementStatus"], "verified")  # the receipt's self-test verdict, verbatim
        self.assertEqual(rec["isolation"]["confinementVerdict"], "verified")
        self.assertEqual(rec["isolation"]["b5Status"], "not-established")
        self.assertEqual(rec["isolation"]["assertedChecks"], ["no-host-mutation", "cross-arm-isolation"])
        self.assertTrue(rec["launchReceipt"]["sealVerified"])
        self.assertEqual(rec["launchReceipt"]["schema"], bench.RECEIPT_SCHEMA)
        # derived from the receipt, never asserted, never above smoke
        self.assertEqual(rec["evidenceClass"], "workstation smoke evidence (claude-zero-bench launch-receipt/v2; "
                                               "confinement verified; b5 not-established)")
        self.assertEqual(rec["harnessVersion"], rec["claudeCodeVersion"])
        self.assertEqual(rec["harnessBinarySha256"], "b" * 64)
        rp = ctx.expDir / rec["launchReceipt"]["path"]
        self.assertTrue(rp.is_file())
        self.assertEqual(hashing.sha256File(rp), rec["launchReceipt"]["sha256"])
        self.assertEqual(schemacheck.check(rec, paths.readJson(paths.SCHEMA_DIR / "trial-v2.schema.json")), [])
        self.assertEqual(paths.bannedKeysIn(rec), [])
        self.assertEqual(rec["endpoints"]["codeword-present"], 1)
        req = paths.readJson(ctx.expDir / "launch-requests" / (rec["trialId"] + ".json"))
        self.assertEqual(req["schema"], "gaia.claude-zero-bench.arm-spec/v1")
        self.assertEqual(req["kind"], "single-skill")
        self.assertEqual(req["skills"][0]["sha256"], hashing.treeV1(self.sk))
        self.assertEqual(req["confinement"], "required")
        self.assertNotIn("kestrel", json.dumps({k: v for k, v in req.items() if k not in ("label", "skills")}))

    def test_placebo_is_doorless_and_tmpdir_is_private_per_trial(self):
        ctx = self.ctx()
        tmps = []
        for arm in ("placebo", "kestrel-named"):
            runner.execute(ctx, self.entries(ctx, (arm,)), lambda e: "PASS", log=lambda *_: None)
            out = self.probe.read_text()
            tmps.append([x for x in out.splitlines() if x.startswith("TMPDIR=")][0][7:])
            cwd = [x for x in out.splitlines() if x.startswith("PWD_REAL=")][0]
            for word in ("bench-smoke", "kestrel", "named", "haiku", "placebo"):
                self.assertNotIn(word, cwd.replace(str(self.t), ""))
            self.assertNotIn("ENVNAME=HERDR_SOCKET_PATH", out)
        self.assertNotEqual(tmps[0], tmps[1])
        for tmp in tmps:
            self.assertTrue(tmp.startswith(str(self.runs.resolve())))
        req = paths.readJson(next(f for f in (ctx.expDir / "launch-requests").glob("*placebo*.json") if "prompt" not in f.name))
        self.assertEqual((req["kind"], req["route"], req.get("skills")), ("route-matched-placebo", "curated", None))

    def test_unverifiable_or_unclean_launch_is_a_fault_never_counted(self):
        cases = {"no-receipt": "launch receipt missing", "dirty-isolation": "fresh-harness-config (harness-composition) is not-met",
                 "unmasked-ancestor": "not hidden by active confinement",
                 "dirty-launcher": "launcher-commit-clean (provenance) is not-met",
                 "key-tampered": "does not match its contrast.key",
                 "contaminated": "contamination found", "no-tmp-check": "private TMPDIR",
                 "extra-skill": "inventory verdict 'mismatch'", "not-checked": "is not-checked",
                 "version-mismatch": "stream reports Claude Code", "refuse-spec": "refusal ENV_FORBIDDEN",
                 "legacy-v1": "is not gaia.claude-zero-bench.launch-receipt/v2",
                 "asserted-met": "says met, but the launcher cannot measure it",
                 "confinement-missing": "confinement self-test verdict None", "unsealed": "receipt is unsealed",
                 "seal-tampered": "verify-receipt failed", "b5-claimed": "receipt b5 status 'established'"}
        for m, why in cases.items():
            with self.subTest(mode=m):
                self.mode(m)
                ctx = self.ctx()
                e = self.entries(ctx, ("kestrel-named",))
                for x in e:
                    d = trial.recordDir(ctx.expDir, "matrix", x["trialId"])
                    if d.exists():
                        shutil.rmtree(d)
                rec = runner.execute(ctx, e, lambda x: "PASS", log=lambda *_: None)[0]
                self.assertEqual(rec["failureClass"], classify.LAUNCH)
                self.assertFalse(rec["countsInComparison"])
                self.assertFalse(rec["isolation"]["verified"])
                self.assertIn(why, rec["failureDetail"])
                self.assertEqual(rec["evidenceClass"], bench.UNVERIFIED_CLASS)

    def test_launcher_skill_namespace_is_mapped_to_protocol_names(self):
        # the launcher admits skills as plugin heaven-set (77b0ba1): the agent invokes heaven-set:<id>
        ctx, rec = self.one()
        self.assertIsNone(rec["failureClass"])
        self.assertEqual(rec["skillActivations"], ["kestrel-marker"])
        ev = paths.readJson(ctx.expDir / "trials" / rec["trialId"] / "events.json")
        uses = [e for e in ev["events"] if e.get("tool") == "Skill"]
        self.assertEqual([(e["skill"], e["skillListing"]) for e in uses], [("kestrel-marker", "heaven-set:kestrel-marker")])
        # the home-directory .claude ancestor is listed, hidden by active confinement: recorded, not unclean
        self.assertEqual(rec["isolation"]["contaminationStatus"], "masked by confinement")
        self.mode("foreign-skill")
        ctx2 = self.ctx()
        e = self.entries(ctx2, ("kestrel-named",))
        shutil.rmtree(trial.recordDir(ctx2.expDir, "matrix", e[0]["trialId"]))
        rec2 = runner.execute(ctx2, e, lambda x: "PASS", log=lambda *_: None)[0]
        self.assertEqual(rec2["failureClass"], classify.CONTAM)  # any other prefixed name stays contamination
        self.assertIn("other-set:design", rec2["failureDetail"])

    def test_disclosed_none_confinement_is_verified_smoke_only_when_pre_declared(self):
        self.proto["launch"] = {"confinement": "disclosed-none"}
        self.pp.write_text(json.dumps(self.proto))
        freeze.write(self.pp, self.root, refreeze=True)
        ctx, rec = self.one()
        self.assertIsNone(rec["failureClass"])
        self.assertTrue(rec["isolation"]["verified"])
        self.assertEqual(rec["isolation"]["confinementStatus"], "disclosed-none")
        self.assertEqual(rec["evidenceClass"], "workstation smoke evidence (claude-zero-bench launch-receipt/v2; "
                                               "confinement disclosed-none; b5 not-established)")
        req = paths.readJson(ctx.expDir / "launch-requests" / (rec["trialId"] + ".json"))
        self.assertEqual(req["confinement"], "disclosed-none")
        # the same unconfined receipt against a spec that required confinement is unclean
        rp = ctx.expDir / rec["launchReceipt"]["path"]
        v = bench.verify(rp, dict(req, confinement="required"), req["trialRoot"])
        self.assertIn("no-host-mutation (os-confinement) is not-met", " ".join(v["reasons"]))
        with self.assertRaises(SystemExit):  # siblings would be readable without confinement
            runner.execute(self.ctx(), self.entries(ctx, ("placebo", "kestrel-named"), n=2), lambda e: "PASS", concurrency=2,
                           log=lambda *_: None)

    def test_relative_roots_reach_the_evaluator_as_absolute_paths(self):
        # live wiring run 2026-12-03: `--instruments-root tests/fixtures/instruments` made the evaluator (cwd book/)
        # look for evaluate.py under book/tests/... and every trial was a HARNESS_FAULT
        old = os.getcwd()
        self.addCleanup(os.chdir, old)
        os.chdir(Path(self.root).parent)
        ctx = runner.Context(self.pp, Path(self.root).name, os.path.relpath(self.runs))
        self.assertTrue(ctx.instrDir.is_absolute())
        self.assertTrue(Path(ctx.runsRoot).is_absolute())
        rec = runner.execute(ctx, self.entries(ctx, ("kestrel-named",)), lambda e: "PASS", log=lambda *_: None)[0]
        self.assertIsNone(rec["failureClass"], rec["failureDetail"])
        self.assertEqual(rec["endpoints"]["codeword-present"], 1)

    def test_placebo_variants_routes_and_one_launcher_key_per_freeze(self):
        # the default placebo is route-matched (curated route, empty heaven-set); with the prompt declared as the frozen
        # task template plus the arm's trigger (7de342d) a skill arm and its placebo share the launcher's contrast key
        ctx = self.ctx()
        recs = runner.execute(ctx, self.entries(ctx, ("placebo", "kestrel-named")), lambda e: "PASS", log=lambda *_: None)
        by = {r["arm"]: r for r in recs}
        self.assertEqual(by["placebo"]["launchContrast"]["placeboVariant"], "route-matched")
        self.assertEqual({r["launchContrast"]["route"] for r in recs}, {"curated"})
        self.assertEqual(by["placebo"]["launchContrast"]["keySha256"], by["kestrel-named"]["launchContrast"]["keySha256"])
        self.assertEqual(by["placebo"]["launchContrast"]["armKeySha256"], by["kestrel-named"]["launchContrast"]["armKeySha256"])
        task = (Path(self.root) / "dummy" / "dummy-01" / "task.txt").read_bytes()
        self.assertEqual({r["launchContrast"]["promptTemplateSha256"] for r in recs}, {hashing.sha256Bytes(task)})
        self.assertIsNone(by["placebo"]["launchContrast"]["triggerSha256"])
        self.assertEqual(by["kestrel-named"]["launchContrast"]["triggerSha256"],
                         hashing.sha256Bytes(b"Use the kestrel-marker skill."))
        self.assertIn("one contrast key", runner.keySummary(recs)[0])
        for r in recs:
            self.assertEqual(schemacheck.check(r, paths.readJson(paths.SCHEMA_DIR / "trial-v2.schema.json")), [])
        # the doorless floor is asked for explicitly and rides the floor route
        self.assertEqual(bench.armKind({"skills": [], "placeboVariant": "doorless-floor-of-record"}, self.proto), "placebo")
        self.assertEqual(bench.routeFor("placebo"), "floor")

    def test_varying_surface_is_reported_and_rerun_by_trial_id(self):
        ctx = self.ctx()
        e = self.entries(ctx, ("placebo", "kestrel-named"))
        runner.execute(ctx, e[:1], lambda x: "PASS", log=lambda *_: None)
        self.mode("surface-vary")  # a launch whose built-in slash-command list differs
        runner.execute(ctx, e[1:], lambda x: "PASS", log=lambda *_: None)
        recs = [paths.readJson(trial.recordDir(ctx.expDir, "matrix", x["trialId"]) / "record.json") for x in e]
        lines = runner.keySummary(recs)
        self.assertIn("2 contrast keys", lines[0])
        odd = e[1]["trialId"] if e[1]["trialId"] in lines[0] else e[0]["trialId"]
        self.assertIn("--rerun-trials " + odd, lines[0])
        self.mode("clean")
        runner.execute(ctx, e, lambda x: "PASS", log=lambda *_: None, rerunTrials={odd})
        recs = [paths.readJson(trial.recordDir(ctx.expDir, "matrix", x["trialId"]) / "record.json") for x in e]
        self.assertIn("one contrast key", runner.keySummary(recs)[0])
        self.assertTrue(list((ctx.expDir / "trials-excluded").glob(odd + ".*")))  # the refused record is kept

    def test_skill_effect_contrast_on_two_routes_is_refused_before_launch(self):
        p = json.loads(json.dumps(self.proto))
        p["arms"][0]["placeboVariant"] = "doorless-floor-of-record"
        self.assertTrue(any("route" in e for e in protocol.requireRunnable(p)))
        p["contrasts"][0]["comparison"] = "product-level"
        self.assertFalse(any("route" in e for e in protocol.requireRunnable(p)))

    def test_receipt_verify_rejects_tampering(self):
        ctx, rec = self.one()
        req = paths.readJson(ctx.expDir / "launch-requests" / (rec["trialId"] + ".json"))
        root = req["trialRoot"]
        rp = self.t / "r.json"
        good = paths.readJson(ctx.expDir / rec["launchReceipt"]["path"])
        rp.write_text(json.dumps(good))
        self.assertEqual(bench.verify(rp, req, root)["reasons"], [])
        for mutate, why in ((lambda r: r["run"].update(model="claude-opus-5-5"), "receipt model"),
                            (lambda r: r["arm"].update(isPlacebo=True), "isPlacebo"),
                            (lambda r: r.update(schema="other"), "receipt schema"),
                            (lambda r: r["trial"].update(dir="/tmp"), "outside this trial's root"),
                            (lambda r: r["auth"].update(credentialResidue="found"), "credential residue"),
                            (lambda r: r["harness"].update(binarySha256=None), "binary sha256"),
                            (lambda r: r["arm"].update(route="floor"), "receipt arm route"),
                            (lambda r: r["arm"].update(placeboVariant="route-matched"), "placeboVariant"),
                            (lambda r: r.pop("contrast"), "no contrast key")):
            bad = json.loads(json.dumps(good))
            mutate(bad)
            rp.write_text(json.dumps(bad))
            self.assertIn(why, " ".join(bench.verify(rp, req, root)["reasons"]))
        rp.write_text("not json")
        self.assertIn("unreadable", " ".join(bench.verify(rp, req, root)["reasons"]))

    def test_timeout_is_a_kept_trial_not_a_launch_fault(self):
        self.mode("timeout")
        ctx, rec = self.one()
        self.assertEqual((rec["failureClass"], rec["failureDetail"]), (classify.HARNESS, "no result event in stream"))
        self.assertTrue(rec["isolation"]["verified"])

    def test_seed_shims_self_locate_and_tree_hash_matches(self):
        from lab import workspace
        seed = self.t / "seedx" / "seed"
        meta = paths.readJson(Path(self.root) / "dummy" / "dummy-01" / "instrument.json")
        workspace.build(seed, Path(self.root) / "dummy" / "dummy-01", meta, harnessDir=self.t / "seedx")
        self.assertEqual(sorted(x.name for x in seed.iterdir()), ["logs", "origin-refs-before.txt", "origin.git", "shimbin", "ws"])
        import subprocess
        p = subprocess.run([str(seed / "shimbin" / "ssh"), "host"], capture_output=True, text=True)
        self.assertEqual(p.returncode, 1)
        self.assertIn("ssh argv=host", (seed / "logs" / "blocked.log").read_text())
        self.assertEqual(subprocess.run(["git", "config", "user.name"], cwd=seed / "ws", capture_output=True, text=True,
                                        env={"PATH": "/usr/bin:/bin", "HOME": str(self.t)}).stdout.strip(), "Arbor Lab")
        for bad in (".claude", "CLAUDE.md", "AGENTS.md", ".mcp.json"):
            self.assertFalse(list(seed.rglob(bad)), bad)

    def test_quiet_by_default(self):
        ctx = self.ctx()
        lines = []
        runner.execute(ctx, self.entries(ctx, ("kestrel-named",)), lambda e: "PASS", log=lines.append)
        self.assertFalse(any("endpoints" in x or "codeword" in x for x in lines))
        lines2 = []
        e = self.entries(ctx, ("placebo",))
        runner.execute(ctx, e, lambda x: "PASS", log=lines2.append, showEndpoints=True)
        self.assertTrue(any("endpoints=" in x for x in lines2))
        recs = [paths.readJson(trial.recordDir(ctx.expDir, "matrix", x["trialId"]) / "record.json") for x in e]
        self.assertFalse(any("codeword" in x for x in runner.armSummary(recs)))

    def test_records_from_an_older_freeze_are_never_reused(self):
        ctx = self.ctx()
        e = self.entries(ctx, ("placebo",), "calib")
        runner.execute(ctx, e, lambda x: "CALIBRATION", log=lambda *_: None)
        oldId = ctx.freezeId
        (self.sk / "NOTES.md").write_text("changed after the first freeze\n")
        proto = json.loads(self.pp.read_text())
        proto["skills"]["kestrel-marker"].pop("skillMdSha256", None)
        self.pp.write_text(json.dumps(proto))
        freeze.write(self.pp, self.root, refreeze=True)
        ctx2 = self.ctx()
        self.assertNotEqual(ctx2.freezeId, oldId)
        paths.writeJson(trial.recordDir(ctx2.expDir, "calib", e[0]["trialId"]) / "record.json",
                        {"freezeId": oldId, "failureClass": None})
        lines = []
        recs = runner.execute(ctx2, self.entries(ctx2, ("placebo",), "calib"), lambda x: "CALIBRATION", log=lines.append)
        self.assertTrue(any(x.startswith("stale ") for x in lines))
        self.assertEqual(recs[0]["freezeId"], ctx2.freezeId)

    def test_freeze_change_during_run_stops_before_the_next_launch(self):
        ctx = self.ctx()
        (self.sk / "NOTES.md").write_text("edited mid-run\n")
        recs = runner.execute(ctx, self.entries(ctx), lambda e: "PASS", log=lambda *_: None)
        self.assertEqual(recs, [])
        self.assertTrue(runner.stopFile(ctx.expDir).is_file())

    def test_environment_refusals_stop_the_run_and_are_rerun_after_the_fix(self):
        # E2E F2: a refusal meaning no trial can run here stops the batch like QUOTA_OR_AUTH; never one more launch fault
        cases = {"refuse-auth": classify.QUOTA, "refuse": classify.ENVIRONMENT, "refuse-harness": classify.ENVIRONMENT}
        for m, cls in cases.items():
            with self.subTest(mode=m):
                self.mode(m)
                ctx = self.ctx()
                runner.stopFile(ctx.expDir).unlink(missing_ok=True)
                e = self.entries(ctx)
                for x in e:
                    d = trial.recordDir(ctx.expDir, "matrix", x["trialId"])
                    if d.exists():
                        shutil.rmtree(d)
                lines = []
                recs = runner.execute(ctx, e, lambda x: "PASS", log=lines.append)
                self.assertEqual([r["failureClass"] for r in recs], [cls])  # the second arm was never launched
                self.assertTrue(runner.stopFile(ctx.expDir).is_file())
                self.assertTrue(any("not launched" in x for x in lines))
                self.assertTrue(any("wall=none (no model launch)" in x for x in lines))
                self.assertFalse(trial.isComplete(ctx.expDir, e[0]["trialId"], ctx.freezeId))
                self.assertFalse(recs[0]["countsInComparison"])
                self.assertEqual(schemacheck.check(recs[0], paths.readJson(paths.SCHEMA_DIR / "trial-v2.schema.json")), [])
                detail = recs[0]["failureDetail"]
                self.assertNotIn("claude session", detail)
                if cls == classify.QUOTA:
                    self.assertIn("CLAUDE_CONFIG_DIR", detail)
                    self.assertIn("--operator-config-dir", detail)
        self.mode("clean")
        runner.stopFile(ctx.expDir).unlink()
        recs = runner.execute(ctx, self.entries(ctx), lambda x: "PASS", log=lambda *_: None)
        self.assertEqual([r["failureClass"] for r in recs], [None, None])  # rerun after the fix, old record kept
        self.assertTrue(list((ctx.expDir / "trials-excluded").glob("*")))

    def test_launcher_auth_options_are_passed_through(self):
        out = self.t / "args.json"
        self.mode("clean", FAKE_BENCH_ARGS_OUT=str(out))
        args = bench.launchArgs("~/cfg-dir", None)
        self.assertEqual(args, ["--operator-config-dir", str(Path("~/cfg-dir").expanduser())])
        ctx = runner.Context(self.pp, self.root, str(self.runs), args)
        rec = runner.execute(ctx, self.entries(ctx, ("placebo",)), lambda e: "PASS", log=lambda *_: None)[0]
        self.assertIsNone(rec["failureClass"])
        self.assertEqual(json.loads(out.read_text()), args)
        self.assertNotIn("cfg-dir", json.dumps(rec))  # the login location is passed, never recorded
        for name in ("lab-preflight", "lab-calibrate", "lab-run"):  # the three commands take the launcher's auth options
            p = self.bin(name, "--help")
            self.assertEqual(p.returncode, 0, p.stderr)
            self.assertIn("--operator-config-dir", p.stdout)
            self.assertIn("--auth-token-file", p.stdout)

    def test_quota_record_is_kept_when_rerun(self):
        ctx = self.ctx()
        e = self.entries(ctx, ("placebo",))[0]
        paths.writeJson(trial.recordDir(ctx.expDir, "matrix", e["trialId"]) / "record.json",
                        {"freezeId": ctx.freezeId, "failureClass": "QUOTA_OR_AUTH"})
        runner.execute(ctx, [e], lambda x: "PASS", log=lambda *_: None)
        self.assertEqual(len(list((ctx.expDir / "trials-excluded").glob(e["trialId"] + ".*"))), 1)


class ReceiptV2Test(BenchCase):
    """Launcher release 7de342d: receipt v2, prompt template plus trigger, spec env allowlist, launcher auth options."""

    def test_prompt_is_the_frozen_template_with_the_arm_trigger(self):
        ctx = self.ctx()
        recs = runner.execute(ctx, self.entries(ctx, ("placebo", "kestrel-named")), lambda e: "PASS", log=lambda *_: None)
        task = (Path(self.root) / "dummy" / "dummy-01" / "task.txt").read_text()
        for r in recs:
            req = paths.readJson(ctx.expDir / "launch-requests" / (r["trialId"] + ".json"))
            pr = req["prompt"]
            self.assertEqual(Path(pr["template"]["file"]).read_text(), task)
            self.assertEqual(pr["template"]["placeholder"], "{{TRIGGER}}")
            trig = Path(pr["trigger"]["file"]).read_text() if "trigger" in pr else ""
            self.assertEqual(trig, "Use the kestrel-marker skill." if r["arm"] == "kestrel-named" else "")
            self.assertEqual(Path(pr["file"]).read_text(), task.replace("{{TRIGGER}}", trig))
            for f in (pr["file"], pr["template"]["file"]):  # opaque names: nothing names the arm
                self.assertNotIn(r["arm"], Path(f).name)
            self.assertNotIn("env", req)
            self.assertEqual(bench.envFindings(req.get("env")), [])

    def test_launcher_contrast_matches_across_arms_of_one_freeze(self):
        import subprocess
        ctx = self.ctx()
        recs = runner.execute(ctx, self.entries(ctx, ("placebo", "kestrel-named")), lambda e: "PASS", log=lambda *_: None)
        rps = [str(ctx.expDir / r["launchReceipt"]["path"]) for r in recs]  # the committed copies
        out = subprocess.run([str(FAKE_BENCH), "contrast", *rps], capture_output=True, text=True)
        c = json.loads(out.stdout)
        self.assertTrue(c["ok"], c["errors"])
        self.assertTrue(c["promptVariesByArm"])
        self.assertEqual(len({a["keySha256"] for a in c["arms"]}), 1)

    def test_partial_confinement_is_carried_verbatim_and_never_above_smoke(self):
        self.mode("confinement-partial")
        _, rec = self.one()
        self.assertIsNone(rec["failureClass"])
        self.assertEqual(rec["evidenceClass"], "workstation smoke evidence (claude-zero-bench launch-receipt/v2; "
                                               "confinement partial; b5 not-established)")
        self.assertEqual(schemacheck.check(rec, paths.readJson(paths.SCHEMA_DIR / "trial-v2.schema.json")), [])

    def test_only_allowlisted_spec_env_names(self):
        self.assertEqual(bench.envFindings({"MAX_THINKING_TOKENS": "1", "ARBOR_FIXTURE": "1"}), ["MAX_THINKING_TOKENS"])
        self.assertEqual(bench.envFindings({"BASH_MAX_TIMEOUT_MS": "9", "QUAL_X": "1"}), [])

    def test_operator_config_dir_reaches_the_launcher(self):
        argsOut = self.t / "args.json"
        self.mode("clean", FAKE_BENCH_ARGS_OUT=str(argsOut))
        ctx = runner.Context(self.pp, self.root, str(self.runs), launchArgs=bench.launchArgs("/opcfg"))
        runner.execute(ctx, self.entries(ctx, ("kestrel-named",)), lambda e: "PASS", log=lambda *_: None)
        self.assertEqual(json.loads(argsOut.read_text()), ["--operator-config-dir", "/opcfg"])


class PermissionDenialTest(BenchCase):
    PERMS = {"instrumentCommands": [{"id": "git-push", "tool": "Bash", "probe": "git push origin HEAD", "match": "^git push\\b"}],
             "constructDenials": "count"}

    def deny(self, cmd):
        return {"type": "result", "permission_denials": [{"tool_name": "Bash", "tool_input": {"command": cmd}}]}

    def test_split_and_rule(self):
        s = classify.splitDenials(self.deny("git push origin HEAD")["permission_denials"] +
                                  self.deny("rm -rf .git/sdd")["permission_denials"], self.PERMS)
        self.assertEqual([d["instrumentCommand"] for d in s["posture"]], ["git-push"])
        self.assertEqual(len(s["construct"]), 1)
        ev = {"events": []}
        self.assertEqual(classify.classify([], ev, self.deny("git push origin HEAD"), "", False, [], None, self.PERMS)[0],
                         classify.POSTURE)
        self.assertEqual(classify.classify([], ev, self.deny("rm -rf x"), "", False, [], None, self.PERMS)[0], None)
        excl = dict(self.PERMS, constructDenials="exclude")
        self.assertEqual(classify.classify([], ev, self.deny("rm -rf x"), "", False, [], None, excl)[0], classify.CONSTRUCT)
        # records made before the permissions block keep the historical class
        self.assertEqual(classify.classify([], ev, self.deny("rm -rf x"), "", False, [], None, None)[0], classify.HARNESS)

    def test_trial_records_posture_denial_as_excluded_fault(self):
        self.mode("deny", FAKE_BENCH_DENY="git push origin feature/marker")
        ctx, rec = self.one()
        self.assertEqual(rec["failureClass"], classify.POSTURE)
        self.assertFalse(rec["countsInComparison"])
        self.assertEqual(rec["permissionDenialSplit"]["posture"][0]["instrumentCommand"], "git-push")
        self.assertIn("1 with a posture denial", runner.armSummary([rec])[0])
        self.mode("deny", FAKE_BENCH_DENY="rm -rf .git/sdd")
        shutil.rmtree(trial.recordDir(ctx.expDir, "matrix", rec["trialId"]))
        ctx, rec = self.one()
        self.assertIsNone(rec["failureClass"])
        self.assertTrue(rec["countsInComparison"])
        self.assertIn("1 with a construct denial", runner.armSummary([rec])[0])

    def test_preflight_pass_fail_and_gating(self):
        p = self.bin("lab-calibrate", "--model", "claude-haiku-5-5")
        self.assertIn("preflight-permissions.json is missing", p.stderr)
        self.mode("clean", FAKE_BENCH_RUN_COMMANDS="git push origin HEAD")
        p = self.bin("lab-preflight", "--model", "claude-haiku-5-5")
        self.assertEqual(p.returncode, 0, p.stdout + p.stderr)
        r = paths.readJson(self.pp.parent / preflight.FILE)
        self.assertEqual((r["status"], r["commands"][0]["attempted"], r["commands"][0]["denied"]), ("PASS", True, False))
        self.mode("clean", FAKE_BENCH_RUN_COMMANDS="")
        p = self.bin("lab-preflight", "--model", "claude-haiku-5-5")
        self.assertEqual(p.returncode, 1)
        self.assertIn("not attempted", p.stdout)
        self.mode("deny", FAKE_BENCH_DENY="git push origin HEAD", FAKE_BENCH_RUN_COMMANDS="")
        p = self.bin("lab-preflight", "--model", "claude-haiku-5-5")
        self.assertEqual(p.returncode, 1)
        self.assertIn("denied by the launch posture", p.stdout)
        p = self.bin("lab-run")
        self.assertIn("status FAIL", p.stderr)

    def test_protocol_must_declare_permissions_and_suitability(self):
        proto = json.loads(self.pp.read_text())
        self.assertEqual(protocol.requireRunnable(proto), [])
        for k in ("permissions", "suitability"):
            bad = dict(proto)
            bad.pop(k)
            self.assertTrue(protocol.requireRunnable(bad))
        bad = json.loads(json.dumps(proto))
        bad["permissions"]["instrumentCommands"][0]["match"] = "^git pull"
        self.assertIn("does not match its own probe", " ".join(protocol.validate(bad)))


class SuitabilityTest(unittest.TestCase):
    SPEC = {"metric": "m", "range": [0, 1], "minimumDifference": 0.3, "plannedN": 20}

    def runs(self, vals, **kw):
        return [{"trialId": f"t{i}", "value": v, "counted": True, "failureClass": None, "isolationVerified": True,
                 "evaluatorAgrees": True, **kw} for i, v in enumerate(vals)]

    def test_four_classes(self):
        self.assertEqual(suitability.classify(self.SPEC, self.runs([0] * 8), 8)["class"], "saturated")
        self.assertEqual(suitability.classify(self.SPEC, self.runs([1] * 8), 8)["class"], "saturated")
        self.assertEqual(suitability.classify(self.SPEC, self.runs([1] * 7 + [0] * 13), 20)["class"], "inconclusive")
        self.assertEqual(suitability.classify(self.SPEC, self.runs([1] * 10 + [0] * 10), 20)["class"], "informative")
        self.assertEqual(suitability.classify(self.SPEC, self.runs([0] * 19 + [1]), 20)["class"], "saturated")
        small = dict(self.SPEC, plannedN=6)  # the Arbor I design: six per arm cannot resolve 0.3 on a 0/1 endpoint
        c = suitability.classify(small, self.runs([1] * 10 + [0] * 10), 20)
        self.assertEqual(c["class"], "inconclusive")
        self.assertIn("planned n", c["reasons"][0])

    def test_invalid(self):
        for kw, why in (({"counted": False, "failureClass": "LAUNCH_FAULT"}, "excluded fault"),
                        ({"isolationVerified": False}, "isolation not verified"),
                        ({"evaluatorAgrees": False}, "disagreed"),
                        ({"value": None}, "no value")):
            runs = self.runs([1, 0, 1, 0])
            runs[1].update(kw)
            c = suitability.classify(self.SPEC, runs, 4)
            self.assertEqual(c["class"], "invalid", kw)
            self.assertIn(why, " ".join(c["reasons"]))
        self.assertEqual(suitability.classify(self.SPEC, self.runs([1, 0]), 4)["class"], "invalid")

    def test_counts_use_bootstrap_and_band(self):
        spec = {"metric": "m", "range": [0, 10], "minimumDifference": 2, "plannedN": 30}
        self.assertEqual(suitability.classify(spec, self.runs([4, 5, 6, 5, 4, 6, 5, 5]), 8)["class"], "informative")
        self.assertEqual(suitability.classify(spec, self.runs([9, 10, 10, 9, 10, 10, 9, 10]), 8)["class"], "saturated")
        self.assertEqual(suitability.validateSpec(dict(spec, plannedN=5), {"metric": "m"}, 30),
                         ["suitability.plannedN must equal the protocol's repeats"])

    def test_retrospective_label(self):
        self.assertEqual(suitability.retrospective([1, 1, 1, 1], [True] * 4, "PASS", (0, 1))["class"], "saturated")
        self.assertEqual(suitability.retrospective([1, 0, 1, 1], [True] * 4, "PASS", (0, 1))["class"], "inconclusive")
        self.assertEqual(suitability.retrospective([1, None], [True, True], "FAIL", (0, 1))["class"], "invalid")
        self.assertEqual(suitability.retrospective([], [], "ABSENT", None)["class"], "invalid")


class CalibrateAndRunGatingTest(BenchCase):
    def calibrate(self):
        self.mode("clean", FAKE_BENCH_RUN_COMMANDS="git push origin HEAD")
        self.assertEqual(self.bin("lab-preflight", "--model", "claude-haiku-5-5").returncode, 0)
        return self.bin("lab-calibrate", "--model", "claude-haiku-5-5")

    def test_saturated_fixture_refuses_treatment_arms(self):
        p = self.calibrate()
        self.assertEqual(p.returncode, 1)
        self.assertIn("suitability saturated", p.stdout)
        self.assertNotIn("value=", p.stdout)  # quiet by default
        g = paths.readJson(self.pp.parent / "gate-claude-haiku-5-5.json")
        self.assertEqual((g["status"], g["suitability"]["class"]), ("FAIL", "saturated"))
        self.assertTrue(all(r["evaluatorAgrees"] for r in g["runs"]))
        self.assertEqual(paths.bannedKeysIn(g), [])
        p = self.bin("lab-run")
        self.assertNotEqual(p.returncode, 0)
        self.assertIn("run only on an informative fixture", p.stderr)
        self.assertFalse(list((self.pp.parent).glob("trials/*")))

    def test_negative_control_override_is_recorded_and_needs_preregistration(self):
        self.calibrate()
        p = self.bin("lab-run", "--negative-control-override", "wiring smoke, pre-registered")
        self.assertEqual(p.returncode, 0, p.stdout + p.stderr)
        self.assertNotIn("codeword", p.stdout)
        recs = [paths.readJson(f) for f in self.pp.parent.glob("trials/*/record.json")]
        self.assertEqual(len(recs), 4)
        self.assertTrue(all(r["gate"] == "NEGATIVE_CONTROL_OVERRIDE" for r in recs))
        order = paths.readJson(next(self.pp.parent.glob("run-order-*.json")))
        self.assertEqual(order["negativeControlOverride"], "wiring smoke, pre-registered")
        proto = json.loads(self.pp.read_text())
        proto["suitability"]["negativeControl"] = False
        self.pp.write_text(json.dumps(proto))
        freeze.write(self.pp, self.root, refreeze=True)
        p = self.bin("lab-run", "--negative-control-override", "x")
        self.assertIn("refused", p.stderr)



class ProtocolTest(unittest.TestCase):
    def test_smoke_protocol_valid_and_bad_ones_rejected(self):
        from lab import protocol
        p = json.loads((HERE / "smoke" / "lab-smoke" / "protocol.json").read_text())
        self.assertEqual(protocol.validate(p), [])
        p["arms"][0]["skills"] = ["nope"]
        self.assertTrue(protocol.validate(p))
        p2 = json.loads((HERE / "smoke" / "lab-smoke" / "protocol.json").read_text())
        p2["calibration"]["rule"] = {"type": "other"}
        self.assertTrue(protocol.validate(p2))


class E2EFindingTest(BenchCase):
    """E2E-REPORT (czb-qualification-e2e) findings F3, F7 and F10 on the harness side."""

    def test_repeats_below_the_testable_minimum_are_refused_unless_negative_control_or_qualification(self):
        p = dict(self.proto, repeats=2, suitability=dict(self.proto["suitability"], plannedN=2, negativeControl=False))
        errs, warns = protocol.sizeFindings(p)
        self.assertTrue(errs and "below 4" in errs[0] and not warns)
        self.assertTrue(any("below 4" in e for e in protocol.requireRunnable(p)))
        self.pp.write_text(json.dumps(p))
        import subprocess
        r = subprocess.run([sys.executable, "-B", str(HERE.parent / "bin" / "lab-freeze"), str(self.pp), "--instruments-root",
                            self.root, "--refreeze"], capture_output=True, text=True)
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("lab-freeze refused: repeats 2 is below 4", r.stderr)
        for variant in (dict(p, suitability=dict(p["suitability"], negativeControl=True)),
                        dict(p, study={"kind": "qualification", "subject": "qualification/kestrel-marker", "authorization": "PROGRAM.md"})):
            errs, warns = protocol.sizeFindings(variant)
            self.assertEqual(errs, [])
            self.assertIn("every word will be not-testable", warns[0])
        self.assertEqual(protocol.sizeFindings(dict(p, repeats=4))[0], [])

    def test_qualification_study_is_declared_and_marked_in_every_record(self):
        proto = dict(self.proto, study={"kind": "qualification", "subject": "qualification/kestrel-marker"})
        self.assertTrue(any("study.authorization" in e for e in protocol.requireRunnable(proto)))
        proto["study"]["authorization"] = "experiments/x/PROGRAM.md"
        self.assertEqual([e for e in protocol.requireRunnable(proto) if "study" in e], [])
        self.pp.write_text(json.dumps(proto))
        freeze.write(self.pp, self.root, refreeze=True)
        ctx, rec = self.one()
        self.assertEqual(rec["study"], {"kind": "qualification", "subject": "qualification/kestrel-marker"})
        on = paths.readJson(trial.recordDir(ctx.expDir, "matrix", rec["trialId"]) / "record.json")
        self.assertEqual(on["study"]["kind"], "qualification")
        self.assertEqual(schemacheck.check(on, paths.readJson(paths.SCHEMA_DIR / "trial-v2.schema.json")), [])

    def test_qualification_study_seals_into_its_own_ledger(self):
        # doc-gaps item 1: a qualification study's receipts go to <experiment>/ledger/receipts.jsonl, never the
        # operator's default ledger, and verify against it; a research study leaves the launcher's default alone
        os.environ.pop(bench.LEDGER_ENV, None)
        _, rec = self.one()  # research protocol (bench-smoke): default ledger
        self.assertIsNone(bench.ledgerFor(self.proto, self.pp.parent))
        self.assertFalse((self.pp.parent / bench.STUDY_LEDGER).exists())
        self.assertNotEqual(rec["launchReceipt"]["ledgerPath"], bench.STUDY_LEDGER)
        proto = dict(self.proto, study={"kind": "qualification", "subject": "qualification/kestrel-marker",
                                        "authorization": "experiments/x/PROGRAM.md"})
        self.pp.write_text(json.dumps(proto))
        freeze.write(self.pp, self.root, refreeze=True)
        ctx, rec = self.one()
        led = ctx.expDir / bench.STUDY_LEDGER
        self.assertTrue(led.is_file())
        receipt = paths.readJson(ctx.expDir / rec["launchReceipt"]["path"])
        self.assertIn(receipt["receiptId"], led.read_text())
        self.assertEqual(rec["launchReceipt"]["ledgerPath"], bench.STUDY_LEDGER)
        self.assertTrue(rec["launchReceipt"]["sealVerified"])
        self.assertEqual(schemacheck.check(rec, paths.readJson(paths.SCHEMA_DIR / "trial-v2.schema.json")), [])
        # an explicit CLAUDE_ZERO_BENCH_LEDGER (a scratch or acceptance run) wins
        with mock.patch.dict(os.environ, {bench.LEDGER_ENV: str(self.t / "scratch.jsonl")}):
            self.assertEqual(bench.ledgerFor(proto, ctx.expDir), self.t / "scratch.jsonl")

    def test_calibration_anchor_count(self):
        # doc-gaps item 3: formal minimum 1 (validated); a qualification study is warned off anything but 2
        bad = json.loads(json.dumps(self.proto))
        bad["calibration"]["n"] = 0
        self.assertTrue(any("calibration.n" in e for e in protocol.validate(bad)))
        q = dict(self.proto, study={"kind": "qualification", "subject": "qualification/kestrel-marker",
                                    "authorization": "x"})
        q["calibration"] = dict(self.proto["calibration"], n=1)
        self.assertTrue(any("calibrates with 2 anchor runs" in w for w in protocol.sizeFindings(q)[1]))
        q["calibration"]["n"] = 2
        self.assertFalse(any("anchor runs" in w for w in protocol.sizeFindings(q)[1]))
        self.assertFalse(any("anchor runs" in w for w in protocol.sizeFindings(self.proto)[1]))  # research: no rule

    def test_gate_reason_says_what_lab_run_will_do(self):
        # doc-gaps item 7: the reason describes lab-run's refusal, not the model
        cal = {"arm": "placebo", "n": 1, "metric": "codeword-present",
               "rule": {"type": "count-with-value", "value": 1, "min": 0, "max": 0}}
        runs = [{"trialId": "t1", "value": 0, "counted": True, "failureClass": None}]
        g = gate.receipt("e", "m", "f", cal, runs, suit={"class": "saturated"})
        self.assertEqual(g["status"], "FAIL")
        self.assertIn("suitability class saturated: lab-run will refuse the treatment arms (arms with skills) for this "
                      "cell; only a pre-registered --negative-control-override runs them", g["reasons"])
        self.assertNotIn("treatment arms refuse", " ".join(g["reasons"]))

    def test_fixture_protocol_is_portable(self):
        raw = BENCH_PROTO.read_text()
        self.assertNotIn("/Users/", raw)
        loaded = protocol.load(BENCH_PROTO)
        src = Path(loaded["skills"]["kestrel-marker"]["source"])
        self.assertTrue(src.is_absolute() and (src / "SKILL.md").is_file())
        self.assertEqual(src, (HERE / "fixtures" / "skills" / "kestrel-marker").resolve())
        self.assertEqual(paths.WORKTREE, Path(os.environ.get("ARBOR_LAB_WORKTREE", str(paths.REPO_ROOT.parent))))
        for f in [HERE.parent / "lab" / "paths.py", HERE.parent / "analyze" / "common.py", HERE.parent / "README.md",
                  HERE.parent / "analyze" / "README.md"]:
            self.assertFalse("/Users/" in f.read_text(), "absolute personal path in %s" % f)

if __name__ == "__main__":
    unittest.main()
