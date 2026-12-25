"""offgate.py <raw.json> ...: the places where a main road passes from one side of a wall to the other with no gate there."""
import json,math,sys
def inside(q,w):
    c=False;j=len(w)-1
    for i in range(len(w)):
        a,b=w[i],w[j]
        if (a[1]>q[1])!=(b[1]>q[1]) and q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0]: c=not c
        j=i
    return c
def dist(p,R):
    m=1e18
    for i in range(len(R)):
        a,b=R[i],R[(i+1)%len(R)]; x,y=b[0]-a[0],b[1]-a[1]; L=x*x+y*y or 1; t=max(0,min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/L)); m=min(m,math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y))
    return m
def places(r):
    G=[g for w in r['walls'] for g in w['gates']]; out=[]
    for k,w in enumerate(r['walls']):
        R=w['ring']
        for q in r['roads']:
            side=None; last=None
            for a,b in zip(q['pts'],q['pts'][1:]):
                n=max(1,int(math.dist(a,b)//500))
                for s in range(n+1):
                    p=(a[0]+(b[0]-a[0])*s/n,a[1]+(b[1]-a[1])*s/n)
                    if dist(p,R)<60: last=p; continue
                    now=inside(p,R)
                    if side is not None and now!=side:
                        z=last or p
                        if min(math.dist(z,g) for g in G)>300: out.append((k+1,q['id'],q['stage'],[round(v) for v in z],round(min(math.dist(z,g) for g in G)/100)))
                    side=now; last=None
    return out
if __name__=='__main__':
    for f in sys.argv[1:]:
        r=json.load(open(f)); print(f.split('/')[-1][:-5],places(r))
