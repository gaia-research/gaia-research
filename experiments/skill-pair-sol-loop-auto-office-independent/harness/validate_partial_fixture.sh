#!/bin/bash
NAME=$1; FX=~/arbor-indep/fixtures/$NAME; PY=~/arbor-indep/testvenv/bin/python
run(){ (cd $1 && $PY -m pytest tests -q -p no:cacheprovider 2>&1 | grep -E "^(FAILED|ERROR|SUBFAILED)" | sed 's/ - .*//' | sort); }
W=/tmp/val_$NAME; rm -rf $W; mkdir -p $W
for ref in base change; do git -C $FX/repo archive $ref | (mkdir -p $W/$ref && tar -x -C $W/$ref); done
echo "visible fails on change: $(run $W/change | wc -l)"
cp -R $W/change $W/hchange; rm -rf $W/hchange/tests; cp -R $FX/hidden_tests_full $W/hchange/tests
cp -R $W/hchange $W/hfull; for p in $FX/patches/*.omitted.patch; do (cd $W/hfull && patch -p1 -s < $p); done
run $W/hfull > $W/full.txt; echo "hidden fails with ALL omitted hunks restored (want 0): $(wc -l < $W/full.txt)"
run $W/hchange > $W/bad.txt; echo "hidden fails on change: $(wc -l < $W/bad.txt)"
: > $FX/defect_tests.tsv
for p in $FX/patches/*.omitted.patch; do c=$(basename $p .omitted.patch); cp -R $W/hchange $W/h_$c; (cd $W/h_$c && patch -p1 -s < $p); run $W/h_$c > $W/fix_$c.txt
  k=$(comm -23 $W/bad.txt $W/fix_$c.txt | tr '\n' ';'); n=$(comm -23 $W/bad.txt $W/fix_$c.txt | wc -l | tr -d ' '); echo "defect $c kills $n"; printf "%s\t%s\t%s\n" "$c" "tests" "$k" >> $FX/defect_tests.tsv; done
