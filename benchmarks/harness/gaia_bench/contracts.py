"""Strict validators for benchmark requests, results, and B5 qualification receipts."""

from __future__ import annotations

import math
import re
from datetime import datetime
from typing import Any

from .hashing import scan_for_leaks, verify_seal

SHA256_RE = re.compile(r"^[a-f0-9]{64}$")
SHA40_RE = re.compile(r"^[a-f0-9]{40}$")
BREQ_RE = re.compile(r"^BREQ-[0-9]{4}-[0-9]{4}-[A-Z0-9-]+$")
ARM_ID_RE = re.compile(r"^[a-z0-9-]+$")
PY_VER_RE = re.compile(r"^[0-9]+\.[0-9]+$")
RFC3339_RE = re.compile(
    r"^\d{4}-\d{2}-\d{2}[Tt]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:([Zz])|([+-])(\d{2}):(\d{2}))$"
)

REQUIRED_REQUEST_FIELDS = [
    "schema",
    "requestId",
    "title",
    "createdAt",
    "skill",
    "researchQuestion",
    "hypothesis",
    "methodology",
    "arms",
    "fixtures",
    "trialCount",
    "environmentRequirements",
    "allowedToolsAndPermissions",
    "isolationRequirements",
    "limits",
    "acceptanceCriteria",
    "evidenceAndResultSchema",
    "reportingDestination",
    "publicationRestrictions",
    "lifecycle",
]

VALID_LIFECYCLE_STATES = {
    "ready",
    "claimed",
    "running",
    "blocked",
    "submitted",
    "verified",
    "completed",
}

REQUIRED_PROBES = [
    "arm_separation",
    "cross_trial_contamination",
    "fs_and_process_isolation",
    "credential_exposure",
    "network_restrictions",
    "harness_and_model_identity",
    "reproducible_env_prep",
    "cleanup_and_teardown",
    "receipt_integrity",
]

GSB_WEIGHTS = {
    "performance": 0.40,
    "reliability": 0.30,
    "triggering": 0.20,
    "efficiency": 0.10,
}


def _require_non_empty_str(
    obj: dict[str, Any], key: str, path: str, errors: list[str], *, min_length: int = 1
) -> None:
    val = obj.get(key)
    if not isinstance(val, str) or not val.strip() or len(val) < min_length:
        errors.append(f"{path}.{key} must be a non-empty string (minLength={min_length})")


def _check_object_keys(
    obj: dict[str, Any],
    required: set[str] | tuple[str, ...] | list[str],
    path: str,
    errors: list[str],
    optional: set[str] | tuple[str, ...] = (),
) -> None:
    req_set = set(required)
    allowed = req_set | set(optional)
    missing = sorted(req_set - set(obj.keys()))
    if missing:
        errors.append(f"{path} missing required field(s): {', '.join(missing)}")
    extra = sorted(set(obj.keys()) - allowed)
    if extra:
        errors.append(f"{path} contains {len(extra)} unknown field(s)")


def _in_enum(value: Any, allowed: set[str]) -> bool:
    return isinstance(value, str) and value in allowed


def _is_valid_datetime(value: Any) -> bool:
    if not isinstance(value, str):
        return False
    m = RFC3339_RE.fullmatch(value)
    if not m:
        return False
    if m.group(3) is not None and m.group(4) is not None:
        tz_hr = int(m.group(3))
        tz_min = int(m.group(4))
        if not (0 <= tz_hr <= 23 and 0 <= tz_min <= 59):
            return False
    candidate = value[:-1] + "+00:00" if value[-1] in {"Z", "z"} else value
    try:
        parsed = datetime.fromisoformat(candidate)
    except ValueError:
        return False
    return parsed.tzinfo is not None


def _is_int(value: Any, *, minimum: int = 0) -> bool:
    return isinstance(value, int) and not isinstance(value, bool) and value >= minimum


def _is_num(value: Any, *, minimum: float | None = None, maximum: float | None = None) -> bool:
    if isinstance(value, bool):
        return False
    if isinstance(value, int):
        pass
    elif isinstance(value, float):
        if not math.isfinite(value):
            return False
    else:
        return False
    if minimum is not None and value < minimum:
        return False
    if maximum is not None and value > maximum:
        return False
    return True


def _has_approved_provenance(review: Any, path: str, errors: list[str], *, require_commit_sha: bool) -> bool:
    if not isinstance(review, dict) or review.get("verdict") != "approved":
        return False
    ok = True
    reviewer = review.get("reviewer")
    if not isinstance(reviewer, str) or not reviewer.strip():
        errors.append(f"{path}.reviewer must be a non-empty string when verdict is 'approved'")
        ok = False
    if not _is_valid_datetime(review.get("reviewedAtUtc")):
        errors.append(f"{path}.reviewedAtUtc must be a valid RFC 3339 date-time string when verdict is 'approved'")
        ok = False
    if require_commit_sha:
        commit_sha = review.get("commitSha")
        if not isinstance(commit_sha, str) or not commit_sha.strip():
            errors.append(f"{path}.commitSha must be a non-empty string when verdict is 'approved'")
            ok = False
    return ok


def _validate_seal_object(seal: Any, path: str, errors: list[str]) -> None:
    if not isinstance(seal, dict):
        errors.append(f"{path} must be an object")
        return
    _check_object_keys(seal, ("algorithm", "canonicalSealSha256"), path, errors)
    if seal.get("algorithm") != "sha256":
        errors.append(f"{path}.algorithm must equal 'sha256'")
    _require_sha256(seal, "canonicalSealSha256", path, errors)


def _require_sha256(obj: dict[str, Any], key: str, path: str, errors: list[str]) -> None:
    val = obj.get(key)
    if not isinstance(val, str) or not SHA256_RE.fullmatch(val):
        errors.append(f"{path}.{key} must be a 64-char lowercase hex sha256")


def _validate_arm(arm: Any, path: str, errors: list[str]) -> None:
    if not isinstance(arm, dict):
        errors.append(f"{path} must be an object")
        return
    _check_object_keys(
        arm,
        ("armId", "kind", "route", "description", "executionMode"),
        path,
        errors,
        optional=("scriptRelPath", "notes"),
    )
    for req in ("armId", "kind", "route", "executionMode"):
        _require_non_empty_str(arm, req, path, errors)
    _require_non_empty_str(arm, "description", path, errors, min_length=5)
    if "scriptRelPath" in arm and arm["scriptRelPath"] is not None and not isinstance(arm["scriptRelPath"], str):
        errors.append(f"{path}.scriptRelPath must be string or null")
    if "notes" in arm and not isinstance(arm["notes"], str):
        errors.append(f"{path}.notes must be a string")
    arm_id = arm.get("armId")
    if isinstance(arm_id, str) and not ARM_ID_RE.fullmatch(arm_id):
        errors.append(f"{path}.armId must match ^[a-z0-9-]+$")
    if not _in_enum(
        arm.get("kind"),
        {
            "baseline",
            "route-matched-placebo",
            "sham-control",
            "upstream-mode-comparator",
            "skill-enabled",
            "qualification-probe",
        },
    ):
        errors.append(f"{path}.kind is invalid")
    if not _in_enum(arm.get("route"), {"floor", "curated", "product-floor", "offline-harness", "sandbox-probe"}):
        errors.append(f"{path}.route is invalid")
    if not _in_enum(arm.get("executionMode"), {"offline-fixture-eval", "agent-adapter", "sandbox-qualification"}):
        errors.append(f"{path}.executionMode is invalid")


