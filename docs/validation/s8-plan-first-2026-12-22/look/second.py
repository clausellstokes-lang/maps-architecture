# scratch: the page's figures a second way, without the first script's matching (raster labels at 0.5 m)
import json,math,sys
from PIL import Image,ImageDraw
import numpy as np
def lab(d,box,res):
    x0,y0,x1,y1=box; W,H=int((x1-x0)/res)+1,int((y1-y0)/res)+1; im=Image.new('I',(W,H),0); g=ImageDraw.Draw(im)
    for i,b in enumerate(d['blocks'],1):
        g.polygon([((p['x']-x0)/res,(p['y']-y0)/res) for p in b['rings'][0]],fill=i)
        for h in b['rings'][1:]: g.polygon([((p['x']-x0)/res,(p['y']-y0)/res) for p in h],fill=0)
    return np.array(im)
for k in ('i1','i2','i3','i4','c4'):
    A,B=[json.load(open(f'/home/user/maps-scratch/visual/{v}-{k}.json')) for v in ('base','lay')]
    P=[p for D in (A,B) for b in D['blocks'] for p in b['rings'][0]]; box=(min(p['x'] for p in P)-100,min(p['y'] for p in P)-100,max(p['x'] for p in P)+100,max(p['y'] for p in P)+100)
    a,b=lab(A,box,50),lab(B,box,50); n,m=len(A['blocks']),len(B['blocks'])
    J=np.bincount((a.astype(np.int64)*(m+1)+b).ravel(),minlength=(n+1)*(m+1)).reshape(n+1,m+1); sa,sb=J.sum(1),J.sum(0)
    iou=J[1:,1:]/(sa[1:,None]+sb[None,1:]-J[1:,1:]); best=iou.max(1)
    med=lambda D:round(float(np.median([abs(sum(p['x']*q['y']-q['x']*p['y'] for p,q in zip(r,r[1:]+r[:1])))/2 for r in [x['rings'][0] for x in D['blocks']]]))/1e4)
    print(k,'different',int((best<.9).sum()),'of',n,'| near the 0.9 line (0.88-0.92)',int(((best>.88)&(best<.92)).sum()),'| median m2',med(A),med(B),'| wall same',A['wall']==B['wall'],'| districts same',A['districts']==B['districts'],'| exact',A['rec']['zero'],B['rec']['zero'],'of',A['rec']['compared'],B['rec']['compared'])
