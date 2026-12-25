import json,glob
from shapely.geometry import LineString,Polygon
for f in sorted(glob.glob('s10c/*.json')):
    d=json.load(open(f)); st=d['stages']; K=st[-1]; prev=[s for s in st[:-1] if s.get('outline')][-1]; g=len([s for s in st if s.get('wall')][-1]['gates'])
    main=[LineString(w['pts']) for w in d['ways'] if w['c'] in('primary','through') and len(w['pts'])>1 and w['s']<K['k']]
    def n(r):
        R=LineString(r+[r[0]]); c=[ (0 if (x:=l.intersection(R)).is_empty else len(getattr(x,'geoms',[x]))) for l in main]; return sum(c),sum(1 for q in c if q)
    W=[s['wall'] for s in st if s.get('wall')][-1]
    print(d['spec'],'n',K['count']['n'],'main gates',len([x for x in [s for s in st if s.get('wall')][-1]['gates'] if ':w' not in x]),'leaving',len(K['ribbon']['roads']),'c(edge)',K['c'],'wall crossings/ways',n(W),'edge',n(prev['outline']),'ribbon',n(K['outline']))
