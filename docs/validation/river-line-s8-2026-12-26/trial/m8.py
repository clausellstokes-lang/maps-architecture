"""m8.py <a|b> ...: points of 13v's kind per body on the made terrains and towns with two side rivers; the mouth's own corners and a cut river's round end left out."""
import json,sys,math
from multiprocessing import Pool
from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union
sys.path.insert(0,'/home/user/maps-scratch/tools/tools/session/towns')
from geom import turn
def one(l):
    d=json.loads(l); out=[]
    if 'rings' not in d: return d['id'],None,d.get('thrown') or d.get('poly') or d.get('err')
    hx,hy=[v/100 for v in d['half']]; B={b['id']:b for b in d['b']}; P={r['id']:[[[(x/100,y/100) for x,y in g] for g in p] for p in r['parts']] for r in d['rings']}
    for i,parts in P.items():
        b=B[i]; c=b['course']; hw=max(b['w'])/200; ends=[Point(c[-1][0]/100,c[-1][1]/100)]; cut=not b['fits']
        oth=unary_union([Polygon(p[0]) for j,q in P.items() if j!=i for p in q]).buffer(0) if len(P)>1 else Polygon()
        hits=[]
        for p in parts:
            for g in p:
                R=LineString(g+g[:1]); at=lambda s:R.interpolate(s%R.length).coords[0]
                if R.length<70: continue
                for k in range(int(R.length//5)):
                    q=at(5*k); 
                    if min(hx-abs(q[0]),hy-abs(q[1]))<float(__import__("os").environ.get("RIM","60")): continue
                    v=abs(turn(at(5*k-30),q,q,at(5*k+30)))
                    if v<=90: continue
                    Q=Point(q)
                    if oth.distance(Q)<35 or (cut and ends[0].distance(Q)<hw+35): continue
                    hits.append((v,q))
        kept=[]
        for v,q in sorted(hits,reverse=True):
            if all(math.dist(q,h[1])>100 for h in kept): kept.append((round(v),(round(q[0]),round(q[1]))))
        out.append((i,('cut ' if cut else '')+('river' if 'river:' in i else 'side'),kept,len(c)))
    return d['id'],out,d.get('dropped') or None
if __name__=='__main__':
    from collections import Counter
    res={}
    for t in sys.argv[1:]:
        L=[l for f in 'sg' for l in open(f'{t}-{f}.jsonl')]
        with Pool(3) as p: R=p.map(one,L,chunksize=8)
        n=Counter(); bodies=Counter()
        for i,o,x in R:
            if o is None: print('NO MAP',i,x); continue
            if x: print('dropped',i,x)
            for b,k,h,_ in o: n[('big' if i[0]=='r' and i[1] in '36' else 'small',k)]+=len(h); bodies[('big' if i[0]=='r' and i[1] in '36' else 'small',k)]+=1
        print(t,'places',dict(n),'of bodies',dict(bodies)); res[t]={(i,b):(h,k) for i,o,x in R if o for b,k,h,_ in o}
        for (i,b),(h,k) in res[t].items():
            if h and t==sys.argv[-1] : print('  ',i,b,k,h)
    if len(sys.argv)==3:
        A,B=[{(d['id'],b['id']):b for f in 'sg' for d in map(json.loads,open(f'{t}-{f}.jsonl')) for b in d.get('b',[])} for t in sys.argv[1:]]
        mv=[k for k in A if A[k]!=B.get(k)]; print('bodies moved',len(mv),'without a point before',[(k,'course same' if A[k]['course']==B[k]['course'] else 'course moved') for k in mv if not res[sys.argv[1]].get(k,((),))[0]][:20])
        for f in('fits','core','outf','flow'): print(f,'changed',[k for k in A if A[k].get(f)!=B[k].get(f)])
        D=lambda t:[d for f in 'sg' for d in map(json.loads,open(f'{t}-{f}.jsonl'))]; print('ms',[round(sum(d['ms'] for d in D(t))) for t in sys.argv[1:]],'deepest cut',[max(d.get('deep',0) for d in D(t)) for t in sys.argv[1:]])
