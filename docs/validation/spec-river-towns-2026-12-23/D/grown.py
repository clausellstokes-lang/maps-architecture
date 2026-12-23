"""How grown a town looks: streets, gates, edges and walls, the land. grown.py label=file[:kindfilter] ...   (figures only, no judgement)
(1) main streets plaza -> gate of the first wall and roads gate -> frame: length/straight, largest offset/straight, turning per 100 m at 10 m steps
(2) gaps between the gates' bearings from the plaza: coefficient of variation; pairs of roads through the plaza within 10 degrees of a straight line
(3) edges (stage outlines) and walls: 4 pi A/P^2 at 25 m steps; CV of the radius over 36 sectors; long/short side; plaza off centre / equal-area radius
(4) the built land: CV of r90 over 36 land sectors (r90 of a sector: 90th percentile of the distance over its land area; no buildings exist at M0)"""
import json,sys,math,statistics as st
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
import numpy as np
def res(p,s,closed=False):
    p=np.array(p+(p[:1] if closed else []),float); d=np.hypot(*np.diff(p,axis=0).T); c=np.concatenate([[0],np.cumsum(d)]); n=max(2,int(round(c[-1]/s)))
    u=np.linspace(0,c[-1],n+1); q=np.stack([np.interp(u,c,p[:,0]),np.interp(u,c,p[:,1])],1); return (q[:-1] if closed else q),c[-1]
def line(p):
    q,L=res(p,10); a,b=q[0],q[-1]; D=math.dist(a,b)
    if D<100: return None
    off=np.abs((q[:,0]-a[0])*(b[1]-a[1])-(q[:,1]-a[1])*(b[0]-a[0]))/D; h=np.unwrap(np.arctan2(*np.diff(q,axis=0).T[::-1])); return L/D,off.max()/D,math.degrees(np.abs(np.diff(h)).sum())/(L/100)
def shape(r,c):
    q,P=res(r,25,True); pg=Polygon(q); pg=pg if pg.is_valid else pg.buffer(0); A=pg.area; P=pg.length; o=Point(c); rad=[]
    for k in range(36):
        t=math.radians(5+10*k); x=LineString([c,(c[0]+9e3*math.sin(t),c[1]+9e3*math.cos(t))]).intersection(pg); rad.append(max((math.dist(c,z) for g in (x.geoms if hasattr(x,'geoms') else [x]) for z in g.coords),default=0))
    b=list(pg.minimum_rotated_rectangle.exterior.coords); s=sorted([math.dist(b[0],b[1]),math.dist(b[1],b[2])]); return 4*math.pi*A/P**2,st.pstdev(rad)/st.mean(rad),s[1]/s[0],o.distance(pg.centroid)/math.sqrt(A/math.pi)
