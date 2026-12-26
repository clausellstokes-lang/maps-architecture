import json,sys,math,statistics as st
sys.path.insert(0,'/home/user/maps-scratch/fr')
from shapely.geometry import Polygon,box
from shapely.validation import make_valid
P=lambda r: make_valid(Polygon([(p[0]/100,p[1]/100) for p in r])); f=lambda v,n=0:f"{st.median(v):.{n}f} ({min(v):.{n}f}-{max(v):.{n}f})"
for fn in sys.argv[1:]:
    A={k:[] for k in('land','lack','farthest suburb','border','bare of gates','first','first two','largest ha','streets')}; bad=[]
    for l in open(fn):
        d=json.loads(l)
        if d['log'] or d.get('thrown'): bad.append((d['kind'],d['seed'],str(d['log'] or d['thrown'])[:80])); continue
        s=d['stages'][-1]; w=P(d['walls'][-1]['ring']); o=P(s['outline']).difference(w); g=d['kk']['gates']; G=[(q['at'][0]/100,q['at'][1]/100) for q in g]; ha=sorted([q['ha'] for q in g],reverse=True); al=sum(ha)
        A['land'].append(o.area/1e4); A['lack'].append(s['askHa']-s['landHa']); A['farthest suburb'].append(max(min(math.dist(p,z) for z in G) for q in getattr(o,'geoms',[o]) if q.geom_type=='Polygon' for p in q.exterior.coords)); A['border'].append(2500-max(max(abs(p[0]),abs(p[1])) for q in getattr(o,'geoms',[o]) if q.geom_type=='Polygon' for p in q.exterior.coords))
        A['bare of gates'].append(sum(not q['on'] or q['ha']<.5 for q in g)); A['first'].append(ha[0]/al); A['first two'].append((ha[0]+ha[1])/al); A['largest ha'].append(ha[0]); A['streets'].append(sum(1 for x in d['net'] if x['s']==len(d['stages']) and x['c'] not in('primary','through')))
    print(fn[-9:],len(A['land']),'refused',bad,{k:f(v,2 if 'first' in k else 0) for k,v in A.items()},'gates',st.median([len(json.loads(l)['kk']['gates']) for l in open(fn)]))
