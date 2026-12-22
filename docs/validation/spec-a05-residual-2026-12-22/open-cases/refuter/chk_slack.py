# REFUTER 3: per pair of a triangle's hosts — the best clearance any two band seats reach (tight iff < 25), and whether a
# straight edge can join the two hosts with ONE END IN THIS SEGMENT'S BAND (the only joins that can exempt a band seat).
import json,sys,re,math,itertools
import numpy as np
exec(open('/home/user/maps-scratch/a05r/ref3/chk_cuts.py').read().split("def parse(t)")[0].replace("HOTCM=float(sys.argv[2])","HOTCM=0.71"))
def parse(t): return [tuple(tuple(map(int,p.split(','))) for p in re.findall(r'\((-?\d+,-?\d+)\)',h)) for h in t.split(' | ')]
def best(e,f,seg,bands):
    Se=lattice_on(e); Sf=lattice_on(f); Se=Se[inband(Se,seg)]; Sf=Sf[inband(Sf,seg)]
    def cl(S,T,hs,ht):
        D=np.full((len(S),len(T)),1e9)
        for far in ht:
            if far in hs: continue
            fa=np.array([far],dtype=np.float64); ex=np.zeros(len(S),dtype=bool)
            for b in bands:
                if inband(fa,b)[0]: ex|=inband(S,b)
            d=np.sqrt(d2ps(S[:,None,0],S[:,None,1],T[None,:,0],T[None,:,1],far[0],far[1])); d[ex,:]=1e9
            D=np.minimum(D,d)
        return D
    M=np.minimum(cl(Se,Sf,e,f),cl(Sf,Se,f,e).T)
    i,j=np.unravel_index(np.argmax(M),M.shape)
    return float(M[i,j]),tuple(Se[i]),tuple(Sf[j])
def join_local(e,f,seg,bands,E):
    # p on e inside this band, q anywhere on f (one band holding both); and the mirror
    def pts(h,only=None):
        (x1,y1),(x2,y2)=h; L=math.hypot(x2-x1,y2-y1); n=max(1,int(L/2))
        t=np.linspace(0,1,n+1)[1:-1]; P=np.stack([x1+(x2-x1)*t,y1+(y2-y1)*t],1)
        keep=((P[:,0]-x1)**2+(P[:,1]-y1)**2>=625)&((P[:,0]-x2)**2+(P[:,1]-y2)**2>=625)
        if only is not None: keep&=inband(P,only)
        return P[keep]
    others=[g for g in E if g!=e and g!=f and g!=(e[1],e[0]) and g!=(f[1],f[0])]
    A=np.array([g[0] for g in others],dtype=np.float64); B=np.array([g[1] for g in others],dtype=np.float64)
    for (h1,h2) in ((e,f),(f,e)):
        P=pts(h1,seg); Q=pts(h2)
        for i in range(len(P)):
            px,py=P[i]; qx=Q[:,0]; qy=Q[:,1]
            okd=((qx-px)**2+(qy-py)**2>=625); same=np.zeros(len(Q),dtype=bool)
            for b in bands:
                if inband(P[i:i+1],b)[0]: same|=inband(Q,b)
            okd&=same
            if not okd.any(): continue
            qx=qx[okd]; qy=qy[okd]
            o1=orient(px,py,qx[:,None],qy[:,None],A[None,:,0],A[None,:,1]); o2=orient(px,py,qx[:,None],qy[:,None],B[None,:,0],B[None,:,1])
            o3=orient(A[None,:,0],A[None,:,1],B[None,:,0],B[None,:,1],px,py); o4=orient(A[None,:,0],A[None,:,1],B[None,:,0],B[None,:,1],qx[:,None],qy[:,None])
            fr=~((o1*o2<=0)&(o3*o4<=0)).any(axis=1)
            if fr.any():
                j=int(np.nonzero(fr)[0][0]); return True,((float(px),float(py)),(float(qx[j]),float(qy[j])))
    return False,None
out=[]
for l in open('/home/user/maps-scratch/a05r/ref3/b.jsonl'):
    r=json.loads(l); V=r['verts']; E=[((V[u][0],V[u][1]),(V[w][0],V[w][1])) for u,w,_ in r['edges']]
    bands=[(tuple(s['pa']),tuple(s['pb'])) for s in r['segs']]
    for row in r['res']:
        if not(row['v1']=='cut' and row['base']!='cut') or not row.get('triples'): continue
        seg=(tuple(row['seg'][0]),tuple(row['seg'][1]))
        for t in row['triples']:
            hs=parse(t); o={'key':r['key'],'seg':row['seg'],'hosts':t,'pairs':[]}
            for a,b in itertools.combinations(range(3),2):
                m,x,y=best(hs[a],hs[b],seg,bands); j,w=join_local(hs[a],hs[b],seg,bands,E)
                o['pairs'].append({'pair':[a,b],'best_clearance':round(m,3),'slack':round(25-m,3),'at':[x,y],'joinable_from_band':j,'join':w})
            out.append(o)
            print(r['key'],'seg',row['seg'][0],' | '.join(f"{p['pair']} best {p['best_clearance']:.2f} join {'Y' if p['joinable_from_band'] else 'n'}" for p in o['pairs']))
json.dump(out,open('/home/user/maps-scratch/a05r/ref3/cuts-slack.json','w'),indent=1)
