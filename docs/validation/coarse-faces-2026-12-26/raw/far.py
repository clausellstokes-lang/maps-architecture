"""far.py <dir of both.ts records> [list] [-v]: measure 13n of the fault sheet (land inside the last wall over 200 m from every way and the square, less the water),
before the close and after it, with shapely; pieces over 1 000 m2 and those over 2 ha"""
import json,glob,sys,re,os
sys.path.insert(0,'/home/user/maps-scratch/waves/trial-s12/pylib')
from shapely.geometry import LineString,Polygon
from shapely.ops import unary_union
D=sys.argv[1]; L=[x for x in open(sys.argv[2]).read().split('\n') if x] if __name__=='__main__' and len(sys.argv)>2 and sys.argv[2][0]!='-' else None
def rec(L):
    for n in L:
        f=D+'/'+re.sub('[^A-Za-z0-9]+','-',n)+'.json'
        if os.path.exists(f): yield json.load(open(f))
def poly(r): 
    p=Polygon([(q['x']/100,q['y']/100) for q in r]); return p if p.is_valid else p.buffer(0)
def pieces(d,lines):
    w=poly(d['dump']['wall'][-1]); w=w.difference(unary_union([poly(r) for r in d['dump']['water']])) if d['dump']['water'] else w
    b=[LineString([tuple(int(v)/100 for v in z.split(',')) for z in r.split()]).buffer(200,quad_segs=4) for rs in lines.values() for r in rs]
    l=w.difference(unary_union(b+[poly(d['dump']['plaza']).buffer(200)]))
    return [(p.area/1e4,round(p.representative_point().x),round(p.representative_point().y)) for p in (l.geoms if hasattr(l,'geoms') else [l]) if p.area>1000]
if __name__=='__main__':
    n=0; A=B=0; ta=tb=0; a2=b2=0; t2a=t2b=0; out=[]
    names=L or [json.load(open(f))['name'] for f in glob.glob(D+'/*.json')]
    for d in rec(names):
        if not d.get('dump') or not d['dump']['wall']: continue
        n+=1; bl=d['before'].get('lines') or d['lines']; a=pieces(d,bl); b=a if bl==d['lines'] else pieces(d,d['lines'])
        A+=sum(x[0] for x in a); B+=sum(x[0] for x in b); ta+=bool(a); tb+=bool(b)
        la=[x for x in a if x[0]>2]; lb=[x for x in b if x[0]>2]; a2+=len(la); b2+=len(lb); t2a+=bool(la); t2b+=bool(lb)
        far=[y for c in d['cut'] for y in c.get('far',[])]
        if lb or far: out.append((d['name'],[(round(x[0],1),x[1],x[2]) for x in lb],[(round(y['areaCm2']/1e8,1),round(y['at']['x']/100),round(y['at']['y']/100),y['refused']) for y in far]))
    print('towns with a wall',n,'land far, ha %.0f > %.0f'%(A,B),'towns',ta,'>',tb,'pieces over 2 ha',a2,'>',b2,'towns',t2a,'>',t2b)
    for o in out: print(*o)
