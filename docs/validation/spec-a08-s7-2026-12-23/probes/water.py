import json,math,glob,os
from collections import defaultdict
K='/home/user/maps-scratch/'
def far(A,B):
    C=1000; g=defaultdict(list)
    for i in range(len(B)):
        (x0,y0),(x1,y1)=B[i-1],B[i]; n=int(max(abs(x1-x0),abs(y1-y0))//C)+1
        for c in {(int((x0+(x1-x0)*k/n)//C),int((y0+(y1-y0)*k/n)//C)) for k in range(n+1)}: g[c].append((x0,y0,x1,y1))
    w=(0,None)
    S=[]
    for i in range(len(A)):
        p,q=A[i-1],A[i];k=int(math.hypot(q[0]-p[0],q[1]-p[1])//500)+1
        S+= [(p[0]+(q[0]-p[0])*j/k,p[1]+(q[1]-p[1])*j/k) for j in range(k)]
    for p in S:
        c=(int(p[0]//C),int(p[1]//C)); m=1e9
        for r in(1,3,10,30):
            for i in range(-r,r+1):
                for j in range(-r,r+1):
                    for x0,y0,x1,y1 in g.get((c[0]+i,c[1]+j),()):
                        dx,dy=x1-x0,y1-y0;L=dx*dx+dy*dy;u=max(0,min(1,((p[0]-x0)*dx+(p[1]-y0)*dy)/L)) if L else 0
                        m=min(m,math.hypot(p[0]-x0-u*dx,p[1]-y0-u*dy))
            if m<r*C: break
        if m>w[0]: w=(m,p)
    return w
res=[]
for f in sorted(glob.glob(K+'k_none/*.json')):
    n=os.path.basename(f)[:-5]; a=json.load(open(f))['lines'];b=json.load(open(K+'x_all/'+n+'.json'))['lines']
    fa=[k for k in a if k.startswith('s3/site/water/faces/')];fb=[k for k in b if k.startswith('s3/site/water/faces/')]
    if [a[k] for k in fa]==[b[k] for k in fb]: continue
    w=max([far(a[k],b[k]) for k in fa if k in b and a[k]!=b[k]]+[far(b[k],a[k]) for k in fa if k in b and a[k]!=b[k]])
    res.append((round(w[0]/100,2),n,len(fa),len(fb),w[1]))
res.sort(reverse=True); print(len(res)); [print(r) for r in res]
