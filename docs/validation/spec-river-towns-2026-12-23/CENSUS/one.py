"""One town on the joint trial tree, one JSON line on stdout (exit code 0 also for a refused town: read `refusals`).
usage: one.py --tree <dir of setup.sh> <fixture> <seed> [--ha <walled hectares>] [--frame <hectares>] [--config ribbon|final] [--set K=V,K=V] [--keep <file>]
fixture: flat | river | relief-60 | relief-60c | relief-3000 | relief-3000c (c: coarse river) | hillNNN (a hill of NNN m)
--set adds or replaces trial switches (F/README.md, E/README.md name them); --keep appends the whole record, for the readers and pictures.
Needs python3 with networkx, numpy, shapely; node 24 on the PATH. One town: 10 to 60 s on one core, about 600 MB. s3_ms means something only with a core to itself."""
import argparse,json,math,os,subprocess,sys,tempfile
H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H,os.path.join(H,'../../wall-shape-2026-12-23')]
F='NOPULL=1,KEYED=2,BWIDE=1,BGAP=50,WSHARE=150,COURSE=1,RADIAL=1,FORK=87,MEET=1,TREAL=1,WIDE=1,LANDF=2,LANDS=100,LANDG=30,ASIDE=300,SECTOR=1,GGAP=150,APART=300,KEEP=250,RINGS=1'
CONFIG={'final':F,'ribbon':F+',RIBBON=1,ROFF=0'}
a=argparse.ArgumentParser(); a.add_argument('--tree',required=True); a.add_argument('fixture'); a.add_argument('seed',type=int); a.add_argument('--ha'); a.add_argument('--frame'); a.add_argument('--config',default='ribbon',choices=CONFIG); a.add_argument('--set',default=''); a.add_argument('--keep'); o=a.parse_args()
sw=dict(kv.split('=') for kv in CONFIG[o.config].split(',')); sw.update(kv.split('=') for kv in o.set.split(',') if kv)
if o.ha: sw['HA']=o.ha
if o.frame: sw['FRAME']=o.frame
with tempfile.TemporaryDirectory() as t:
    f=os.path.join(t,'o.jsonl')
    p=subprocess.run(['node','--conditions=plat-source','--import','tsx','fr/town.mts',o.fixture,str(o.seed),'150',f,','.join(f'{k}={v}' for k,v in sw.items())],cwd=os.path.join(o.tree,'plat/bench'),capture_output=True,text=True)
    line=open(f).read().strip() if os.path.exists(f) else ''
out=dict(fixture=o.fixture,seed=o.seed,ha=o.ha,frame=o.frame,config=o.config,set=o.set)
if not line: out['refusals']=['no record: '+(p.stderr or p.stdout)[-300:]]; print(json.dumps(out)); sys.exit(1)
if o.keep: open(o.keep,'a').write(line+'\n')
d=json.loads(line); out['refusals']=list(d.get('log') or [])+([d['thrown']] if d.get('thrown') else [])
out['s3_ms']=d['ms'].get('S3'); out['s5_ms']=d['ms'].get('S5')
if d.get('walls'):
    from measure import measure,wrap,area
    from bisect import bisect_right
    out['fallbacks']=[c.get('why') or c.get('refused') for c in d.get('clog') or [] if c.get('why') or c.get('refused')]
    hd=lambda p,q: math.degrees(math.atan2(q[1]-p[1],q[0]-p[0])); W=[]
    for w in d['walls']:
        r=[(x/100,y/100) for x,y in w['ring']]; r=r if area(r)>0 else r[::-1]; n=len(r); cum=[0]
        for i in range(n): cum.append(cum[-1]+math.dist(r[i],r[(i+1)%n]))
        def at(s):
            u=s%cum[-1]; i=min(n-1,bisect_right(cum,u)-1); l=cum[i+1]-cum[i]; k=(u-cum[i])/l if l else 0; A,B=r[i],r[(i+1)%n]; return (A[0]+k*(B[0]-A[0]),A[1]+k*(B[1]-A[1]))
        G=[(x/100,y/100) for x,y in w['main']]; T=[]
        for g in G:
            i=min(range(n),key=lambda i:math.dist(r[i],g)); T.append(wrap(hd(r[i],at(cum[i]+70))-hd(at(cum[i]-70),r[i])))
        W.append(dict(stage=w['stage'],gates=len(G),land_ha=round(area(r)/1e4,1),streets_off_gate=w['off'],gates_outward_over_10=sum(t>10 for t in T),worst_gate=round(max(T),1) if T else None,corners_over_60=measure(r,G)['o60'],nearest_gates_m=round(min((math.dist(p,q) for i,p in enumerate(G) for q in G[:i]),default=0))))
    out['walls']=W
    if len(d['walls'])>1:
        from shapely.geometry import Polygon,LineString
        P=[Polygon([(x/100,y/100) for x,y in w['ring']]).buffer(0) for w in d['walls'][-2:]]; e=P[0].exterior; v=sorted(P[1].exterior.distance(e.interpolate(s)) for s in range(0,int(e.length),10)); out['gap_between_walls_m']=dict(least=round(v[0]),middle=round(v[len(v)//2]),most=round(v[-1]))
    for k in('streets_off_gate','gates_outward_over_10','corners_over_60'): out[k]=sum(w[k] for w in W)
R=[]
for w in d.get('ways') or []:
    q=[(x/100,y/100) for x,y in w['pts']]
    if len(q)>1 and math.dist(q[0],q[-1])>50: R.append((round(sum(map(math.dist,q,q[1:]))/math.dist(q[0],q[-1]),3),w['stage'] or 1,w['id']))
if R: m=max(R); out['worst_road']=dict(detour=m[0],stage=m[1],way=m[2]); out['roads_over_1_6']=sum(x[0]>1.6 for x in R)
if d.get('stages') and not out['refusals']:
    import seven; s=seven.run(d); out.update({k:round(float(s[k]),3) for k in s})
if d.get('walls'):
    # metres of main road within 7.5 degrees of the lattice's three axes, and all of it: pool them over towns (even spread 0.25)
    import numpy as np
    from shapely.geometry import Polygon,Point
    T=Polygon([(x/100,y/100) for x,y in d['walls'][-1]['ring']]).buffer(0); c=[0,0,0,0]
    for w in d['ways']:
        if len(w['pts'])<2: continue
        p=np.array(w['pts'],float)/100; L=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(p,axis=0).T))])
        for u in np.arange(0,L[-1]-110,10):
            q=[np.array([np.interp(v,L,p[:,0]),np.interp(v,L,p[:,1])]) for v in(u,u+110)]; h=math.degrees(math.atan2(*(q[1]-q[0])[::-1]))%60; k=0 if T.contains(Point(*(q[0]+q[1])/2)) else 2; c[k]+=10*(min(h,60-h)<=7.5); c[k+1]+=10
    out['near_axis_m']=dict(main=c[:2],country=c[2:])
print(json.dumps(out))