def r90(r,c,wat):
    pg=Polygon(r).buffer(0); 
    if wat is not None: pg=pg.difference(wat)
    x0,y0,x1,y1=pg.bounds; import shapely; X,Y=np.meshgrid(np.arange(x0,x1,12),np.arange(y0,y1,12)); m=shapely.contains_xy(pg,X.ravel(),Y.ravel()); dx=X.ravel()[m]-c[0]; dy=Y.ravel()[m]-c[1]; d=np.hypot(dx,dy); k=(np.degrees(np.arctan2(dx,dy))%360//10).astype(int); v=[np.percentile(d[k==i],90) for i in range(36) if (k==i).sum()>=5]; return np.std(v)/np.mean(v)
G={}; order=[]
for a in sys.argv[1:]:
    lab,f=a.split('=',1)
    for l in open(f):
        d=json.loads(l)
        if not d.get('walls') or not d.get('centre'): continue
        k=(d['kind'],lab); 
        if k not in G: order.append(k); G[k]=dict(n=0,st=[],ro=[],cv=[],th=[],ed=[[],[],[]],wa=[[],[]],r=[])
        g=G[k]; g['n']+=1; m=lambda p:[(x/100,y/100) for x,y in p]; c=(d['centre'][0]/100,d['centre'][1]/100); W=m(d['walls'][0]['ring']); W0=Polygon(W).buffer(0); gates=m(d['walls'][0]['main'])
        prim=[m(w['pts']) for w in d['ways'] if len(w['pts'])>1 and (w['stage'] or 1)<=1]
        import networkx as nx
        N=nx.Graph(); 
        for p in prim:
            for u,v in zip(p,p[1:]): N.add_edge(u,v,weight=math.dist(u,v))
        near=lambda q: min(N.nodes,key=lambda z:math.dist(z,q)); F=[w/100 for w in d['frame'][1]]; hx=max(abs(p[0]) for p in d['frame'])/100; hy=max(abs(p[1]) for p in d['frame'])/100
        rim=[z for z in N.nodes if abs(abs(z[0])-hx)<1.5 or abs(abs(z[1])-hy)<1.5]; core=[z for z in N.nodes if math.dist(z,c)<70]; be=[]
        for q in gates:
            s=near(q); be.append(math.degrees(math.atan2(q[0]-c[0],q[1]-c[1]))%360)
            D,Pth=nx.single_source_dijkstra(N,s); 
            inn=[z for z in core if z in D]; out=[z for z in rim if z in D and not any(W0.contains(Point(t)) and math.dist(t,q)>40 for t in Pth[z][1:-1:4])]
            if inn: v=line(Pth[min(inn,key=D.get)][::-1]); v and g['st'].append(v)
            if out: v=line(Pth[min(out,key=D.get)]); v and g['ro'].append(v)
        be.sort(); gap=[(be[(i+1)%len(be)]-be[i])%360 for i in range(len(be))]; g['cv'].append(st.pstdev(gap)/st.mean(gap)); g['th'].append(sum(abs(abs(x-y)-180)<=10 for i,x in enumerate(be) for y in be[:i]))
        for i,s in enumerate(d['stages'][:3]):
            if s.get('outline'): g['ed'][i].append(shape(m(s['outline']),c))
        for i,w in enumerate(d['walls'][:2]): g['wa'][i].append(shape(m(w['ring']),c))
        wat=unary_union([Polygon(m(w)).buffer(0) for w in d['water']]) if d['water'] else None
        if d['stages'][-1].get('outline'): g['r'].append(r90(m(d['stages'][-1]['outline']),c,wat))
q=lambda v,j,f: '/'.join(f.format(x) for x in np.percentile([a[j] for a in v],[10,50,90])) if v else '-'
print('p10/p50/p90 | towns | street: length:straight, offset:straight, deg per 100 m | road out: the same')
for k in order: g=G[k]; print(*k,'|',g['n'],'|',q(g['st'],0,'{:.2f}'),' ',q(g['st'],1,'{:.2f}'),' ',q(g['st'],2,'{:.0f}'),'|',q(g['ro'],0,'{:.2f}'),' ',q(g['ro'],1,'{:.2f}'),' ',q(g['ro'],2,'{:.0f}'))
print('\nmedians | CV of the gates gaps | towns by pairs straight through the plaza (mean) | CV of r90 over 36 sectors p10/p50/p90')
for k in order: g=G[k]; print(*k,'|',round(st.median(g['cv']),2),'|',round(st.mean(g['th']),1),'|',q([(x,) for x in g['r']],0,'{:.2f}'))
print('\nmedians: roundness 4piA/P2, CV of radius, long:short, plaza off centre')
for k in order:
    g=G[k]; print(*k,'|',' | '.join(n+' '+' '.join(f'{st.median([a[j] for a in v]):.2f}' for j in range(4)) for n,v in(('edge 1',g['ed'][0]),('wall 1',g['wa'][0]),('edge 2',g['ed'][1]),('wall 2',g['wa'][1]),('edge 3',g['ed'][2])) if v))
