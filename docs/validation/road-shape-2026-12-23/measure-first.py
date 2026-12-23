import struct,glob,os,csv,math,sys,heapq,collections,statistics as st
B=sys.argv[1]
def shp(p):
    b=open(p,'rb').read();o=100;out=[]
    while o<len(b):
        n=struct.unpack('>i',b[o+4:o+8])[0]*2;c=b[o+8:o+8+n];o+=8+n
        t=struct.unpack('<i',c[:4])[0]
        if t in(3,13,23):
            np_,nn=struct.unpack('<ii',c[36:44]);parts=list(struct.unpack('<%di'%np_,c[44:44+4*np_]))+[nn]
            q=44+4*np_;pts=[struct.unpack('<dd',c[q+16*i:q+16*i+16]) for i in range(nn)]
            for i in range(np_): out.append(pts[parts[i]:parts[i+1]])
    return out
meta={}
for r in csv.DictReader(open(B+'/Locations/locations.csv',encoding='utf-8-sig',errors='replace')): meta[r['Town'].lower().replace(' ','').replace('_','')[:7]]=r
def D(a,b): return math.hypot(a[0]-b[0],a[1]-b[1])
def dij(g,s):
    d={s:0};h=[(0,s)]
    while h:
        x,u=heapq.heappop(h)
        if x>d[u]:continue
        for v,w,_ in g[u]:
            if x+w<d.get(v,1e18): d[v]=x+w;heapq.heappush(h,(x+w,v))
    return d
def hull(P):
    P=sorted(set(P))
    def h(P):
        o=[]
        for p in P:
            while len(o)>1 and (o[-1][0]-o[-2][0])*(p[1]-o[-2][1])-(o[-1][1]-o[-2][1])*(p[0]-o[-2][0])<=0:o.pop()
            o.append(p)
        return o[:-1]
    return h(P)+h(P[::-1])
