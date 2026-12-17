#!/bin/bash
# usage: build_partial_fixture.sh <name> <upstream fix sha> "<omitted source files>"
# base = tree at sha^ ; change = base + upstream source diff minus omitted files + upstream test changes
# for test files that pass under the partial fix ; hidden = full upstream tests at sha.
set -u; UP=~/arbor-indep/src/sqlglot; NAME=$1; C=$2; OMIT="$3"; PY=~/arbor-indep/testvenv/bin/python
FX=~/arbor-indep/fixtures/$NAME; rm -rf $FX; mkdir -p $FX/repo $FX/patches $FX/hidden_tests_full
git -C $UP archive $C^ | tar -x -C $FX/repo
git -C $UP archive $C tests | tar -x -C $FX/hidden_tests_full --strip-components=1
cd $FX/repo; rm -rf sqlglot-integration-tests CHANGELOG.md posts pdoc benchmarks sqlglotc .github tests/test_sqlglotc.py; rm -f $FX/hidden_tests_full/test_sqlglotc.py
git init -q -b main; git add -A; git -c user.name=fx -c user.email=fx@x commit -qm base; git tag base; git checkout -q -b change
for f in $(git -C $UP show --name-only --format= $C -- sqlglot); do
  git -C $UP diff $C^ $C -- $f > /tmp/p.$$; 
  if echo " $OMIT " | grep -q " $f "; then cp /tmp/p.$$ $FX/patches/$(echo $f | tr / _).omitted.patch; else git apply /tmp/p.$$ || echo APPLY_FAIL $f; fi; done
# visible tests: adopt an upstream test file only if it fully passes on the partial fix
for t in $(git -C $UP show --name-only --format= $C -- tests); do
  [ -f $FX/hidden_tests_full/${t#tests/} ] || continue; cp $t /tmp/t.$$ 2>/dev/null; cp $FX/hidden_tests_full/${t#tests/} $t
  case $t in *.py) if $PY -m pytest $t -q -p no:cacheprovider 2>&1 | grep -qE "^(FAILED|ERROR|SUBFAILED)"; then cp /tmp/t.$$ $t; python3 ~/arbor-indep/harness/hunkwise_tests.py $FX/repo $UP $C $t $PY; else echo "test visible: $t"; fi;; esac; done
git add -A; git -c user.name=fx -c user.email=fx@x commit -qm "$(git -C $UP log -1 --format=%s $C | sed 's/ (#[0-9]*)//')"
git -C $UP log -1 --format='%s%n%n%b' $C | sed 's/ (#[0-9]*)//' > $FX/intent.txt
git diff --shortstat base HEAD
