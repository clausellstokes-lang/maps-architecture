"""Bundling of the roads that leave a town. usage: bundle.py <jsonl> [-v]
share30: the largest share of all roads crossing the last edge that lies within 30 degrees (even spread of n roads: about 1/n + 30/360);
gap500: the least distance (m) between two neighbouring roads where each is 500 m beyond the last edge."""
import json,sys,math,statistics as st
def inside(q,w):
    c=False;j=len(w)-1
    for i in range(len(w)):
        a,b=w[i],w[j]
        if (a[1]>q[1])!=(b[1]>q[1]) and q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0]: c=not c
        j=i
    return c
def dist_ring(p,r):
    m=1e18
    for a,b in zip(r,r[1:]+r[:1]):
        dx,dy=b[0]-a[0],b[1]-a[1]; L=dx*dx+dy*dy or 1; t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L)); m=min(m,math.dist(p,(a[0]+t*dx,a[1]+t*dy)))
    return m
def far(pts,ring,d=50000):
    # the first point after the road's last exit that is d away from the ring; a way may run either way in the arena
    if inside(pts[-1],ring) and not inside(pts[0],ring) or dist_ring(pts[0],ring)>dist_ring(pts[-1],ring)+100000: pts=pts[::-1]
    k=max([i for i,p in enumerate(pts) if inside(p,ring)],default=-1)
    for p in pts[k+1:]:
        if dist_ring(p,ring)>=d: return p
    return None
def town(d):
    last=[s for s in d['stages'] if s.get('outline')][-1]; ring=last['outline']; c=d['centre']; out=[]
    for w in d['ways']:
        if len(w['pts'])<2: continue
        q=far(w['pts'],ring)
        if q: out.append((math.degrees(math.atan2(q[0]-c[0],q[1]-c[1]))%360,q,w['id'],w['stage']))
    out.sort(); n=len(out); b=[x[0] for x in out]
    best=max(sum(1 for y in b if (y-x)%360<=30) for x in b) if n else 0
    gaps=[math.dist(out[i][1],out[(i+1)%n][1])/100 for i in range(n)] if n>1 else [0]
    ang=[(b[(i+1)%n]-b[i])%360 for i in range(n)] if n>1 else [360]
    return dict(n=n,in30=best,share30=round(best/n,2),even=round(1/n+30/360,2),gap500=round(min(gaps)),under150=sum(g<150 for g in gaps),widest=round(max(ang)),short=sum(s['short'] for s in d['stages']),unserved=sum(len(s['unserved']) for s in d['stages']),bearings=[round(x) for x in b])
if __name__=='__main__':
    agg={}
    for l in open(sys.argv[1]):
        d=json.loads(l)
        if 'walls' not in d or not d['stages']: continue
        t=town(d); agg.setdefault((d['kind'],d['r'],d.get('tag','')),[]).append(t)
        if '-v' in sys.argv: print(d['kind'],d['seed'],d['r'],d.get('tag',''),t)
    for k in sorted(agg):
        a=agg[k]; med=lambda q: st.median(x[q] for x in a)
        print(*k,'| towns',len(a),'| roads',med('n'),'| in 30 deg med',med('in30'),'max',max(x['in30'] for x in a),'| share med',med('share30'),'max',max(x['share30'] for x in a),'even',med('even'),'| gap500 med',med('gap500'),'min',min(x['gap500'] for x in a),'| pairs under 150 m',sum(x['under150'] for x in a),'| widest gap deg med',med('widest'),'max',max(x['widest'] for x in a),'| short',sum(x['short'] for x in a),'unserved',sum(x['unserved'] for x in a))
