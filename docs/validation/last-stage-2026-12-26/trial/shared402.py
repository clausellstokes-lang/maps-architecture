"""python3 shared402.py <raw>: Q402. Per town whose two walls share a line: the pieces of town outside, against the shared stretch (within 45 m of it, no water between), that hold 7 ha or more and have a main road from a gate of that stretch in them"""
import sys,glob,os
sys.path.insert(0,'/home/user/maps-scratch/waves/towns/towns')
from geom import *
from shapely import shortest_line
for f in sorted(glob.glob(sys.argv[1]+'/*.jsonl')):
    n=os.path.basename(f)[:-6]; t=Town(read(f),n)
    if len(t.walls)<2 or t.town is None: continue
    for old,w in zip(t.walls,t.walls[1:]):
        S=[old.line.interpolate(k*10) for k in range(int(old.line.length//10))]; S=[p for p in S if w.line.distance(p)<2]
        if len(S)<20: continue
        U=unary_union([p.buffer(5.1) for p in S]); out=t.town.difference(unary_union([x.area for x in t.walls]).buffer(1)); res=[]
        for p in areas(out.buffer(-12).buffer(12)):   # what hangs on by less than 24 m is a piece of its own
            m=[q for q in S if p.distance(q)<45 and shortest_line(p,q).intersection(t.water).length<1]
            if p.area<70000 or not m: continue
            r=[x.id for x in t.mains if x.line.intersection(p).length>60 and any(U.distance(Point(g))<15 and x.line.distance(Point(g))<5 for wl in(old,w) for g in wl.gates)]
            c=p.representative_point(); res.append((f'{p.area/1e4:.0f} ha',f'{len(m)*10} m of the stretch','gate road '+','.join(r) if r else 'no gate road',f'({c.x:.0f}, {c.y:.0f})'))
        print(n,f'shared {len(S)*10} m',res)