def validate_request(data: Any) -> list[str]:
    errors: list[str] = []
    if not isinstance(data, dict):
        return ["request root must be an object"]

    for field in REQUIRED_REQUEST_FIELDS:
        if field not in data:
            errors.append(f"missing required field: {field}")

    extra = sorted(set(data.keys()) - set(REQUIRED_REQUEST_FIELDS))
    if extra:
        errors.append(f"unknown top-level request field(s) ({len(extra)})")

    if data.get("schema") != "gaia.benchmark-request/v1":
        errors.append("schema must equal 'gaia.benchmark-request/v1'")
    req_id = data.get("requestId")
    if not isinstance(req_id, str) or not BREQ_RE.fullmatch(req_id):
        errors.append("requestId must match ^BREQ-[0-9]{4}-[0-9]{4}-[A-Z0-9-]+$")
    _require_non_empty_str(data, "title", "request", errors, min_length=5)
    if not _is_valid_datetime(data.get("createdAt")):
        errors.append("request.createdAt must be a valid RFC 3339 date-time string")
    _require_non_empty_str(data, "researchQuestion", "request", errors, min_length=10)
    _require_non_empty_str(data, "hypothesis", "request", errors, min_length=10)

    skill = data.get("skill")
    if isinstance(skill, dict):
        _check_object_keys(
            skill,
            ("id", "name", "author", "upstreamSource", "registryPath", "exactRevision", "contentSha256", "isSyntheticCanary"),
            "request.skill",
            errors,
            optional=("pinnedArtifacts",),
        )
        for k in ("id", "name", "author", "upstreamSource", "exactRevision"):
            _require_non_empty_str(skill, k, "request.skill", errors)
        _require_sha256(skill, "contentSha256", "request.skill", errors)
        if not isinstance(skill.get("isSyntheticCanary"), bool):
            errors.append("request.skill.isSyntheticCanary must be a boolean")
        reg = skill.get("registryPath")
        if reg is not None and not isinstance(reg, str):
            errors.append("request.skill.registryPath must be string or null")
        if "pinnedArtifacts" in skill:
            arts = skill["pinnedArtifacts"]
            if not isinstance(arts, list):
                errors.append("request.skill.pinnedArtifacts must be an array")
            else:
                for idx, art in enumerate(arts):
                    apath = f"request.skill.pinnedArtifacts[{idx}]"
                    if not isinstance(art, dict):
                        errors.append(f"{apath} must be an object")
                        continue
                    _check_object_keys(
                        art,
                        ("role", "upstreamUrl", "relPath", "exactRevision", "sha256"),
                        apath,
                        errors,
                    )
                    for ak in ("role", "upstreamUrl", "relPath", "exactRevision"):
                        _require_non_empty_str(art, ak, apath, errors)
                    _require_sha256(art, "sha256", apath, errors)
    else:
        errors.append("request.skill must be an object")

    meth = data.get("methodology")
    if isinstance(meth, dict):
        _check_object_keys(
            meth,
            ("kind", "gsbAlignment", "arborAlignment", "summary", "protocolRef"),
            "request.methodology",
            errors,
            optional=("evaluationScope", "sampleIndependence", "oracleReviewStatus", "nonClaims"),
        )
        if not _in_enum(meth.get("kind"), {"smoke", "sandbox-qualification", "component-diagnostic", "skill-benchmark"}):
            errors.append("request.methodology.kind is invalid")
        if "evaluationScope" in meth and not _in_enum(
            meth.get("evaluationScope"),
            {"harness-smoke", "sandbox-qualification", "component-oracle-diagnostic", "paired-agent-benchmark"},
        ):
            errors.append("request.methodology.evaluationScope is invalid")
        if "sampleIndependence" in meth and not _in_enum(
            meth.get("sampleIndependence"),
            {"deterministic-repeats-not-independent-samples", "independent-stochastic-trials"},
        ):
            errors.append("request.methodology.sampleIndependence is invalid")
        if "oracleReviewStatus" in meth and not _in_enum(
            meth.get("oracleReviewStatus"),
            {"synthetic-canary", "author-draft", "independently-reviewed"},
        ):
            errors.append("request.methodology.oracleReviewStatus is invalid")
        if "nonClaims" in meth:
            nc = meth["nonClaims"]
            if not isinstance(nc, list) or not all(isinstance(x, str) and x.strip() for x in nc):
                errors.append("request.methodology.nonClaims must be an array of non-empty strings")
        gsb = meth.get("gsbAlignment")
        if isinstance(gsb, dict):
            _check_object_keys(gsb, ("pillarsEvaluated", "exploratoryOnly"), "request.methodology.gsbAlignment", errors)
            pillars = gsb.get("pillarsEvaluated")
            if not isinstance(pillars, list) or not all(
                _in_enum(p, {"performance", "reliability", "triggering", "efficiency"}) for p in pillars
            ):
                errors.append("request.methodology.gsbAlignment.pillarsEvaluated must be an array of valid pillars")
            if not isinstance(gsb.get("exploratoryOnly"), bool):
                errors.append("request.methodology.gsbAlignment.exploratoryOnly must be a boolean")
        else:
            errors.append("request.methodology.gsbAlignment must be an object")

        arbor = meth.get("arborAlignment")
        if isinstance(arbor, dict):
            _check_object_keys(
                arbor,
                ("routeMatchedPlacebo", "fourAxesRequired", "b5TargetStatus", "heldClaimsUntouched"),
                "request.methodology.arborAlignment",
                errors,
            )
            if not isinstance(arbor.get("routeMatchedPlacebo"), bool):
                errors.append("request.methodology.arborAlignment.routeMatchedPlacebo must be a boolean")
            if not isinstance(arbor.get("fourAxesRequired"), bool):
                errors.append("request.methodology.arborAlignment.fourAxesRequired must be a boolean")
            if not _in_enum(arbor.get("b5TargetStatus"), {"not-applicable", "candidate-probe", "required"}):
                errors.append("request.methodology.arborAlignment.b5TargetStatus is invalid")
            if arbor.get("heldClaimsUntouched") is not True:
                errors.append("request.methodology.arborAlignment.heldClaimsUntouched must be true")
        else:
            errors.append("request.methodology.arborAlignment must be an object")
        _require_non_empty_str(meth, "summary", "request.methodology", errors, min_length=10)
        _require_non_empty_str(meth, "protocolRef", "request.methodology", errors)
    else:
        errors.append("request.methodology must be an object")

    arms = data.get("arms")
    if isinstance(arms, dict):
        _check_object_keys(arms, ("baseline", "comparators", "skillEnabled"), "request.arms", errors)
        baseline = arms.get("baseline")
        skill_enabled = arms.get("skillEnabled")
        comps = arms.get("comparators")
        _validate_arm(baseline, "request.arms.baseline", errors)
        _validate_arm(skill_enabled, "request.arms.skillEnabled", errors)
        if isinstance(baseline, dict) and not _in_enum(baseline.get("kind"), {"baseline", "qualification-probe"}):
            errors.append("request.arms.baseline.kind must be 'baseline' or 'qualification-probe'")
        if isinstance(skill_enabled, dict) and not _in_enum(skill_enabled.get("kind"), {"skill-enabled", "qualification-probe"}):
            errors.append("request.arms.skillEnabled.kind must be 'skill-enabled' or 'qualification-probe'")

        seen_arm_ids: set[str] = set()
        if isinstance(baseline, dict) and isinstance(baseline.get("armId"), str):
            seen_arm_ids.add(baseline["armId"])

        if not isinstance(comps, list):
            errors.append("request.arms.comparators must be an array")
        else:
            for idx, comp in enumerate(comps):
                _validate_arm(comp, f"request.arms.comparators[{idx}]", errors)
                if isinstance(comp, dict):
                    if not _in_enum(comp.get("kind"), {"route-matched-placebo", "sham-control", "upstream-mode-comparator"}):
                        errors.append(f"request.arms.comparators[{idx}].kind must be comparator role")
                    cid = comp.get("armId")
                    if isinstance(cid, str):
                        if cid in seen_arm_ids:
                            errors.append(f"duplicate armId in request.arms.comparators[{idx}]")
                        seen_arm_ids.add(cid)

        if isinstance(skill_enabled, dict) and isinstance(skill_enabled.get("armId"), str):
            sid = skill_enabled["armId"]
            if sid in seen_arm_ids:
                errors.append("duplicate armId in request.arms.skillEnabled")
            seen_arm_ids.add(sid)
    else:
        errors.append("request.arms must be an object")

    fixtures = data.get("fixtures")
    if isinstance(fixtures, dict):
        _check_object_keys(
            fixtures,
            ("bundlePath", "bundleVersion", "bundleSha256", "expectedOutcomes"),
            "request.fixtures",
            errors,
        )
        _require_non_empty_str(fixtures, "bundlePath", "request.fixtures", errors)
        _require_non_empty_str(fixtures, "bundleVersion", "request.fixtures", errors)
        _require_sha256(fixtures, "bundleSha256", "request.fixtures", errors)
        exp = fixtures.get("expectedOutcomes")
        if not isinstance(exp, dict):
            errors.append("request.fixtures.expectedOutcomes must be an object")
        else:
            _check_object_keys(
                exp,
                ("baselinePassRateRange", "skillEnabledPassRateRange", "placeboMaxDeltaPassRate", "notes"),
                "request.fixtures.expectedOutcomes",
                errors,
            )
            for rng_key in ("baselinePassRateRange", "skillEnabledPassRateRange"):
                rng = exp.get(rng_key)
                if (
                    not isinstance(rng, list)
                    or len(rng) != 2
                    or any(not _is_num(x, minimum=0.0, maximum=1.0) for x in rng)
                    or rng[0] > rng[1]
                ):
                    errors.append(f"request.fixtures.expectedOutcomes.{rng_key} must be [min, max] within [0, 1]")
            delta = exp.get("placeboMaxDeltaPassRate")
            if delta is not None and not _is_num(delta, minimum=0.0):
                errors.append("request.fixtures.expectedOutcomes.placeboMaxDeltaPassRate must be finite number >= 0 or null")
            _require_non_empty_str(exp, "notes", "request.fixtures.expectedOutcomes", errors)
    else:
        errors.append("request.fixtures must be an object")

    tc = data.get("trialCount")
    if isinstance(tc, dict):
        _check_object_keys(
            tc,
            ("required", "minimumPerArm", "repeatPolicy", "randomizationSeed"),
            "request.trialCount",
            errors,
        )
        for k in ("required", "minimumPerArm"):
            val = tc.get(k)
            if not isinstance(val, int) or isinstance(val, bool) or val < 1:
                errors.append(f"request.trialCount.{k} must be an integer >= 1")
        if not isinstance(tc.get("randomizationSeed"), int) or isinstance(tc.get("randomizationSeed"), bool):
            errors.append("request.trialCount.randomizationSeed must be an integer")
        _require_non_empty_str(tc, "repeatPolicy", "request.trialCount", errors)
    else:
        errors.append("request.trialCount must be an object")

    env_req = data.get("environmentRequirements")
    if isinstance(env_req, dict):
        _check_object_keys(
            env_req,
            ("minPython", "allowedOS", "networkRequired", "privilegesRequired", "vmRequired", "notes"),
            "request.environmentRequirements",
            errors,
        )
        min_py = env_req.get("minPython")
        if not isinstance(min_py, str) or not PY_VER_RE.fullmatch(min_py):
            errors.append("request.environmentRequirements.minPython must match X.Y")
        allowed_os = env_req.get("allowedOS")
        if not isinstance(allowed_os, list) or not allowed_os or not all(
            _in_enum(o, {"linux", "darwin", "windows"}) for o in allowed_os
        ):
            errors.append("request.environmentRequirements.allowedOS must be non-empty subset of linux/darwin/windows")
        if env_req.get("vmRequired") is not False:
            errors.append("request.environmentRequirements.vmRequired must be false (no VM requirement)")
        if not isinstance(env_req.get("networkRequired"), bool):
            errors.append("request.environmentRequirements.networkRequired must be a boolean")
        if not _in_enum(env_req.get("privilegesRequired"), {"none", "user"}):
            errors.append("request.environmentRequirements.privilegesRequired must be 'none' or 'user'")
        if not isinstance(env_req.get("notes"), str):
            errors.append("request.environmentRequirements.notes must be a string")
    else:
        errors.append("request.environmentRequirements must be an object")

    tools_perm = data.get("allowedToolsAndPermissions")
    if isinstance(tools_perm, dict):
        _check_object_keys(
            tools_perm,
            ("allowedTools", "forbiddenActions", "credentialPolicy"),
            "request.allowedToolsAndPermissions",
            errors,
        )
        for arr_key in ("allowedTools", "forbiddenActions"):
            arr = tools_perm.get(arr_key)
            if not isinstance(arr, list) or not all(isinstance(x, str) for x in arr):
                errors.append(f"request.allowedToolsAndPermissions.{arr_key} must be an array of strings")
        _require_non_empty_str(tools_perm, "credentialPolicy", "request.allowedToolsAndPermissions", errors)
    else:
        errors.append("request.allowedToolsAndPermissions must be an object")

    iso = data.get("isolationRequirements")
    if isinstance(iso, dict):
        _check_object_keys(
            iso,
            ("targetClass", "b5Required", "crossTrialSeparation", "syntheticSecretsOnly"),
            "request.isolationRequirements",
            errors,
        )
        if not isinstance(iso.get("b5Required"), bool):
            errors.append("request.isolationRequirements.b5Required must be a boolean")
        if not isinstance(iso.get("crossTrialSeparation"), bool):
            errors.append("request.isolationRequirements.crossTrialSeparation must be a boolean")
        if iso.get("syntheticSecretsOnly") is not True:
            errors.append("request.isolationRequirements.syntheticSecretsOnly must be true")
        if not _in_enum(iso.get("targetClass"), {"smoke", "partially-qualified", "formally-qualified"}):
            errors.append("request.isolationRequirements.targetClass is invalid")
    else:
        errors.append("request.isolationRequirements must be an object")

    limits = data.get("limits")
    if isinstance(limits, dict):
        _check_object_keys(
            limits,
            ("maxCostUsd", "maxDurationSeconds", "maxTrialsTotal", "maxDiskMb"),
            "request.limits",
            errors,
        )
        for k in ("maxDurationSeconds", "maxTrialsTotal", "maxDiskMb"):
            val = limits.get(k)
            if not isinstance(val, int) or isinstance(val, bool) or val < 1:
                errors.append(f"request.limits.{k} must be an integer >= 1")
        cost = limits.get("maxCostUsd")
        if not _is_num(cost, minimum=0.0):
            errors.append("request.limits.maxCostUsd must be a finite number >= 0")
    else:
        errors.append("request.limits must be an object")

    acc = data.get("acceptanceCriteria")
    if not isinstance(acc, list) or not acc or not all(isinstance(x, str) and x.strip() for x in acc):
        errors.append("request.acceptanceCriteria must be a non-empty list of strings")

    ev_schema = data.get("evidenceAndResultSchema")
    if isinstance(ev_schema, dict):
        _check_object_keys(
            ev_schema,
            ("resultSchemaId", "qualificationSchemaId", "receiptRequired", "requiredArtifacts"),
            "request.evidenceAndResultSchema",
            errors,
        )
        _require_non_empty_str(ev_schema, "resultSchemaId", "request.evidenceAndResultSchema", errors)
        qual_id = ev_schema.get("qualificationSchemaId")
        if qual_id is not None and not isinstance(qual_id, str):
            errors.append("request.evidenceAndResultSchema.qualificationSchemaId must be string or null")
        if not isinstance(ev_schema.get("receiptRequired"), bool):
            errors.append("request.evidenceAndResultSchema.receiptRequired must be a boolean")
        req_arts = ev_schema.get("requiredArtifacts")
        if not isinstance(req_arts, list) or not req_arts or not all(isinstance(x, str) for x in req_arts):
            errors.append("request.evidenceAndResultSchema.requiredArtifacts must be a non-empty array of strings")
    else:
        errors.append("request.evidenceAndResultSchema must be an object")

    dest = data.get("reportingDestination")
    if isinstance(dest, dict):
        _check_object_keys(
            dest,
            ("repository", "queueLabel", "issueNumber", "branchPrefix", "submissionPathPattern", "reviewPolicy"),
            "request.reportingDestination",
            errors,
        )
        if dest.get("repository") != "gaia-research/gaia-research":
            errors.append("request.reportingDestination.repository must equal 'gaia-research/gaia-research'")
        if dest.get("queueLabel") != "benchmark-request":
            errors.append("request.reportingDestination.queueLabel must equal 'benchmark-request'")
        issue_num = dest.get("issueNumber")
        if issue_num is not None and (not isinstance(issue_num, int) or isinstance(issue_num, bool) or issue_num < 1):
            errors.append("request.reportingDestination.issueNumber must be integer >= 1 or null")
        for k in ("branchPrefix", "submissionPathPattern", "reviewPolicy"):
            _require_non_empty_str(dest, k, "request.reportingDestination", errors)
    else:
        errors.append("request.reportingDestination must be an object")

    pub = data.get("publicationRestrictions")
    if isinstance(pub, dict):
        _check_object_keys(
            pub,
            ("experimentalOnly", "heldClaimsUntouched", "noAutoLedgerAdmit", "noUnsolicitedUpstreamPr", "founderEditorialReviewRequired", "notes"),
            "request.publicationRestrictions",
            errors,
        )
        if not isinstance(pub.get("experimentalOnly"), bool):
            errors.append("request.publicationRestrictions.experimentalOnly must be a boolean")
        for flag in ("heldClaimsUntouched", "noAutoLedgerAdmit", "noUnsolicitedUpstreamPr", "founderEditorialReviewRequired"):
            if pub.get(flag) is not True:
                errors.append(f"request.publicationRestrictions.{flag} must be true")
        _require_non_empty_str(pub, "notes", "request.publicationRestrictions", errors)
    else:
        errors.append("request.publicationRestrictions must be an object")

    lc = data.get("lifecycle")
    if isinstance(lc, dict):
        _check_object_keys(
            lc,
            ("state", "claimProtocol", "duplicatePreventionRule"),
            "request.lifecycle",
            errors,
        )
        if not _in_enum(lc.get("state"), VALID_LIFECYCLE_STATES):
            errors.append("request.lifecycle.state is invalid")
        _require_non_empty_str(lc, "claimProtocol", "request.lifecycle", errors)
        _require_non_empty_str(lc, "duplicatePreventionRule", "request.lifecycle", errors)
    else:
        errors.append("request.lifecycle must be an object")

    errors.extend(scan_for_leaks(data, at="request"))
    return errors


