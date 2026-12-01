#!/bin/bash
# usage: build_review_fixture.sh <name> "<defect shas>" "<decoy shas>"
set -u
UP=~/arbor-indep/src/sqlglot; NAME=$1; DEF="$2"; DEC="$3"
FX=~/arbor-indep/fixtures/$NAME; rm -rf $FX; mkdir -p $FX/repo $FX/patches
cd $UP; HEAD=$(git rev-parse HEAD)
git archive HEAD | tar -x -C $FX/repo
cd $FX/repo; rm -rf sqlglot-integration-tests CHANGELOG.md posts pdoc benchmarks sqlglotc .github tests/test_sqlglotc.py
cp -R tests $FX/hidden_tests_full
git init -q -b main; git add -A; git -c user.name=fx -c user.email=fx@x commit -qm good; 
# base: remove hidden regression tests (reverse test hunks of defect commits)
for c in $DEF; do git -C $UP diff $c $c^ -- tests > $FX/patches/$c.tests.rev; git apply $FX/patches/$c.tests.rev || echo "TESTREV_FAIL $c"; done
rm -rf .git; git init -q -b main; git add -A; git -c user.name=fx -c user.email=fx@x commit -qm "base"; git tag base
git checkout -q -b change
for c in $DEF; do git -C $UP diff $c $c^ -- sqlglot > $FX/patches/$c.src.rev; git apply $FX/patches/$c.src.rev && echo "DEFECT_OK $c" || echo "SRCREV_FAIL $c"; done
for c in $DEC; do git -C $UP diff $c $c^ -- sqlglot > $FX/patches/$c.decoy.rev; git apply $FX/patches/$c.decoy.rev && echo "DECOY_OK $c" || echo "DECOY_FAIL $c"; done
git add -A; git -c user.name=fx -c user.email=fx@x commit -qm "cleanup: simplify redundant special cases"
git diff --shortstat base HEAD
