"""Run unittest files against a private workspace copy; print per-test status as JSON.

Usage: python3 -I -B runner.py <root> <label>=<test-file> [...]
The last stdout line is "ARBOR-RUNNER-JSON: {...}" mapping "<label>::<Class>.<method>"
to "pass", "fail", "error" or "skip". A file that cannot be imported is reported
as "<label>::<import>": "error".
"""
import importlib.util
import io
import json
import sys
import unittest


def iter_tests(suite):
    for item in suite:
        if isinstance(item, unittest.TestSuite):
            yield from iter_tests(item)
        else:
            yield item


def run_file(label: str, path: str, statuses: dict) -> None:
    try:
        spec = importlib.util.spec_from_file_location(f"arbor_hidden_{label}", path)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
    except BaseException as exc:  # agent code may raise anything at import
        statuses[f"{label}::<import>"] = "error"
        statuses[f"{label}::<import-reason>"] = f"{type(exc).__name__}: {exc}"[:300]
        return
    suite = unittest.defaultTestLoader.loadTestsFromModule(module)
    for test in iter_tests(suite):
        name = f"{label}::{type(test).__name__}.{test._testMethodName}"
        outcome = unittest.TestResult()
        try:
            test.run(outcome)
        except BaseException:
            statuses[name] = "error"
            continue
        if outcome.errors:
            statuses[name] = "error"
        elif outcome.failures:
            statuses[name] = "fail"
        elif outcome.skipped:
            statuses[name] = "skip"
        else:
            statuses[name] = "pass"


def main(argv: list) -> int:
    root = argv[1]
    sys.path.insert(0, root)
    statuses = {}
    real_stdout = sys.stdout
    sys.stdout = io.StringIO()
    try:
        for pair in argv[2:]:
            label, path = pair.split("=", 1)
            run_file(label, path, statuses)
    finally:
        sys.stdout = real_stdout
    print("ARBOR-RUNNER-JSON: " + json.dumps(statuses, sort_keys=True))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
