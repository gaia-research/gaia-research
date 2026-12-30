#!/usr/bin/env python3
"""Proposal checker for the draft Hell-Heaven result record (gaia.hh-result/v1, placeholder id).

PROPOSAL, DRAFT 2026-12-03. This is an illustration of the validity rules in
docs/research/hh-result-payload-proposal.md, written so the worked examples can be checked. It is not a
validator of record, it is wired into no CI, and passing it admits, accepts or stamps nothing.

Usage:
    python3 scripts/hh-result-proposal/check.py <record.json> [--repo <gaia-research checkout>]

Exit 0 when every rule holds, 1 when any rule fails (fail closed), 2 on usage errors.
With --repo, every *Sha256 reference is resolved against the blobs under experiments/ at the record's
sourceRevision commit (read with git cat-file, never git show), and every cited contrast is compared with
the summary file it names. Receipt digests resolve only to research-side drafts here; resolution in the
Tree store is the Tree's check and is reported as not run.
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import jsonschema

SCHEMA_PATH = Path(__file__).resolve().parents[2] / "docs" / "research" / "hh-result-payload.proposed.schema.json"
H = ["H1", "H2", "H3", "H4", "H5"]
S = ["S1", "S2", "S3", "S4", "S5"]
U = ["U1", "U2", "U3", "U4", "U5"]
TIERS = ["low", "med", "high", "xhigh"]
PREDICTION_CLASSES = {"prediction-from-inspection", "probe-observation-smoke"}
INSPECTION_CLASSES = {"prediction-from-inspection", "static-inspection"}
CLEAN_CLASSES = {"probe-observation-clean", "benchmark-trial"}


def canonicalDigest(value) -> str:
    """The Tree's contentDigest: sha256 of sorted-key, compact, UTF-8 JSON without a trailing newline."""
    data = json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    return hashlib.sha256(data).hexdigest()


def passes(rows, names):
    return [rows[n]["value"] == "pass" for n in names]


def derive(result, denyStatus):
    rows = result["rows"]
    heaven = all(passes(rows, H))
    ultra = all(passes(rows, U))
    prefix = 0
    for ok in passes(rows, S):
        if not ok:
            break
        prefix += 1
    if denyStatus == "deny-listed" or prefix == 0:
        tier = None
    elif prefix == 5:
        tier = "max" if result["environmentGateVerified"] else "xhigh"
    else:
        tier = TIERS[prefix - 1]
    earned = []
    if heaven:
        earned.append(("heaven-native", H))
    if tier is not None:
        earned.append(("hell-safe", S[:prefix]))
    if ultra:
        earned.append(("ultra-ready", U))
    if not earned:
        primary = "none"
    else:
        # Rubric 3.4: most supporting rows whose evidence class is direct (not prediction-from-inspection);
        # ties keep the fixed precedence heaven-native, hell-safe, ultra-ready (the order of `earned`).
        def direct(names):
            return sum(1 for n in names if rows[n]["evidenceClass"] != "prediction-from-inspection")
        best = max(direct(names) for _, names in earned)
        primary = next(stamp for stamp, names in earned if direct(names) == best)
    return {"heavenNative": heaven, "hellSafeTier": tier, "ultraReady": ultra, "primary": primary}, prefix


def loadBearing(result, denyStatus, prefix):
    """Rows whose value decides a derived verdict, positive or negative."""
    rows = result["rows"]
    out = set()
    for group in (H, U):
        values = passes(rows, group)
        out.update(group if all(values) else [n for n, ok in zip(group, values) if not ok])
    if denyStatus != "deny-listed":
        out.update(S[:prefix])
        if prefix < 5:
            out.add(S[prefix])
    return sorted(out)


