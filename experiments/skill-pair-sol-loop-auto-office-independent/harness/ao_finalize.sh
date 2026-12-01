#!/bin/bash
# usage: ao_finalize.sh <fixture> <arm> <n>  : records end, Office events, integration diff; scores the integration tree
FXN=$1; ARM=$2; N=$3; T=~/arbor-indep/trials/$FXN/$ARM/$N; cd $T/repo || exit 1
[ -f $T/end ] || cp $T/out/finish_gate $T/end; echo 0 > $T/exit
B=$(git branch --format='%(refname:short)' | grep -E '^office/.*/integration$' | head -1); echo "integration=$B"
RUN=$(ls $T/office-state/runs | head -1)
OFFICE_DATA_HOME=$T/office-data OFFICE_STATE_HOME=$T/office-state ~/arbor-indep/venv/bin/office --run ${RUN%%-*} --verbose inspect > $T/out/office-events.txt 2>&1
git diff origin/change $B > $T/out/integration_vs_change.diff
git checkout -q --detach $B && ~/arbor-indep/harness/score_trial.sh $FXN $ARM $N >/dev/null; cat $T/score.json | tr -d '\n' | cut -c1-900; echo
