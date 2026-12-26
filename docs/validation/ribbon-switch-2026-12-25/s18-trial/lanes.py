import sys,glob,os
sys.path.insert(0,'/home/user/maps-architecture/tools/session/towns')
from geom import Town,read
from measures import *
from shapely.geometry import Point
from shapely.ops import unary_union
from shapely.prepared import prep
n=over=0; hist=[]; hits=[]
for f in sorted(glob.glob(sys.argv[1]+'/*.jsonl')):
    name=os.path.basename(f)[:-6]
    t=Town(read(f),name)
    if not t.loose: continue
    own=unary_union(t.loose); rest=has(t.town,'disRings').difference(own.buffer(2))
    for w in t.sides:
        if own.distance(Point(w.pts[0]))<3 or own.distance(Point(w.pts[-1]))<3:
            n+=1; x=w.line.intersection(rest).length
            hist.append(x)
            if x>30: hits.append((name,w.id,round(x),round(w.line.length)))
print('lanes',n,'over 30:',len(hits),'over 20:',sum(x>20 for x in hist)); print(hits if len(hits)<30 else hits[:10])
