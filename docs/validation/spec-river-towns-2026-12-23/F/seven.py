"""The history study's seven figures on our towns, same definitions. seven.py label=file[,tagpart] ...
network: main streets and side streets of S5 inside the town's edge (the last stage's outline); no lanes (S8) in it."""
import json,sys,math,statistics as st,collections
import networkx as nx, numpy as np
from shapely.geometry import Polygon,LineString,Point,MultiPoint
from shapely.ops import unary_union
def run(d):
    m=lambda p:[(round(x/100,2),round(y/100,2)) for x,y in p]; c=(d['centre'][0]/100,d['centre'][1]/100); ed=Polygon(m(d['stages'][-1]['outline'])).buffer(0); wat=[Polygon(m(w)).buffer(0) for w in d['water']]
    G=nx.Graph(); M=nx.Graph(); cut=[]
    for w in d['net']:
        p=m(w['pts'])
        for a,b in zip(p,p[1:]):
            if a==b: continue
            ia,ib=ed.contains(Point(a)),ed.contains(Point(b))
            if not(ia or ib): continue
            if ia!=ib:
                x=LineString([a,b]).intersection(ed.exterior)
                q=(x if x.geom_type=='Point' else Point(x.geoms[0].coords[0]) if hasattr(x,'geoms') else None)
                if q is None: continue
                q=(round(q.x,2),round(q.y,2)); a,b=(a,q) if ia else (q,b); 
                if a==b: continue
                if w['c'] in('primary','through'): cut.append(q)
            for H in (G,M) if w['c'] in('primary','through') else (G,): H.add_edge(a,b,w=math.dist(a,b))
    # the plaza joins the streets that end on it
    core=[n for n in M if math.dist(n,c)<75 and M.degree(n)==1]
    for n in core: G.add_edge(c,n,w=math.dist(c,n)); M.add_edge(c,n,w=math.dist(c,n))
    out={}
    if c in M:
        D,P=nx.single_source_dijkstra(M,c,weight='w'); S=collections.defaultdict(list)
        for q in set(cut):
            if q in D:
                L=math.dist(q,c); r=np.array(P[q]); off=np.abs((r[:,0]-c[0])*(q[1]-c[1])-(r[:,1]-c[1])*(q[0]-c[0])).max()/L/L; S[int(math.degrees(math.atan2(q[0]-c[0],q[1]-c[1]))%360//60)].append((D[q]/L,off))
        b=[min(v) for v in S.values()]
        if b: out['detour']=st.median(x[0] for x in b); out['worst']=max(x[0] for x in b); out['swing']=st.median(x[1] for x in b)
    G=G.subgraph(max(nx.connected_components(G),key=len)).copy()
    # junction graph
    J={n for n in G if G.degree(n)!=2}; seg=[]; seen=set()
    for j in J:
        for n in G[j]:
            if (j,n) in seen: continue
            p=[j,n]
            while p[-1] not in J: p.append(next(x for x in G[p[-1]] if x!=p[-2]))
            seen.add((p[-1],p[-2])); seen.add((j,n)); seg.append(p)
    ln=lambda p:sum(math.dist(a,b) for a,b in zip(p,p[1:]))
    r=[ln(p)/math.dist(p[0],p[-1]) for p in seg if math.dist(p[0],p[-1])>20 and c not in(p[0],p[-1])]; out['between']=st.median(r)
    R=math.sqrt(ed.area/math.pi); inc=collections.defaultdict(list)
    for i,p in enumerate(seg): inc[p[0]].append((i,0)); inc[p[-1]].append((i,1))
    def head(p,e,D=25):
        q=p if e==0 else p[::-1]; k=0; i=0
        while i+1<len(q) and k<D: k+=math.dist(q[i],q[i+1]); i+=1
        return math.atan2(q[i][1]-q[0][1],q[i][0]-q[0][0])
    pair={}
    for j,v in inc.items():
        if j==c: pass
        c2=[]
        for x in range(len(v)):
            for y in range(x): c2.append((abs(math.pi-abs((head(seg[v[x][0]],v[x][1])-head(seg[v[y][0]],v[y][1])+math.pi)%(2*math.pi)-math.pi)),v[x],v[y]))
        used=set()
        for t,a,b in sorted(c2):
            if t>math.pi/2 or a in used or b in used: continue
            used|={a,b}; pair[a]=b; pair[b]=a
    done=set(); lo=[]
    for i in range(len(seg)):
        if i in done: continue
        # walk to one end, then through
        def walk(i,e):
            o=[]; s=set()
            while (i,e) in pair and (i,e) not in s: s.add((i,e)); i2,e2=pair[(i,e)]; i,e=i2,1-e2; o.append((i,e))
            return o
        b=walk(i,0); a,e=(b[-1] if b else (i,0)); path=[]; x=(a,1-e); s=set(); done.add(a); path+= seg[a] if x[1]==1 else seg[a][::-1]
        while x in pair and x not in s:
            s.add(x); i2,e2=pair[x]; done.add(i2); path+=(seg[i2] if e2==0 else seg[i2][::-1])[1:]; x=(i2,1-e2)
        ch=math.dist(path[0],path[-1])
        if ch>=0.8*R: lo.append(ln(path)/ch)
    if lo: out['through']=st.median(lo)
    H=MultiPoint(list(G.nodes)).convex_hull; rr=list(H.minimum_rotated_rectangle.exterior.coords); a,b=sorted([math.dist(rr[0],rr[1]),math.dist(rr[1],rr[2])]); out['round']=4*math.pi*H.area/H.length**2; out['long']=b/a
    K=nx.Graph(); 
    for p in seg:
        w=ln(p)
        if p[0]!=p[-1] and (not K.has_edge(p[0],p[-1]) or K[p[0]][p[-1]]['w']>w): K.add_edge(p[0],p[-1],w=w)
    bc=nx.betweenness_centrality(K,weight='w'); q=max(bc,key=bc.get); out['off']=math.dist(q,(H.centroid.x,H.centroid.y))/math.sqrt(H.area/math.pi)
    h=np.zeros(36)
    for p in seg:
        t=math.degrees(math.atan2(p[-1][0]-p[0][0],p[-1][1]-p[0][1]))
        for u in(t,t+180): h[int(((u+5)%360)//10)]+=ln(p)
    h/=h.sum(); Hs=-(h[h>0]*np.log(h[h>0])).sum(); out['order']=1-((Hs-math.log(4))/(math.log(36)-math.log(4)))**2
    dg=[K.degree(n) for n in K]; dg=[G.degree(n) for n in J if G.degree(n)>=3 and n!=c]; out['T']=sum(x==3 for x in dg)/max(1,len(dg)); out['n']=len(dg)
    return out
F=['detour','worst','swing','through','between','round','long','off','order','T','n']
if __name__=='__main__':
    print('| state | towns | '+' | '.join(['(1) detour','worst sector','(2) swing','(3) through streets','(4) between junctions','(5) 4piA/P2','long:short','centre off','(6) order','(7) T share','junctions'])+' | refused |'); print('|'+'---|'*14)
    print('| study, grown towns | 20 | 1.13 (1.09-1.16) | 1.25 | 0.12 (0.10-0.14) | 1.12 (1.05-1.16) | 1.04 (1.03-1.06) | 0.85 (0.82-0.88) | 1.44 (1.27-1.66) | 0.19 (0.13-0.26) | 0.26 (0.15-0.36) | 0.81 (0.79-0.85) | | |')
    for a in sys.argv[1:]:
        lab,f=a.split('=',1); f,*t=f.split('@'); R=[]; bad=0; seen=set()
        for l in open(f):
            d=json.loads(l)
            if t and d['tag'].split('FORK=87')[-1]!=t[0].lstrip('='): continue
            if (d['kind'],d['seed']) in seen: continue
            seen.add((d['kind'],d['seed']))
            if d.get('log') or d.get('thrown'): bad+=1; continue
            if d.get('net') and d.get('stages') and d['stages'][-1].get('outline'): R.append(run(d))
        q=lambda k:(lambda v:f"{st.median(v):.2f} ({np.percentile(v,25):.2f}-{np.percentile(v,75):.2f})" if k!='n' else str(round(st.median(v))))([r[k] for r in R if k in r]) if R else '-'
        print('|',lab,'|',len(R),'|',' | '.join(q(k) for k in F),'|',bad,'|')
