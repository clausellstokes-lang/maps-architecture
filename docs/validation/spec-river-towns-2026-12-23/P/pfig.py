"""pfig.py file... : the parent's table for each share"""
import json,sys,math,statistics as st
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
from shapely.validation import make_valid
P=lambda r: make_valid(Polygon([(p[0]/100,p[1]/100) for p in r])); f=lambda v,n=0:f"{st.median(v):.{n}f} ({min(v):.{n}f}-{max(v):.{n}f})"
for fn in sys.argv[1:]:
    C={k:[] for k in('land','short','suburb','far','near','out','big','streets','s5','s8','cl','rows','inn')}; bad=[]; n=0
    for l in open(fn):
        d=json.loads(l); n+=1
        if d['log'] or d.get('thrown'): bad.append((d['kind'],d['seed'],(d['log'] or [d['thrown']])[0][:90])); continue
        s=d['stages'][-1]; w=P(d['walls'][-1]['ring']); o=P(s['outline']).difference(w); lo=[P(r) for r in s.get('loose') or []]; G=[(g['at'][0]/100,g['at'][1]/100) for g in d['kk']['gates']]
        fr=lambda a:max(min(math.dist(p,z) for z in G) for g in getattr(a,'geoms',[a]) if g.geom_type=='Polygon' for p in g.exterior.coords)
        al=unary_union([o]+lo); roads=unary_union([LineString([(p[0]/100,p[1]/100) for p in x['pts']]) for x in d['ways'] if len(x['pts'])>1])
        q=d.get('clusters') or {}; C['land'].append(al.area/1e4); C['short'].append((q.get('askHa') or s['askHa'])-al.area/1e4); C['suburb'].append(fr(o)); C['far'].append(fr(al)); C['near'].append(al.intersection(roads.buffer(100)).area/al.area)
        D=[x['ha'] for x in d['six']['g']['d'] if not x['inn']]; C['out'].append(len(D)); C['big'].append(max(D)); C['inn'].append(sum(x['inn'] for x in d['six']['g']['d']))
        C['streets'].append(sum(1 for x in d['net'] if x['s']==len(d['stages']) and x['c'] not in('primary','through'))); C['s5'].append(d['ms']['S5']/1e3); C['s8'].append(d['ms'].get('S8',0)/1e3); C['cl'].append(100*(q.get('areaHa') or 0)/al.area*1e4 if q else 0)
        lt=(d.get('lots') or {}); C['rows'].append(100*sum(p['nodes'] for p in lt.get('patches',[]))*lt.get('cell',0)/1e8/(al.area/1e4) if lt else 0)
    print(fn,n,'refused',bad); print('  ',{k:f(v,2 if k=='near' else 1 if k in('s5','s8','cl','rows') else 0) for k,v in C.items()})
