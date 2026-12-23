import sys,os,glob,csv,math,struct,heapq,collections,statistics as st
from shapely.geometry import LineString,MultiPoint,Point
from shapely.ops import unary_union
from shapely import minimum_rotated_rectangle,set_precision
B=sys.argv[1]
def shp(p):
    b=open(p,'rb').read();o=100;out=[]
    while o<len(b):
        n=struct.unpack('>i',b[o+4:o+8])[0]*2;c=b[o+8:o+8+n];o+=8+n
        if len(c)<44 or struct.unpack('<i',c[:4])[0] not in(3,13,23):continue
        a,nn=struct.unpack('<ii',c[36:44]);parts=list(struct.unpack('<%di'%a,c[44:44+4*a]))+[nn];q=44+4*a
        pts=[struct.unpack('<dd',c[q+16*i:q+16*i+16]) for i in range(nn)]
        out+=[pts[parts[i]:parts[i+1]] for i in range(a)]
    return out
T="Augsburg Barcelona Bologna Bristol Cambridge Carcassone Casale_Monferrato Chester Cologne Copenhagen Cordoba Lubeck Marseille Munich Northampton Nördlingen Oxford Rothenburg Winchester York".split()
P="Aberystwyth Beaumaris Caernarfon Flint Rhuddlan".split()
meta={r['Town']:r for r in csv.DictReader(open(B+'/Locations/locations.csv',encoding='utf-8-sig',errors='replace'))}
R0=[k for k,r in meta.items() if r['Street.Period']=='Roman' and r['Type']=='orthogonal']
norm=lambda s:s.lower().replace(' ','').replace('_','').replace('ö','o')[:7]
dirs={norm(d):d for d in os.listdir(B+'/Data')}
def run(t):
    d=dirs.get(norm(t))
    if not d:return None
    f=[x for x in glob.glob(glob.escape(B+'/Data/'+d)+'/*.shp')]
    if not f:return None
    L=[l for l in shp(f[0]) if len(l)>1]
    lat=st.mean(p[1] for l in L for p in l)
    if abs(lat)<90: c=math.cos(math.radians(lat));L=[[(x*c*111320,y*111320) for x,y in l] for l in L]
    h=MultiPoint([p for l in L for p in l]).convex_hull;R=math.sqrt(h.area/math.pi)
    # unit R=100, grid 0.3 = 0.3% of R
    L=[LineString([(x*100/R,y*100/R) for x,y in l]) for l in L]
    U=set_precision(unary_union([set_precision(l,0.4) for l in L if l.length>0]),0.4)
    U=unary_union(U)
    g=collections.defaultdict(dict)
    for s in getattr(U,'geoms',[U]):
        c=list(s.coords)
        for a,b in zip(c,c[1:]):
            w=math.dist(a,b)
            if w:g[a][b]=w;g[b][a]=w
    seen=set();K=[]
    for s in g:
        if s in seen:continue
        q=[s];seen.add(s)
        for u in q:
            for v in g[u]:
                if v not in seen:seen.add(v);q.append(v)
        if len(q)>len(K):K=q
    K=set(K);J=[n for n in K if len(g[n])!=2]
    def dij(s):
        d={s:0};pr={};h=[(0,s)]
        while h:
            x,u=heapq.heappop(h)
            if x>d[u]:continue
            for v,w in g[u].items():
                if x+w<d.get(v,1e9):d[v]=x+w;pr[v]=u;heapq.heappush(h,(x+w,v))
        return d,pr
    al={j:dij(j) for j in J}
    ctr=min(J,key=lambda j:sum(al[j][0][k] for k in J))
    H=MultiPoint(list(K)).convex_hull;R=math.sqrt(H.area/math.pi);C=H.centroid
    edge=[j for j in J if H.exterior.distance(Point(j))<.1*R and math.dist(j,ctr)>=.5*R]
    d,pr=al[ctr]
    rat=lambda j:d[j]/math.dist(j,ctr)
    # one main route per 60-degree sector : the most direct
    sec={}
    for j in edge:
        k=int((math.degrees(math.atan2(j[1]-ctr[1],j[0]-ctr[0]))%360)//60)
        if k not in sec or rat(j)<rat(sec[k]):sec[k]=j
    def swing(j):
        p=[j]
        while p[-1]!=ctr:p.append(pr[p[-1]])
        w=math.dist(j,ctr);return max(abs((ctr[0]-j[0])*(q[1]-j[1])-(ctr[1]-j[1])*(q[0]-j[0]))/w for q in p)/w
    deg=[len(g[j]) for j in J];nj=sum(x>2 for x in deg)
    r=minimum_rotated_rectangle(H).exterior.coords;a,b=math.dist(r[0],r[1]),math.dist(r[1],r[2])
    v=[rat(j) for j in edge]
    if not v: return None
    return dict(T=sum(x==3 for x in deg)/nj,dead=sum(x==1 for x in deg)/len(J),n=len(J),rad=st.median(v),q1=sorted(v)[len(v)//4],main=st.median(rat(j) for j in sec.values()),mainmax=max(rat(j) for j in sec.values()),swing=st.median(swing(j) for j in sec.values()),round=4*math.pi*H.area/H.length**2,asp=max(a,b)/min(a,b),off=math.dist(ctr,(C.x,C.y))/R)
for nm,G in(('grown',T),('planted',P),('roman',R0)):
    RR=[(t,run(t)) for t in G];X=[(t,r) for t,r in RR if r];print('##',nm,len(X),'missing',[t for t,r in RR if not r])
    if nm!='roman':
        for t,r in X:print(t,' '.join('%s=%.2f'%z for z in r.items()))
    for k in X[0][1]:
        v=sorted(r[k] for _,r in X);n=len(v);print('  ',k,'med %.3f q1 %.3f q3 %.3f min %.3f max %.3f'%(st.median(v),v[round((n-1)*.25)],v[round((n-1)*.75)],v[0],v[-1]))
