#!/bin/bash
# usage: batch.sh <fixture> <arm> <n1> [n2 ...]
FX=$1; ARM=$2; shift 2
for n in "$@"; do ~/arbor-indep/harness/run_trial.sh $FX $ARM $n; ~/arbor-indep/harness/score_trial.sh $FX $ARM $n; done
echo "BATCH_DONE $FX $ARM $*"; touch ~/arbor-indep/trials/$FX/$ARM/BATCH_DONE_$1
