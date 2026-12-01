#!/usr/bin/env python3
"""Effect sizes for the pre-registered primary outcome (fraction of seeded defects repaired).
Percentile bootstrap, 90% interval, 10000 resamples (as pre-registered), fixed seed.
Unpaired contrasts resample each arm; the paired contrast resamples per-pair differences,
pairing composition trial i with the Auto Office trial i that seeded it."""
import json,random,collections,sys,os
random.seed(20261130)
p=sys.argv[1] if len(sys.argv)>1 else os.path.expanduser('~/arbor-indep/trials/ledger.jsonl')
rows=[json.loads(l) for l in open(p)]
g=collections.defaultdict(list); w=collections.defaultdict(list)
for r in rows:
    g[(r['fixture'],r['arm'])].append(r['repaired']/r['nDefects']); w[(r['fixture'],r['arm'])].append(r['wallSecs'])
for k in sorted(g): print(k[0],k[1],'n=%d'%len(g[k]),[round(x,2) for x in g[k]],'mean %.3f'%(sum(g[k])/len(g[k])),'wall',sorted(w[k]))
def boot(a,b,n=10000):
    ds=sorted(sum(random.choices(a,k=len(a)))/len(a)-sum(random.choices(b,k=len(b)))/len(b) for _ in range(n))
    return '%+.3f  90%% CI [%+.3f, %+.3f]'%(sum(a)/len(a)-sum(b)/len(b),ds[int(.05*n)],ds[int(.95*n)])
for fx,a,b in [('r2','aoR','pC'),('r6','aoR','pC'),('r2','slCA','pC'),('r2','slS','pS'),('r2','aoRsl','aoR'),('r6','aoRsl','aoR')]:
    if g.get((fx,a)) and g.get((fx,b)): print(fx,a,'-',b,'(unpaired)',boot(g[(fx,a)],g[(fx,b)]))
# Pre-registered confirmation contrast (PREREG Amendment 2): paired differences on r6.
by={(r['arm'],r['repeatIndex']):r['repaired']/r['nDefects'] for r in rows if r['fixture']=='r6' and r['arm'] in ('aoR','aoRsl')}
idx=sorted(i for (a,i) in by if a=='aoRsl' and ('aoR',i) in by)
if idx:
    d=[by[('aoRsl',i)]-by[('aoR',i)] for i in idx]; n=10000
    ds=sorted(sum(random.choices(d,k=len(d)))/len(d) for _ in range(n))
    print('r6 aoRsl - aoR (paired, pairs %s) diffs %s  %+.3f  90%% CI [%+.3f, %+.3f]'%(idx,[round(x,2) for x in d],sum(d)/len(d),ds[int(.05*n)],ds[int(.95*n)]))
