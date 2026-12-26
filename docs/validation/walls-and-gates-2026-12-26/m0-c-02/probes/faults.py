import json,glob,math,sys,os
from shapely.geometry import Polygon,Point,LineString
D=sys.argv[1:]; seen=set(); n=0
for x in D:
    for f in sorted(glob.glob(x+'/*.jsonl')):
        b=os.path.basename(f)[:-6]
        if b in seen: continue
        L=open(f).readlines()
        if not L: continue
        d=json.loads(L[-1]); seen.add(b)
        if not d.get('walls'): print(b,'NO WALLS'); continue
        for k,w in enumerate(d['walls']):
            n+=1; G=[(m[0] if isinstance(m[0],list) else m) for m in w['main']]; mn=min([math.dist(G[i],G[j]) for i in range(len(G)) for j in range(i)] or [1e9])/100
            ring=Polygon(w['ring']).buffer(200); par={}
            def F(x):
                while par.setdefault(x,x)!=x: x=par[x]
                return x
            for a in d['net']:
                if a['c'] not in('primary','through'): continue
                for p,q in zip(a['pts'],a['pts'][1:]):
                    if ring.contains(Point((p[0]+q[0])/2,(p[1]+q[1])/2)): par[F(tuple(p))]=F(tuple(q))
            lost=[]
            if k==0:
                c=d['centre']; best={}
                nodes=list(par); 
                roots={}
                for p in nodes: r=F(p); roots.setdefault(r,[]).append(math.dist(p,c))
                near=[r for r,v in roots.items() if min(v)<max(3000,min(min(v) for v in roots.values())+2500)]
                lost=[i for i,g in enumerate(G) if F(tuple(g)) not in near]
            if mn<100 or lost or w['off']: print(b,'wall',w['stage'],'least %.0f m'%mn,'lost',lost,'off',w['off'],[ (round(p[2]/100),round(p[3]/100)) for p in w['offAt']])
print(len(seen),'towns',n,'walls')
