"""readwhole7.py <folder> … : whole towns S1 to S8 from town.mts with __FULL=9: failures, blocks inside and outside the last wall, sizes, uncut land, quarters, seconds a stage"""
import json,sys,glob,os
from shapely.geometry import Polygon
def poly(r):
    try:
        p=Polygon(r); return p if p.is_valid else p.buffer(0)
    except Exception: return None
for d in sys.argv[1:]:
    print(d)
    for f in sorted(glob.glob(d+'/*.jsonl')):
        if os.path.getsize(f)==0: continue
        t=json.loads(open(f).read().split('\n')[0]); s8=t.get('s8') or {}
        bl=s8.get('blocks') or []; W=t['walls'][-1]['ring'] if t.get('walls') else None; wp=poly(W) if W else None
        A=[]; ins=out=0
        for b in bl:
            r=b['kerb']; r=r[0] if r and isinstance(r[0][0],list) else r
            p=poly(r)
            if p is None or p.is_empty: continue
            A.append(p.area/1e4)
            if wp is not None and wp.contains(p.representative_point()): ins+=1
            else: out+=1
        A.sort(); n=len(A); q=lambda x: A[int(x*(n-1))] if n else 0
        big=sum(a for a in A if a>7000); tot=sum(A) or 1
        res=sum((x.get('res') or 0) for x in (s8.get('dis') or []))/1e8
        fl=t.get('failures'); fl=len(fl) if isinstance(fl,list) else fl
        print(f"{os.path.basename(f)[:-6]:16s} failures {fl} blocks {n} in {ins} out {out} median {q(.5):.0f} p90 {q(.9):.0f} p99 {q(.99):.0f} max {A[-1] if A else 0:.0f} over7000 {100*big/tot:.1f}% uncut {res:.2f} ha quarters {len((s8.get('dis') or []))} land {tot/1e4:.0f} ha")
