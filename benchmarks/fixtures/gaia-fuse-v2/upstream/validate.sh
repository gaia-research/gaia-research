#!/usr/bin/env bash
# Validate a SKILL.md file is well-formed, including that its YAML frontmatter
# actually parses (issue #7: an unquoted "Trigger phrases:" colon in the
# description passed the old grep checks but made the skill fail to load).
#
# Usage:
#   bash scripts/validate.sh <path-to-SKILL.md>
#   bash scripts/validate.sh --self-test     # run checked-in fixtures in scripts/fixtures/
#
# Parser selection:
#   - python3 + PyYAML available: frontmatter is parsed with yaml.safe_load;
#     name and description must be non-empty strings. ("parser: PyYAML")
#   - otherwise (or VALIDATE_NO_YAML=1): a HEURISTIC fallback runs and says so
#     ("parser: heuristic"). It flags an unquoted top-level scalar containing ': '
#     and a double-quoted scalar with an unescaped inner quote. It is weaker than
#     a real parse; install PyYAML (pip install pyyaml) for the authoritative check.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [[ "${1:-}" == "--self-test" ]]; then
  fails=0
  for f in "$HERE"/fixtures/*.md; do
    case "$(basename "$f")" in good-*) want=0 ;; *) want=1 ;; esac
    set +e; out=$(bash "$0" "$f" 2>&1); got=$?; set -e
    [[ $got -ne 0 ]] && got=1
    if [[ $got -eq $want ]]; then echo "ok   $(basename "$f") (exit $got)"
    else echo "FAIL $(basename "$f"): expected exit $want, got $got" >&2; echo "$out" >&2; fails=$((fails + 1)); fi
  done
  [[ $fails -eq 0 ]] && echo "self-test passed" || { echo "$fails self-test failure(s)" >&2; exit 1; }
  exit 0
fi

FILE="${1:-}"
if [[ -z "$FILE" || ! -f "$FILE" ]]; then
  echo "Error: provide a valid SKILL.md path" >&2
  exit 1
fi

errors=0

# Check YAML frontmatter exists
if ! head -1 "$FILE" | grep -q '^---$'; then
  echo "FAIL: missing YAML frontmatter (first line must be ---)" >&2
  errors=$((errors + 1))
fi

# Check frontmatter closes
if [[ $(grep -c '^---$' "$FILE") -lt 2 ]]; then
  echo "FAIL: YAML frontmatter not closed (need two --- lines)" >&2
  errors=$((errors + 1))
fi

# Frontmatter text (between first and second --- lines); only meaningful when the checks above passed
FM=""
if [[ $errors -eq 0 ]]; then
  FM=$(awk 'NR==1{next} /^---$/{exit} {print}' "$FILE")
fi

have_yaml=0
if [[ -z "${VALIDATE_NO_YAML:-}" ]] && command -v python3 >/dev/null 2>&1 && python3 -c 'import yaml' 2>/dev/null; then
  have_yaml=1
fi

if [[ $errors -eq 0 ]]; then
  if [[ $have_yaml -eq 1 ]]; then
    echo "parser: PyYAML" >&2
    set +e
    msg=$(printf '%s\n' "$FM" | python3 -c '
import sys, yaml
text = sys.stdin.read()
try:
    d = yaml.safe_load(text)
except yaml.YAMLError as e:
    mark = getattr(e, "problem_mark", None)
    line = (mark.line + 2) if mark else "?"   # +1 for 0-index, +1 for the opening ---
    print("frontmatter is not valid YAML (file line %s): %s" % (line, getattr(e, "problem", e)))
    sys.exit(1)
if not isinstance(d, dict):
    print("frontmatter is not a YAML mapping"); sys.exit(1)
bad = [k for k in ("name", "description") if not (isinstance(d.get(k), str) and d[k].strip())]
if bad:
    print("missing or non-string/empty field(s): " + ", ".join(bad)); sys.exit(1)
')
    rc=$?
    set -e
    if [[ $rc -ne 0 ]]; then
      echo "FAIL: $msg" >&2
      errors=$((errors + 1))
    fi
  else
    echo "parser: heuristic (PyYAML not available; weaker check, install pyyaml for a real parse)" >&2
    grep -q '^name:[[:space:]]*[^[:space:]]' <<<"$FM" || { echo "FAIL: missing 'name:' in frontmatter" >&2; errors=$((errors + 1)); }
    grep -q '^description:[[:space:]]*[^[:space:]]' <<<"$FM" || { echo "FAIL: missing 'description:' in frontmatter" >&2; errors=$((errors + 1)); }
    n=1
    while IFS= read -r line; do
      n=$((n + 1))
      [[ "$line" =~ ^([A-Za-z_-]+):[[:space:]]+(.+)$ ]] || continue
      val="${BASH_REMATCH[2]}"
      case "$val" in
        \"*)
          inner="${val#\"}"; inner="${inner//\\\\/}"; inner="${inner//\\\"/}"
          if [[ "$inner" != *\" || "${inner%\"}" == *\"* ]]; then
            echo "FAIL: frontmatter line $n: double-quoted value has an unescaped inner quote or is unterminated" >&2
            errors=$((errors + 1))
          fi ;;
        \'*|\[*|\{*|\|*|\>*|\&*|\**|\!*) ;;
        *)
          if [[ "$val" == *": "* || "$val" == *" #"* ]]; then
            echo "FAIL: frontmatter line $n: unquoted value contains ': ' or ' #'; wrap it in double quotes" >&2
            errors=$((errors + 1))
          fi ;;
      esac
    done <<<"$FM"
  fi
fi

if [[ $errors -gt 0 ]]; then
  echo "$errors error(s) found." >&2
  exit 1
fi

echo "OK: $FILE is well-formed"
exit 0