def checkRecord(record):
    errors, warnings = [], []
    deny = record["denyList"]
    if (deny["status"] == "no") != (deny["class"] is None):
        errors.append("denyList: class must be null exactly when status is no")
    scopes = set()
    for i, result in enumerate(record["results"]):
        where = "results[%d]" % i
        scope, labelers, rows = result["scope"], result["labelers"], result["rows"]
        key = (scope["harness"]["name"], scope["harness"]["version"], scope["model"]["requested"], scope["effort"], scope["launchPosture"])
        if key in scopes:
            errors.append("%s: scope tuple repeats an earlier result" % where)
        scopes.add(key)
        if scope["launcher"] is not None and scope["harness"]["binarySha256"] is None:
            errors.append("%s.scope: a launcher-made result must record the harness binary sha256" % where)
        if scope["launcher"] is None and scope["launchReceiptSha256s"]:
            errors.append("%s.scope: launch receipts without a launcher" % where)
        derived, prefix = derive(result, deny["status"])
        for field, value in derived.items():
            if result["verdicts"][field] != value:
                errors.append("%s.verdicts.%s is %r; the rubric derives %r" % (where, field, result["verdicts"][field], value))
        quals = set(result["verdicts"]["qualifiers"])
        if derived["hellSafeTier"] == "xhigh" and "composition-unverified" not in quals:
            errors.append("%s: an xhigh tier requires the composition-unverified qualifier (rubric 6)" % where)
        if derived["hellSafeTier"] is not None and rows["S4"]["value"] == "fail" and "environment" not in quals:
            warnings.append("%s: S4 fails under a derived tier; if the failure is environment-relative the environment qualifier is mandatory (rubric 6)" % where)
        for name, row in rows.items():
            hasContrasts = bool(row["contrasts"])
            if row["evidenceClass"] in INSPECTION_CLASSES and hasContrasts:
                errors.append("%s.rows.%s: an inspection row cites no contrast" % (where, name))
            if row["evidenceClass"] not in INSPECTION_CLASSES and not hasContrasts:
                errors.append("%s.rows.%s: a %s row must cite at least one contrast" % (where, name, row["evidenceClass"]))
            for c in row["contrasts"]:
                if c["calibrationClass"] == "invalid":
                    errors.append("%s.rows.%s: cites contrast %s whose calibration class is invalid" % (where, name, c["contrastId"]))
        n = labelers["count"]
        if len(labelers["worksheetSha256s"]) != n:
            errors.append("%s.labelers: worksheetSha256s must list one worksheet per labeler" % where)
        agreement = labelers["agreement"]
        if n == 1:
            if labelers["rowsSource"] != "single-labeler" or agreement != {"status": "not-applicable-single-labeler", "rowsAgreed": None, "verdictsAgreed": None}:
                errors.append("%s.labelers: one labeler means rowsSource single-labeler and agreement not applicable" % where)
        else:
            if labelers["rowsSource"] == "single-labeler" or agreement["status"] != "measured" or agreement["rowsAgreed"] is None or agreement["verdictsAgreed"] is None:
                errors.append("%s.labelers: two or more labelers need measured agreement and unanimous or adjudicated rows" % where)
            if labelers["rowsSource"] == "unanimous" and agreement["rowsAgreed"] != 15:
                errors.append("%s.labelers: unanimous rows need rowsAgreed 15" % where)
        if (labelers["rowsSource"] == "adjudicated") != (labelers["adjudicationSha256"] is not None):
            errors.append("%s.labelers: adjudicationSha256 is set exactly when rowsSource is adjudicated" % where)

        predictionReasons = sorted({row["evidenceClass"] for row in rows.values() if row["evidenceClass"] in PREDICTION_CLASSES})
        if record["recordKind"] == "stamp-candidate":
            reasons = []
            if predictionReasons:
                reasons.append("rows at %s make it a prediction record" % ", ".join(predictionReasons))
            if scope["launcher"] is None or not scope["launchReceiptSha256s"]:
                reasons.append("no launcher of record and launch receipts (B7)")
            if scope["environmentClass"] != "clean-isolated" or not scope["cleanSandboxedInstalls"]:
                reasons.append("not clean sandboxed installs (B5): %s, cleanSandboxedInstalls %s" % (scope["environmentClass"], scope["cleanSandboxedInstalls"]))
            if n < 2 or labelers["rowsSource"] == "single-labeler":
                reasons.append("fewer than two labelers with unanimous or adjudicated rows (rubric 7)")
            for name in loadBearing(result, deny["status"], prefix):
                row = rows[name]
                if row["evidenceClass"] not in CLEAN_CLASSES:
                    reasons.append("load-bearing row %s is %s" % (name, row["evidenceClass"]))
                elif not any(c["calibrationClass"] == "informative" and c["word"] != "not-testable" for c in row["contrasts"]):
                    reasons.append("load-bearing row %s cites no informative, testable contrast" % name)
            for reason in reasons:
                errors.append("%s: not stamp-eligible: %s" % (where, reason))
    return errors, warnings


def blobsAt(repo, commit, prefix="experiments"):
    """sha256 of file bytes -> (path, bytes) for every blob under prefix at commit, via git cat-file."""
    listing = subprocess.run(["git", "-C", repo, "ls-tree", "-r", commit, prefix], check=True, capture_output=True, text=True).stdout
    entries = [line.split("\t", 1) for line in listing.splitlines() if line]
    entries = [(meta.split()[2], path) for meta, path in entries if meta.split()[1] == "blob"]
    proc = subprocess.run(["git", "-C", repo, "cat-file", "--batch"], input="".join("%s\n" % oid for oid, _ in entries).encode(),
                          check=True, capture_output=True)
    out, data, pos = {}, proc.stdout, 0
    for _, path in entries:
        headerEnd = data.index(b"\n", pos)
        size = int(data[pos:headerEnd].split()[2])
        body = data[headerEnd + 1: headerEnd + 1 + size]
        pos = headerEnd + 1 + size + 1
        out[hashlib.sha256(body).hexdigest()] = (path, body)
    return out