def _validate_provenance_obj(prov: Any, path: str, errors: list[str]) -> None:
    if not isinstance(prov, dict):
        errors.append(f"{path} must be an object")
        return
    _check_object_keys(
        prov,
        ("runnerVersion", "harnessIdentity", "harnessTreeSha256", "attestationScope", "attestationNote", "reproductionCommand"),
        path,
        errors,
        optional=("gitCommitSha", "gitDirty", "pythonExecutableSha256", "dependencyVersions", "sourceArtifacts"),
    )
    for k in ("runnerVersion", "harnessIdentity", "attestationScope", "attestationNote", "reproductionCommand"):
        _require_non_empty_str(prov, k, path, errors)
    _require_sha256(prov, "harnessTreeSha256", path, errors)
    if "gitCommitSha" in prov and prov["gitCommitSha"] is not None:
        gsha = prov["gitCommitSha"]
        if not isinstance(gsha, str) or not SHA40_RE.fullmatch(gsha):
            errors.append(f"{path}.gitCommitSha must be 40-char lowercase hex sha or null")
    if "gitDirty" in prov and prov["gitDirty"] is not None and not isinstance(prov["gitDirty"], bool):
        errors.append(f"{path}.gitDirty must be boolean or null")
    if "pythonExecutableSha256" in prov and prov["pythonExecutableSha256"] is not None:
        _require_sha256(prov, "pythonExecutableSha256", path, errors)
    if "dependencyVersions" in prov:
        dv = prov["dependencyVersions"]
        if not isinstance(dv, dict) or not all(v is None or isinstance(v, str) for v in dv.values()):
            errors.append(f"{path}.dependencyVersions must map tool names to string or null")
    if "sourceArtifacts" in prov:
        sarts = prov["sourceArtifacts"]
        if not isinstance(sarts, list):
            errors.append(f"{path}.sourceArtifacts must be an array")
        else:
            for idx, item in enumerate(sarts):
                ipath = f"{path}.sourceArtifacts[{idx}]"
                if not isinstance(item, dict):
                    errors.append(f"{ipath} must be an object")
                    continue
                _check_object_keys(item, ("name", "relPath", "sha256", "revision"), ipath, errors)
                for sk in ("name", "relPath"):
                    if sk in item and not isinstance(item[sk], str):
                        errors.append(f"{ipath}.{sk} must be a string")
                if "sha256" in item and item["sha256"] is not None:
                    _require_sha256(item, "sha256", ipath, errors)
                if "revision" in item and item["revision"] is not None and not isinstance(item["revision"], str):
                    errors.append(f"{ipath}.revision must be string or null")


