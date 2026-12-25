import json,sys,glob
from shapely.geometry import LineString,Point,Polygon,MultiLineString
from shapely.ops import unary_union
for f in sorted(sum([glob.glob(a+'/*.json') for a in sys.argv[1:]],[])):
    d=json.load(open(f)); st=d['stages']; K=st[-1]; rb=K.get('ribbon')
    if d['bugs']: print(d['spec'],'BUGS',d['bugs'])
    if not K.get('outline'): print(d['spec'],'FOLDED'); continue
    W=Polygon([s['wall'] for s in st if s.get('wall')][-1]).buffer(0); E=Polygon(K['outline']).buffer(0)
    land=E.difference(W.buffer(1500)); wat=unary_union([Polygon(w).buffer(0) for w in d['water']]) if d['water'] else Polygon()
    land=land.difference(wat)
    main=[LineString(w['pts']) for w in d['ways'] if w['c'] in('primary','through') and len(w['pts'])>1 and w['s']<K['k']]
    near=land.intersection(unary_union(main).buffer(10000)).area/max(1,land.area)
    print(d['spec'],'walls',sum(1 for s in st if s.get('wall')),'out ha',round(K['addedHa'],1),'capped',K['capped'],'| r',rb and round(rb['fall'],3),'ha',[round(x['landHa'],1) for x in rb['roads']] if rb else None,'bare',sum(1 for x in rb['roads'] if x['weight']==0) if rb else None,'big',round(max(x['landHa'] for x in rb['roads'])/K['addedHa'],2) if rb else None,'| near100',round(near,2),'far m',round(max(Point(p).distance(W) for p in K['outline'])/100),'| n',K['count']['n'],'c',K['c'],'short',K['short'],'uns',[u['why'] for u in K['unserved']],'new',len(K['roads']),sum(1 for r in K['roads'] if r['forked']))
    if rb: r=rb['rows']; print('    rows p',round(r['chance'],2),'str',r['stretches'],[(x['stretch'],x['lengthM'],x['depthM'],round(x['landHa'],2)) for x in r['rows']],'drop',[(x['stretch'],x['why']) for x in r['dropped']],'lanes',r['laneM'],'free',r['freeFaceM'],'refused',[s.get('refused') for s in d['streets']][-1:] )
    s6=d['s6']
    if s6: print('    S6 land',round(s6['landHa'],1),'nd',s6['nd'],'districts',s6['districts'],'apart',len(s6.get('apart',[])),'slivers',s6.get('slivers'),'unowned',s6['unowned'],'dropped',s6['seedsDropped'],'scraps',s6['scraps'], 'least ha',sorted(round(sum(Polygon(r).area for r in x['rings'])/1e8,2) for x in d['districts'])[:3])
