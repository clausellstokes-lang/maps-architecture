"""pstat.py fingers.jsonl rows.jsonl clusters.jsonl : subject P's figures"""
import json,sys,statistics as st,math
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
from shapely.validation import make_valid
P=lambda r: make_valid(Polygon([(p[0]/100,p[1]/100) if not isinstance(p,dict) else (p['x']/100,p['y']/100) for p in r]))
L=lambda f:{(d['kind'],d['seed']):d for d in map(json.loads,open(f))}
F=[L(f) for f in sys.argv[1:4]]; med=st.median; R=[]
def near(d,classes=('primary','through')):
    w=P(d['walls'][-1]['ring']); o=unary_union([P(q) for q in [d['stages'][-1]['outline']]+(d['stages'][-1].get('loose') or [])]).difference(w); ln=[LineString([(p[0]/100,p[1]/100) for p in x['pts']]) for x in d['ways'] if len(x['pts'])>1]
    return o,o.intersection(unary_union([l.buffer(100) for l in ln]))
bad=[]; same=[0]*5; miss=0
for k in F[2]:
    a,b,c=[f[k] for f in F]
    if c['log'] or c.get('thrown'): bad.append((k,c['log'])); continue
    q=c['clusters']; row=[]
    for d in (a,b,c):
        o,n=near(d); C=[tuple(x/100 for x in g['at']) for g in d['kk']['gates']]; far=max(min(math.dist(p,z) for z in C) for g in getattr(o,'geoms',[o]) if g.geom_type=='Polygon' for p in g.exterior.coords); row+=[n.area/o.area,o.area/1e4,far]
    lots=(c['lots'] or {}).get('patches') or []; la=sum(p['nodes'] for p in lots)*c['lots']['cell']/1e8 if lots else 0
    R.append(dict(k=k,near=(row[0],row[3],row[6]),ha=(row[1],row[4],row[7]),far=(row[2],row[5],row[8]),n=len(q['list']),cl=q['areaHa']/q['askHa'],both=(q['areaHa']+la)/q['askHa'],sizes=[x['areaCm2']/1e8 for x in q['list']],lanes=sum(x['kind'] in('gate','wedge') for x in q['list']),cross=q.get('crossed'),rings=q.get('union')))
    f=lambda d:([P(w['ring']).area for w in d['walls']],[w['main'] for w in d['walls']],[g.get('w',0)>0 for g in d['kk']['gates']],sum(x['inn'] for x in d['six']['g']['d']))
    x,y=f(b),f(c); same[0]+=all(abs(u-v)<20 for u,v in zip(x[0],y[0])); same[1]+=x[1]==y[1]; same[2]+=x[2]==y[2]; same[3]+=x[3]==y[3]
f=lambda v,n=2:f"{med(v):.{n}f} ({min(v):.{n}f}-{max(v):.{n}f})"
print('towns',len(F[2]),'refused',bad,'| walls, gates, bare gates, districts inside as with rows',same[:4])
for i,n in enumerate(('fingers','rows','clusters')): print(n,'within 100 m of a main road',f([r['near'][i] for r in R]),'| land outside ha',f([r['ha'][i] for r in R],0),'| farthest from its gate m',f([r['far'][i] for r in R],0))
print('clusters a town',f([r['n'] for r in R],0),'part of the land outside',f([r['cl'] for r in R]),'with rows',f([r['both'] for r in R]),'size ha',f([x for r in R for x in r['sizes']]),'on lanes',sum(r['lanes'] for r in R),'of',sum(r['n'] for r in R),'crossed',sum(r['cross'] or 0 for r in R),'rings',[r['k'] for r in R if r['rings']!=r['n']])
