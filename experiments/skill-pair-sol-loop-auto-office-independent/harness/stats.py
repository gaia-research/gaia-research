#!/usr/bin/env python3
"""Effect sizes for the pre-registered primary outcome (fraction of seeded defects repaired).
Unpaired contrasts: percentile bootstrap, 90% interval, 20000 resamples, fixed seed."""
import json,random,collections,sys,os
random.seed(20261130)
p=sys.argv[1] if len(sys.argv)>1 else os.path.expanduser('~/arbor-indep/trials/ledger.jsonl')
rows=[json.loads(l) for l in open(p)]
g=collections.defaultdict(list); w=collections.defaultdict(list)
for r in rows:
    g[(r['fixture'],r['arm'])].append(r['repaired']/r['nDefects']); w[(r['fixture'],r['arm'])].append(r['wallSecs'])
for k in sorted(g): print(k[0],k[1],'n=%d'%len(g[k]),[round(x,2) for x in g[k]],'mean %.3f'%(sum(g[k])/len(g[k])),'wall',sorted(w[k]))
def boot(a,b,n=20000):
    ds=sorted(sum(random.choices(a,k=len(a)))/len(a)-sum(random.choices(b,k=len(b)))/len(b) for _ in range(n))
    return '%+.3f  90%% CI [%+.3f, %+.3f]'%(sum(a)/len(a)-sum(b)/len(b),ds[int(.05*n)],ds[int(.95*n)])
for fx,a,b in [('r2','aoR','pC'),('r6','aoR','pC'),('r2','slCA','pC'),('r2','slS','pS'),('r2','aoRsl','aoR'),('r6','aoRsl','aoR')]:
    if g.get((fx,a)) and g.get((fx,b)): print(fx,a,'-',b,boot(g[(fx,a)],g[(fx,b)]))
