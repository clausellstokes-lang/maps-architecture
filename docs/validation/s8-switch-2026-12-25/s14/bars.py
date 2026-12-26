"""bars.py <folder a> <folder b> ... [-v] : every figure of the round over the towns each folder holds"""
import json,sys,glob,os,collections,math
from shapely.geometry import Polygon,LineString,Point
from shapely.strtree import STRtree
def poly(r):
    try: p=Polygon(r); return p if p.is_valid else p.buffer(0)
    except Exception: return None
D=[a for a in sys.argv[1:] if a!='-v']; V='-v' in sys.argv
S=[{os.path.basename(f)[:-6] for f in glob.glob(d+'/*.jsonl') if os.path.getsize(f)} for d in D]; names=sorted(set.intersection(*S)); print(len(names),'towns')
def bends(w):
    k=0;m=0
    for i in range(1,len(w)-1):
        a,b,c=w[i-1],w[i],w[i+1]; t=abs(math.atan2((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]),(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])))
        if t>math.radians(3): k+=1
        m=max(m,t)
    return k,m
out=[]
for d in D:
    T=collections.Counter(); per={}; lost=[]; nost=[]
    for n in names:
        t=json.loads(open(f'{d}/{n}.jsonl').readline())
        if not t.get('s8'): print(d,n,'STAGE FAILED',t.get('fail')); T['failed']+=1; continue
        s=t['s8']; T['refused']+=len(s['refused']); last=poly(t['walls'][-1]['ring']) if t['walls'] else None
        dis=[(poly(r),q) for q in t['full']['dis'] for r in q['rings']]; dis=[x for x in dis if x[0] is not None and not x[0].is_empty]; tr=STRtree([p for p,_ in dis]); area=collections.Counter()
        for p,q in dis: area[q['id']]+=p.area/1e4
        ln=[LineString(w) for w in s['lanes'] if len(w)>1]+[LineString(w['pts']) for w in t['full']['allways'] if len(w['pts'])>1]; lt=STRtree(ln)
        tt=bb=0; c0=collections.Counter()
        for b in s['blocks']:
            p=poly(b['kerb']) if len(b['kerb'])>2 else None
            if p is None or p.is_empty: continue
            c=p.representative_point(); a=p.area/1e4; k=next((dis[i][1] for i in tr.query(c) if dis[i][0].contains(c)),None); row=k is not None and last is not None and not last.contains(c) and area[k['id']]<3.5e4
            T['blocks']+=1; T['land']+=a; T['pts']+=len(b['kerb'])
            if a<600: T['u600']+=1
            if a<400: T['u400']+=1
            if a<60: T['u60']+=1
            m=p.minimum_rotated_rectangle; L=0
            if m.geom_type=='Polygon':
                xs=list(m.exterior.coords); L=max(math.dist(xs[0],xs[1]),math.dist(xs[1],xs[2]))/100
            if L>160.05: T['long']+=1; c0['long']+=1
            if L>c0['L']: c0['L']=L
            if row: T['rland']+=a; T['rbig']+=a*(a>7000)
            else: tt+=a; bb+=a*(a>7000)
            if b['how'] in('court','unresolved','work'):
                T['left']+=a; c0['left']+=a
                for q in(2500,5000,10000): T[f'left>{q}']+=a>q
                T['how '+b['how']]+=1
                if a>5000: lost.append((round(a),n,round(c.x/100),round(c.y/100)))
            i=lt.nearest(p); g=ln[i].distance(p)/100
            if g>7.5:
                T['nostreet']+=a>60; nost.append((n,round(c.x/100),round(c.y/100),round(a),round(g),'row' if row else 'town',b['how'],k['id'] if k else None))
        T['tl']+=tt; T['tb']+=bb; per[n]=(100*bb/max(tt,1),c0['L'],c0['left']/max(1,tt),s.get('cpu',0),s.get('ms',0))
        T['Lmax']=max(T['Lmax'],c0['L'])
        for w in s['lanes']:
            if len(w)<2: continue
            T['lanes']+=1; T['m']+=LineString(w).length/100; k,m=bends(w)
            T['straight']+=k==0; T['curved']+=k>=3; T['bend1']+=1<=k<3; T['sharp']+=m>math.radians(45)
        T['dead']+=s.get('dead',0); T['cpu']+=s.get('cpu',0); T['ms']+=s.get('ms',0); T['work']+=sum(x['cut'] for x in s['dis'])
        # ends that touch nothing
    w=sorted(((v[0],k) for k,v in per.items()),reverse=True)
    r=collections.OrderedDict([('over 7000 town %',100*T['tb']/T['tl']),('over 7000 rows %',100*T['rbig']/max(1,T['rland'])),('towns over 5 %',sum(x[0]>5 for x in w)),('worst town',f'{w[0][1]} {w[0][0]:.1f}'),('longest m',T['Lmax']),('longer 160',T['long']),('left whole %',100*T['left']/T['land']),('left ha',T['left']/1e4),('left >2500',T['left>2500']),('left >5000',T['left>5000']),('left >10000',T['left>10000']),('courts',T['how court']),('unres/work',T['how unresolved']+T['how work']),('no street >60m2',T['nostreet']),('blocks',T['blocks']),('lanes',T['lanes']),('lane km',T['m']/1000),('lanes a ha',T['lanes']/(T['land']/1e4)),('under 600',T['u600']),('under 400',T['u400']),('under 60',T['u60']),('straight',T['straight']),('one or two bends',T['bend1']),('curved',T['curved']),('sharp',T['sharp']),('outline points',T['pts']),('blind ends',T['dead']),('S8 cpu s',T['cpu']/1000),('S8 wall s',T['ms']/1000),('districts refused',T['refused']),('stages failed',T['failed']),('work limits hit',T['work'])])
    out.append((r,per,lost,nost))
for k in out[0][0]:
    v=[r[0][k] for r in out]; f=lambda x: f'{x:.2f}' if isinstance(x,float) else str(x)
    ch=''
    if len(v)>1 and not isinstance(v[0],str) and v[0]: ch='  '.join(f'{100*(x/v[0]-1):+.1f}%' for x in v[1:])
    print(f'{k:20s}','  '.join(f'{f(x):>16s}' for x in v),'  ',ch)
if len(out)>1:
    for j in range(1,len(out)):
        q=sorted((out[j][1][n][3]/max(1,out[0][1][n][3]),n) for n in out[0][1] if n in out[j][1]); print('cpu ratio, median',round(q[len(q)//2][0],3),'worst',[(round(a,3),b) for a,b in q[-3:]])
if V:
    for d,o in zip(D,out):
        print(d,'left over 5000:',sorted(o[2],reverse=True)[:40]); print('  no street:',o[3])
