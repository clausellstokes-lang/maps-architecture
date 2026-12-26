import sys,glob,os,json,heapq,collections
sys.path.insert(0,'/home/user/maps-architecture/tools/session/towns')
import geom,measures as M
from multiprocessing import Pool
from shapely.geometry import Point
from shapely import prepare
def one(a):
    d,n=a
    t=geom.Town(geom.read(f'/home/user/maps-scratch/{d}/{n}.jsonl'),n)
    if not t.walls: return d,n,[],0,0
    w=t.walls[-1]; area=w.area; prepare(area)
    G=collections.defaultdict(list)
    for m in t.mains:
        for p,q in zip(m.pts,m.pts[1:]):
            c=Point((p[0]+q[0])/2,(p[1]+q[1])/2)
            if not area.contains(c): L=M.dist(p,q); G[p].append((q,L)); G[q].append((p,L))
    gs=[]
    for g in t.d['gatesAll']:
        if g['wall']==t.d['walls'][-1]['stage']:
            for q in g['at'][:1]:
                p=min(G,key=lambda v:M.dist(v,((q[0]-t.d['centre'][0])/100,(q[1]-t.d['centre'][1])/100)),default=None)
                if p and M.dist(p,((q[0]-t.d['centre'][0])/100,(q[1]-t.d['centre'][1])/100))<3: gs.append(p)
    gs=list(dict.fromkeys(gs)); out=[]
    for i,g in enumerate(gs):
        D={g:0}; h=[(0,g)]
        while h:
            x,v=heapq.heappop(h)
            if x>D[v] or x>800: continue
            for q,L in G[v]:
                if x+L<D.get(q,1e9): D[q]=x+L; heapq.heappush(h,(x+L,q))
        for k in gs[i+1:]:
            if D.get(k,1e9)<=800: out.append((round(D[k]),[round(v) for v in g],[round(v) for v in k]))
    st=[s for s in t.d['stages'] if s.get('landHa')][-1]
    q=t.town.area/1e4
    from shapely.geometry import Polygon
    o=Polygon([((x-t.d['centre'][0])/100,(y-t.d['centre'][1])/100) for x,y in st['outline']]).buffer(0)
    left=[p for p in M.areas(o.difference(t.town).difference(t.water).difference(area).buffer(-2)) if p.area>2000]
    return d,n,out,round(sum(p.area for p in left)/1e4,2),[(round(p.area/1e4,2),[round(v) for v in M.mid(p)]) for p in left]
if __name__=='__main__':
    N=[os.path.basename(f)[:-6] for f in glob.glob('/home/user/maps-scratch/rawC/*.jsonl')]
    with Pool(4) as p: R=p.map(one,[(d,n) for d in('rawB','rawC') for n in N],8)
    X={(d,n):(o,l,ps) for d,n,o,l,ps in R}
    for d in('rawB','rawC'):
        print(d,'pairs',sum(len(X[d,n][0]) for n in N),'towns',sum(bool(X[d,n][0]) for n in N),'| left in outline ha',round(sum(X[d,n][1] for n in N),1),'towns',sum(X[d,n][1]>0 for n in N))
    print('by family',collections.Counter(n.rsplit('-',1)[0] if not n.endswith('x6') else 'small' for n in N if len(X['rawC',n][0])>len(X['rawB',n][0])))
    g=sorted((min(o[0] for o in X['rawC',n][0]),n,X['rawC',n][0]) for n in N if len(X['rawC',n][0])>len(X['rawB',n][0])); print(len(g)); [print(q[1],q[2][:3]) for q in g[:22]]
    g=sorted(((X['rawC',n][1]-X['rawB',n][1],n,X['rawC',n][2] or '') for n in N),reverse=True)[:14]; [print(q) for q in g]
