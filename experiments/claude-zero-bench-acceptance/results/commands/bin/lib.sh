# Acceptance helpers for claude-zero-bench (source me).
# Every launch uses a SCRATCH ledger, never the operator's default ledger.
S="$HOME/arbor-wt/tmp/czb-accept"
export CLAUDE_ZERO_BENCH_LEDGER="$S/ledger/receipts.jsonl"
BENCH="$HOME/.local/bin/claude-zero-bench"
MODEL="claude-haiku-5-5"
sha() { shasum -a 256 "$1" | cut -d' ' -f1; }
thash() { "$BENCH" hash "$1"; }

# mkspec name kind seed prompt posture tools-json maxTurns [extra-json] -> spec path
mkspec() {
  local name=$1 kind=$2 seed=$3 pr=$4 posture=$5 tools=$6 mt=$7 extra=${8:-'{}'}
  local out="$S/specs/$name.json"
  /usr/bin/python3 -I - "$out" "$name" "$kind" "$seed" "$(thash "$seed")" "$pr" "$(sha "$pr")" "$posture" "$tools" "$mt" "$S/trials" "$extra" "$MODEL" <<'EOF'
import json,sys
out,name,kind,seed,seedsha,pr,prsha,posture,tools,mt,root,extra,model=sys.argv[1:]
s={"schema":"gaia.claude-zero-bench.arm-spec/v1","label":f"czb-acceptance/{name}","kind":kind,
   "model":model,"effort":"low","permission":{"posture":posture},"tools":json.loads(tools),
   "maxTurns":int(mt),"timeoutSeconds":240,"prompt":{"file":pr,"sha256":prsha},
   "workspace":{"seed":seed,"sha256":seedsha},"trialRoot":root}
s.update(json.loads(extra))
open(out,"w").write(json.dumps(s,indent=2)+"\n")
EOF
  echo "$out"
}

# launch name cmd spec [flags...] -> prints "name exit=N <json line>"; copies receipt to out/
launch() {
  local name=$1 cmd=$2 sp=$3; shift 3
  local line rc
  "$BENCH" "$cmd" --spec "$sp" "$@" >"$S/logs/$name.stdout.txt" 2>"$S/logs/$name.stderr.txt"; rc=$?
  line=$(tail -1 "$S/logs/$name.stdout.txt")
  echo "$line" > "$S/logs/$name.launch.json"
  echo "$rc" > "$S/logs/$name.exit"
  local rp; rp=$(/usr/bin/python3 -I -c 'import json,sys; print(json.loads(sys.argv[1]).get("receiptPath") or "")' "$line" 2>/dev/null || true)
  [ -n "$rp" ] && [ -f "$rp" ] && cp "$rp" "$S/out/$name.receipt.json"
  echo "$name exit=$rc $line"
}
