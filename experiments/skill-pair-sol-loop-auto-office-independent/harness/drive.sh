#!/bin/bash
# usage: drive.sh <trialdir>:<pane> ...   Applies the pre-registered operator protocol:
# any dialog whose option 1 is marked (Recommended) is logged and accepted. Exits on a
# non-recommended dialog, when every trial has passed its finish gate, or after 45 min with no gate.
LAST=$(date +%s)
while true; do alldone=1
  for tp in "$@"; do T=${tp%%:*}; P=${tp#*:}; [ -f $T/out/finish_gate ] && continue; alldone=0
    S=$(herdr pane read $P | tail -30)
    if echo "$S" | grep -q "❯ 1\."; then LAST=$(date +%s)
      { echo "---- $(date)"; echo "$S"; } >> $T/out/office-gates.txt
      if echo "$S" | grep -A1 "❯ 1\." | grep -q "Recommended"; then
        herdr pane send-keys $P Enter >/dev/null; echo "$(date) accepted option 1 (recommended)" >> $T/out/office-gates.txt
        echo "$S" | grep -qE "☐ (End state|Finish|Land|Close)|[Hh]ow (to|should I) finish" && { date +%s > $T/out/finish_gate; echo "FINISH $T"; }
        sleep 20
      else echo "NONREC $T $P"; echo "$S" | tail -22; exit 0; fi
    fi
  done
  [ $alldone = 1 ] && { echo ALLDONE; exit 0; }
  [ $(( $(date +%s) - LAST )) -gt 2700 ] && { echo "NOGATE45 $*"; exit 0; }
  sleep 30
done
