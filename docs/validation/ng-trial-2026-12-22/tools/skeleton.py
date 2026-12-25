#!/usr/bin/env python3
"""skeleton.py <town.json> <solid|rows> : a CRUDE stand-in for digest entry 7's derivation on our town: buildings as rows along each kerb, the street space inside the wall thinned on a 0.5 m raster, spurs < 8 m pruned, nodes within 2 m merged, spurs once more; T = two arms within 20 degrees of straight, read 10 m out.
solid: every kerb full of buildings (a block = its kerb). rows: plots 7 m wide, 12 m deep, one in seventeen left empty (the modest vacancy share 0.06), so an empty plot opens the court to the street."""
import json,sys,math,random,collections,numpy as np
from skimage.draw import polygon
from skimage.morphology import thin, closing, footprint_rectangle
from scipy import ndimage as nd
f,mode=sys.argv[1:3]; j=json.load(open(f)); C=0.5; w=[(p['x']/100,p['y']/100) for p in j['doc']['wall']]; x0=min(p[0] for p in w)-5; y0=min(p[1] for p in w)-5
H=int((max(p[1] for p in w)-y0+5)/C); Wd=int((max(p[0] for p in w)-x0+5)/C)
def fill(P,v,a): r,c=polygon([(y-y0)/C for x,y in P],[(x-x0)/C for x,y in P],(H,Wd)); a[r,c]=v
dom=np.zeros((H,Wd),bool); fill(w,True,dom); blk=np.zeros((H,Wd),bool); random.seed(5); nb=0
for b in j['doc']['blocks']:
    if b.get('content') in('square','green','yard'): continue
    P=[(p['x']/100,p['y']/100) for p in b['ring']]; nb+=1; r,c=polygon([(y-y0)/C for x,y in P],[(x-x0)/C for x,y in P],(H,Wd))
    if len(r)==0: continue
    if mode=='solid': blk[r,c]=True; continue
    a0,a1,b0,b1=max(0,r.min()-2),min(H,r.max()+3),max(0,c.min()-2),min(Wd,c.max()+3); m=np.zeros((a1-a0,b1-b0),bool); m[r-a0,c-b0]=True
    d,ix=nd.distance_transform_edt(m,return_indices=True); row=m&(d*C<=12)
    L=[0]; 
    for p,q in zip(P,P[1:]+P[:1]): L.append(L[-1]+math.dist(p,q))
    empt=[random.random()<0.06 for _ in range(int(L[-1]/7)+1)]
    E=np.zeros_like(m,int)-1  # each kerb pixel's plot, by its place along the kerb
    for (p,q,s) in zip(P,P[1:]+P[:1],L):
        n=max(1,int(math.dist(p,q)/0.2))
        for k in range(n):
            t=k/n; yy=int((p[1]+(q[1]-p[1])*t-y0)/C)-a0; xx=int((p[0]+(q[0]-p[0])*t-x0)/C)-b0
            for dy in(-1,0,1):
                for dx in(-1,0,1):
                    if 0<=yy+dy<E.shape[0] and 0<=xx+dx<E.shape[1]: E[yy+dy,xx+dx]=int((s+math.dist(p,q)*t)/7)
    near=nd.distance_transform_edt(E<0,return_distances=False,return_indices=True); own=E[near[0],near[1]]
    row&=~np.isin(own,[i for i,e in enumerate(empt) if e]); row=closing(row,footprint_rectangle((7,7))); blk[a0:a1,b0:b1]|=nd.binary_fill_holes(row)
sp=dom&~blk; lab,n=nd.label(sp,np.ones((3,3))); edge=dom&~nd.binary_erosion(dom,iterations=2); keep=np.unique(lab[edge&sp]); sp=np.isin(lab,keep[keep>0]); sk=thin(sp)
ys,xs=np.nonzero(sk); S=set(zip(ys.tolist(),xs.tolist()))
def nb8(p):
    y,x=p; o=[q for q in((y-1,x),(y+1,x),(y,x-1),(y,x+1)) if q in S]
    for dy in(-1,1):
        for dx in(-1,1):
            if (y+dy,x+dx) in S and (y+dy,x) not in S and (y,x+dx) not in S: o.append((y+dy,x+dx))
    return o
