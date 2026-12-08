import json, sys, hashlib
import ci_churn as subject
from pathlib import Path

fixture = json.loads(Path(__file__).with_name("fixtures.json").read_text())
def baseline(message):
    prefix = message.partition(":")[0].lower()
    return prefix if prefix in ("ci-fix", "review-fix") else "feature"

rows = [{"id": c[0], "expected": c[2], "prefix": baseline(c[1]), "skill": subject.classify_commit(c[1])} for c in fixture]
def run(duration, offset, conclusion):
    return {"duration_s": duration, "created_at": f"2026-01-01T00:00:{offset:02d}Z", "conclusion": conclusion}
commits = [{"sha": "a", "message": "ci-fix: restore matrix"}, {"sha": "b", "message": "review-fix: address review"}, {"sha": "c", "message": "feat: add filter"}]
out = subject.calculate_churn(commits, {"a": [run(40,0,"failure"),run(30,3,"failure")],"b":[run(20,0,"success")]}, [])
keys = ("total_commits","avoidable_count","churn_pct","avoidable_ci_s","avoidable_wall_s","failed_ci_s","agent_wait_min_s","agent_wait_full_s")
expected = dict(zip(keys[:5], (3,2,66.7,90,60)))
assert all(out[k] == v for k,v in expected.items())
assert len(rows) == 12
print(json.dumps({"python":sys.version.split()[0],"source_sha256":hashlib.sha256(Path(subject.__file__).read_bytes()).hexdigest(),"classification":rows,"correct":{key:sum(row[key]==row["expected"] for row in rows) for key in ("prefix","skill")},"accounting":{k:out[k] for k in keys}}, indent=2))
