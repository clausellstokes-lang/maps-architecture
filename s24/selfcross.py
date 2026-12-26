# For each chain: two of its segments that cross with all four ends farther than 2 x the fidelity bound (147.08 cm) from the other segment.
# Every route stays within the bound of its own segment, so the two routes meet: a vertex on three or more of the chain's edges, whatever the router does.
import json,math,sys
B=2*math.sqrt(8*26*26)
def dist(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1];l=dx*dx+dy*dy
    t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)); return math.hypot(a[0]+t*dx-p[0],a[1]+t*dy-p[1])
o=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
out={}
for l in open(sys.argv[1]):
    r=json.loads(l);P=r['points'];S=[]
    for run in r['runs']:
        v=run['vertices'];S+=[(P[i],P[j]) for i,j in zip(v,v[1:]+(v[:1] if run['closed'] else []))]
    # a run ends where the chain touches itself: segments of one input line, cut at a touch, are joined back
    J=[]
    for a,b in S:
        J.append((a,b))
    best=None
    seq=[P[i] for i in r['of']]; full=[(a,b) for a,b in zip(seq,seq[1:]+(seq[:1] if r['closed'] else [])) if a!=b]
    for i in range(len(full)):
        for j in range(i+1,len(full)):
            a,b=full[i];c,d=full[j]
            if o(a,b,c)*o(a,b,d)<0 and o(c,d,a)*o(c,d,b)<0:
                m=min(dist(a,c,d),dist(b,c,d),dist(c,a,b),dist(d,a,b))
                if best is None or m>best[0]: best=(m,full[i],full[j])
    out[r['key']]=(best[0] if best else -1); print(r['key'],r['cls'],len(full),'segments', 'MUST MEET %.0f cm'%best[0] if best and best[0]>B else ('crosses, %.0f cm'%best[0] if best else 'no crossing'),best[1:] if best and best[0]>B else '',sep='\t')
