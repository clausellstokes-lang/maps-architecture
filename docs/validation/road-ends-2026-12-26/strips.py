# strips.py <raw folder> … : metres of main road that lie inside a wall's strips (the face shrunk by 1 m), by town; the two must read one line
import sys,glob,os
sys.path.insert(0,'/home/user/maps-architecture/tools/session/towns')
import geom
from multiprocessing import Pool
from shapely.ops import unary_union
def one(f):
    t=mk(f)
    s=[g for o,g in t.rest or [] if o and o.startswith('wall_strip')]
    if not s: return os.path.basename(f)[:-6],None,[]
    u=unary_union(s).buffer(-1); h=[]
    for w in t.mains:
        x=w.line.intersection(u)
        if x.length>0.5:
            c=x.centroid; h.append((round(x.length,1),round(c.x),round(c.y),w.id))
    return os.path.basename(f)[:-6],sum(a[0] for a in h),h
def mk(f): return geom.Town(geom.read(f),os.path.basename(f)[:-6])
if __name__=='__main__':
    for d in sys.argv[1:]:
        with Pool(3) as p: r=p.map(one,sorted(glob.glob(d+'/*.jsonl')),8)
        r=[x for x in r if x[1] is not None]; bad=[x for x in r if x[1]>0]
        print(d,len(r),'towns measured;',len(bad),'with road in a strip;',sum(len(x[2]) for x in bad),'places;',round(sum(x[1] for x in bad)),'m')
        for x in sorted(bad,key=lambda x:-x[1])[:14]: print('   ',x[0],x[2][:5])
