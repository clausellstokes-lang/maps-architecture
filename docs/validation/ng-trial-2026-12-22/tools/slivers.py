#!/usr/bin/env python3
"""slivers.py <label=dir> ... : built blocks thinner than a house row in fact: the largest inscribed circle's diameter (0.5 m raster-free search) under 12 m, whatever the box says."""
import json,sys,os,glob
from multiprocessing import Pool
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); A=sys.argv[1:]; sys.argv=sys.argv[:1]
from detail import area; from court import box,pole
import math
def thick(P):
    b=box(P)
    if b is None: return 0,0
    c=pole(P,b); return 2*min(math.sqrt((x1+max(0,min(1,((c[0]-x1)*(x2-x1)+(c[1]-y1)*(y2-y1))/max(1e-9,(x2-x1)**2+(y2-y1)**2)))*(x2-x1)-c[0])**2+(y1+max(0,min(1,((c[0]-x1)*(x2-x1)+(c[1]-y1)*(y2-y1))/max(1e-9,(x2-x1)**2+(y2-y1)**2)))*(y2-y1)-c[1])**2) for (x1,y1),(x2,y2) in zip(P,P[1:]+P[:1])),b[1]
def one(f):
    j=json.load(open(f)); n=0; o=[]
    for b in j.get('doc',{}).get('blocks',[]):
        if b.get('content') in('square','green','yard') or len(b['ring'])<3 or b.get('interior')=='empty': continue
        n+=1; a=area(b['ring']); P=[(p['x']/100,p['y']/100) for p in b['ring']]; x=box(P)
        if x is None: continue
        if a/x[2]<16: # only a thin candidate needs the circle
            t,m=thick(P)
            if t<12: o.append((round(t,1),round(m,1),round(a)))
    return n,o
for s in A:
    l,g=s.split('=',1)
    with Pool(2) as p: R=p.map(one,sorted(glob.glob(g)))
    n=sum(r[0] for r in R); v=sorted(x for r in R for x in r[1]); print(f"{l}: towns {len(R)}, blocks {n}, thinner than 12 m {len(v)} ({100*len(v)/n:.2f} %), of these with a box side of 20 m or more {sum(x[1]>=20 for x in v)}; e.g. (thickness, box side, m2) {v[:3]}")
