# stripdraw.py <out.png> <half m> <raw:town:x:y> … : the strip faces, each its colour, with wall, water, main roads
import sys; sys.path.insert(0,'/home/user/maps-architecture/tools/session/towns')
import geom, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
H=float(sys.argv[2]); S=sys.argv[3:]; f,A=plt.subplots(1,len(S),figsize=(6*len(S),6.2)); A=[A] if len(S)==1 else A
for ax,s in zip(A,S):
    r,t,x,y=s.split(':'); x,y=float(x),float(y); T=geom.Town(geom.read(f'{r}/{t}.jsonl'),t)
    k=0
    if T.water is not None:
        for g in getattr(T.water,'geoms',[T.water]): ax.fill(*g.exterior.xy,color='#9cf')
    for o,g in T.rest or []:
        if o and o.startswith('wall_strip') and g.distance(geom.Point(x,y))<H*1.5 and not g.is_empty:
            for q in getattr(g,'geoms',[g]): ax.fill(*q.exterior.xy,alpha=.45,color=f'C{k}',ec='k',lw=.8)
            k+=1
    for w in T.walls: ax.plot(*w.line.xy,'r',lw=2); ax.plot(*zip(*w.gates),'ro')
    for w in T.mains: ax.plot(*w.line.xy,'k',lw=2)
    ax.set_xlim(x-H,x+H); ax.set_ylim(y-H,y+H); ax.set_aspect('equal'); ax.set_title(f'{r} {t}')
f.tight_layout(); f.savefig(sys.argv[1],dpi=80)
