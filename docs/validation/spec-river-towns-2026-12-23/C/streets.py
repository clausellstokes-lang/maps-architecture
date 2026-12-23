"""The courses of the main streets. usage: streets.py <jsonl>... [-v]
near40: metres of a street with another leg of the same street (over 100 m away along it) within 40 m; hair: turns over 100 degrees (20 m arms);
heading: the outer S4 courses, gate to frame: how many run within 5 degrees of due east or west, of north or south; turnGate: the sharpest turn within 60 m of a gate
on the street through it (20 m arms); wall: metres of the last stage's roads within 60 m outside the last wall, beyond their first 60 m; off: streets through a wall off a gate."""
import json,sys,math,statistics as st
import numpy as np
def res(p,s):
    p=np.array(p,float); d=np.hypot(*np.diff(p,axis=0).T); c=np.concatenate([[0],np.cumsum(d)]); n=max(2,int(round(c[-1]/s))+1); u=np.linspace(0,c[-1],n)
    return np.stack([np.interp(u,c,p[:,0]),np.interp(u,c,p[:,1])],1),c[-1]
def near(p,lim=40,arc=100,s=5):
    q,L=res(p,s)
    if len(q)<arc/s: return 0,0
    k=int(arc/s); hit=0; n=len(q)
    for i in range(0,n,400):
        D=np.hypot(q[i:i+400,None,0]-q[None,:,0],q[i:i+400,None,1]-q[None,:,1]); I=np.arange(i,min(n,i+400))[:,None]; J=np.arange(n)[None,:]
        D[np.abs(I-J)<=k]=1e9; hit+=(D.min(1)<lim).sum()
    return hit*L/n,L
def turns(p,arm=20,s=5):
    q,L=res(p,s); k=int(arm/s)
    if len(q)<2*k+1: return np.array([0]),q
    a=q[k:-k]-q[:-2*k]; b=q[2*k:]-q[k:-k]; t=np.degrees(np.arctan2(a[:,0]*b[:,1]-a[:,1]*b[:,0],(a*b).sum(1))); return np.abs(t),q[k:-k]
def inside(q,w):
    c=False;j=len(w)-1
    for i in range(len(w)):
        a,b=w[i],w[j]
        if (a[1]>q[1])!=(b[1]>q[1]) and q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0]: c=not c
        j=i
    return c
def town(d):
    m=lambda p:[(x/100,y/100) for x,y in p]; W=[m(w['ring']) for w in d['walls']]; r=dict(near=0,L=0,hair=0,out=[],turn=[],wall=0,wallroads=0,off=sum(w['off'] for w in d['walls']),nin=0,detour=[])
    c=(d['centre'][0]/100,d['centre'][1]/100); ends={}
    G=[tuple(g) for w in d['walls'][:1] for g in m(w['main'])]
    F=d['frame'][1][0]/100
    for w in d['ways']:
        if len(w['pts'])<2: continue
        p=m(w['pts']); a,L=near(p); r['near']+=a; r['L']+=L; t,_=turns(p); 
        k=0
        while k<len(t):
            if t[k]>100: r['hair']+=1; k+=8
            else: k+=1
        if (w['stage'] or 1)<=1:
            inn=inside(p[len(p)//2],W[0]); 
            if inn: r['nin']+=1; r['detour'].append(L/max(1,math.dist(p[0],p[-1])))
            else:
                if math.dist(p[0],c)>math.dist(p[-1],c): p=p[::-1]
                h=math.degrees(math.atan2(p[-1][0]-p[0][0],p[-1][1]-p[0][1]))%360; rad=math.degrees(math.atan2(p[0][0]-c[0],p[0][1]-c[1]))%360; r['out'].append((h,abs((h-rad+180)%360-180)))
            for e in (0,-1): ends.setdefault((round(p[e][0],1),round(p[e][1],1)),[]).append(p if e==0 else p[::-1])
        elif (w['stage'] or 1)==len(d['stages']) and not d['stages'][-1]['walled']:
            from shapely.geometry import LineString,Polygon,Point
            R=Polygon(W[-1]); q,L=res(p,5)
            if R.exterior.distance(Point(q[0]))>R.exterior.distance(Point(q[-1])): q=q[::-1]
            z=sum(5 for i,x in enumerate(q) if i>12 and R.exterior.distance(Point(x))<80); r['wall']+=z; r['wallroads']+=z>200
    for g in G:
        v=[x for k,x in ends.items() if math.dist(k,g)<1]
        v=[y for x in v for y in x]
        if len(v)==2:
            p=v[0][::-1]+v[1][1:]; t,q=turns(p); D=np.hypot(q[:,0]-g[0],q[:,1]-g[1]); s=t[D<60]; r['turn'].append(float(s.max()) if len(s) else 0)
    return r
if __name__=='__main__':
    A={}
    for f in [a for a in sys.argv[1:] if a!='-v']:
        for l in open(f):
            d=json.loads(l)
            if 'walls' not in d or not d['walls'] or not d['stages']: continue
            t=town(d); A.setdefault((d['kind'],d['r'],d.get('tag','')),[]).append(t)
            if '-v' in sys.argv: print(d['kind'],d['seed'],d.get('tag',''),{k:(round(v) if isinstance(v,float) else v) for k,v in t.items() if k not in('out','turn','detour')},'headings',[round(h) for h,_ in t['out']],'turn at gates',[round(x) for x in t['turn']])
    for k in sorted(A):
        a=A[k]; H=[x for t in a for x in t['out']]; T=[x for t in a for x in t['turn']]; n=len(H) or 1; ew=sum(min(abs((h-90+180)%360-180),abs((h-270+180)%360-180))<=5 for h,_ in H); ns=sum(min(abs((h+180)%360-180),abs(h-180))<=5 for h,_ in H); D=[x for t in a for x in t['detour']]
        print(*k,'| towns',len(a),'| near40 m',round(sum(t['near'] for t in a)),'of',round(sum(t['L'] for t in a)/1000),'km, worst town',round(max(t['near'] for t in a)),'| hairpins',sum(t['hair'] for t in a),'| outer courses',len(H),'E/W',ew,'N/S',ns,'(even spread:',round(n*20/360,1),'each) | off the radial med',round(st.median(x[1] for x in H)) if H else '-','max',round(max(x[1] for x in H)) if H else '-','| turn at a gate med',round(st.median(T)) if T else '-','over 60:',sum(x>60 for x in T),'over 90:',sum(x>90 for x in T),'of',len(T),'| along the wall m',sum(t['wall'] for t in a),'roads over 200 m',sum(t['wallroads'] for t in a),'| off gate',sum(t['off'] for t in a),'| inner detour med',round(st.median(D),2) if D else '-','max',round(max(D),1) if D else '-')
