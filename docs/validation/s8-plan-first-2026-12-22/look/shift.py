# shift.py : how far lanes and blocks move, on the --out dumps of proto/run.ts in the folder SHIFT_DIR (files <town>-base.json, -x.json, -prop.json)
import json,sys,os
import numpy as np
from shapely.geometry import Polygon, LineString, Point
from shapely.strtree import STRtree
import shapely
D=os.environ.get('SHIFT_DIR','.')+'/'
def load(t):
    d=json.load(open(D+t+'.json'))
    B=[]
    for b in d['blocks']:
        k=b['kerb']
        if len(k)>=6:
            p=Polygon([(k[i]/100,k[i+1]/100) for i in range(0,len(k),2)])
            if not p.is_valid: p=p.buffer(0)
            if p.area>0: B.append(p)
    L=[LineString([(q[i]/100,q[i+1]/100) for i in range(0,len(q),2)]) for l in d['lanes'] for q in l['pts'] if len(q)>=4]
    return B,L,d
TH=[0.05,0.36,0.74,1,2,5,10]
def lanes(A,B):
    T=STRtree(B); pts=[]
    for l in A:
        n=max(1,int(l.length)); pts+= [l.interpolate((i+.5)/n,normalized=True) for i in range(n)]
    P=np.array(pts,dtype=object); i,dist=T.query_nearest(P,return_distance=True,all_matches=False)
    return np.asarray(dist)
def blocks(A,B):
    T=STRtree(B); io=[]; hd=[]
    for a in A:
        best=0; bj=None
        for j in T.query(a):
            x=a.intersection(B[j]).area
            if x>0:
                u=x/(a.area+B[j].area-x)
                if u>best: best=u; bj=j
        io.append(best)
        if best>=.5: hd.append(a.exterior.hausdorff_distance(B[bj].exterior))
    return np.array(io),np.array(hd)
def pc(v,t): return ' '.join(f'≤{x:g}m {100*np.mean(v<=x):.0f}%' for x in t)
def run(pairs,label):
    dl=[];db=[];io=[];hd=[];na=nb=la=lb=0
    for a,b in pairs:
        A,LA,_=load(a); B,LB,_=load(b)
        dl.append(lanes(LA,LB)); db.append(lanes(LB,LA)); i,h=blocks(A,B); io.append(i); hd.append(h)
        na+=len(A); nb+=len(B); la+=sum(l.length for l in LA); lb+=sum(l.length for l in LB)
    dl=np.concatenate(dl); db=np.concatenate(db); io=np.concatenate(io); hd=np.concatenate(hd)
    print(f'== {label}: {len(pairs)} town(s); blocks {na} -> {nb} ({100*(nb/na-1):+.1f}%); lane metres {la:.0f} -> {lb:.0f} ({100*(lb/la-1):+.1f}%)')
    print('   lane length of today with a proposed lane near:',pc(dl,TH),'| median %.2f m, p75 %.2f, p90 %.2f'%tuple(np.percentile(dl,[50,75,90])))
    print('   the other way:',pc(db,TH))
    print('   blocks by overlap (IoU) with their best partner: '+', '.join(f'≥{int(t*100)}% {100*np.mean(io>=t):.0f}%' for t in (.98,.95,.9,.75,.5)))
    print('   largest distance of the outlines of paired blocks (IoU at least a half): median %.2f m, p75 %.2f, p90 %.2f, p95 %.2f; beyond 0.74 m: %.0f%%'%(*np.percentile(hd,[50,75,90,95]),100*np.mean(hd>0.74)))
if __name__=='__main__':
    have=lambda t: os.path.exists(D+t+'.json') and os.path.getsize(D+t+'.json')>1000
    S=[s for s in range(1,9)]
    for m,name in (('prop','proposed (plan first, exact edge, groups, short edge, exact strips)'),('x',"today's ladder, only the exact road edge")):
        pr=[(f's{s}-base',f's{s}-{m}') for s in S if have(f's{s}-base') and have(f's{s}-{m}')]
        if pr: run(pr,'small towns, today -> '+name)
        for c in ('cfusion3','cintegrated4'):
            if have(c+'-base') and have(c+'-'+m): run([(c+'-base',c+'-'+m)],c+', today -> '+name)
    pr=[(f's{s}-x',f's{s}-prop') for s in S if have(f's{s}-x') and have(f's{s}-prop')]
    if pr: run(pr,'small towns, exact edge ladder -> proposed')