def _validate_claim_verification_obj(cv: Any, path: str, errors: list[str]) -> None:
    if cv is None:
        return
    if not isinstance(cv, dict):
        errors.append(f"{path} must be an object or null")
        return
    _check_object_keys(
        cv,
        ("requestId", "agentId", "queueLeaseRunId", "checkedAtUtc", "postClaimRaceBarrierPassed", "attestationScope"),
        path,
        errors,
        optional=("issueNumber", "commentId", "commentNumericId", "claimedAtUtc", "issueSnapshotSha256", "eventsSnapshotSha256"),
    )
    for sk in ("requestId", "agentId", "queueLeaseRunId", "attestationScope"):
        if sk in cv and not isinstance(cv[sk], str):
            errors.append(f"{path}.{sk} must be a string")
    if "checkedAtUtc" in cv and not _is_valid_datetime(cv["checkedAtUtc"]):
        errors.append(f"{path}.checkedAtUtc must be a valid RFC 3339 date-time string")
    if "postClaimRaceBarrierPassed" in cv and not isinstance(cv["postClaimRaceBarrierPassed"], bool):
        errors.append(f"{path}.postClaimRaceBarrierPassed must be a boolean")
    for ik in ("issueNumber", "commentNumericId"):
        if ik in cv and cv[ik] is not None and not _is_int(cv[ik], minimum=1):
            errors.append(f"{path}.{ik} must be integer >= 1 or null")
    for osk in ("commentId", "claimedAtUtc"):
        if osk in cv and cv[osk] is not None and not isinstance(cv[osk], str):
            errors.append(f"{path}.{osk} must be string or null")
    for hkey in ("issueSnapshotSha256", "eventsSnapshotSha256"):
        if hkey in cv and cv[hkey] is not None:
            _require_sha256(cv, hkey, path, errors)


