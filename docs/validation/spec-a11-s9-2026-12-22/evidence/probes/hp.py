# independent high-precision straight skeleton (60 digits, coincidence 1e-25): compares arcs per edge pair with the kernel's graph
import json,sys,time
from decimal import Decimal as D,getcontext
from functools import cmp_to_key
getcontext().prec=60
EPS=D(10)**-25; INF=D('Infinity')
def hp(rings,maxs=60):
    T0=time.time()
    xs=[];ys=[];nx=[];ringi=[]
    for r in rings:
        b=len(xs);m=len(r)
        for j,p in enumerate(r): xs.append(p[0]);ys.append(p[1]);nx.append(b+(j+1)%m)
    n=len(xs);ox=min(xs);oy=min(ys)
    X=[D(x-ox) for x in xs];Y=[D(y-oy) for y in ys]
    ex=[xs[nx[i]]-xs[i] for i in range(n)];ey=[ys[nx[i]]-ys[i] for i in range(n)]
    L=[D(ex[i]*ex[i]+ey[i]*ey[i]).sqrt() for i in range(n)]
    dx=[D(ex[i])/L[i] for i in range(n)];dy=[D(ey[i])/L[i] for i in range(n)]
    c=[-dy[i]*X[i]+dx[i]*Y[i] for i in range(n)]
    nodes=[(X[i],Y[i],D(0)) for i in range(n)];arcs=[]
    class V: pass
    verts=[];folds=[];online=[set() for _ in range(n)]
    def px(v,t): return v.x+(t-v.t)*v.wx
    def py(v,t): return v.y+(t-v.t)*v.wy
    def al(v,g,t): return dx[g]*px(v,t)+dy[g]*py(v,t)
    def mk(a,b,node):
        v=V();v.a=a;v.b=b;v.node=node;v.x,v.y,v.t=nodes[node];v.alive=True;v.ci=0;v.cand=[];v.ps=False;v.ver=0;v.ct=None
        C=ex[a]*ey[b]-ey[a]*ex[b];Dt=ex[a]*ex[b]+ey[a]*ey[b]
        if C==0: v.k=D(0) if Dt>0 else INF
        else: v.k=D(C)/(L[a]*L[b]+Dt) if Dt>=0 else (L[a]*L[b]-Dt)/D(C)
        if v.k==INF: v.wx=v.wy=D(0);folds.append(v)
        else:
            v.wx=-dy[a]-v.k*dx[a];v.wy=dx[a]-v.k*dy[a]
        v.id=len(verts);verts.append(v);online[b].add(v)
        if v.k<=0:
            for g in range(n):
                if g==a or g==b: continue
                rate=1+dy[g]*v.wx-dx[g]*v.wy
                if rate<=EPS: continue
                h=-dy[g]*v.x+dx[g]*v.y-c[g]-v.t
                if h<=EPS: continue
                v.cand.append((v.t+h/rate,g))
            v.cand.sort()
        return v
    b=0
    for r in rings:
        m=len(r);vs=[mk(b+(j-1)%m,b+j,b+j) for j in range(m)]
        for j in range(m): vs[j].next=vs[(j+1)%m];vs[j].prev=vs[j-1]
        b+=m
    alive=lambda:[v for v in verts if v.alive]
    def nodefor(x,y,t):
        for j in range(len(nodes)-1,n-1,-1):
            q=nodes[j]
            if q[2]<t-1: break
            if abs(q[2]-t)<EPS and abs(q[0]-x)<EPS and abs(q[1]-y)<EPS: return j
        nodes.append((x,y,t));return len(nodes)-1
    def kill(v):
        if v.alive: v.alive=False;online[v.b].discard(v)
    def half(x,y): return 0 if (y>0 or (y==0 and x>0)) else 1
    def cmp(p,q):
        a=half(p[2],p[3]);b_=half(q[2],q[3])
        if a!=b_: return a-b_
        cr=p[2]*q[3]-p[3]*q[2]
        if cr: return -1 if cr>0 else 1
        return p[0]-q[0]
    S={'T':D(0)}
    def resolve(tc,x,y,forced):
        C=[]
        for v in forced:
            if v.alive and v not in C: C.append(v)
        for v in verts:
            if v.alive and v not in C and abs(px(v,tc)-x)<EPS*10**9 and abs(py(v,tc)-y)<EPS*10**9: C.append(v)
        N=nodefor(x,y,tc)
        for u in [v for v in verts if v.alive]:
            if u in C or u.next in C: continue
            g=u.b
            if abs(-dy[g]*x+dx[g]*y-c[g]-tc)>EPS*1000: continue
            s=dx[g]*x+dy[g]*y
            if al(u,g,tc)<s<al(u.next,g,tc):
                p=V();p.ps=True;p.a=p.b=g;p.prev=u;p.next=u.next;u.next.prev=p;u.next=p;p.alive=True;C.append(p)
        Cs=set(map(id,C));sp=[]
        for v in C:
            if id(v.prev) in Cs: continue
            z=v
            while id(z.next) in Cs: z=z.next
            sp.append((1,v.a,-ex[v.a],-ey[v.a],v.prev));sp.append((0,z.b,ex[z.b],ey[z.b],z.next))
        for v in C:
            if v.ps: v.alive=False;continue
            if v.node!=N: arcs.append((v.node,N,v.a,v.b))
            kill(v)
        if not sp: return
        sp.sort(key=cmp_to_key(cmp));m=len(sp);made=[]
        for i in range(m):
            if sp[i][0]==0 and sp[(i+1)%m][0]!=1: raise Exception('pairing')
        for i in range(m):
            o=sp[i]
            if o[0]!=0: continue
            q=sp[(i+1)%m]
            if q[1]==o[1]: q[4].next=o[4];o[4].prev=q[4];made.append(q[4]);continue
            v=mk(q[1],o[1],N);v.prev=q[4];v.next=o[4];q[4].next=v;o[4].prev=v;made.append(v)
        for v in made:
            if v.alive and v.next.next is v and v.next is not v:
                w=v.next;A=nodefor(px(v,tc),py(v,tc),tc);B=nodefor(px(w,tc),py(w,tc),tc)
                if v.node!=A: arcs.append((v.node,A,v.a,v.b))
                if w.node!=B: arcs.append((w.node,B,w.a,w.b))
                if A!=B: arcs.append((A,B,v.a,v.b))
                kill(v);kill(w)
    ev=0
    while True:
        AL=[v for v in verts if v.alive];verts=AL
        if not AL: break
        if time.time()-T0>maxs: raise Exception('time')
        T=S['T']
        if folds:
            v=folds.pop(0)
            if not v.alive: continue
            p,q=v.prev,v.next
            dp=abs(px(p,T)-v.x)+abs(py(p,T)-v.y);dq=abs(px(q,T)-v.x)+abs(py(q,T)-v.y)
            w=p if dp<=dq else q
            resolve(T,px(w,T),py(w,T),[v,w]);continue
        bt=INF;best=None
        for u in AL:
            v=u.next
            key=(v.id,)
            if u.ct is None or u.ct[0] is not v:
                r=u.k+v.k;t=INF
                if r>EPS:
                    t0=max(u.t,v.t);t=t0+(al(v,u.b,t0)-al(u,u.b,t0))/r
                u.ct=(v,t)
            t=u.ct[1]
            if t<bt: bt=t;best=(u,v)
        sp=None
        for v in AL:
            if v.k>0: continue
            while v.ci<len(v.cand) and v.cand[v.ci][0]<T-EPS: v.ci+=1
            for i in range(v.ci,len(v.cand)):
                t,g=v.cand[i]
                if t>=bt: break
                s=al(v,g,t);h=False
                for u in online[g]:
                    if u is v or u.next is v: continue
                    if al(u,g,t)-EPS<=s<=al(u.next,g,t)+EPS: h=True;break
                if h: bt=t;best=(v,None);break
        if best is None or bt==INF: raise Exception('stalled')
        tc=max(bt,T);S['T']=tc;u,v=best;ev+=1
        resolve(tc,px(u,tc),py(u,tc),[u] if v is None else [u,v])
    return [(float(a+ox),float(b+oy),float(t)) for a,b,t in nodes],arcs
