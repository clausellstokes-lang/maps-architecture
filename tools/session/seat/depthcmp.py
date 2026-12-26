"""depthcmp.py <folder a> <folder b> …: over the towns every folder holds: share of the block land in blocks over 7 000 m2 (all; rows and loose groups apart), blocks a hectare, lanes, areas' quantiles, uncut"""
import json,sys,glob,os,collections
from shapely.geometry import Polygon,LineString
from shapely.strtree import STRtree
def poly(r):
    try: p=Polygon(r); return p if p.is_valid else p.buffer(0)
    except Exception: return None
D=sys.argv[1:]; S=[{os.path.basename(f)[:-6] for f in glob.glob(d+'/*.jsonl') if os.path.getsize(f)} for d in D]; names=sorted(set.intersection(*S)); print(len(names),'towns:',' '.join(names))
for d in D:
    T=B=RT=RB=0; A=[]; L=0; U=0; per=[]; dig=[]
    for n in names:
        t=json.loads(open(f'{d}/{n}.jsonl').read().split('\n')[0]); last=poly(t['walls'][-1]['ring']); dis=[]
        for q in t['full']['dis']:
            for r in q['rings']:
                p=poly(r)
                if p is not None and not p.is_empty: dis.append((p,q))
        tr=STRtree([p for p,_ in dis]); area=collections.Counter()
        for p,q in dis: area[q['id']]+=p.area/1e4
        dig.append(round(sum(area.values())))
        tt=bb=0
        for b in t['s8']['blocks']:
            r=b['kerb']; r=r[0] if r and isinstance(r[0][0],list) else r; p=poly(r)
            if p is None or p.is_empty: continue
            c=p.representative_point(); a=p.area/1e4; A.append(a); k=next((dis[i][1] for i in tr.query(c) if dis[i][0].contains(c)),None)
            if k is not None and not last.contains(c) and area[k['id']]<3.5e4: RT+=a; RB+=a*(a>7000)
            else: tt+=a; bb+=a*(a>7000)
        T+=tt; B+=bb; per.append((round(100*bb/tt,1),n)); L+=sum(LineString(w).length for w in t['s8']['lanes'] if len(w)>1)/100; U+=sum((x.get('res') or 0) for x in t['s8']['dis'])/1e8
    A.sort(); q=lambda x:round(A[int(x*(len(A)-1))])
    print(f"{os.path.basename(d):10s} over 7000: {100*B/T:.2f} % (rows and groups {100*RB/max(RT,1):.1f} % of {RT/1e4:.0f} ha) blocks {len(A)} a ha {len(A)/((T+RT)/1e4):.2f} lanes {L/1000:.1f} km p10 {q(.1)} p50 {q(.5)} p90 {q(.9)} p99 {q(.99)} max {round(A[-1])} uncut {U:.1f} ha land digest {sum(dig)}; towns over 5 %: {sum(x[0]>5 for x in per)} worst {sorted(per)[-3:]}")
