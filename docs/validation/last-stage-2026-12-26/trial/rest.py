"""python3 rest.py <raw>: Q384 (a later wall's edge in water, gates near the bank), Q394 (reach, loose groups), Q302 counter, by town"""
import json,glob,sys,os,math
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
wet=[];far=[];gap=[];q=0;n=0;gn=0;later=0;gg=[]
for f in sorted(glob.glob(sys.argv[1]+'/*.jsonl')):
    d=json.loads(open(f).readlines()[-1]); t=os.path.basename(f)[:-6]
    if 'net' not in d: continue
    n+=1; W=unary_union([Polygon(r).buffer(0) for r in d['water'] if len(r)>2]) if d['water'] else None
    q+=len(d['stages'][-1].get('q302') or [])
    for s in d['stages']:
        if s['walled'] and s['k']>1 and s.get('outline') and W is not None:
            later+=1; L=LineString(s['outline']+[s['outline'][0]]); x=L.intersection(W)
            for g in getattr(x,'geoms',[x]):
                if g.length>0:
                    m=max(Point(p).distance(W.boundary) for p in g.segmentize(200).coords)/100
                    if g.length/100>20 and m<15: wet.append((t,s['k'],round(g.length/100),round(m,1)))
            w=[w for w in d['walls'] if w['stage']==s['k']]
            for x in w:
                for p in x['main']:
                    gn+=1; r=Point(p).distance(W)/100
                    if r<40: gg.append((t,round(r)))
        o=s.get('out')
        if o:
            for r in o['roads']:
                if r['farthestCm']>r['reachCm']+1: far.append((t,r['rank'],round(r['reachCm']/100),round(r['farthestCm']/100)))
    l=d['loose'][-1]
    if l['ribbon'] and l['rings'] and d['stages'][-1].get('outline'):
        P=Polygon(d['stages'][-1]['outline']).buffer(0)
        for r in l['rings']:
            if len(r)>2:
                a=Polygon(r).buffer(0).distance(P)/100
                if 0<a<60: gap.append((t,round(a,1)))
print('towns',n,'q302',q); print('later walls by water',later,'edge in shallow water',len(wet),wet); print('main gates of later walls',gn,'within 40 m of water',gg); print('farthest over reach',len(far),far); print('loose nearer than 60 to the last edge',len(gap),gap)
