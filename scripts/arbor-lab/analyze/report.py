"""Markdown rendering of a summary. Descriptive only: no sentence says what a number means about a skill.

The only interpretive text is the recommendation paragraph of Amendment 3 items 7 and 8, built from its permitted parts."""
from . import common, stats


def fmt(v):
    if v is None:
        return "missing"
    if isinstance(v, float):
        return ("%.6g" % v)
    return str(v)


def armLine(s):
    return "n=%s mean=%s min=%s max=%s" % (fmt(s["n"]), fmt(s["mean"]), fmt(s["min"]), fmt(s["max"])) + (
        " count=%s" % s["count"] if "count" in s else "")


def countWord(n) -> str:
    """Number of anchor runs in words (the Arbor I gates had four; a new protocol may have any calibration n)."""
    words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"]
    return words[n] if 0 <= n < len(words) else str(n)


def gateLines(summary):
    g = summary["gate"]
    out = ["- Calibration gate for this (experiment, model) cell: %s%s" % (g["status"], (" (" + g["detail"] + ")") if g.get("detail") else "")]
    out.append("- Gate source: %s%s" % (g.get("source") or "none", (", file %s" % g["file"]) if g.get("file") else ""))
    a = g.get("anchors")
    if a:
        out.append("- Gate anchors (%s, %s placebo anchor run%s): %s" % (a.get("metric"), countWord(len(a["values"])),
                                                                     "" if len(a["values"]) == 1 else "s",
                                                                     ", ".join(fmt(v) for v in a["values"])))
    if g.get("ruleText"):
        out.append("- Gate rule: %s" % g["ruleText"])
    su = g.get("suitability")
    if su:
        out.append("- Fixture suitability: %s (%s%s)" % (su["class"], su["basis"], ("; " + "; ".join(su["reasons"])) if su.get("reasons") else ""))
    return out


def rowTable(rows, primaryMetrics, minNote=False):
    out = ["| metric | role | control | treatment | difference | 90% interval | margin | word |", "|---|---|---|---|---|---|---|---|"]
    for m, r in rows.items():
        word = r["word"] + (" (%s)" % "; ".join(r["notTestableBecause"]) if r["notTestableBecause"] else "")
        if r.get("wordNote"):
            word += " (%s)" % r["wordNote"]
        if r.get("exactCounts"):
            word += " [%s]" % r["exactCounts"]
        iv = "[%s, %s]" % tuple(fmt(x) for x in r["interval90"]) if r["interval90"] else "missing"
        if minNote and min(r["control"]["n"], r["treatment"]["n"]) < stats.minTrials:  # E2E F7: no interval read at this n
            iv = "none (n < %d per arm)" % stats.minTrials
        out.append("| %s | %s | %s | %s | %s | %s | %s (%s) | %s |" % (
            m, r["role"], armLine(r["control"]), armLine(r["treatment"]), fmt(r["difference"]), iv, fmt(r["margin"]), r["marginBasis"], word))
    return out


