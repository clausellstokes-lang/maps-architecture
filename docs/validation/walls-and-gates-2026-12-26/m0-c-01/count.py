"""python3 count.py <folder of s21.mts's files> [out.json] : the rows of round M0-c-01 S21 counted over the towns, by ground"""
import json,sys,glob,math
from collections import defaultdict
from multiprocessing import Pool
from shapely.geometry import LineString,Polygon,Point,MultiPoint
from shapely.ops import unary_union
from shapely.strtree import STRtree
def wetof(d):
    P=[Polygon(w).buffer(0) for w in d['water'] if len(w)>3]
    return unary_union(P) if P else None
def linked(d):
    """main gates of the first wall from which no main street leads to the square inside the wall"""
    ring=Polygon(d['walls'][0]['ring']).buffer(200); par={}
    def f(x):
        while par.setdefault(x,x)!=x: x=par[x]
        return x
    for w in d['net']:
        if w['c'] not in('primary','through'): continue
        for a,b in zip(w['pts'],w['pts'][1:]):
            if ring.contains(Point((a[0]+b[0])/2,(a[1]+b[1])/2)): par[f(tuple(a))]=f(tuple(b))
    sq={f(tuple(p)) for p in d['plaza']}
    return [i for i,g in enumerate(d['walls'][0]['main']) if f(tuple(g)) not in sq]
def runs(ways,sep):
    """the backbone test's measure of 13.2 between two main streets: pairs that keep nearer than sep (cm) for more than 25 m, a common corner or a junction's sep left out"""
    out=[]; deg=defaultdict(int)
    for w in ways:
        for a,b in zip(w,w[1:]): deg[tuple(a)]+=1; deg[tuple(b)]+=1
    L=[LineString(w) for w in ways]
    for i,A in enumerate(ways):
        va={tuple(p) for p in A}
        for j,B in enumerate(ways):
            if i==j or L[i].distance(L[j])>=sep: continue
            ex=[tuple(p) for p in B if tuple(p) in va or deg[tuple(p)]!=2]
            near=L[i].intersection(L[j].buffer(sep,quad_segs=8))
            if ex: near=near.difference(MultiPoint(ex).buffer(sep,quad_segs=8))
            for g in getattr(near,'geoms',[near]):
                if g.geom_type=='LineString' and g.length>2500:
                    m=g.interpolate(.5,normalized=True); out.append((round(g.length/100),round(m.distance(L[j])/100,1),min(i,j),max(i,j),round(m.x),round(m.y)))
    best={}
    for r in out:
        k=(r[2],r[3])
        if k not in best or best[k][0]<r[0]: best[k]=r
    return sorted(best.values(),reverse=True)
def one(f):
    d=json.loads(open(f).readline()); r=dict(town=f.split('/')[-1][:-5],kind=d['kind']+('-small' if d['ha']=='30:6' else ''),sec=d['sec'],thrown=d.get('thrown'),log=d['log'],bugs=d.get('bugs'))
    if 'plaza' not in d: return r
    W=wetof(d); sq=Polygon(d['plaza'])
    r.update(d3=d['d3'],d4=d.get('d4'),corners=sum(1 for c in d['corners'] if c is not None and c<=0),wetm2=0 if W is None else round(sq.intersection(W).area/1e4),room=None if W is None else round(sq.distance(W)/100,2),
      n=d['n'],gates=len(d['gates']),nLand=(d['rep'].get('river') or {}).get('gates',{}).get('nLand'),rungs=[(g['rung'],g['ordinal'],g['with'],g['to']) for g in d['rep']['gateRungs']],un3=len(d['rep']['unserved']),bounded=d['bounded'],later=d['boundedLater'],bridge=(d['rep'].get('river') or {}).get('gates',{}).get('bridge'),roles=[q['role'] for q in (d['rep'].get('river') or {}).get('rivers',[])],over=d['overFirst'],overLater=d['overLater'],
      again=[b[0] for b in d['back'] if b[2]>1],near26=d['near26'],leastCorner=d['leastCorner'],work=d['rep']['work']['route.nodes'])
    rt=[q['pts'] for q in d['routes']]
    ring=[tuple(p) for p in d['outline']]
    r['cross']=[]; O=LineString(ring+ring[:1])
    for q in d['routes']:
        x=LineString(q['pts']).intersection(O); k=len(getattr(x,'geoms',[x])) if not x.is_empty else 0
        if k!=1: r['cross'].append((q['o'],k))
    G=[g['at'] for g in d['gates']]; r['apart']=round(min([math.dist(a,b) for i,a in enumerate(G) for b in G[:i]] or [0])/100)
    if d['kind']!='made' and d.get('walls'):
        r['nostreet']=linked(d); r['s4un']=d['s4']['unserved'] if d['s4'] else None
        ways=[w['pts'] for w in d['net'] if w['c'] in('primary','through') and len(w['pts'])>1]
        c=d['centre']
        for s in (30,20): r['near%d'%s]=[(a,b,round(math.dist((x,y),c)/100)) for a,b,i,j,x,y in runs(ways,s*100)]
        # the same on siting's own courses: stretches both nearer than sep and not shared
    r['s3near30']=[(a,b,round(math.dist((x,y),d['centre'])/100)) for a,b,i,j,x,y in runs(rt,3000)]
    return r
if __name__=='__main__':
    F=sorted(glob.glob(sys.argv[1]+'/*.json'))
    with Pool(3) as p: R=p.map(one,F,chunksize=4)
    if len(sys.argv)>2: json.dump(R,open(sys.argv[2],'w'))
    K=defaultdict(list)
    for r in R: K[r['kind']].append(r)
    H=['kind','towns','refused','sq wet','gate w/o street','(towns)','bounded','no road over','<30 m','<20 m','gate short','re-enter','26 cm']
    print('  '.join(H))
    T=[0]*12
    for k,v in sorted(K.items()):
        g=lambda q:sum(1 for r in v if q(r))
        row=[len(v),g(lambda r:r['thrown'] or r['log'] or r['bugs']),g(lambda r:r.get('wetm2',0)>0),sum(len(r.get('nostreet',[])) for r in v),g(lambda r:r.get('nostreet')),g(lambda r:r.get('bounded')),g(lambda r:r.get('bounded') and r['over']==0),g(lambda r:r.get('near30')),g(lambda r:r.get('near20')),g(lambda r:r.get('gates',0)<r.get('n',0)),g(lambda r:r.get('again')),g(lambda r:r.get('near26'))]
        T=[a+b for a,b in zip(T,row)]; print(k,row)
    print('all',T)
