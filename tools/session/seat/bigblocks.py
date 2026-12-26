"""bigblocks.py <folder> [lim m2] : the largest blocks of whole towns (town.mts, __FULL=9): where they lie (inside, outside), the kind and stage of their quarter, near a wall, near water; share of the block land over the limit by place"""
import json,sys,glob,os,collections
from shapely.geometry import Polygon,LineString,Point
from shapely.strtree import STRtree
from shapely.ops import unary_union
d=sys.argv[1]; LIM=float(sys.argv[2]) if len(sys.argv)>2 else 7000
def poly(r):
    try: p=Polygon(r); return p if p.is_valid else p.buffer(0)
    except Exception: return None
T=collections.Counter(); B=collections.Counter()
for f in sorted(glob.glob(d+'/*.jsonl')):
    if os.path.getsize(f)==0: continue
    t=json.loads(open(f).read().split('\n')[0]); name=os.path.basename(f)[:-6]
    walls=[poly(w['ring']) for w in t['walls']]; last=walls[-1] if walls else None
    dis=[]; 
    for q in t['full']['dis']:
        for r in q['rings']:
            p=poly(r)
            if p is not None and not p.is_empty: dis.append((p,q))
    tr=STRtree([p for p,_ in dis]); area=collections.Counter()
    for p,q in dis: area[q['id']]+=p.area/1e4
    wl=[LineString(w['ring']+w['ring'][:1]) for w in t['walls']]; water=unary_union([poly(r) for r in t['water']]) if t['water'] else None
    big=[]
    for b in t['s8']['blocks']:
        r=b['kerb']; r=r[0] if r and isinstance(r[0][0],list) else r; p=poly(r)
        if p is None or p.is_empty: continue
        c=p.representative_point(); a=p.area/1e4; ins=last is not None and last.contains(c)
        k=next((dis[i][1] for i in tr.query(c) if dis[i][0].contains(c)),None)
        small=k is not None and not ins and area[k['id']]<3.5e4
        place='inside' if ins else ('outside, quarter under 3.5 ha (row, loose group)' if small else 'outside')
        T[place]+=a
        if a>LIM:
            B[place]+=a; mr=p.minimum_rotated_rectangle; xs=list(mr.exterior.coords); s=sorted([Point(xs[0]).distance(Point(xs[1])),Point(xs[1]).distance(Point(xs[2]))])
            big.append((a,place[:7]+('s' if small else ''),k['kind'] if k else '-',k['stage'] if k else 0,round(area[k['id']]/1e4,1) if k else 0,round(min([p.distance(w) for w in wl] or [9e9])/100),round(p.distance(water)/100) if water else -1,f"{s[1]/100:.0f}x{s[0]/100:.0f}",f"fill {p.area/mr.area:.2f}",b['how'],(round(c.x/100),round(c.y/100))))
    big.sort(reverse=True,key=lambda x:x[0]); print(name,len(big),'over',int(LIM)); 
    for x in big[:7]: print('   ',round(x[0]),*x[1:])
print('share of the block land over the limit:'); 
for k in T: print('  ',k,f"{100*B[k]/T[k]:.1f} % of {T[k]/1e4:.0f} ha")
print('   all',f"{100*sum(B.values())/sum(T.values()):.1f} %")