rows=[]
for d in sorted(os.listdir(B+'/Data')):
    f=[x for x in glob.glob(glob.escape(B+'/Data/'+d)+'/*.shp')]
    if not f: print('no shp',d);continue
    if len(f)>1: print('many',d,[os.path.basename(x) for x in f])
    L=shp(f[0]);
    prj=open(f[0][:-3]+'prj').read() if os.path.exists(f[0][:-3]+'prj') else ''
    lat=st.mean(p[1] for l in L for p in l)
    if 'PROJCS' not in prj and abs(lat)<90:
        k=111320;c=math.cos(math.radians(lat));L=[[(x*k*c,y*k) for x,y in l] for l in L]
    mm=meta.get(d.lower().replace(' ','').replace('_','')[:7],{})
    H0=hull([p for l in L for p in l]);A0=abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(H0,H0[1:]+H0[:1])))/2
    ha=float(mm['Area']) if mm.get('Area') else 40
    k=math.sqrt(ha*1e4/A0);L=[[(x*k,y*k) for x,y in l] for l in L]
    S=lambda p:(round(p[0]),round(p[1]))
    # endpoints snapped by clustering 1.5 m
    reps=collections.defaultdict(list)
    def snap(p,tol=1.5):
        c=(int(p[0]//tol),int(p[1]//tol))
        for i in(-1,0,1):
            for j in(-1,0,1):
                for q in reps[(c[0]+i,c[1]+j)]:
                    if D(p,q)<=tol:return q
        reps[c].append(p);return p
    L=[[snap(p) for p in l] for l in L]
    cnt=collections.Counter(p for l in L for p in set(l))
    E=set()
    for l in L:
        for a,b in zip(l,l[1:]):
            if a!=b:E.add((min(a,b),max(a,b)))
    # T-touch: node lying on interior of segment -> split
    nodes={p for e in E for p in e}
    E2=set()
    for a,b in E:
        w=D(a,b);on=[]
        for p in nodes:
            if p in(a,b):continue
            t=((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/w/w
            if 0<t<1 and D(p,(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])))<1.0:on.append((t,p))
        ch=[a]+[p for _,p in sorted(on)]+[b]
        for u,v in zip(ch,ch[1:]):E2.add((min(u,v),max(u,v)))
    adj=collections.defaultdict(set)
    for a,b in E2:adj[a].add(b);adj[b].add(a)
    # largest component
    seen=set();best=[]
    for s in adj:
        if s in seen:continue
        q=[s];seen.add(s);c=[s]
        while q:
            u=q.pop()
            for v in adj[u]:
                if v not in seen:seen.add(v);q.append(v);c.append(v)
        if len(c)>len(best):best=c
    frac=len(best)/len(adj);K=set(best)
    J=[n for n in K if len(adj[n])!=2]
    if len(J)<10:print('few',d,len(J));continue
    g=collections.defaultdict(list);ed=[]
    for j in J:
        for v in adj[j]:
            ch=[j,v]
            while len(adj[ch[-1]])==2:
                x=[w for w in adj[ch[-1]] if w!=ch[-2]]
                ch.append(x[0])
            ln=sum(D(a,b) for a,b in zip(ch,ch[1:]))
            g[j].append((ch[-1],ln,ch))
            if ch[-1]!=j and (j<ch[-1]): ed.append((ln,D(j,ch[-1]),ch))
    deg=collections.Counter(len(adj[j]) for j in J);n=len(J);nj=n-deg[1]
    H=hull(best);A=abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(H,H[1:]+H[:1])))/2;P=sum(D(a,b) for a,b in zip(H,H[1:]+H[:1]))
    # min-area rect aspect
    ar=None
    for a,b in zip(H,H[1:]+H[:1]):
        w=D(a,b);ux,uy=(b[0]-a[0])/w,(b[1]-a[1])/w
        s=[p[0]*ux+p[1]*uy for p in H];t=[-p[0]*uy+p[1]*ux for p in H]
        x,y=max(s)-min(s),max(t)-min(t)
        if ar is None or x*y<ar[0]:ar=(x*y,max(x,y)/min(x,y))
    R=math.sqrt(A/math.pi)
    AD={j:dij(g,j) for j in J}
    rat=[];rat3=[];ss=[]
    for i,a in enumerate(J):
        for b in J[i+1:]:
            if b in AD[a]:
                c=D(a,b)
                ss.append(c/AD[a][b])
                if c>=0.5*R:rat.append(AD[a][b]/c)
    ctr=min(J,key=lambda j:sum(AD[j].values()))
    R=math.sqrt(A/math.pi)
    hn=[j for j in J if min(abs((b[0]-a[0])*(j[1]-a[1])-(b[1]-a[1])*(j[0]-a[0]))/D(a,b) for a,b in zip(H,H[1:]+H[:1]))<0.1*R and D(j,ctr)>=0.5*R]
    rad=[AD[ctr][j]/D(ctr,j) for j in hn]
    def dpath(j):
        # reconstruct
        o=[j];cur=j
        while cur!=ctr:
            c=min(g[cur],key=lambda e:AD[ctr][e[0]]+e[1]);o+=c[2][1:];cur=c[0]
        return o
    dev=[];trn=[];big=[]
    for j in hn:
        q=dpath(j);w=D(j,ctr)
        dev.append(max(abs((ctr[0]-j[0])*(p[1]-j[1])-(ctr[1]-j[1])*(p[0]-j[0]))/w for p in q)/w)
        t=[abs((math.degrees(math.atan2(c[1]-b[1],c[0]-b[0])-math.atan2(b[1]-a[1],b[0]-a[0]))+180)%360-180) for a,b,c in zip(q,q[1:],q[2:])]
        trn.append(sum(t));big.append(sum(x>=45 for x in t))
    Q=lambda v,f:sorted(v)[int(f*(len(v)-1)+.5)]
    P=sum(D(a,b) for a,b in zip(H,H[1:]+H[:1]))
    
    Z=[(a[0]*b[1]-b[0]*a[1],a,b) for a,b in zip([(p[0]-H[0][0],p[1]-H[0][1]) for p in H],[(p[0]-H[0][0],p[1]-H[0][1]) for p in H[1:]+H[:1]])]
    zz=sum(z for z,_,_ in Z);cx=H[0][0]+sum(z*(a[0]+b[0]) for z,a,b in Z)/3/zz;cy=H[0][1]+sum(z*(a[1]+b[1]) for z,a,b in Z)/3/zz
    hb=[0]*36
    for l,c,ch in ed:
        a=math.degrees(math.atan2(ch[-1][0]-ch[0][0],ch[-1][1]-ch[0][1]))
        for z in(a,a+180):hb[int(((z+5)%360)//10)]+=1
    T=sum(hb);Ho=-sum(x/T*math.log(x/T) for x in hb if x);phi=1-((Ho-1.386294)/(math.log(36)-1.386294))**2
    turn=[]
    for l,c,ch in ed:
        t=0
        for a,b,c2 in zip(ch,ch[1:],ch[2:]):
            z=math.degrees(math.atan2(c2[1]-b[1],c2[0]-b[0])-math.atan2(b[1]-a[1],b[0]-a[0]));z=abs((z+180)%360-180);t+=z
        turn.append(t)
    # junction angle deviations
    TL=sum(e[0] for e in ed)
    m=meta.get(d.lower().replace(' ','').replace('_','')[:7],{})
    m2=len(ed)
    def dp(q,t=3.0):
        if len(q)<3:return q
        a,b=q[0],q[-1];w=D(a,b)
        f=lambda p:abs((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))/w if w else D(p,a)
        i=max(range(1,len(q)-1),key=lambda i:f(q[i]))
        return dp(q[:i+1],t)[:-1]+dp(q[i:],t) if f(q[i])>t else [a,b]
    # strokes: pair street arms at junctions by smallest deflection <45
    es=[e[2] for e in ed]
    def dirn(q,end):
        q=q if end==0 else q[::-1]
        L_=0
        for i in range(1,len(q)):
            L_+=D(q[i],q[i-1])
            if L_>=15 or i==len(q)-1:return math.atan2(q[i][1]-q[0][1],q[i][0]-q[0][0])
    arms=collections.defaultdict(list)
    for i,q in enumerate(es):arms[q[0]].append((i,0));arms[q[-1]].append((i,1))
    link={}
    for j,a in arms.items():
        c=[]
        for x in range(len(a)):
            for y in range(x):
                if a[x][0]==a[y][0]:continue
                z=math.degrees(dirn(es[a[x][0]],a[x][1])-dirn(es[a[y][0]],a[y][1]));z=abs((z+180)%360-180);c.append((180-z,a[x],a[y]))
        used=set()
        for z,x,y in sorted(c):
            if z<45 and x not in used and y not in used:used|={x,y};link[x]=y;link[y]=x
    done=set();SK=[]
    for i in range(len(es)):
        if i in done:continue
        # walk back to start
        cur=(i,0);vis={i}
        while cur in link and link[cur][0] not in vis:
            n_=link[cur];vis.add(n_[0]);cur=(n_[0],1-n_[1])
        path=[];e=cur;vis=set()
        while True:
            q=es[e[0]] if e[1]==0 else es[e[0]][::-1]
            path+=q if not path else q[1:];vis.add(e[0]);done.add(e[0])
            o=(e[0],1-e[1])
            if o not in link or link[o][0] in vis or link[o][0] in done:break
            e=link[o]
        SK.append(path)
    SI=[];TU=[];SW=[];BI=[]
    for q in sorted(SK,key=lambda q:-sum(D(a,b) for a,b in zip(q,q[1:]))):
        l=sum(D(a,b) for a,b in zip(q,q[1:]));w=D(q[0],q[-1])
        if l<R*.8 or w<l*.3:continue
        z=dp(q);t=[abs((math.degrees(math.atan2(c[1]-b[1],c[0]-b[0])-math.atan2(b[1]-a[1],b[0]-a[0]))+180)%360-180) for a,b,c in zip(z,z[1:],z[2:])]
        SI.append(l/w);TU.append(sum(t)/l*100);BI.append(sum(x>=15 for x in t));SW.append(max(abs((q[-1][0]-q[0][0])*(p[1]-q[0][1])-(q[-1][1]-q[0][1])*(p[0]-q[0][0]))/w for p in q)/w)
    if not SI:SI=TU=SW=BI=[0]
    rows.append(dict(town=d,ns=len(SI),si=st.median(SI),si75=Q(SI,.75),si90=Q(SI,.9),tu=st.median(TU),sw=st.median(SW),sw75=Q(SW,.75),bi=st.median(BI),type=m.get('Type','?'),per=m.get('Street.Period','?'),area=m.get('Area','?'),n=n,frac=frac,hullha=A/1e4,p1=deg[1]/n,p3=deg[3]/n,p4=sum(v for k,v in deg.items() if k>=4)/n,Tshare=deg[3]/nj,k=2*m2/n,mesh=(m2-n+1)/(2*n-5),circ=TL/sum(e[1] for e in ed),strt=st.mean(ss),det=st.median(rat) if rat else 0,detp90=sorted(rat)[int(.9*len(rat))] if rat else 0,rad=st.median(rad) if rad else 0,radmax=max(rad) if rad else 0,phi=phi,Ho=Ho,turn100=sum(turn)/TL*100,medlen=st.median(e[0] for e in ed),comp=4*math.pi*A/P/P,asp=ar[1],reg=m.get('Region','?'),nr=len(rad),radq1=Q(rad,.25),radq3=Q(rad,.75),dev=st.median(dev),trn=st.median(trn),big=st.median(big),off=D(ctr,(cx,cy))/R))

eu={'Europe'};med_ex={'Kerkenes_Dag'}
def grp(n,f):
    R=[r for r in rows if f(r)]
    print('\n##',n,len(R),sorted(r['town'] for r in R))
    for k in ['ns','si','si75','si90','tu','sw','sw75','bi','p1','p3','p4','Tshare','k','mesh','circ','strt','det','detp90','rad','radq1','radq3','radmax','dev','trn','big','phi','Ho','medlen','comp','asp','off','n','nr']:
        v=[r[k] for r in R];print(k,' med %.3f q1 %.3f q3 %.3f min %.3f max %.3f'%(st.median(v),Q(v,.25),Q(v,.75),min(v),max(v)))
print({r['town']:(r['reg'],r['type'],r['per'],r['area']) for r in rows})
import re
grown=lambda r:r['reg']=='Europe' and r['type'] in('organic','hybrid') and r['town'] not in('Birmingham','Beaumaris','Rhodes')
grp('grown/hybrid Europe walled',grown)
grp('organic only',lambda r:grown(r) and r['type']=='organic')
grp('planted medieval orth',lambda r:r['per']=='Medieval' and r['type']=='orthogonal' or r['town']=='Beaumaris')
grp('Roman orth',lambda r:r['per']=='Roman' and r['type']=='orthogonal')
grp('all',lambda r:True)
for r in rows:
    if grown(r):print(r['town'],r['type'],r['per'],r['n'],*['%s=%.2f'%(k,r[k]) for k in ('ns','si','si75','si90','tu','sw','bi','p1','Tshare','mesh','circ','strt','det','rad','radq1','radmax','dev','trn','phi','comp','asp','off')])
