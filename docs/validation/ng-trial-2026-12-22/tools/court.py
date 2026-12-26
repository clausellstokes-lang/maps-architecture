#!/usr/bin/env python3
"""court.py : (a) the court share of deep built blocks, as it is and with every refused spine's block `rear_plots`; per seed (the harness's median) and per band. Exact: a refused spine warns once and makes one court. (b) which deep blocks could take a spine: the kerb cut by a line less the spine's width, each half's smallest-rectangle minor side against the class floor d_lo; axes major and minor through the inscribed circle's centre, and both through the rectangle's centre."""
import json,sys,os,collections,statistics as st,math
from multiprocessing import Pool
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.argv=sys.argv[:1]
from detail import hull
W='/home/user/maps-scratch/towns'; N=range(1,11); BAND=['squalid','poor','modest','comfortable','prosperous','rich']
HI=[(29,15),(43.5,22.5),(58,31),(87,37.5)]
def dlo(ehi): # the district's shallow depth at 3/4 from its e_hi = 2 d_hi (one interpolation parameter for both ends); None where the regime's floor hides it
    h=ehi/2
    for (a,x),(b,y) in zip(HI,HI[1:]):
        if a<=h<=b: return x+(y-x)*(h-a)/(b-a)
    return HI[0][1] if h<HI[0][0] else HI[-1][1]
def box(P):
    H=hull(P)
    if len(H)<3: return None
    best=None
    for a,b in zip(H,H[1:]+H[:1]):
        L=math.dist(a,b); ux,uy=(b[0]-a[0])/L,(b[1]-a[1])/L; u=[x*ux+y*uy for x,y in H]; v=[y*ux-x*uy for x,y in H]; w,h=max(u)-min(u),max(v)-min(v)
        if best is None or w*h<best[0]:
            cu,cv=(max(u)+min(u))/2,(max(v)+min(v))/2; best=(w*h,min(w,h),max(w,h),(ux,uy) if w>=h else (-uy,ux),(cu*ux-cv*uy,cu*uy+cv*ux))
    return best
def half(P,o,d,off,side): # the part of ring P on one side of the line o + off, as its points (the hull is all the box needs)
    s=[side*((x-o[0])*-d[1]+(y-o[1])*d[0])-off for x,y in P]; out=[]
    for i in range(len(P)):
        a,b,p,q=s[i],s[(i+1)%len(P)],P[i],P[(i+1)%len(P)]
        if a>=0: out.append(p)
        if a*b<0: t=a/(a-b); out.append((p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t))
    return out
def pole(P,b): # the inscribed circle's centre, to about 0.5 m: a grid, then two refinements
    def dist(x,y):
        ins=False; m=1e18
        for (x1,y1),(x2,y2) in zip(P,P[1:]+P[:1]):
            if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1: ins=not ins
            dx,dy=x2-x1,y2-y1; L=dx*dx+dy*dy; t=0 if L==0 else max(0,min(1,((x-x1)*dx+(y-y1)*dy)/L)); m=min(m,(x1+t*dx-x)**2+(y1+t*dy-y)**2)
        return math.sqrt(m)*(1 if ins else -1)
    c=b[4]; r=b[2]/2; n=7
    for _ in range(4):
        c=max(((c[0]+r*i/n,c[1]+r*j/n) for i in range(-n,n+1) for j in range(-n,n+1)),key=lambda p:dist(*p)); r/=n/1.5
    return c
def fits(P,o,d,w,f): return all((x:=box(half(P,o,d,w/2,s))) is not None and x[1]>=f for s in(1,-1))
def town(a):
    t,i=a; j=json.load(open(f'{W}/{t}/integrated-{i}.json')); B=j['doc']['blocks']; band={}; ref={}; O={}
    for b in B:
        if b.get('district') and b.get('band'): band[b['district']]=b['band']
    rows=collections.defaultdict(lambda:[0,0,0,0]); feas=[]
    for b in B:
        if b.get('content') in('square','green','yard') or b.get('depthClass')!='deep': continue
        r=rows[b['band']]; r[0]+=1; r[1]+=b['interior']=='court'; r[3]+=b['interior'] in('back_lane','through_alley')
    for d in j['report']['districts']: rows[band.get(d['district'])][2]+=d['warnings'].get('W_DEEP_SPINE_REFUSED',0); O[d['district']]=max([s['eHiCm']/100 for s in d['stops']] or [0])
    if t!='today' and i<=4:
        for b in B:
            if b.get('depthClass')!='deep' or b['interior'] in('back_lane','through_alley'): continue
            f=dlo(O[b['district']]); P=[(p['x']/100,p['y']/100) for p in b['ring']]; x=box(P); c=pole(P,x); mi=(-x[3][1],x[3][0])
            feas.append((b['band'],fits(P,c,x[3],4,f),fits(P,c,mi,2.5,f),fits(P,x[4],x[3],4,f),fits(P,x[4],mi,2.5,f),x[1],x[2],f))
    return t,i,{k:v for k,v in rows.items()},feas
if __name__=='__main__':
    TARGET={'modest':.457,'prosperous':.659,'poor':.355,'rich':.761}
    with Pool(2) as p: R=p.map(town,[(t,i) for t in('today','0.75k') for i in N],1)
    for t in('today','0.75k'):
        S=[r for r in R if r[0]==t]; tot=[sum(sum(v[k] for v in r[2].values()) for r in S) for k in range(4)]
        a=st.median(sum(v[1] for v in r[2].values())/sum(v[0] for v in r[2].values()) for r in S); b=st.median(sum(v[1]-v[2] for v in r[2].values())/sum(v[0] for v in r[2].values()) for r in S)
        print(f'\n{t}: deep blocks {tot[0]}; the harness reads {a:.3f} now, {b:.3f} with the rule (limit 0.266 to 0.596)')
        for k in BAND:
            v=[sum(r[2].get(k,[0]*4)[n] for r in S) for n in range(4)]
            if v[0]: print(f'  {k:12s} deep {v[0]:5d}  court {v[1]/v[0]:.3f} -> {(v[1]-v[2])/v[0]:.3f}  with a lane or alley {v[3]/v[0]:.3f}  spines refused {v[2]}')
    f=[x for r in R for x in r[3]]; print('\n3/4, integrated 1 to 4: deep blocks standing without a lane; share where a spine would leave both halves at the floor')
    print('band | blocks | floor m | major axis (back lane), circle centre | minor axis (alley), circle centre | either | also the box centre | block minor / major p50')
    for k in BAND+['all']:
        v=[x for x in f if k in('all',x[0])]
        if v: sh=lambda g:f'{sum(g(x) for x in v)/len(v):.3f}'; print(k,'|',len(v),'|',round(st.median(x[7] for x in v),1),'|',sh(lambda x:x[1]),'|',sh(lambda x:x[2]),'|',sh(lambda x:x[1] or x[2]),'|',sh(lambda x:any(x[1:5])),'|',round(st.median(x[5] for x in v),1),'/',round(st.median(x[6] for x in v),1))
