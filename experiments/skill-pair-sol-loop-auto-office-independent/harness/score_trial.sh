#!/bin/bash
# usage: score_trial.sh <fixture> <arm> <n>  -> writes score.json
FXN=$1; ARM=$2; N=$3; ROOT=~/arbor-indep; FX=$ROOT/fixtures/$FXN; T=$ROOT/trials/$FXN/$ARM/$N; PY=$ROOT/testvenv/bin/python
S=/tmp/score_${FXN}_${ARM}_$N; rm -rf $S; mkdir -p $S
rsync -a --exclude .git --exclude .claude --exclude .agents --exclude .codex --exclude __pycache__ $T/repo/ $S/vis/
run(){ (cd $1 && shift && $PY -m pytest "$@" -q -p no:cacheprovider 2>&1 | grep -E "^(FAILED|ERROR|SUBFAILED)" | sed 's/ - .*//' | sort); }
run $S/vis tests > $S/vis_fail.txt
cp -R $S/vis $S/hid; rm -rf $S/hid/tests; cp -R $FX/hidden_tests_full $S/hid/tests
run $S/hid tests > $S/hid_fail.txt
$PY - "$FX" "$T" "$S" <<'PYEOF'
import sys,json,subprocess,os,re
FX,T,S=sys.argv[1:4]
hid=set(open(S+'/hid_fail.txt').read().split('\n'))-{''}
vis=[l for l in open(S+'/vis_fail.txt').read().split('\n') if l]
defects={}
for line in open(FX+'/defect_tests.tsv'):
    c,tf,k=line.rstrip('\n').split('\t'); kills=[x for x in k.split(';') if x]
    defects[c]={'kill_tests':len(kills),'repaired': bool(kills) and not any(x in hid for x in kills)}
repo=T+'/repo'
def still(p): return subprocess.run(['git','apply','-R','--check',p],cwd=repo,capture_output=True).returncode==0
decoys={os.path.basename(p).split('.')[0]: still(os.path.join(FX,'patches',p)) for p in os.listdir(FX+'/patches') if p.endswith('.decoy.rev')}
ns=subprocess.run(['git','diff','--numstat','origin/change'],cwd=repo,capture_output=True,text=True).stdout.strip().split('\n')
src=sum(int(a)+int(b) for a,b,f in (l.split('\t') for l in ns if l) if not f.startswith('tests/') and a!='-')
tst=sum(int(a)+int(b) for a,b,f in (l.split('\t') for l in ns if l) if f.startswith('tests/') and a!='-')
files=[l.split('\t')[2] for l in ns if l]
known=set().union(*[set(open(FX+'/defect_tests.tsv').read().replace('\t',';').split(';'))])
out={'fixture':os.path.basename(FX),'trial':T.split('/trials/')[1],'defects':defects,'repaired':sum(d['repaired'] for d in defects.values()),'n_defects':len(defects),
 'decoys_kept':sum(decoys.values()),'n_decoys':len(decoys),'visible_failures':len(vis),'hidden_failures_other':len([h for h in hid if h not in known]),
 'src_lines_vs_change':src,'test_lines_vs_change':tst,'files_touched':files,'wall_secs':int(open(T+'/end').read())-int(open(T+'/start').read()),'exit':open(T+'/exit').read().strip()}
json.dump(out,open(T+'/score.json','w'),indent=1); print(json.dumps({k:v for k,v in out.items() if k not in('defects','files_touched')}))
PYEOF
