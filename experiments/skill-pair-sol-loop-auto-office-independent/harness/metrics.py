#!/usr/bin/env python3
"""Harness-reported usage per trial (never model self-report). Writes trials/ledger.jsonl."""
import json,glob,os,hashlib
rows=[]
for sp in sorted(glob.glob(os.path.expanduser('~/arbor-indep/trials/*/*/*/score.json'))):
    T=os.path.dirname(sp); s=json.load(open(sp)); fx,arm,n=s['trial'].split('/')
    r={'fixture':fx,'arm':arm,'repeatIndex':int(n),'repaired':s['repaired'],'nDefects':s['n_defects'],'defectsRepaired':sorted(k for k,v in s['defects'].items() if v['repaired']),
       'visibleFailures':s['visible_failures'],'hiddenFailuresOther':s['hidden_failures_other'],'decoysKept':s['decoys_kept'],'nDecoys':s['n_decoys'],
       'srcLinesVsChange':s['src_lines_vs_change'],'testLinesVsChange':s['test_lines_vs_change'],'wallSecs':s['wall_secs'],'costUsd':None,'tokens':None,'models':None,'turns':None,'valid':True,'note':''}
    st=T+'/out/stream.jsonl'
    if os.path.exists(st):
        txt=open(st,errors='replace').read()
        if 'usage limit' in txt: r['note']='Codex usage limit hit during run'
        tin=tout=0
        for l in txt.splitlines():
            try: d=json.loads(l)
            except Exception: continue
            if d.get('type')=='result':
                r['costUsd']=d.get('total_cost_usd'); r['turns']=d.get('num_turns'); r['models']=sorted(d.get('modelUsage',{}).keys())
                u=d.get('usage',{}); r['tokens']={'input':u.get('input_tokens'),'cacheRead':u.get('cache_read_input_tokens'),'cacheCreate':u.get('cache_creation_input_tokens'),'output':u.get('output_tokens')}
            if d.get('type')=='turn.completed':
                u=d.get('usage',{}); r['tokens']={'input':u.get('input_tokens'),'cacheRead':u.get('cached_input_tokens'),'output':u.get('output_tokens')}; r['models']=['gpt-6-sol (config)']
        if arm=='slS' and ('turn.failed' in txt): r['valid']=False
    r['ledgerPresent']=os.path.exists(T+'/out/LEDGER.md')
    rows.append(r)
open(os.path.expanduser('~/arbor-indep/trials/ledger.jsonl'),'w').write('\n'.join(json.dumps(r) for r in rows)+'\n')
for r in rows: print(r['fixture'],r['arm'],r['repeatIndex'],f"{r['repaired']}/{r['nDefects']}",'vis',r['visibleFailures'],'src',r['srcLinesVsChange'],'secs',r['wallSecs'],'usd',r['costUsd'],'tok',r['tokens'],'valid',r['valid'],r['note'])