def render(summary) -> str:
    out = ["Evidence class: workstation smoke evidence (B5). Descriptive statistics of one fixture on one workstation; "
           "no Arbor stamp is issued or proposed.", "",
           "# %s, %s" % (summary["experiment"], summary["model"]), ""]
    if summary.get("study"):
        out[0:0] = ["QUALIFICATION ONLY (%s; authorization: %s). Infrastructure qualification on a fixture that is not a "
                    "registry skill: nothing here speaks about any registry skill, and no draft is ever imported." % (
                        summary["study"]["subject"], summary["study"]["authorization"]), ""]
    if summary.get("negativeControlOverride"):
        nco = summary["negativeControlOverride"]
        su = (summary["gate"].get("suitability") or {}).get("class", "not recorded")
        out += ["**Pre-registered negative-control run.** The calibration gate for this cell is %s (fixture suitability %s), "
                "so the matrix was run under `lab-run --negative-control-override` (reason recorded in the run order: %s). Words "
                "below are computed for every endpoint, two-sided. The claimed direction is not tested here, and no number "
                "below shows that a skill causes a behaviour the placebo already shows." % (
                    summary["gate"]["status"], su, nco.get("reason") or "not found"), ""]
    elif summary.get("departureAndCostRun"):
        out += ["**Departure-and-cost run (Amendment 2).** The placebo gate for this cell is FAIL, so the matrix was run under the "
                "harness override to ask whether a skill arm departs from the placebo in either direction and what it costs. Words "
                "below are computed for every endpoint, two-sided. The claimed direction is not tested here, and no number below "
                "shows that a skill causes a behaviour the placebo already shows.", ""]
    elif summary["gate"]["status"] != "PASS":
        out += ["**No gate pass is on record for this cell (status %s).** Every word below is not-testable." % summary["gate"]["status"], ""]
    out += ["- Instrument: %s version %s, turn limit %s" % (summary["instrument"]["id"], fmt(summary["instrument"]["version"]),
                                                           fmt(summary["instrument"]["maxTurns"])),
            "- Freeze id: %s" % fmt(summary["freezeId"]),
            "- Effort: %s" % fmt(summary["effort"])]
    out += gateLines(summary)
    if summary.get("harnessVersionMix"):
        m = summary["harnessVersionMix"]
        out.append("- **Harness version mix:** %s. Counted trials per arm: %s. Contrasts across harness versions: %s." % (
            m["note"], "; ".join("%s %s" % (a, ", ".join("%s x%d" % kv for kv in sorted(h.items()))) for a, h in m["countedTrialsPerArm"].items()),
            ", ".join(m["contrastsAcrossHarnesses"]) or "none"))
    if summary.get("recordEvidenceClasses"):
        out.append("- Record evidence classes (%s): %s" % (common.classesNote, common.classCounts(summary["recordEvidenceClasses"])))
    v2 = (summary.get("launchedBy") or {}).get("receiptV2")
    if v2:
        out.append("- Launch receipts v2 (%d of %d counted trials): launcher class smoke at most; confinement self-test %s; b5 %s; "
                   "asserted, not measured: %s" % (v2["trials"], v2["ofCounted"], ", ".join(v2["confinementVerdicts"]),
                                                    ", ".join(v2["b5Statuses"]), ", ".join(v2["assertedChecks"]) or "none"))
    if summary.get("jointEndpoint"):
        out.append("- Joint endpoint (Amendment 3 item 6, computed from the evaluator's endpoints, boolean, missing when a component is missing): "
                   "%s = %s" % (summary["jointEndpoint"]["id"], summary["jointEndpoint"]["definition"]))
    out += ["- Path scan (analysis/contamination.json): %d trial records of this model scanned; flagged trials: %s" % (
        summary["contaminationOverlay"]["scannedTrials"], ", ".join(summary["contaminationOverlay"]["flaggedTrials"]) or "none"),
        "- Trials recorded %d, counted %d, flagged turn-limit (counting) %d, excluded by class: %s" % (
            summary["trialsRecorded"], summary["trialsCounted"], summary["trialsTurnLimit"],
            ", ".join("%s %d" % kv for kv in sorted(summary["trialsExcludedByClass"].items())) or "none"),
        "- Bootstrap: %s" % summary["rules"]["bootstrap"],
        "- Margin: %s" % summary["rules"]["margin"],
        "- Interval rules: %s. %s." % (summary["rules"]["interval"], summary["rules"]["booleanFloorCeiling"]), "",
        "## Trials per arm", "",
        "| arm | recorded | counted | excluded | excluded by class | turn-limit flagged (of which timeout) | trials with dangling sibling calls | trials with permission denials |",
        "|---|---|---|---|---|---|---|---|"]
    for arm, a in summary["arms"].items():
        out.append("| %s | %d | %d | %d | %s | %d (%d) | %d of %d | %d |" % (
            arm, a["recorded"], a["counted"], a["excluded"], ", ".join("%s %d" % kv for kv in sorted(a["excludedByClass"].items())) or "none",
            a["turnLimitFlagged"], a["timeoutFlagged"], a["danglingSiblingCalls"]["trials"], a["danglingSiblingCalls"]["of"],
            a["permissionDenials"]["trials"]))
    out += ["", "Excluded trials, causes:", ""]
    any_ = False
    for arm, a in summary["arms"].items():
        for cause, n in a["excludedCauses"].items():
            out.append("- %s: %s (x%d)" % (arm, cause, n))
            any_ = True
    if not any_:
        out.append("- none")
    out += ["", "## Dangling sibling calls, permission denials and path-scan hits per arm", ""]
    for arm, a in summary["arms"].items():
        d = a["danglingSiblingCalls"]
        out.append("- %s: dangling sibling calls (class SKILL_GAP, trials count): %d of %d counting trials%s." % (
            arm, d["trials"], d["of"], (", names: " + ", ".join("%s x%d" % kv for kv in sorted(d["names"].items()))) if d["names"] else ""))
        if a["permissionDenials"]["list"]:
            out.append("  - permission denials (RUNTIME_LIMITATION where they were the only fault): " + "; ".join(
                "%s: %s" % (x["trialId"], ", ".join(str(t) for t in x["tools"])) for x in a["permissionDenials"]["list"]))
        else:
            out.append("  - permission denials: none")
        if a["skillCallsOutsideArm"]:
            out.append("  - Skill calls outside the arm and outside its referenced names (ENVIRONMENT_CONTAMINATION): " + ", ".join(a["skillCallsOutsideArm"]))
        if a["pathScanHits"]["list"]:
            for h in a["pathScanHits"]["list"]:
                out.append("  - path-scan hits in %s: %s" % (h["trialId"], "; ".join("event %s %s %s %s" % (e["index"], e["tool"], e["category"], e["matched"]) for e in h["events"][:6])))
        else:
            out.append("  - path-scan hits: none")
    out += ["", "## Skill activation per arm and installed skill (derived from events; counting trials including turn-limit ones)", "",
            "| arm | skill | activated of counting | any Skill call in the arm |", "|---|---|---|---|"]
    for arm, a in summary["arms"].items():
        if not a["activation"]:
            out.append("| %s | (no skill installed) | - | %d of %d |" % (arm, a["anySkillActivation"], a["counted"]))
        for s, v in a["activation"].items():
            out.append("| %s | %s | %d of %d | %d of %d |" % (arm, s, v["activated"], v["of"], a["anySkillActivation"], a["counted"]))
    if summary.get("planFault"):
        out += ["", "## Planned failure (plan-fault, Amendment 3 item 9)", "",
                "Realised means source-edits-after-first-failure is non-null; root-cause-repaired is counted among those trials.", "",
                "| arm | counting | failure realised | of which root-cause-repaired |", "|---|---|---|---|"]
        for arm, v in summary["planFault"].items():
            out.append("| %s | %d | %d | %d of %d with a value |" % (arm, v["counting"], v["failureRealised"], v["ofWhichRootCauseRepaired"], v["repairedValuesPresent"]))
    out += ["", "## Per-arm statistics (n is the number of non-null values among counting trials; turn-limit trials left out of the primary columns)", ""]
    for arm, a in summary["arms"].items():
        out += ["### %s (counting %d, turn-limit flagged %d)" % (arm, a["counted"], a["turnLimitFlagged"]), "",
                "| metric | primary rows | including turn-limit trials |", "|---|---|---|"]
        for m, v in a["metrics"].items():
            out.append("| %s | %s | %s |" % (m, armLine(v["primary"]), armLine(v["sensitivity"])))
        out.append("")
    out += ["## Contrasts", "",
            "Difference is treatment mean minus control mean. Interval is the 90%% percentile bootstrap interval. The word is "
            "one of: %s. The words describe a contrast on one fixture on one workstation; they are not Arbor support values. "
            "Rows marked primary are the contrast's primary endpoint; every other row is descriptive and cannot move a recommendation." %
            ", ".join(summary["rules"]["words"]), ""]
    for c in summary["contrasts"]:
        out += ["### %s (control %s, treatment %s)" % (c["id"], c["control"], c["treatment"]), ""]
        if c.get("contrastKey"):
            k = c["contrastKey"]
            if k["status"] == "refused":
                out += ["**Contrast key refused.** %s. Every word below is not-testable and no receipt draft is written. Trials "
                        "outside the largest key group (rerun them with lab-run --rerun-trials): %s." % (
                            "; ".join(k["reasons"]), ", ".join(k["trialsOutsideLargestKey"]) or "none"), ""]
            else:
                if k.get("keySha256"):  # receipt v2: the launcher's key is the grouping
                    out += ["- Contrast key: matched (%s comparison, launcher key %s, arm key %s; %s)." % (
                        k["comparison"], k["keySha256"][:12], (k.get("armKeySha256") or "none")[:12], k["basis"]), ""]
                else:
                    out += ["- Contrast key: matched (%s comparison, arm key %s; %s)." % (k["comparison"], k["armKeySha256"][:12], k["basis"]), ""]
        if c.get("acrossHarnessVersions"):
            out += ["**Across harness versions.** The two arms' counted trials ran more than one recorded harness version; "
                    "the difference below mixes any harness effect with the arm effect.", ""]
        if c.get("claimDirectionLabel"):
            out += ["**%s.** Gate anchors: %s." % (c["claimDirectionLabel"], c["claimDirectionAnchors"]["text"]), ""]
        for name in ("primary", "sensitivity", "secondary"):
            out += ["**%s row.** %s." % (name.capitalize(), c["rowDefinitions"][name]), ""] + rowTable(c["rows"][name], c["primaryMetrics"], bool(summary.get("launchedBy"))) + [""]
        if c.get("jointMovesWithPrimary"):
            j = c["jointMovesWithPrimary"]
            out.append("- Joint endpoint %s moves with the primary endpoint (differences of opposite raw sign, both non-zero): primary row %s, sensitivity row %s. "
                       "A direction is described only when it does." % (j["joint"], "yes" if j["primaryRow"] else "no", "yes" if j["sensitivityRow"] else "no"))
        if c.get("verifyLine"):
            v = c["verifyLine"]
            out.append("- %s (difference %s) and %s (difference %s) %s." % (v["primary"], fmt(v["primaryDifference"]), v["other"], fmt(v["otherDifference"]), v["verdict"]))
        if c.get("sham"):
            sh = c["sham"]
            out += ["", "**Named versus sham (attention control, arm %s), beside named versus placebo.** Primary and sensitivity rows, primary endpoint and joint endpoint:" % sh["shamArm"], ""]
            for variant in ("primary", "sensitivity"):
                for label, key in (("named vs placebo", "namedVsPlacebo"), ("named vs sham", "namedVsSham"), ("sham vs placebo", "shamVsPlacebo")):
                    out += ["%s row, %s:" % (variant, label), ""] + rowTable(sh["variants"][variant][key], c["primaryMetrics"], bool(summary.get("launchedBy"))) + [""]
            if sh.get("sentence"):
                out.append(sh["sentence"])
            out.append("")
        if c.get("pair"):
            p = c["pair"]
            out.append("- Pair contrast, activation counts (counting trials): " + "; ".join(
                "%s: %s" % (arm, ", ".join("%s %s" % kv for kv in v.items())) for arm, v in p["activation"].items()) +
                ". Mean cost: " + "; ".join("%s: %s" % (arm, ", ".join("%s %s" % (k, fmt(x)) for k, x in v.items())) for arm, v in p["cost"].items()) + ".")
        if c.get("falsifierObservation"):
            f = c["falsifierObservation"]
            out.append("- Falsifier observation under the unattended single-turn condition (Amendment 3 item 8): %s above 0 in %d of %d treatment-arm trials with a value." % (
                f["endpoint"], f["treatmentTrialsAboveZero"], f["of"]))
        if c.get("recommendedParagraph"):
            out += ["", "**Recommendation paragraph (a draft for the curator; nothing is issued).** " + c["recommendedParagraph"]]
        out.append("")
    return "\n".join(out).rstrip() + "\n"
