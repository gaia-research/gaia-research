import json, math, hashlib, platform
def bezier(t,a,b):
    return 3*(1-t)**2*t*a+3*(1-t)*t*t*b+t**3
def easing(t):
    lo,hi=0.,1.
    for _ in range(48):
        mid=(lo+hi)/2
        if bezier(mid,.23,.32)<t: lo=mid
        else: hi=mid
    return bezier((lo+hi)/2,1.,1.) if 0<t<1 else t

def run():
    cases=[]
    for name,w,h,ax,ay in [('left',240,160,24,0),('middle',240,160,120,0),('wide-right',320,180,296,0)]:
      for start in [.9,.95]:
        rows=[]
        for ms in range(0,181,15):
          s = start+(1-start)*easing(ms/180)
          row={'ms':ms,'scale':round(s,9)}
          for label,ox,oy in [('center',w/2,h/2),('anchor',ax,ay)]:
            # CSS affine transform applied to settled popover attach point.
            x,y=ox+s*(ax-ox),oy+s*(ay-oy)
            row[label+'_dx']=round(x-ax,9); row[label+'_dy']=round(y-ay,9)
            row[label+'_drift']=round(math.hypot(x-ax,y-ay),9)
          rows.append(row)
        cases.append({'case':name,'width':w,'height':h,'attach':[ax,ay],'start':start,'duration_ms':180,'samples':rows,
          'center_max':max(r['center_drift'] for r in rows),'anchored_max':max(r['anchor_drift'] for r in rows),
          'center_final':rows[-1]['center_drift'],'anchored_final':rows[-1]['anchor_drift']})
    return cases
a=run(); b=run()
assert a==b
assert all(c['anchored_max']==0 and c['center_final']==0 and c['anchored_final']==0 and c['center_max']>0 for c in a)
out=json.dumps(a,sort_keys=True,separators=(',',':'))
print(json.dumps({'python':platform.python_version(),'runtime':platform.platform(),'case_count':len(a),'pose_count':sum(len(c['samples'])*2 for c in a),'repeats_exact':a==b,'sha256_rows':hashlib.sha256(out.encode()).hexdigest(),'summary':[{k:v for k,v in c.items() if k!='samples'} for c in a],'canonical_raw_json':out},indent=2))
