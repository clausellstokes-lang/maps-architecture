import json,math,sys
def seg(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1];l=dx*dx+dy*dy
    t=0 if l==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l))
    return math.hypot(a[0]+t*dx-p[0],a[1]+t*dy-p[1])
def cross(a,b,c,d):
    o=lambda p,q,r:(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
    return o(a,b,c)*o(a,b,d)<0 and o(c,d,a)*o(c,d,b)<0
def ss(a,b,c,d): return 0 if cross(a,b,c,d) else min(seg(a,c,d),seg(b,c,d),seg(c,a,b),seg(d,a,b))
xy=lambda l:[(p['x'],p['y']) for p in l]
def touches(L,t=26):
    n=len(L);o=[]
    for i in range(n):
        for j in range(i+1,n):
            a,b,c,d=L[i],L[(i+1)%n],L[j],L[(j+1)%n]
            if j==i+1 or (i==0 and j==n-1):
                s,p,q=(b,a,d) if j==i+1 else (a,b,c)
                dot=(q[0]-s[0])*(p[0]-s[0])+(q[1]-s[1])*(p[1]-s[1]);cr=(p[0]-s[0])*(q[1]-s[1])-(p[1]-s[1])*(q[0]-s[0])
                if dot>0 and abs(cr)<=t*min(math.dist(s,p),math.dist(s,q)): o.append((i,j,'fold',a,b,d if j==i+1 else c))
                continue
            if max(a[0],b[0])+t<min(c[0],d[0]) or max(c[0],d[0])+t<min(a[0],b[0]) or max(a[1],b[1])+t<min(c[1],d[1]) or max(c[1],d[1])+t<min(a[1],b[1]):continue
            r=ss(a,b,c,d)
            if r<=t:o.append((i,j,round(r,1),a,b,c,d))
    return o
def load(s): return json.load(open(f'/home/user/maps-scratch/o/{s}.json'))
