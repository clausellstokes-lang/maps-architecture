# REFUTER 3: independent check of the re-planned ROUTE rows (aN.jsonl of zzref3a.test.ts) — no code of the probes used.
import json,sys,math,collections
import numpy as np
def d2ps(px,py,ax,ay,bx,by):
    dx=bx-ax; dy=by-ay; l2=dx*dx+dy*dy
    t=np.clip(((px-ax)*dx+(py-ay)*dy)/np.where(l2==0,1,l2),0,1)
    return (ax+t*dx-px)**2+(ay+t*dy-py)**2
def clearance(verts,edges):
    V=np.array([v[:2] for v in verts],dtype=np.float64); E=np.array([e[:2] for e in edges],dtype=np.int64)
    nb=collections.defaultdict(set)
    for u,w in E: nb[u].add(w); nb[w].add(u)
    bad=[]
    A=V[E[:,0]]; B=V[E[:,1]]
    for i in range(len(V)):
        d=d2ps(V[i,0],V[i,1],A[:,0],A[:,1],B[:,0],B[:,1])
        for e in np.nonzero(d<625-1e-9)[0]:
            u,w=E[e]
            if u==i or w==i or u in nb[i] or w in nb[i]: continue
            bad.append((tuple(V[i]),tuple(A[e]),tuple(B[e]),round(math.sqrt(d[e]),2),verts[i][2],edges[e][2]))
    short=[(tuple(A[e]),tuple(B[e])) for e in range(len(E)) if ((A[e]-B[e])**2).sum()<625]
    return bad,short
def crossings(verts,edges):
    V=np.array([v[:2] for v in verts],dtype=np.float64); E=np.array([e[:2] for e in edges],dtype=np.int64)
    A=V[E[:,0]]; B=V[E[:,1]]; n=len(E); out=0
    def orient(a,b,c): return (b[...,0]-a[...,0])*(c[...,1]-a[...,1])-(b[...,1]-a[...,1])*(c[...,0]-a[...,0])
    for i in range(n):
        a=A[i]; b=B[i]; C=A[i+1:]; D=B[i+1:]
        o1=orient(a[None],b[None],C); o2=orient(a[None],b[None],D); o3=orient(C,D,a[None]); o4=orient(C,D,b[None])
        proper=(o1*o2<0)&(o3*o4<0)
        out+=int(proper.sum())
    return out
res=[]
for fn in sys.argv[1:]:
  for l in open(fn):
    r=json.loads(l); k=r['key']; o={'key':k,'final':r.get('final'),'kernel':r.get('kernel'),'calls':r['plan']['calls'],'back':r['plan']['backtracks']}
    if 'paths' not in r or 'after' not in r: res.append(o); print(json.dumps(o)); continue
    segs=r['segs']; paths=r['paths']; nr=len(r['runs'])
    twice=0; near=0; far=0; ladder=0; maxlad=0; nodes=0
    runseq=[[] for _ in range(nr)]; runedges=[set() for _ in range(nr)]
    for sg,p in zip(segs,paths):
        if p is None: continue
        (ax,ay),(bx,by)=sg['pa'],sg['pb']
        lad=0
        for j,q in enumerate(p):
            nodes+=1
            if float(d2ps(q['x'],q['y'],ax,ay,bx,by))>5408+1e-9: far+=1
            kk=(q['x'],q['y'])
            if not runseq[sg['run']] or runseq[sg['run']][-1]!=kk: runseq[sg['run']].append(kk)
            if j>0:
                pq=p[j-1]; dd=(q['x']-pq['x'])**2+(q['y']-pq['y'])**2
                if 0<dd<625: near+=1
                if dd>0: runedges[sg['run']].add(frozenset([kk,(pq['x'],pq['y'])]))
            lad=lad+1 if q['kind']=='seat' else 0
            maxlad=max(maxlad,lad)
    for i,s in enumerate(runseq):
        ring=r['runs'][i]['closed'] and len(s)>1 and s[0]==s[-1]
        body=s[:-1] if ring else s
        twice+=len(body)-len(set(body))
    # between runs
    ecount=collections.Counter(e for s in runedges for e in s)
    shared_edges=sum(1 for e,c in ecount.items() if c>1)
    vruns=collections.defaultdict(set)
    for i,s in enumerate(runseq):
        for kk in s: vruns[kk].add(i)
    shared_v=sum(1 for kk,s in vruns.items() if len(s)>1)
    # junctions between consecutive runs (a run's last point being the next run's first) are expected
    junction=set()
    for i in range(nr-1):
        if runseq[i] and runseq[i+1] and runseq[i][-1]==runseq[i+1][0]: junction.add(runseq[i][-1])
    shared_v_nonjunction=sum(1 for kk,s in vruns.items() if len(s)>1 and kk not in junction)
    av=r['after']['verts']; ae=r['after']['edges']; bv=r['before']['verts']; be=r['before']['edges']
    at={(v[0],v[1]):i for i,v in enumerate(av)}
    eset=set(frozenset([(av[u][0],av[u][1]),(av[w][0],av[w][1])]) for u,w,_ in ae)
    adj=collections.defaultdict(set)
    for u,w,_ in ae: adj[(av[u][0],av[u][1])].add((av[w][0],av[w][1])); adj[(av[w][0],av[w][1])].add((av[u][0],av[u][1]))
    def chained(a,b):
        # a-b replaced by a chain of edges through vertices within 1.5 cm of the segment a-b (later splits of it)
        seen={a}; st=[a]
        while st:
            c=st.pop()
            if c==b: return True
            for n in adj[c]:
                if n in seen: continue
                if n!=b and float(d2ps(n[0],n[1],a[0],a[1],b[0],b[1]))>2.25: continue
                seen.add(n); st.append(n)
        return False
    miss=[tuple(e) for e in ecount if e not in eset]
    missing_edges=sum(1 for e in miss if not chained(e[0],e[1]))
    missing_nodes=sum(1 for kk in vruns if kk not in at)
    badA,shortA=clearance(av,ae); badB,shortB=clearance(bv,be)
    bset=set((v[0],v[1]) for v in bv)
    o.update(nodes=nodes,met_twice=twice,below_minEdge=near,beyond_bound=far,max_seats_in_row=maxlad,shared_edges_between_runs=shared_edges,shared_vertices_between_runs=shared_v,of_them_not_run_junctions=shared_v_nonjunction,
             path_edges_missing_in_arena=missing_edges,path_nodes_missing=missing_nodes,clearance_after=len(badA),clearance_before=len(badB),short_after=len(shortA),short_before=len(shortB),
             crossings_after=crossings(av,ae),new_vertices=len([1 for v in av if (v[0],v[1]) not in bset]),retrace=len((r.get('built') or {}).get('retrace') or []),judges=r.get('judges'),runs=nr,segs=len(segs),clr_examples=badA[:2])
    res.append(o); print(json.dumps(o))
json.dump(res,open('/home/user/maps-scratch/a05r/ref3/routes-check.json','w'),indent=0)
