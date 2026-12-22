# REFUTER 3: the 12 CUT rows read independently of zzcert2.ts, from the arena dump of zzref3b.test.ts (b.jsonl).
# For each tight triangle: every pair of its hosts — (1) TIGHT recomputed over EVERY lattice point within 1.42 cm of the host in
# the segment's band (not the floor/ceil sample), far ends exempted when shared or lying with the seat in one band (usable or
# not), with a margin m on the 25 cm test; (2) JOINABLE: is there any straight edge >= 25 cm from a point of one host to a point
# of the other (anywhere on them inside the union of the chain's bands) meeting no other edge of the arena.
import json,sys,re,math,itertools
import numpy as np
F2=5408.0
def d2ps(px,py,ax,ay,bx,by):
    dx=bx-ax; dy=by-ay; l2=dx*dx+dy*dy
    t=np.clip(((px-ax)*dx+(py-ay)*dy)/np.where(l2==0,1,l2),0,1)
    return (ax+t*dx-px)**2+(ay+t*dy-py)**2
HOTCM=float(sys.argv[2])
def lattice_on(h,hot=None,endgap=25.0):
    hot=HOTCM
    (x1,y1),(x2,y2)=h; dx=x2-x1; dy=y2-y1; l2=dx*dx+dy*dy; L=math.sqrt(l2)
    n=int(L)+1; pts=set()
    for k in range(n+1):
        fx=x1+dx*k/n; fy=y1+dy*k/n
        for x in range(math.floor(fx)-2,math.ceil(fx)+3):
            for y in range(math.floor(fy)-2,math.ceil(fy)+3): pts.add((x,y))
    P=np.array(sorted(pts),dtype=np.float64)
    dot=(P[:,0]-x1)*dx+(P[:,1]-y1)*dy; oo=dx*(P[:,1]-y1)-dy*(P[:,0]-x1)
    ok=(dot>0)&(dot<l2)&(oo*oo<=hot*hot*l2)&((P[:,0]-x1)**2+(P[:,1]-y1)**2>=endgap**2)&((P[:,0]-x2)**2+(P[:,1]-y2)**2>=endgap**2)
    return P[ok]
def inband(P,seg):
    (ax,ay),(bx,by)=seg
    return d2ps(P[:,0],P[:,1],ax,ay,bx,by)<=F2
def tight(e,f,seg,bands,m):
    Se=lattice_on(e); Sf=lattice_on(f); Se=Se[inband(Se,seg)]; Sf=Sf[inband(Sf,seg)]
    if len(Se)==0 or len(Sf)==0: return None,len(Se),len(Sf)
    thr=(25.0-m)**2
    def clearM(S,T,hs,ht):
        # S[i] against the pieces T[j]-far of ht, far an end of ht not shared with hs and in no band; -> bool matrix (clear)
        C=np.ones((len(S),len(T)),dtype=bool)
        for far in ht:
            if far in hs: continue
            fa=np.array([far],dtype=np.float64)
            # exempt per seat: the far end and the seat inside ONE band (a route edge joins them only there), usable or not
            ex=np.zeros(len(S),dtype=bool)
            for b in bands:
                if inband(fa,b)[0]: ex|=inband(S,b)
            d=d2ps(S[:,None,0],S[:,None,1],T[None,:,0],T[None,:,1],far[0],far[1])
            C&=((d>=thr)|ex[:,None])
        return C
    C=clearM(Se,Sf,e,f)&clearM(Sf,Se,f,e).T
    return (not C.any()),len(Se),len(Sf)
def orient(ax,ay,bx,by,cx,cy): return (bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
def joinable(e,f,bands,edges,step=2.0):
    def pts(h):
        (x1,y1),(x2,y2)=h; L=math.hypot(x2-x1,y2-y1); n=max(1,int(L/step))
        t=np.linspace(0,1,n+1)[1:-1]; P=np.stack([x1+(x2-x1)*t,y1+(y2-y1)*t],1)
        keep=np.zeros(len(P),dtype=bool)
        for b in bands: keep|=inband(P,b)
        keep&=((P[:,0]-x1)**2+(P[:,1]-y1)**2>=625)&((P[:,0]-x2)**2+(P[:,1]-y2)**2>=625)
        return P[keep]
    P=pts(e); Q=pts(f)
    if len(P)==0 or len(Q)==0: return False,0
    others=[g for g in edges if g!=e and g!=f and g!=(e[1],e[0]) and g!=(f[1],f[0])]
    A=np.array([g[0] for g in others],dtype=np.float64); B=np.array([g[1] for g in others],dtype=np.float64)
    free=0; best=None
    for i in range(len(P)):
        px,py=P[i]; qx=Q[:,0]; qy=Q[:,1]
        okd=((qx-px)**2+(qy-py)**2>=625)
        # both ends inside ONE band
        same=np.zeros(len(Q),dtype=bool)
        for b in bands:
            if inband(P[i:i+1],b)[0]: same|=inband(Q,b)
        okd&=same
        if not okd.any(): continue
        qx=qx[okd]; qy=qy[okd]
        o1=orient(px,py,qx[:,None],qy[:,None],A[None,:,0],A[None,:,1]); o2=orient(px,py,qx[:,None],qy[:,None],B[None,:,0],B[None,:,1])
        o3=orient(A[None,:,0],A[None,:,1],B[None,:,0],B[None,:,1],px,py); o4=orient(A[None,:,0],A[None,:,1],B[None,:,0],B[None,:,1],qx[:,None],qy[:,None])
        meet=(o1*o2<=0)&(o3*o4<=0)
        fr=~meet.any(axis=1)
        if fr.any():
            free+=int(fr.sum())
            if best is None: j=int(np.nonzero(fr)[0][0]); best=((float(px),float(py)),(float(qx[j]),float(qy[j])))
    return free>0,(free,best)
def parse(t): return [tuple(tuple(map(int,p.split(','))) for p in re.findall(r'\((-?\d+,-?\d+)\)',h)) for h in t.split(' | ')]
out=[]
for l in open(sys.argv[1]):
    r=json.loads(l); V=r['verts']; E=[((V[u][0],V[u][1]),(V[w][0],V[w][1])) for u,w,_ in r['edges']]
    bands=[(tuple(s['pa']),tuple(s['pb'])) for s in r['segs']]
    for row in r['res']:
        if not(row['v1']=='cut' and row['base']!='cut'): continue
        seg=(tuple(row['seg'][0]),tuple(row['seg'][1]))
        o={'key':r['key'],'seg':row['seg'],'run':row['run'],'cert':{k:row[k] for k in row if k.startswith('v') or k in('base','onlyShadow','onlyTriples','noH','shadowed','tightPairs')},'triples':[]}
        for t in row.get('triples') or []:
            hs=parse(t); tr={'hosts':t,'pairs':[]}
            for a,b in itertools.combinations(range(3),2):
                e,f=hs[a],hs[b]
                tm={m:tight(e,f,seg,bands,m)[0] for m in (0,1,2,3)}; ns=tight(e,f,seg,bands,0)[1:]
                j,info=joinable(e,f,bands,E)
                tr['pairs'].append({'pair':[a,b],'tight_by_margin':tm,'band_seats':ns,'joinable':j,'join':info if j else None})
            tr['hard_pair']=[p['pair'] for p in tr['pairs'] if p['tight_by_margin'][2] and not p['joinable']]
            o['triples'].append(tr)
        out.append(o); print(json.dumps(o))
json.dump(out,open('/home/user/maps-scratch/a05r/ref3/cuts-check-%s.json'%sys.argv[2],'w'),indent=1)
