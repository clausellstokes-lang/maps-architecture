"""pieces.py <folder> [lim]: pieces left whole over lim m2 with their refusals (replay jsonl)"""
import json,sys,glob,os,collections
from shapely.geometry import Polygon
from shapely.ops import unary_union
d=sys.argv[1]; LIM=float(sys.argv[2]) if len(sys.argv)>2 else 2500
tot=0;C=collections.Counter();n=collections.Counter();land=0
rows=[]
for f in sorted(glob.glob(d+'/*.jsonl')):
    t=json.loads(open(f).readline()); 
    if not t.get('s8'): print(f,'FAILED',t.get('fail')); continue
    R=collections.defaultdict(list)
    for q in t['s8']['dis']:
        for r in q['rungs']: R[r['face']].append(r)
    for q in t['s8']['dis']: land+=q['built']/1e4
    for b in t['s8']['blocks']:
        if b['how'] not in('court','unresolved','work','empty'): continue
        p=Polygon(b['kerb']).buffer(0) if len(b['kerb'])>2 else None
        if p is None or p.is_empty: continue
        a=p.area/1e4; tot+=a; n['all']+=1
        for L in(2500,5000,10000): n[L]+=a>L
        if a<LIM: continue
        m=p.minimum_rotated_rectangle; xs=list(m.exterior.coords); import math
        s=sorted([math.dist(xs[0],xs[1])/100,math.dist(xs[1],xs[2])/100]); c=p.representative_point()
        s2=[f"{r['rung']}{r['attempt'] or ''}:{r.get('why') or r['outcome']}" for r in R[b['face']]]
        cc=[]; 
        for x in s2:
            if cc and cc[-1][0]==x: cc[-1][1]+=1
            else: cc.append([x,1])
        rows.append((a,os.path.basename(f)[:-6],b['how'],round(c.x/100),round(c.y/100),f"{s[1]:.0f}x{s[0]:.0f} fill {p.area/m.area:.2f} tau {(b.get('tau') or 0)/100:.0f}",' '.join(x+(f'*{k}' if k>1 else '') for x,k in cc)))
        for w in {x.split(':')[1] for x in s2 if ':' in x}: C[w]+=1
rows.sort(reverse=True)
for r in rows: print(round(r[0]),*r[1:])
print('pieces',dict(n),'land',round(tot/1e4,1),'ha of',round(land/1e4),'=',round(100*tot/land,2),'%'); print(C)
