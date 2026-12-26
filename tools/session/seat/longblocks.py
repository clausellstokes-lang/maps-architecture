import json,glob,os,sys,collections
from shapely.geometry import Polygon,LineString,Point
from shapely.strtree import STRtree
from shapely.ops import unary_union
def poly(r):
    try: p=Polygon(r); return p if p.is_valid else p.buffer(0)
    except Exception: return None
d=sys.argv[1]; R=[]
for f in sorted(glob.glob(d+'/*.jsonl')):
    if not os.path.getsize(f): continue
    t=json.loads(open(f).read().split('\n')[0]); wl=[LineString(w['ring']+w['ring'][:1]) for w in t['walls']]; last=poly(t['walls'][-1]['ring']); water=unary_union([poly(r) for r in t['water']]) if t['water'] else None
    dis=[(poly(r),q) for q in t['full']['dis'] for r in q['rings']]; dis=[(p,q) for p,q in dis if p is not None and not p.is_empty]; tr=STRtree([p for p,_ in dis]); area=collections.Counter()
    for p,q in dis: area[q['id']]+=p.area/1e4
    for b in t['s8']['blocks']:
        r=b['kerb']; r=r[0] if r and isinstance(r[0][0],list) else r; p=poly(r)
        if p is None or p.is_empty: continue
        c=p.representative_point(); k=next((dis[i][1] for i in tr.query(c) if dis[i][0].contains(c)),None); mr=p.minimum_rotated_rectangle; xs=list(mr.exterior.coords); s=sorted([Point(xs[0]).distance(Point(xs[1])),Point(xs[1]).distance(Point(xs[2]))])
        row=k is not None and not last.contains(c) and area[k['id']]<3.5e4
        R.append((p.area/1e4,s[1]/100,s[0]/100,min(p.distance(w) for w in wl)/100,(p.distance(water)/100 if water else 9e9),row,last.contains(c),k['kind'] if k else '-'))
N=[r for r in R if not r[5]]; T=sum(r[0] for r in N)
print(len(N),'blocks without rows and groups; land',round(T/1e4),'ha')
for L in (150,170,200,250):
    q=[r for r in N if r[1]>L]; print('longer than',L,':',len(q),f"{100*sum(r[0] for r in q)/T:.1f} % of the land; within 25 m of a wall",sum(r[3]<25 for r in q),'of the bank',sum(r[4]<25 for r in q),'inside',sum(r[6] for r in q))
base=sum(r[0] for r in N if r[0]>7000); print('over 7000 now',f"{100*base/T:.2f} %")
for L in (140,150,160,170,180,200):
    s=0; n=0
    for a,M,m,*_ in N:
        k=1
        while M/k>L: k*=2
        n+=k-1
        if a/k>7000: s+=a
    print('cut across where longer than',L,': over 7000 then',f"{100*s/T:.2f} %, {n} more blocks ({100*n/len(N):.1f} %)")
