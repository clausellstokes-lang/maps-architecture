"""share of road length within 7.5 degrees of the lattice's three axes, directions read over 110 m; country roads (outside the last wall) and main streets (inside) apart. An even spread: 0.25"""
import json,sys,math,collections,statistics as st
from shapely.geometry import Polygon,Point
import numpy as np
G=collections.OrderedDict()
for a in sys.argv[1:]:
    lab,f=a.split('=',1); f,*t=f.split('@')
    for l in open(f):
        d=json.loads(l)
        if t and d['tag'].split('FORK=87')[-1]!=t[0]: continue
        if not d.get('walls') or not d.get('ways'): continue
        W=Polygon([(x/100,y/100) for x,y in d['walls'][-1]['ring']]).buffer(0); c=[0,0,0,0]
        for w in d['ways']:
            if len(w['pts'])<2: continue
            p=np.array(w['pts'],float)/100; L=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(p,axis=0).T))]); s=np.arange(0,L[-1]-110,10)
            for u in s:
                q=[np.array([np.interp(v,L,p[:,0]),np.interp(v,L,p[:,1])]) for v in(u,u+110)]; h=math.degrees(math.atan2(*(q[1]-q[0])[::-1]))%60; on=min(h,60-h)<=7.5; k=0 if W.contains(Point(*(q[0]+q[1])/2)) else 2; c[k]+=on; c[k+1]+=1
        G.setdefault((lab,),[]).append((d['kind'],d['seed'],c))
for k,v in G.items():
    s=lambda i:(sum(c[i] for *_,c in v)/max(1,sum(c[i+1] for *_,c in v)))
    print(*k,'| towns',len(v),'| country roads',round(s(2),2),'worst',round(max(c[2]/max(1,c[3]) for *_,c in v),2),'| main streets',round(s(0),2),'worst',round(max(c[0]/max(1,c[1]) for *_,c in v),2))