def resolve(record, repo):
    errors, notes = [], []
    blobs = blobsAt(repo, record["sourceRevision"]["commit"])
    drafts = {}
    for path, body in blobs.values():
        if "/arbor-proposal/" in path and path.endswith(".json"):
            try:
                drafts[canonicalDigest(json.loads(body))] = (path, json.loads(body))
            except ValueError:
                pass
    for i, result in enumerate(record["results"]):
        where = "results[%d]" % i
        for sha in result["labelers"]["worksheetSha256s"]:
            if sha not in blobs:
                errors.append("%s: worksheet %s not found at sourceRevision" % (where, sha))
        for name, row in result["rows"].items():
            for c in row["contrasts"]:
                tag = "%s.rows.%s contrast %s/%s" % (where, name, c["contrastId"], c["metric"])
                if c["summarySha256"] not in blobs:
                    errors.append("%s: summary %s not found at sourceRevision" % (tag, c["summarySha256"]))
                    continue
                summary = json.loads(blobs[c["summarySha256"]][1])
                contrast = next((x for x in summary["contrasts"] if x["id"] == c["contrastId"]), None)
                found = None
                if contrast is not None:
                    for group in contrast["rows"].values():
                        if c["metric"] in group:
                            found = group[c["metric"]]
                            break
                if found is None:
                    errors.append("%s: contrast or metric not in the summary" % tag)
                    continue
                if (found["word"], found["control"]["n"], found["treatment"]["n"]) != (c["word"], c["nControl"], c["nTreatment"]):
                    errors.append("%s: word or n differs from the summary (%s, %d, %d)" % (tag, found["word"], found["control"]["n"], found["treatment"]["n"]))
                if summary.get("freezeId") not in result["scope"]["freezeIds"]:
                    errors.append("%s: the summary's freezeId is not in scope.freezeIds" % tag)
                if summary.get("model") != result["scope"]["model"]["requested"] or summary.get("effort") != result["scope"]["effort"]:
                    errors.append("%s: the summary's model or effort differs from the scope" % tag)
                draft = drafts.get(c["receiptDigest"])
                if draft is None:
                    errors.append("%s: receipt digest %s matches no research-side draft (Tree store not checked here)" % (tag, c["receiptDigest"]))
                else:
                    shas = {a["sha256"] for a in draft[1]["provenance"]["artifacts"]}
                    if c["summarySha256"] not in shas:
                        errors.append("%s: the receipt's provenance does not carry this summary" % tag)
                    if draft[1]["skill"] != record["subject"]:
                        errors.append("%s: the receipt's skill pin differs from the subject" % tag)
                    notes.append("%s: receipt digest resolves to the draft %s (not admitted to the Tree store)" % (tag, draft[0]))
    return errors, notes


def main(argv):
    args = argv[1:]
    repo = None
    if "--repo" in args:
        k = args.index("--repo")
        repo = args[k + 1]
        del args[k:k + 2]
    if len(args) != 1:
        print(__doc__)
        return 2
    record = json.loads(Path(args[0]).read_text(encoding="utf-8"))
    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    validator = jsonschema.Draft7Validator(schema, format_checker=jsonschema.FormatChecker())
    schemaErrors = sorted(validator.iter_errors(record), key=lambda e: list(e.path))
    print("record: %s" % args[0])
    print("resultDigest (Tree canonical form): %s" % canonicalDigest(record))
    if schemaErrors:
        for e in schemaErrors:
            print("FAIL schema %s: %s" % ("/".join(str(p) for p in e.path) or "$", e.message))
        return 1
    print("ok   schema gaia.hh-result/v1 (draft-07, closed objects)")
    errors, warnings = checkRecord(record)
    notes = []
    if repo:
        resolveErrors, notes = resolve(record, repo)
        errors += resolveErrors
    for w in warnings:
        print("warn %s" % w)
    for n in notes:
        print("note %s" % n)
    for e in errors:
        print("FAIL %s" % e)
    if errors:
        print("REJECTED (%d rule failures); a Tree reader would project unavailable-unsupported-payload" % len(errors))
        return 1
    print("ok   derivation, labeler and record-kind rules%s" % ("; references resolved at sourceRevision" if repo else "; references not resolved (no --repo)"))
    print("VALID as a %s" % record["recordKind"])
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