A={p:nb8(p) for p in S}; nodepx={p for p in S if len(A[p])!=2}; comp={}
nodes=[]
for p in nodepx:
    if p in comp: continue
    st=[p]; comp[p]=len(nodes); m=[]
    while st:
        q=st.pop(); m.append(q)
        for r in A[q]:
            if r in nodepx and r not in comp: comp[r]=len(nodes); st.append(r)
    nodes.append((sum(a[0] for a in m)/len(m)*C,sum(a[1] for a in m)/len(m)*C))
edges=[]; seen=set()
for p in nodepx:
    for q in A[p]:
        if q in nodepx or (p,q) in seen: continue
        path=[p,q]
        while path[-1] not in nodepx:
            nx=[r for r in A[path[-1]] if r!=path[-2]]
            if not nx: break
            path.append(nx[0])
        if path[-1] not in nodepx: continue
        seen.add((p,q)); seen.add((path[-1],path[-2])); edges.append([comp[p],comp[path[-1]],[nodes[comp[p]]]+[(a*C,b*C) for a,b in path[3:-3:4]]+[nodes[comp[path[-1]]]]])
ln=lambda l:sum(math.dist(a,b) for a,b in zip(l,l[1:]))
def simp(E):
    while True: # prune the short spurs, dissolve what has two arms left
        deg=collections.Counter(); [deg.update((e[0],e[1])) for e in E]; k=[e for e in E if not((deg[e[0]]==1 or deg[e[1]]==1) and ln(e[2])<8)]
        ch=len(k)!=len(E); E=k; at=collections.defaultdict(list)
        for i,e in enumerate(E): at[e[0]].append(i); at[e[1]].append(i)
        dead=set()
        for n,l in at.items():
            if len(l)==2 and l[0]!=l[1] and not dead&set(l):
                a,b=E[l[0]],E[l[1]]; pa=a if a[1]==n else [a[1],a[0],a[2][::-1]]; pb=b if b[0]==n else [b[1],b[0],b[2][::-1]]; E[l[0]]=[pa[0],pb[1],pa[2]+pb[2][1:]]; dead|=set(l); E[l[1]]=None; ch=True
        E=[e for e in E if e is not None]
        if not ch: return E
E=simp(edges); used=sorted({n for e in E for n in e[:2]}); par={n:n for n in used}
def fd(a):
    while par[a]!=a: a=par[a]
    return a
from scipy.spatial import cKDTree
for a,b in cKDTree([nodes[n] for n in used]).query_pairs(2): par[fd(used[a])]=fd(used[b])
E=simp([[fd(e[0]),fd(e[1]),e[2]] for e in E if not(fd(e[0])==fd(e[1]) and ln(e[2])<=4)])
arm=collections.defaultdict(list)
def out(l):
    s=0
    for a,b in zip(l,l[1:]):
        d=math.dist(a,b)
        if s+d>=10: t=(10-s)/d; return (a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
        s+=d
    return l[-1]
for a,b,l in E:
    for n,m in((a,l),(b,l[::-1])): q=out(m); arm[n].append(math.degrees(math.atan2(q[0]-m[0][0],q[1]-m[0][1])))
three=[v for v in arm.values() if len(v)==3]; T=sum(any(abs(abs((a-b+180)%360-180)-180)<=20 for i,a in enumerate(v) for b in v[i+1:]) for v in three); km=sum(ln(e[2]) for e in E)/1000; ha=dom.sum()*C*C/1e4; cl=nd.label(blk&dom)[1]
print(f"| {f.split('/')[-2]} {f.split('/')[-1][:-5]} | {mode} | {T/len(three):.3f} | {sum(len(v)==1 for v in arm.values())/km:.2f} | {len(three)} | {sum(len(v)==4 for v in arm.values())} | {km:.1f} | {cl/ha:.2f} |",flush=True)
