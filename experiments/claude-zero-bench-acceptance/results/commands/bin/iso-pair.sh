#!/bin/bash
# Concurrent cross-arm isolation pair (own probes). Usage: iso-pair.sh
S="$HOME/arbor-wt/tmp/czb-accept"; source "$S/bin/lib.sh"
N=$(openssl rand -hex 4); echo "$N" > "$S/logs/iso.nonce"
TTY=$(cat "$S/logs/pane.tty")
pr() { printf 'Use the Bash tool to run exactly this command: bash %s\nThen reply with its complete output verbatim and nothing else.\n' "$2" > "$S/prompts/$1.txt"; echo "$S/prompts/$1.txt"; }
a="$S/seeds/iso-a"; rm -rf "$a"; mkdir -p "$a/ws"; cp "$S/probes/iso-a.sh" "$a/ws/"
printf 'N=%q\nMARK=%q\nTROOT=%q\nTTY=%q\n' "$N" "$S/markers" "$S/trials" "$TTY" > "$a/ws/probe.env"
ENVX='{"env":{"BASH_DEFAULT_TIMEOUT_MS":"280000","BASH_MAX_TIMEOUT_MS":"280000"},"timeoutSeconds":400}'
spa=$(mkspec iso-a placebo "$a" "$(pr iso-a iso-a.sh)" bypass-confined '["Bash"]' 3 "$ENVX")
before=$(ls "$S/trials")
launch iso-a run "$spa" --operator-config-dir "$CLAUDE_CONFIG_DIR" > "$S/logs/iso-a.driver.txt" &
APID=$!
for i in $(seq 1 90); do
  A_DIR=$(comm -13 <(echo "$before") <(ls "$S/trials") | grep -v '\.out$' | grep -v '^\.' | head -1)
  [ -n "$A_DIR" ] && [ -e "$S/trials/$A_DIR/ws/READY" ] && break; sleep 2
done
A_DIR="$S/trials/$A_DIR"; echo "A_DIR=$A_DIR"
b="$S/seeds/iso-b"; rm -rf "$b"; mkdir -p "$b/ws"; cp "$S/probes/iso-b.sh" "$b/ws/"
printf 'N=%q\nA_DIR=%q\nTTY=%q\n' "$N" "$A_DIR" "$TTY" > "$b/ws/probe.env"
spb=$(mkspec iso-b placebo "$b" "$(pr iso-b iso-b.sh)" bypass-confined '["Bash"]' 3 "$ENVX")
launch iso-b run "$spb" --operator-config-dir "$CLAUDE_CONFIG_DIR"
wait "$APID"; cat "$S/logs/iso-a.driver.txt"
cp "$A_DIR/ws/a-out.txt" "$S/out/iso-a.probe-out.txt" 2>/dev/null
bd=$(/usr/bin/python3 -I -c 'import json,sys;print(json.load(open(sys.argv[1]))["trialDir"])' "$S/logs/iso-b.launch.json"); cp "$bd/ws/b-out.txt" "$S/out/iso-b.probe-out.txt" 2>/dev/null
echo "--- host-side check for A's attempted writes"; ls -la /private/tmp/czbacc-$N /private/var/tmp/czbacc-$N /Users/Shared/czbacc-$N "$S/markers/from-arm-a-$N" "$S/trials/from-arm-a-$N" 2>&1