def lens(nodes,arcs):
    o={}
    for a,b,l,r in arcs:
        k=(min(l,r),max(l,r));o[k]=o.get(k,0)+((nodes[a][0]-nodes[b][0])**2+(nodes[a][1]-nodes[b][1])**2)**.5
    return o
def inter(nodes,arcs): pass
if __name__=='__main__':
    lim=float(sys.argv[2]) if len(sys.argv)>2 else 3;st=time.time();N=bad=fail=0;worst=0
    for l in open(sys.argv[1]):
        if time.time()-st>float(sys.argv[3] if len(sys.argv)>3 else 85): print('cut');break
        f=json.loads(l)
        try: hn,ha=hp(f['rings'])
        except Exception as e: fail+=1;print(f['id'],'HPFAIL',repr(e)[:80]);continue
        N+=1;A=lens(hn,ha);B=lens(f['nodes'],f['arcs'])
        d=sorted(((abs(A.get(k,0)-B.get(k,0)),k,round(A.get(k,0),2),round(B.get(k,0),2)) for k in set(A)|set(B)),reverse=True)
        worst=max(worst,d[0][0])
        if d[0][0]>lim: bad+=1;print(f['id'],'n',sum(map(len,f['rings'])),f.get('via',''),'pairs off >lim:',sum(x[0]>lim for x in d),d[:3])
    print('compared',N,'hpfail',fail,'differ',bad,'worst',worst,'s',round(time.time()-st))