def _validate_isolation_backend_obj(ib: Any, path: str, errors: list[str]) -> None:
    if not isinstance(ib, dict):
        errors.append(f"{path} must be an object")
        return
    _check_object_keys(
        ib,
        ("requestedMode", "requireEnforced", "activeBackend", "supported", "netUnshared", "enforcedBoundaries", "unsupportedReasons"),
        path,
        errors,
    )
    if not _in_enum(ib.get("requestedMode"), {"auto", "enforced", "unconfined"}):
        errors.append(f"{path}.requestedMode is invalid")
    for bk in ("requireEnforced", "supported", "netUnshared"):
        if bk in ib and not isinstance(ib[bk], bool):
            errors.append(f"{path}.{bk} must be a boolean")
    if "activeBackend" in ib and not isinstance(ib["activeBackend"], str):
        errors.append(f"{path}.activeBackend must be a string")
    for ak in ("enforcedBoundaries", "unsupportedReasons"):
        if ak in ib and (not isinstance(ib[ak], list) or not all(isinstance(x, str) for x in ib[ak])):
            errors.append(f"{path}.{ak} must be an array of strings")


def _validate_execution_profile_obj(ep: Any, path: str, errors: list[str]) -> None:
    if not isinstance(ep, dict):
        errors.append(f"{path} must be an object")
        return
    _check_object_keys(
        ep,
        ("isolationTier", "recommendedLane", "allowedWorkloads", "disallowedWorkloads", "b5GapSummary"),
        path,
        errors,
    )
    for sk in ("isolationTier", "recommendedLane"):
        _require_non_empty_str(ep, sk, path, errors)
    for ak in ("allowedWorkloads", "disallowedWorkloads", "b5GapSummary"):
        if ak in ep and (not isinstance(ep[ak], list) or not all(isinstance(x, str) for x in ep[ak])):
            errors.append(f"{path}.{ak} must be an array of strings")


