#!/bin/bash
# per-defect attribution using the test files each upstream fix commit touched
NAME=$1; FX=~/arbor-indep/fixtures/$NAME; PY=~/arbor-indep/testvenv/bin/python; UP=~/arbor-indep/src/sqlglot
run(){ (cd $1 && shift && $PY -m pytest "$@" -q -p no:cacheprovider 2>&1 | grep -E "^(FAILED|ERROR|SUBFAILED)" | sed 's/ - .*//' | sort); }
W=/tmp/val_$NAME; rm -rf $W; mkdir -p $W
for ref in base change; do git -C $FX/repo archive $ref | (mkdir -p $W/$ref && tar -x -C $W/$ref); done
echo "visible fails on base: $(run $W/base tests | wc -l)"; echo "visible fails on change: $(run $W/change tests | tee $W/vis_change.txt | wc -l)"
cp -R $W/base $W/hbase; rm -rf $W/hbase/tests; cp -R $FX/hidden_tests_full $W/hbase/tests
cp -R $W/change $W/hchange; rm -rf $W/hchange/tests; cp -R $FX/hidden_tests_full $W/hchange/tests
echo "hidden fails on base (want 0): $(run $W/hbase tests | wc -l)"
: > $FX/defect_tests.tsv
for p in $FX/patches/*.src.rev; do c=$(basename $p .src.rev); tf=$(git -C $UP show --name-only --format= $c -- tests | grep '\.py$' | tr '\n' ' ')
  [ -z "$tf" ] && tf=tests/test_optimizer.py
  run $W/hchange $tf > $W/bad_$c.txt; cp -R $W/hchange $W/h_$c; (cd $W/h_$c && patch -R -p1 -s < $p); run $W/h_$c $tf > $W/fix_$c.txt
  k=$(comm -23 $W/bad_$c.txt $W/fix_$c.txt | tr '\n' ';'); n=$(comm -23 $W/bad_$c.txt $W/fix_$c.txt | wc -l | tr -d ' ')
  echo "defect $c ($tf) kills $n"; printf "%s\t%s\t%s\n" "$c" "$tf" "$k" >> $FX/defect_tests.tsv; done
