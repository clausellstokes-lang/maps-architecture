import re,math
t=open('trial/relief60t-23.log').read()
R0=[l for l in t.split('\n') if l.startswith('RING0 ')][-1]; R=[l for l in t.split('\n') if l.startswith('RING ')][-1]
P=lambda l:[tuple(map(int,p.split(','))) for p in l.split(' ')[1:]]
def d(p,a,b):
    vx,vy=b[0]-a[0],b[1]-a[1]; L=vx*vx+vy*vy
    s=0 if L==0 else max(0,min(1,((p[0]-a[0])*vx+(p[1]-a[1])*vy)/L)); return math.hypot(p[0]-a[0]-s*vx,p[1]-a[1]-s*vy)
def cr(a,b,c,e):
    o=lambda p,q,r:(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]); return o(a,b,c)*o(a,b,e)<0 and o(c,e,a)*o(c,e,b)<0
for name,r in (('RING0',P(R0)),('RING',P(R))):
    n=len(r); L=[]
    for i in range(n):
        for j in range(i+2,n):
            if (j+1)%n==i: continue
            a,b,c,e=r[i],r[(i+1)%n],r[j],r[(j+1)%n]
            g=0 if cr(a,b,c,e) else min(d(a,c,e),d(b,c,e),d(c,a,b),d(e,a,b))
            L.append((g,j-i,i,j,a,b,c,e))
    print(name,n); [print(x) for x in sorted(L)[:5]]
    short=[(math.dist(r[i],r[(i+1)%n]),i,r[i]) for i in range(n)]; print(sorted(short)[:4])
r=P(R); 
for q in [(-15209,41388)]:
    i=r.index(q); print(r[i-4:i+8]) if i>=4 else print(r[i-4:]+r[:i+8])