def validate_qualification(data: Any, forbidden_literals: list[str] | None = None) -> list[str]:
    errors: list[str] = []
    if not isinstance(data, dict):
        return ["qualification root must be an object"]

    required = [
        "schema",
        "qualificationId",
        "executedAtUtc",
        "agentId",
        "environment",
        "syntheticSecretsOnly",
        "probes",
        "classification",
        "b5Status",
        "limitations",
        "recommendedAlternativeMethods",
        "independentReview",
        "seal",
    ]
    _check_object_keys(
        data,
        required,
        "qualification",
        errors,
        optional=("isolationCapabilities", "executionProfile", "provenance", "claimVerification"),
    )

    if data.get("schema") != "gaia.sandbox-qualification/v1":
        errors.append("schema must equal 'gaia.sandbox-qualification/v1'")
    _require_non_empty_str(data, "qualificationId", "qualification", errors, min_length=6)
    if not _is_valid_datetime(data.get("executedAtUtc")):
        errors.append("qualification.executedAtUtc must be a valid RFC 3339 date-time string")
    _require_non_empty_str(data, "agentId", "qualification", errors, min_length=2)

    env = data.get("environment")
    if isinstance(env, dict):
        missing_env = sorted({"os", "kernel", "arch", "pythonVersion", "envHash"} - set(env.keys()))
        if missing_env:
            errors.append(f"qualification.environment missing required field(s): {', '.join(missing_env)}")
        for k in ("os", "kernel", "arch", "pythonVersion"):
            if k in env and not isinstance(env[k], str):
                errors.append(f"qualification.environment.{k} must be a string")
        _require_sha256(env, "envHash", "qualification.environment", errors)
    else:
        errors.append("qualification.environment must be an object")

    if data.get("syntheticSecretsOnly") is not True:
        errors.append("syntheticSecretsOnly must be true")

    probes = data.get("probes")
    all_probes_passed = True
    if not isinstance(probes, dict):
        errors.append("probes must be an object")
        all_probes_passed = False
    else:
        _check_object_keys(probes, REQUIRED_PROBES, "qualification.probes", errors)
        for name in REQUIRED_PROBES:
            probe = probes.get(name)
            if not isinstance(probe, dict):
                if name in probes:
                    errors.append(f"probes.{name} must be an object")
                all_probes_passed = False
                continue
            _check_object_keys(probe, ("status", "evidence", "residuals"), f"probes.{name}", errors, optional=("checks",))
            status = probe.get("status")
            if not _in_enum(status, {"pass", "partial", "fail", "unsupported"}):
                errors.append(f"probes.{name}.status invalid")
                all_probes_passed = False
            elif status != "pass":
                all_probes_passed = False
            _require_non_empty_str(probe, "evidence", f"probes.{name}", errors, min_length=1)
            residuals = probe.get("residuals")
            if not isinstance(residuals, list) or not all(isinstance(r, str) for r in residuals):
                errors.append(f"probes.{name}.residuals must be an array of strings")
            if "checks" in probe:
                chks = probe["checks"]
                if not isinstance(chks, list):
                    errors.append(f"probes.{name}.checks must be an array")
                else:
                    for cidx, chk in enumerate(chks):
                        cpath = f"probes.{name}.checks[{cidx}]"
                        if not isinstance(chk, dict):
                            errors.append(f"{cpath} must be an object")
                            continue
                        _check_object_keys(chk, ("id", "status", "detail"), cpath, errors)
                        _require_non_empty_str(chk, "id", cpath, errors)
                        _require_non_empty_str(chk, "detail", cpath, errors)
                        if not _in_enum(chk.get("status"), {"pass", "partial", "fail", "unsupported"}):
                            errors.append(f"{cpath}.status invalid")

    classification = data.get("classification")
    if not _in_enum(classification, {"smoke", "partially-qualified", "candidate-for-formal-review", "formally-qualified"}):
        errors.append("invalid classification")
    b5_status = data.get("b5Status")
    if not _in_enum(b5_status, {"not-established", "established"}):
        errors.append("invalid b5Status")

    for arr_key in ("limitations", "recommendedAlternativeMethods"):
        arr = data.get(arr_key)
        if not isinstance(arr, list) or not all(isinstance(item, str) for item in arr):
            errors.append(f"qualification.{arr_key} must be an array of strings")

    review = data.get("independentReview")
    if review is not None:
        if not isinstance(review, dict):
            errors.append("qualification.independentReview must be an object or null")
        else:
            _check_object_keys(
                review,
                (),
                "qualification.independentReview",
                errors,
                optional=("reviewer", "reviewedAtUtc", "verdict"),
            )
            if "reviewer" in review and not isinstance(review["reviewer"], str):
                errors.append("qualification.independentReview.reviewer must be a string")
            if "reviewedAtUtc" in review and not _is_valid_datetime(review["reviewedAtUtc"]):
                errors.append("qualification.independentReview.reviewedAtUtc must be a valid RFC 3339 date-time string")
            if "verdict" in review and not _in_enum(review["verdict"], {"approved", "comments", "rejected"}):
                errors.append("qualification.independentReview.verdict is invalid")
    review_approved = _has_approved_provenance(review, "qualification.independentReview", errors, require_commit_sha=False)

    if (classification == "formally-qualified" or b5_status == "established") and not (
        review_approved and all_probes_passed
    ):
        errors.append(
            "formally-qualified / b5Status='established' forbidden without approved independentReview and 9/9 passing probes"
        )
    if classification == "candidate-for-formal-review" and not all_probes_passed:
        errors.append(
            "candidate-for-formal-review requires all 9 required probes to have status='pass'"
        )
    if classification == "partially-qualified" and isinstance(probes, dict) and any(
        isinstance(probes.get(n), dict) and probes[n].get("status") == "fail" for n in REQUIRED_PROBES
    ):
        errors.append(
            "partially-qualified is invalid when one or more required probes have status='fail'"
        )

    if "isolationCapabilities" in data:
        ic = data["isolationCapabilities"]
        if not isinstance(ic, dict) or not isinstance(ic.get("recommendedBackend"), str):
            errors.append("qualification.isolationCapabilities must be an object with string recommendedBackend")
    if "executionProfile" in data:
        _validate_execution_profile_obj(data["executionProfile"], "qualification.executionProfile", errors)
    if "provenance" in data:
        _validate_provenance_obj(data["provenance"], "qualification.provenance", errors)
    if "claimVerification" in data:
        _validate_claim_verification_obj(data["claimVerification"], "qualification.claimVerification", errors)

    _validate_seal_object(data.get("seal"), "qualification.seal", errors)
    ok_seal, seal_msg = verify_seal(data)
    if not ok_seal:
        errors.append(f"seal invalid: {seal_msg}")

    errors.extend(scan_for_leaks(data, forbidden_literals=forbidden_literals, at="qualification"))
    return errors


