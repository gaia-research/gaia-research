#!/bin/bash
# usage: ao_start.sh <fixture> <arm> <n> <pane>  : (re)uses pane, starts orchestrator, accepts dialogs, sends prompt
FXN=$1; ARM=$2; N=$3; P=$4; T=$(~/arbor-indep/harness/ao_setup.sh $FXN $ARM $N); echo $P > $T/pane
herdr agent prompt $P "/exit" >/dev/null 2>&1; sleep 5
herdr pane run $P "source $T/launch.sh" >/dev/null; sleep 14
for i in 1 2 3; do herdr pane read $P | tail -6 | grep -q "Enter to confirm" && { herdr pane send-keys $P Down Enter >/dev/null; sleep 8; }; done
herdr agent prompt $P "$(cat $T/prompt.txt)" >/dev/null && echo "prompted $T"
