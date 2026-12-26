import sys,glob,os,math
sys.path.insert(0,'/home/user/maps-architecture/tools/session/towns')
from geom import Town,read
import measures as M
from shapely.geometry import Point
from shapely.ops import unary_union
for d in sys.argv[1:]:
    c={'cut off, on a ring':0,'cut off, suburb':0,'other':0}; ln=0; tl=0
    for f in sorted(glob.glob(d+'/*.jsonl')):
        t=Town(read(f),os.path.basename(f)[:-6]); own=unary_union(t.loose) if t.loose else None
        ln+=sum(w.line.length for w in t.sides)/1000
        for h in M.stub(t):
            k='other' if 'cut off' not in h[3] else 'cut off, on a ring' if own is not None and own.distance(Point(h[1:3]))<3 else 'cut off, suburb'
            c[k]+=1
    print(d,c,'side streets km',round(ln))