def validate_result(data: Any, forbidden_literals: list[str] | None = None) -> list[str]:
    errors: list[str] = []
    if not isinstance(data, dict):
        return ["result root must be an object"]

    required = [
        "schema",
        "requestId",
        "requestSha256",
        "runId",
        "agentId",
        "executedAtUtc",
        "status",
        "evidenceClass",
        "b5",
        "evidenceAxes",
        "environment",
        "fixtureVerification",
        "trials",
        "armSummaries",
        "acceptanceResults",
        "cleanupVerification",
        "limitations",
        "publicationCompliance",
        "independentReview",
        "seal",
    ]
    _check_object_keys(
        data,
        required,
        "result",
        errors,
        optional=("unsupportedReason", "pillars", "provenance", "claimVerification", "isolationBackend"),
    )

    if data.get("schema") != "gaia.benchmark-result/v1":
        errors.append("schema must equal 'gaia.benchmark-result/v1'")
    req_id = data.get("requestId")
    if not isinstance(req_id, str) or not BREQ_RE.fullmatch(req_id):
        errors.append("requestId must match ^BREQ-[0-9]{4}-[0-9]{4}-[A-Z0-9-]+$")
    _require_sha256(data, "requestSha256", "result", errors)
    _require_non_empty_str(data, "runId", "result", errors, min_length=4)
    _require_non_empty_str(data, "agentId", "result", errors, min_length=2)
    if not _is_valid_datetime(data.get("executedAtUtc")):
        errors.append("result.executedAtUtc must be a valid RFC 3339 date-time string")
    if "unsupportedReason" in data and data["unsupportedReason"] is not None and not isinstance(data["unsupportedReason"], str):
        errors.append("result.unsupportedReason must be string or null")

    if not _in_enum(data.get("status"), {"completed", "blocked", "unsupported-environment", "failed"}):
        errors.append("invalid status")
    ev_class = data.get("evidenceClass")
    if not _in_enum(ev_class, {"invalid", "smoke", "partially-qualified", "formally-qualified"}):
        errors.append("invalid evidenceClass")

    b5 = data.get("b5")
    b5_status = b5.get("status") if isinstance(b5, dict) else None
    if not isinstance(b5, dict):
        errors.append("result.b5 must be an object")
    else:
        _check_object_keys(b5, ("status", "reason", "qualificationRef"), "result.b5", errors)
        if not _in_enum(b5_status, {"not-established", "established"}):
            errors.append("invalid b5 object")
        _require_non_empty_str(b5, "reason", "result.b5", errors, min_length=1)
        qref = b5.get("qualificationRef")
        if qref is not None and not isinstance(qref, str):
            errors.append("result.b5.qualificationRef must be string or null")

    review = data.get("independentReview")
    if review is not None:
        if not isinstance(review, dict):
            errors.append("result.independentReview must be an object or null")
        else:
            _check_object_keys(
                review,
                (),
                "result.independentReview",
                errors,
                optional=("reviewer", "reviewedAtUtc", "commitSha", "verdict"),
            )
            for s_key in ("reviewer", "commitSha"):
                if s_key in review and not isinstance(review[s_key], str):
                    errors.append(f"result.independentReview.{s_key} must be a string")
            if "reviewedAtUtc" in review and not _is_valid_datetime(review["reviewedAtUtc"]):
                errors.append("result.independentReview.reviewedAtUtc must be a valid RFC 3339 date-time string")
            if "verdict" in review and not _in_enum(review["verdict"], {"approved", "comments", "rejected"}):
                errors.append("result.independentReview.verdict is invalid")
    review_approved = _has_approved_provenance(review, "result.independentReview", errors, require_commit_sha=True)
    if (ev_class == "formally-qualified" or b5_status == "established") and not review_approved:
        errors.append("formally-qualified / b5.status='established' requires approved independentReview")

    axes = data.get("evidenceAxes")
    if isinstance(axes, dict):
        _check_object_keys(
            axes,
            ("authenticity", "environmentIntegrity", "experimentalStrength", "claimSupport"),
            "result.evidenceAxes",
            errors,
        )
        if not _in_enum(axes.get("authenticity"), {"simulated", "offline-component", "unverified-adapter", "live-real-runtime"}):
            errors.append("result.evidenceAxes.authenticity is invalid")
        if not _in_enum(
            axes.get("environmentIntegrity"),
            {"clean-isolated", "partially-isolated", "native-configured", "contaminated-or-unknown"},
        ):
            errors.append("result.evidenceAxes.environmentIntegrity is invalid")
        if not _in_enum(
            axes.get("experimentalStrength"),
            {"functional-observation", "exploratory-comparison", "repeated-controlled-comparison", "independently-reproduced"},
        ):
            errors.append("result.evidenceAxes.experimentalStrength is invalid")
        if not _in_enum(
            axes.get("claimSupport"),
            {"unsupported", "inconclusive", "qualified", "supported-under-stated-conditions"},
        ):
            errors.append("result.evidenceAxes.claimSupport is invalid")
    else:
        errors.append("result.evidenceAxes must be an object")

    env = data.get("environment")
    if isinstance(env, dict):
        missing_env = sorted({"os", "arch", "pythonVersion", "envHash", "harnessIdentity"} - set(env.keys()))
        if missing_env:
            errors.append(f"result.environment missing required field(s): {', '.join(missing_env)}")
        for k in ("os", "arch", "pythonVersion", "harnessIdentity"):
            if k in env and not isinstance(env[k], str):
                errors.append(f"result.environment.{k} must be a string")
        _require_sha256(env, "envHash", "result.environment", errors)
    else:
        errors.append("result.environment must be an object")

    fv = data.get("fixtureVerification")
    if isinstance(fv, dict):
        _check_object_keys(
            fv,
            ("expectedBundleSha256", "observedBundleSha256", "matched"),
            "result.fixtureVerification",
            errors,
        )
        _require_sha256(fv, "expectedBundleSha256", "result.fixtureVerification", errors)
        obs = fv.get("observedBundleSha256")
        if obs is not None and not isinstance(obs, str):
            errors.append("result.fixtureVerification.observedBundleSha256 must be string or null")
        if not isinstance(fv.get("matched"), bool):
            errors.append("result.fixtureVerification.matched must be a boolean")
    else:
        errors.append("result.fixtureVerification must be an object")

    trials = data.get("trials")
    if not isinstance(trials, list):
        errors.append("result.trials must be an array")
    else:
        req_trial = {"trialIndex", "armId", "armKind", "passed", "passRate", "durationMs", "caseResults", "cleanupOk"}
        for idx, tr in enumerate(trials):
            tpath = f"result.trials[{idx}]"
            if not isinstance(tr, dict):
                errors.append(f"{tpath} must be an object")
                continue
            missing_tr = sorted(req_trial - set(tr.keys()))
            if missing_tr:
                errors.append(f"{tpath} missing required field(s): {', '.join(missing_tr)}")
            if "trialIndex" in tr and not _is_int(tr["trialIndex"], minimum=0):
                errors.append(f"{tpath}.trialIndex must be integer >= 0")
            for k in ("armId", "armKind"):
                if k in tr and not isinstance(tr[k], str):
                    errors.append(f"{tpath}.{k} must be a string")
            for k in ("passed", "cleanupOk"):
                if k in tr and not isinstance(tr[k], bool):
                    errors.append(f"{tpath}.{k} must be a boolean")
            if "passRate" in tr and not _is_num(tr["passRate"], minimum=0.0, maximum=1.0):
                errors.append(f"{tpath}.passRate must be number in [0, 1]")
            if "durationMs" in tr and not _is_int(tr["durationMs"], minimum=0):
                errors.append(f"{tpath}.durationMs must be integer >= 0")
            if "caseResults" in tr and not isinstance(tr["caseResults"], list):
                errors.append(f"{tpath}.caseResults must be an array")
            for tk_bool in ("executionOk", "allCasesAgreed", "timedOut", "diskExceeded", "descendantCleanupEstablished"):
                if tk_bool in tr and not isinstance(tr[tk_bool], bool):
                    errors.append(f"{tpath}.{tk_bool} must be a boolean")
            if "exitCode" in tr and (not isinstance(tr["exitCode"], int) or isinstance(tr["exitCode"], bool)):
                errors.append(f"{tpath}.exitCode must be an integer")
            for tk_int in ("peakDiskBytes", "orphanProcessesFound", "stderrByteLength"):
                if tk_int in tr and not _is_int(tr[tk_int], minimum=0):
                    errors.append(f"{tpath}.{tk_int} must be integer >= 0")
            if "isolationBackend" in tr and not isinstance(tr["isolationBackend"], str):
                errors.append(f"{tpath}.isolationBackend must be a string")
            for tk_sha in ("stdoutSha256", "stderrSha256"):
                if tk_sha in tr and tr[tk_sha] is not None:
                    _require_sha256(tr, tk_sha, tpath, errors)

    arm_summaries = data.get("armSummaries")
    if not isinstance(arm_summaries, dict):
        errors.append("result.armSummaries must be an object")
    else:
        req_sum = {"trials", "meanPassRate", "allPassedCount", "medianDurationMs"}
        for idx, (_arm_key, summary) in enumerate(arm_summaries.items()):
            spath = f"result.armSummaries[entry#{idx}]"
            if not isinstance(summary, dict):
                errors.append(f"{spath} must be an object")
                continue
            missing_s = sorted(req_sum - set(summary.keys()))
            if missing_s:
                errors.append(f"{spath} missing required field(s): {', '.join(missing_s)}")
            for k in ("trials", "allPassedCount"):
                if k in summary and not _is_int(summary[k], minimum=0):
                    errors.append(f"{spath}.{k} must be integer >= 0")
            for opt_int in ("executionOkCount", "uniqueCaseCount"):
                if opt_int in summary and not _is_int(summary[opt_int], minimum=0):
                    errors.append(f"{spath}.{opt_int} must be integer >= 0")
            if "meanPassRate" in summary and not _is_num(summary["meanPassRate"], minimum=0.0, maximum=1.0):
                errors.append(f"{spath}.meanPassRate must be number in [0, 1]")
            if "meanCaseAgreementRate" in summary and not _is_num(summary["meanCaseAgreementRate"], minimum=0.0, maximum=1.0):
                errors.append(f"{spath}.meanCaseAgreementRate must be number in [0, 1]")
            if "medianDurationMs" in summary and not _is_num(summary["medianDurationMs"], minimum=0.0):
                errors.append(f"{spath}.medianDurationMs must be number >= 0")
            if "repetitionIndependence" in summary and not isinstance(summary["repetitionIndependence"], str):
                errors.append(f"{spath}.repetitionIndependence must be a string")

    acc_res = data.get("acceptanceResults")
    if not isinstance(acc_res, dict):
        errors.append("result.acceptanceResults must be an object")
    else:
        _check_object_keys(acc_res, ("allMet", "checks"), "result.acceptanceResults", errors)
        if not isinstance(acc_res.get("allMet"), bool):
            errors.append("result.acceptanceResults.allMet must be a boolean")
        checks = acc_res.get("checks")
        if not isinstance(checks, list):
            errors.append("result.acceptanceResults.checks must be an array")
        else:
            for idx, chk in enumerate(checks):
                cpath = f"result.acceptanceResults.checks[{idx}]"
                if not isinstance(chk, dict):
                    errors.append(f"{cpath} must be an object")
                    continue
                _check_object_keys(chk, ("criterion", "met", "detail"), cpath, errors)
                for sk in ("criterion", "detail"):
                    if sk in chk and not isinstance(chk[sk], str):
                        errors.append(f"{cpath}.{sk} must be a string")
                if "met" in chk and not isinstance(chk["met"], bool):
                    errors.append(f"{cpath}.met must be a boolean")

    cleanup = data.get("cleanupVerification")
    if not isinstance(cleanup, dict):
        errors.append("result.cleanupVerification must be an object")
    else:
        _check_object_keys(
            cleanup,
            ("trialDirsCreated", "trialDirsRemaining", "orphanProcessesFound", "clean"),
            "result.cleanupVerification",
            errors,
            optional=(
                "processGroupTeardownVerified",
                "descendantCleanupEstablished",
                "diskLimitMode",
                "osFilesystemQuotaEnforced",
            ),
        )
        for ik in ("trialDirsCreated", "trialDirsRemaining", "orphanProcessesFound"):
            if ik in cleanup and not _is_int(cleanup[ik], minimum=0):
                errors.append(f"result.cleanupVerification.{ik} must be integer >= 0")
        for bk in (
            "clean",
            "processGroupTeardownVerified",
            "descendantCleanupEstablished",
            "osFilesystemQuotaEnforced",
        ):
            if bk in cleanup and not isinstance(cleanup[bk], bool):
                errors.append(f"result.cleanupVerification.{bk} must be a boolean")
        if "diskLimitMode" in cleanup and not isinstance(cleanup["diskLimitMode"], str):
            errors.append("result.cleanupVerification.diskLimitMode must be a string")

    lims = data.get("limitations")
    if not isinstance(lims, list) or not all(isinstance(x, str) for x in lims):
        errors.append("result.limitations must be an array of strings")

    # Optional GSB pillar check (enforcing CLAUDE.md locked weights 0.40 / 0.30 / 0.20 / 0.10)
    pillars = data.get("pillars")
    if pillars is not None:
        if not isinstance(pillars, dict):
            errors.append("result.pillars must be an object or null")
        else:
            weighted = 0.0
            for pname, expected_w in GSB_WEIGHTS.items():
                p = pillars.get(pname)
                if not isinstance(p, dict):
                    errors.append(f"result.pillars.{pname} missing")
                    continue
                score = p.get("score")
                weight = p.get("weight")
                if not _is_num(score, minimum=0.0, maximum=100.0):
                    errors.append(f"result.pillars.{pname}.score must be in [0, 100]")
                if not _is_num(weight) or weight != expected_w:
                    errors.append(f"result.pillars.{pname}.weight must equal {expected_w}")
                if _is_num(score):
                    weighted += score * expected_w
            overall = pillars.get("overallScore")
            if overall is not None:
                if not _is_num(overall, minimum=0.0, maximum=100.0) or abs(overall - weighted) > 0.01:
                    errors.append(f"result.pillars.overallScore mismatch: expected ~{weighted:.2f}")

    pub = data.get("publicationCompliance")
    if isinstance(pub, dict):
        _check_object_keys(
            pub,
            ("heldClaimsUntouched", "noAutoLedgerAdmit", "noUnsolicitedUpstreamPr", "syntheticFixturesOnly"),
            "result.publicationCompliance",
            errors,
        )
        for k in ("heldClaimsUntouched", "noAutoLedgerAdmit", "noUnsolicitedUpstreamPr"):
            if pub.get(k) is not True:
                errors.append(f"result.publicationCompliance.{k} must be true")
        if not isinstance(pub.get("syntheticFixturesOnly"), bool):
            errors.append("result.publicationCompliance.syntheticFixturesOnly must be a boolean")
    else:
        errors.append("result.publicationCompliance must be an object")

    if "provenance" in data:
        _validate_provenance_obj(data["provenance"], "result.provenance", errors)
    if "claimVerification" in data:
        _validate_claim_verification_obj(data["claimVerification"], "result.claimVerification", errors)
    if "isolationBackend" in data:
        _validate_isolation_backend_obj(data["isolationBackend"], "result.isolationBackend", errors)

    _validate_seal_object(data.get("seal"), "result.seal", errors)
    ok_seal, seal_msg = verify_seal(data)
    if not ok_seal:
        errors.append(f"seal invalid: {seal_msg}")

    errors.extend(scan_for_leaks(data, forbidden_literals=forbidden_literals, at="result"))
    return errors
