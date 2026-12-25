"""streets outside the stage's land: metres of net beyond outline and rings by more than 5 m, lanes' own access aside"""
import json,sys
from shapely.geometry import Polygon,LineString
from shapely.ops import unary_union
from shapely.validation import make_valid
P=lambda r: make_valid(Polygon([(p[0]/100,p[1]/100) for p in r]))
for f in sys.argv[1:]:
    bad=[]
    for l in open(f):
        d=json.loads(l)
        if not d.get('stages') or not d.get('walls') or d.get('thrown'): bad.append((d['kind'],d['seed'],'NO MAP',str(d['log'] or d['thrown'])[:90])); continue
        s=d['stages'][-1]
        if d['log'] or not isinstance(s['outline'],list): continue
        a=unary_union([P(r) for r in [s['outline']]+(s.get('loose') or [])]+[P(d['walls'][-1]['ring'])]).buffer(5); la=[LineString([(p['x']/100,p['y']/100) for p in q]) for c in (d.get('clusters') or {}).get('list',[]) for q in c['lanes']]; 
        if la: a=a.union(unary_union([x.buffer(6) for x in la]))
        m=sum(LineString([(p[0]/100,p[1]/100) for p in w['pts']]).difference(a).length for w in d['net'] if w['c'] not in('primary','through') and len(w['pts'])>1)
        if m>20: bad.append((d['kind'],d['seed'],round(m)))
    print(f,'streets astray (m)',bad)
