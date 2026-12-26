"""bends.py <tag> ...: the length and the radius of a river's bends over its width, on the map.
The course at 5 m, its direction read over an arm of a third of the width (10 m at least). A half bend runs from one change of the turning's side to the next; one that turns under 25 degrees is no bend and joins its neighbours.
Length of a full bend: the straight way from the start of a half bend to the end of the next one. Radius: the way along the half bend's middle half over the angle turned there. The width: the river's own at that place.
The ground's own bend: a knot's step in it is under 0.9 of the spacing (the descent line bends there), or the course is the last try's."""
import json,sys,glob,math,statistics as st
from multiprocessing import Pool
def half_bends(c,w,h):
    arcs=[0]
    for a,b in zip(c,c[1:]): arcs.append(arcs[-1]+math.dist(a,b))
    if arcs[-1]<200: return []
    P=[];W=[];j=0
    for k in range(int(arcs[-1]//5)):
        s=5*k
        while arcs[j+1]<s: j+=1
        t=(s-arcs[j])/max(arcs[j+1]-arcs[j],1e-9); P.append((c[j][0]+t*(c[j+1][0]-c[j][0]),c[j][1]+t*(c[j+1][1]-c[j][1]))); W.append(w[j]+t*(w[j+1]-w[j]))
    arm=max(2,round(st.median(W)/3/5)); n=len(P); T=[0]*n
    hd=[math.atan2(P[min(n-1,k+arm)][1]-P[max(0,k-arm)][1],P[min(n-1,k+arm)][0]-P[max(0,k-arm)][0]) for k in range(n)]
    d=[math.remainder(hd[k+1]-hd[k],2*math.pi) for k in range(n-1)]
    runs=[];s0=0
    for k in range(1,len(d)+1):
        if k==len(d) or (d[k]>0)!=(d[s0]>0): runs.append([s0,k,sum(d[s0:k])]); s0=k
    lim=math.radians(25)
    while len(runs)>1:
        i=min(range(len(runs)),key=lambda i:abs(runs[i][2]))
        if abs(runs[i][2])>=lim: break
        lo,hi=max(0,i-1),min(len(runs)-1,i+1); runs[lo:hi+1]=[[runs[lo][0],runs[hi][1],sum(r[2] for r in runs[lo:hi+1])]]
    out=[]
    for a,b,t in runs:
        if abs(t)<lim: continue
        q=(b-a)//4; m=abs(sum(d[a+q:b-q])) or 1e-9
        out.append((a,b,t,(b-a-2*q)*5/m,W[(a+b)//2],P[(a+b)//2],P[a],P[b]))
    return out
def one(l):
    d=json.loads(l)
    if not d.get('course'): return None
    h=d['reach'][0]/160 if 'reach' in d else 2500; c=[(x/100,y/100) for x,y in d['course'][0]]; w=[x/100 for x in d['widths'][0]]
    on=lambda p:max(abs(p[0]),abs(p[1]))<h
    seen=[i for i,p in enumerate(c) if on(p)]
    if len(seen)<5: return dict(id=d['id'],mid=None)
    i=min(seen,key=lambda i:math.hypot(*c[i])); r=dict(id=d['id'],mid=w[i],small=h<1000,scale=d['main']['scale'],re=d['main']['events'],fits=d['rivers'][0]['fits'],full=[],rad=[])
    sp=(d['main'].get('sp') or [150])[0]; K=[(x/100,y/100) for x,y,o in d['main']['k']]; short=[(a,b) for a,b in zip(K[:-1],K[1:]) if math.dist(a,b)<.9*sp*max(d['main']['scale'],1e-9)] if d['main']['scale'] else None
    hb=half_bends(c,w,h)
    def ground(p,L): return short is None or any(math.dist(p,((a[0]+b[0])/2,(a[1]+b[1])/2))<L/2 for a,b in short)
    for k,(a,b,t,R,W,mid,p0,p1) in enumerate(hb):
        if not on(mid): continue
        L=(b-a)*5; g=ground(mid,L); r['rad'].append((R/W,g))
        if k+1<len(hb) and on(hb[k+1][5]):
            q=hb[k+1]; r['full'].append((math.dist(p0,q[7])/W,g or ground(q[5],(q[1]-q[0])*5)))
    return r
def show(tag):
    L=[l for f in sorted(glob.glob(f'L{tag}-?.jsonl')) for l in open(f)]
    W=json.load(open('bends-w0.json')) if tag!='w0' else None; W=W and {r['id']:r['mid'] for r in W}
    with Pool(3) as p: R=[r for r in p.map(one,L,chunksize=8) if r]
    
    if W:
        for r in R: r['now'],r['mid']=r['mid'],W[r['id']]; r.setdefault('full',[]); r.setdefault('rad',[]); r.setdefault('scale',0)
    json.dump(R,open(f'bends-{tag}.json','w')); V=[r for r in R if r['mid'] and not r.get('small')]
    print('==',tag,'rivers',len(R),'on no map',sum(r['mid'] is None for r in R),'small frame',sum(bool(r.get('small')) for r in R))
    pc=lambda v,a,b:f"{100*sum(a<=x<=b for x in v)/len(v):3.0f}% in, {100*sum(x<a for x in v)/len(v):3.0f}% under, {100*sum(x>b for x in v)/len(v):3.0f}% over" if v else '-'
    for nm,lo,hi in (('under 25 m',0,25),('25-43 m',25,43),('over 43 m',43,999)):
        X=[r for r in V if lo<=r['mid']<hi]
        if not X: print(nm,0); continue
        print(f"{nm}: {len(X)} rivers, width {st.median(r['mid'] for r in X):.0f} m; whole meander (no re-trace) {sum(r['scale']==1 for r in X)}, halved {sum(0<r['scale']<1 for r in X)}, last try {sum(r['scale']==0 for r in X)}")
        for who,g in (('all bends',None),('drawn',False),("the ground's",True)):
            f=[x for r in X for x,y in r['full'] if g is None or y==g]; q=[x for r in X for x,y in r['rad'] if g is None or y==g]
            if f and q: print(f"   {who:13s} full bends {len(f):5d}: middle {st.median(f):5.1f} w, {pc(f,7,12)} | radius {len(q):5d}: middle {st.median(q):4.1f} w, 2-3: {pc(q,2,3)}")
        for who,sel in (('all',lambda y:True),('drawn alone',lambda y:not y)):
            m=[st.median([x for x,y in r['full'] if sel(y)]) for r in X if sum(sel(y) for x,y in r['full'])>=2]
            if m: print(f"   rivers by their middle full bend, {who}: {len(m)} rivers, {pc(m,7,12)}")
if __name__=='__main__':
    for t in sys.argv[1:]: show(t)
