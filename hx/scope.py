"""How many towns hold each fault on the map, and beyond its edge alone; which courses are the last try's (knots at the cells' centres)."""
import json,glob,math,statistics
from multiprocessing import Pool
import meas
def one(l):
    d=json.loads(l); t=meas.town(d); f=next(v for v in meas.F['13v'].values() if callable(v))
    e=t.edge; h=d['reach'][0]/100
    t2=meas.town(d); t2.box=(-h,-h,h,h); t2.edge=lambda p:min(p[0]+h,p[1]+h,h-p[0],h-p[1])
    try: n=len(f(t))
    except meas.M.NA: n=None
    allp=f(t2); inn=[p for p in allp if e(p[1:3])>=0]
    t.figure=None
    try: next(v for v in meas.F['13m'].values() if callable(v))(t)
    except meas.M.NA: pass
    k=d['knots'][0]; gaps=[math.dist(a,b)/100 for a,b in zip(k,k[1:])]
    w=d['widths'][0]; c=d['course'][0]; arcs=[0]
    for a,b in zip(c,c[1:]): arcs.append(arcs[-1]+math.dist(a,b)/100)
    # growth of the width over 60 m of course
    import bisect
    g=0
    for i,s in enumerate(arcs):
        j=bisect.bisect_right(arcs,s+60)-1
        g=max(g,w[j]/w[i])
    return d['id'],n,len(inn),len(allp),t.figure,statistics.median(gaps),len(k),g,arcs[-1],[u for u in d['uses']].count('retrace'),d['rivers'][0]['fits']
if __name__=='__main__':
    L=[l for f in sorted(glob.glob('base-?.jsonl')) for l in open(f)]
    with Pool(4) as p: R=p.map(one,L,chunksize=4)
    print('towns with a point: 60 m inside',sum(1 for r in R if r[1]),'| inside the map',sum(1 for r in R if r[2]),'| anywhere on the arena',sum(1 for r in R if r[3]), 'places',sum(r[3] for r in R))
    last=[r for r in R if r[5]<40]; print('median knot gap <40 m:',len(last)); 
    for r in last: print('  ',r[0],'share',r[4] and round(r[4]),'gap',round(r[5]),'knots',r[6],'len',round(r[8]),'fits',r[10])
    print('others over 28 %:',[(r[0],round(r[4]),round(r[5])) for r in R if r[5]>=40 and r[4] and r[4]>28])
    for lim in (1.4,1.5,1.55,1.6,1.65): print('growth over 60 m >',lim,sum(1 for r in R if r[7]>lim))
    print('not fit',sum(1 for r in R if not r[10]))
