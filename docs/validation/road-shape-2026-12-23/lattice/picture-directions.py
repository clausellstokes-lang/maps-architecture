# direction of the roads outside the built land, read from the picture itself (structure of the cream fill between the two casings)
from PIL import Image
import numpy as np, sys
im=np.asarray(Image.open('four-towns.png').convert('RGB')).astype(int)
# panel boxes in original pixels (display * 2.1916)
s=5400/2464
boxes={}
xs=[(26,609),(635,1218),(1244,1828),(1854,2437)]
for i,(a,b) in enumerate(xs):
    boxes['ABCD'[i]+' today']=(int(a*s)+6,int(79*s)+6,int(b*s)-6,int(662*s)-6)
    boxes['ABCD'[i]+' new']=(int(a*s)+6,int(730*s)+6,int(b*s)-6,int(1313*s)-6)
def near(c,t,d): return (np.abs(im-np.array(c)).max(axis=2)<=d)
from collections import Counter
cols=Counter(map(tuple,im[::7,::7].reshape(-1,3))); print(cols.most_common(9))
green=cols.most_common(3)
def meas(box):
    x0,y0,x1,y1=box; P=im[y0:y1,x0:x1]
    # green land
    g=(np.abs(P-np.array([232,238,220])).max(axis=2)<=6)
    b=(P[:,:,0]>110)&(P[:,:,0]<200)&(P[:,:,2]<110)&(P[:,:,0]-P[:,:,2]>40)  # brown casing
    H,W=g.shape
    pts=np.argwhere(b); out=[]
    # keep casing pixels with much green round them (outside the town)
    I=np.pad(g.astype(np.int64).cumsum(0).cumsum(1),((1,0),(1,0)))
    R=26
    B=np.pad(b,R)
    yy,xx=np.mgrid[-R:R+1,-R:R+1]; disc=(yy**2+xx**2<=R*R)
    rng=np.random.default_rng(1); pts=pts[rng.permutation(len(pts))[:6000]]
    for y,x in pts:
        ya,yb,xa,xb=max(0,y-R),min(H,y+R+1),max(0,x-R),min(W,x+R+1)
        ar=(yb-ya)*(xb-xa); gr=I[yb,xb]-I[ya,xb]-I[yb,xa]+I[ya,xa]
        if gr<0.62*ar: continue
        w=B[y:y+2*R+1,x:x+2*R+1]&disc
        q=np.argwhere(w).astype(float)
        if len(q)<40: continue
        q-=q.mean(0); c=q.T@q/len(q); ev,V=np.linalg.eigh(c)
        if ev[1]<9*ev[0]: continue   # a clear single line
        v=V[:,1]; ang=np.degrees(np.arctan2(-v[0],v[1]))%180
        out.append(ang)
    return np.array(out)
def share(a,axes,tol): 
    d=np.min([np.minimum(np.abs(a-t)%180,180-np.abs(a-t)%180) for t in axes],axis=0); return (d<=tol).mean()
for k,b in boxes.items():
    a=meas(b); 
    h=np.histogram(a,bins=np.arange(0,181,15))[0]/max(1,len(a))
    print(f"{k:9s} n {len(a):5d} | within 7.5 deg of 0/60/120: {share(a,[0,60,120],7.5):.2f} (even spread 0.25) | of 0: {share(a,[0],7.5):.2f} (0.083) | of 90: {share(a,[90],7.5):.2f} |", ' '.join(f'{v:.2f}' for v in h))
