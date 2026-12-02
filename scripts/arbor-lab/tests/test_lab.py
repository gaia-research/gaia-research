import json
import os
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from unittest import mock  # noqa: E402
from lab import classify, events, freeze, gate, hashing, launch, paths, record, runner, schemacheck, skills, trial  # noqa: E402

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

    def test_skill_install_byte_identical(self):
        src = self.mk({"SKILL.md": b"---\nname: s\n---\nbody\n", "references/r.md": b"ref"})
        ws = self.mk({})
        rec = skills.install(ws, "s", src)
        self.assertEqual(rec["dirSha256"], hashing.sha256Dir(src))
        self.assertEqual(set(rec["files"]), {"SKILL.md", "references/r.md"})
        with self.assertRaises(skills.SkillInstallError):
            skills.install(ws, "s", src)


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
        self.assertEqual(schemacheck.check(rec, paths.readJson(paths.SCHEMA_DIR / "trial.schema.json")), [])
        self.assertEqual(paths.bannedKeysIn(rec), [])

    def test_argv_and_env(self):
        d = {"permission": "dontAsk-allowlist", "disableBundledSkills": True, "freshHome": False}
        argv = launch.buildArgv("PROMPT", "claude-haiku-5-5", "low", ["Bash", "Skill"], 7, d, "/bin/claude")
        self.assertEqual(argv[:3], ["/bin/claude", "-p", "PROMPT"])
        for flag in ("--strict-mcp-config", "--no-session-persistence", "--verbose"):
            self.assertIn(flag, argv)
        self.assertEqual(argv[argv.index("--permission-mode") + 1], "dontAsk")
        self.assertEqual(argv[argv.index("--allowedTools") + 1], "Bash,Skill")
        skip = launch.buildArgv("P", "m", "low", ["Bash"], 7, {**d, "permission": "skip-permissions"}, "/bin/claude")
        self.assertIn("--dangerously-skip-permissions", skip)
        self.assertNotIn("--permission-mode", skip)
        base = {"PATH": "/usr/bin", "HOME": "/h", "PWD": "/operator/cwd", "HERDR_SOCKET_PATH": "/sock",
                "ARBOR_LAB_INSTRUMENTS": "/instr", "CLAUDECODE": "1", "CLAUDE_EFFORT": "max", "GH_TOKEN": "SECRET-VALUE",
                "ANTHROPIC_API_KEY": "SECRET-VALUE", "SSH_AUTH_SOCK": "/s", "MY_SERVICE_TOKEN": "SECRET-VALUE", "KEEPME": "1"}
        t = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, t)
        env, names = launch.buildEnv(t, d, base)
        for gone in ("CLAUDECODE", "CLAUDE_EFFORT", "GH_TOKEN", "ANTHROPIC_API_KEY", "SSH_AUTH_SOCK", "MY_SERVICE_TOKEN",
                     "PWD", "HERDR_SOCKET_PATH", "ARBOR_LAB_INSTRUMENTS", "KEEPME"):
            self.assertNotIn(gone, env)
            self.assertIn(gone, names["removed"])
        self.assertEqual(env["CLAUDE_CODE_DISABLE_CLAUDE_MDS"], "1")
        self.assertEqual(env["CLAUDE_CODE_DISABLE_BUNDLED_SKILLS"], "1")
        self.assertTrue(env["PATH"].startswith(str(t / "shimbin")))
        self.assertEqual(env["HOME"], "/h")
        self.assertEqual(sorted(names["inherited"]), ["HOME", "PATH"])
        self.assertIn("IdentityFile=/dev/null", env["GIT_SSH_COMMAND"])
        self.assertTrue(env["ARBOR_BLOCK_LOG"].endswith("blocked.log"))
        self.assertNotIn("SECRET-VALUE", json.dumps(names))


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
    def setUp(self):
        patcher = mock.patch.object(paths, "CLAUDE_BIN", "/usr/bin/false")  # no live CLI in unit tests
        patcher.start()
        self.addCleanup(patcher.stop)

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

    def test_freeze_pins_claude_and_schemas(self):
        t, pp, sk, root = self.mkExperiment()
        body = freeze.compute(pp, root)
        self.assertIn("claudeVersion", body["environment"])
        self.assertIn("schemas", body["harness"])
        with mock.patch.object(freeze, "claudeEnvironment", return_value={"claudeBinaryPath": "/x", "claudeVersion": "9.9.9"}):
            self.assertNotEqual(freeze.compute(pp, root)["freezeId"], body["freezeId"])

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
        r = trial._faultRecord(spec, "f", "p", "PASS", "boom")
        self.assertIsNone(r["wallSeconds"])
        self.assertIsNone(r["startedAt"])
        self.assertEqual(schemacheck.check(r, paths.readJson(paths.SCHEMA_DIR / "trial.schema.json")), [])


FAKE_CLAUDE = """#!/bin/sh
case "$1" in --version) echo "9.9.9 (fake)"; exit 0;; esac
{ echo "PWD_REAL=$(pwd)"; env | cut -d= -f1 | sort | sed 's/^/ENVNAME=/'; ls .. | sed 's/^/SIBLING=/'; ls ../book | sed 's/^/BOOK=/'; } > "@OUT@"
ls -a ../shimbin >> "@OUT@"
echo '{"type":"system","subtype":"init","model":"claude-haiku-5-5","skills":[],"tools":[],"claude_code_version":"9.9.9"}'
echo '{"type":"result","subtype":"success","is_error":false,"result":"ok","num_turns":1,"permission_denials":[],"usage":{},"modelUsage":{"claude-haiku-5-5":{}}}'
"""


class RunnerIntegrationTest(unittest.TestCase):
    """End to end with a fake claude binary: no live call."""

    def setUp(self):
        self.t = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.t)
        fake = self.t / "fake-claude"
        self.fakeOut = self.t / "fake.out"
        fake.write_text(FAKE_CLAUDE.replace("@OUT@", str(self.fakeOut)))
        fake.chmod(0o755)
        for patcher in (mock.patch.object(paths, "CLAUDE_BIN", str(fake)),
                        mock.patch.dict(os.environ, {"HERDR_SOCKET_PATH": "/sock",
                                                     "ARBOR_LAB_INSTRUMENTS": "/leak"})):
            patcher.start()
            self.addCleanup(patcher.stop)
        proto = json.loads((HERE / "smoke" / "lab-smoke" / "protocol.json").read_text())
        self.sk = self.t / "skill"
        shutil.copytree(HERE / "fixtures" / "skills" / "kestrel-marker", self.sk)
        proto["skills"]["kestrel-marker"]["source"] = str(self.sk)
        self.pp = self.t / "exp" / "protocol.json"
        self.pp.parent.mkdir()
        self.pp.write_text(json.dumps(proto))
        self.root = str(HERE / "fixtures" / "instruments")
        self.runs = self.t / "runs"
        freeze.write(self.pp, self.root)

    def ctx(self):
        return runner.Context(self.pp, self.root, str(self.runs))

    def entries(self, ctx, arms=("placebo", "kestrel-named"), tag="matrix"):
        return runner.orderEntries(ctx.proto["experiment"], ctx.freezeId, ["claude-haiku-5-5"], list(arms), 1, tag)

    def test_agent_sees_opaque_cwd_and_allowlisted_env(self):
        ctx = self.ctx()
        recs = runner.execute(ctx, self.entries(ctx, ("kestrel-named",)), lambda e: "PASS", log=lambda *_: None)
        self.assertEqual(recs[0]["failureClass"], None)
        out = self.fakeOut.read_text()
        cwd = [x for x in out.splitlines() if x.startswith("PWD_REAL=")][0]
        for word in ("lab-smoke", "kestrel", "named", "haiku", "placebo"):
            self.assertNotIn(word, cwd.replace(str(self.t), ""))
        names = {x[8:] for x in out.splitlines() if x.startswith("ENVNAME=")}
        for bad in ("HERDR_SOCKET_PATH", "ARBOR_LAB_INSTRUMENTS", "OLDPWD"):
            self.assertNotIn(bad, names)
        self.assertIn("GIT_SSH_COMMAND", names)
        self.assertNotIn("BOOK=launch.json", out)  # launch.json is written after the run
        for shim in ("ssh", "scp", "gh"):
            self.assertIn(shim, out)
        mp = paths.readJson(ctx.expDir / "trial-dirs.json")
        self.assertEqual(len(mp), 1)
        self.assertEqual(recs[0]["evidenceClass"], paths.EVIDENCE_CLASS)
        self.assertFalse(any((d / "ws" / ".claude").exists() for d in self.runs.iterdir()))
        launchJson = paths.readJson(trial.recordDir(ctx.expDir, "matrix", recs[0]["trialId"]) / "launch.json")
        self.assertIn("HERDR_SOCKET_PATH", launchJson["envNamesRemoved"])
        self.assertEqual(launchJson["trialDir"], list(mp.values())[0])

    def test_records_from_an_older_freeze_are_never_reused(self):
        ctx = self.ctx()
        e = self.entries(ctx, ("placebo",), "calib")
        runner.execute(ctx, e, lambda x: "CALIBRATION", log=lambda *_: None)
        self.assertTrue(trial.isComplete(ctx.expDir, e[0]["trialId"], ctx.freezeId, "calib"))
        oldId = ctx.freezeId
        (self.sk / "NOTES.md").write_text("changed after the first freeze\n")
        proto = json.loads(self.pp.read_text())
        proto["skills"]["kestrel-marker"].pop("skillMdSha256", None)
        self.pp.write_text(json.dumps(proto))
        freeze.write(self.pp, self.root, refreeze=True)  # archives the old trials
        self.assertFalse((self.pp.parent / "trials-calib").exists())
        ctx2 = self.ctx()
        self.assertNotEqual(ctx2.freezeId, oldId)
        # a record that slipped back in under the old freeze id is archived, not reused
        paths.writeJson(trial.recordDir(ctx2.expDir, "calib", e[0]["trialId"]) / "record.json",
                        {"freezeId": oldId, "failureClass": None})
        lines = []
        e2 = self.entries(ctx2, ("placebo",), "calib")
        recs = runner.execute(ctx2, e2, lambda x: "CALIBRATION", log=lines.append)
        self.assertTrue(any(x.startswith("stale ") for x in lines))
        self.assertEqual(recs[0]["freezeId"], ctx2.freezeId)
        self.assertTrue((ctx2.expDir / "trials-stale" / oldId[:12] / e2[0]["trialId"]).is_dir())

    def test_freeze_change_during_run_stops_before_the_next_launch(self):
        ctx = self.ctx()
        (self.sk / "NOTES.md").write_text("edited mid-run\n")
        lines = []
        recs = runner.execute(ctx, self.entries(ctx), lambda e: "PASS", log=lines.append)
        self.assertEqual(recs, [])
        self.assertTrue(runner.stopFile(ctx.expDir).is_file())
        self.assertFalse(self.runs.exists() and any(self.runs.iterdir()))

    def test_installed_skill_must_match_the_freeze(self):
        ctx = self.ctx()
        e = self.entries(ctx, ("kestrel-named",))[0]
        spec = {"trialId": e["trialId"], "experiment": ctx.proto["experiment"], "tag": "matrix", "model": e["model"],
                "arm": e["arm"], "effort": "low", "trigger": "t"}
        rec = trial.run(spec, ctx.proto, ctx.expDir, ctx.instrDir, ctx.meta, ctx.freezeId, ctx.defaults, "PASS",
                        str(self.runs), {"kestrel-marker": "0" * 64})
        self.assertEqual(rec["failureClass"], "HARNESS_FAULT")
        self.assertIn("source changed after freezing", rec["failureDetail"])

    def test_quota_record_is_kept_when_rerun(self):
        ctx = self.ctx()
        e = self.entries(ctx, ("placebo",))[0]
        paths.writeJson(trial.recordDir(ctx.expDir, "matrix", e["trialId"]) / "record.json",
                        {"freezeId": ctx.freezeId, "failureClass": "QUOTA_OR_AUTH"})
        runner.execute(ctx, [e], lambda x: "PASS", log=lambda *_: None)
        kept = list((ctx.expDir / "trials-excluded").glob(e["trialId"] + ".*"))
        self.assertEqual(len(kept), 1)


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


if __name__ == "__main__":
    unittest.main()
