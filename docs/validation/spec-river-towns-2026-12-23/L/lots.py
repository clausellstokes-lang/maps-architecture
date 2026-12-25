"""Subject L: lots along the wall. lots.py K.jsonl L.jsonl [-v]"""
import json,sys,math,statistics as st
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
from shapely.validation import make_valid
P=lambda r: make_valid(Polygon([(x/100,y/100) for x,y in r])); L=lambda f:{(d['kind'],d['seed']):d for d in map(json.loads,open(f))}
A,B=L(sys.argv[1]),L(sys.argv[2]); med=lambda v: st.median(v) if v else float('nan'); q=lambda v,p: sorted(v)[min(len(v)-1,int(p*len(v)))]
R=[]; same=none=0; inside=0; far=[]; split=[]; allp=[]; lanes=[]; bad=[]; small=[]; scr=0
for k in B:
    a,b=A[k],B[k]; w=P(b['walls'][-1]['ring']); lo=b.get('lots') or {}
    if b['log'] or b.get('thrown'): bad.append((k,b['log'] or b['thrown'])); continue
    n=len(b['stages']); ln=lambda d:[w1['pts'] for w1 in d['ways'] if (w1['stage'] or 1)<n]
    inside+=a['walls']==b['walls'] and ln(a)==ln(b)
    if lo.get('none') or not lo.get('patches'):
        none+=1; same+= (a['net']==b['net'] and a['stages'][-1]['outline']==b['stages'][-1]['outline'] and [x for x in a['six']['dis']]==[x for x in b['six']['dis']]); continue
    W=w.exterior.length; pa=lo['patches']; ha=[p['nodes']*b['stages'][-1]['selHa']/1 if 0 else p['nodes']*0.05413 for p in pa]; allp+=[(p['to']-p['from'])/100 for p in pa]; out=b['kk']['ask'][-1]
    out_a=P(a['stages'][-1]['outline']).difference(w); out_b=P(b['stages'][-1]['outline']).difference(w); face=w.buffer(40).exterior
    cov=lambda o: face.intersection(o.buffer(1)).length/face.length
    fa=max(g['far'] for g in a['kk']['gates']); C=[tuple(x/100 for x in g['at']) for g in b['kk']['gates']]; ta=max(max(math.dist(p,c) for c in [min(C,key=lambda c:math.dist(p,c))]) for g in getattr(out_a,'geoms',[out_a]) for p in g.exterior.coords); tb=max(math.dist(p,min(C,key=lambda c:math.dist(p,c))) for g in getattr(out_b,'geoms',[out_b]) for p in g.exterior.coords)
    far.append(tb-ta); lanes+=[(sum(math.dist((u['x'],u['y']),(v['x'],v['y'])) for u,v in zip(x['points'],x['points'][1:]))/100,x['bareCm']/100) for x in lo['lanes']]
    small+=[x['ha'] for x in b['six']['g']['d'] if not x['inn'] and x['ha']<1]
    R.append((sum(ha)/out,len(pa),sum(ha),cov(out_a),cov(out_b),k,lo.get('refused'),lo.get('dropped')))
print('towns',len(B),'refused',bad,'| no patch',none,'of them K to the byte',same,'| walls, gates, older roads as in K',inside)
if R:
    f=lambda i:f"{med([r[i] for r in R]):.2f} ({min(r[i] for r in R):.2f}-{max(r[i] for r in R):.2f})"
    print('with patches',len(R),'| part of the land outside',f(0),'| patches',f(1),'ha',f(2),'| patch length m',round(med(allp)),(round(min(allp)),round(max(allp))),'| share of the wall with houses before it: K',f(3),'now',f(4)); print('lanes',len(lanes),'length m',round(med([x for x,_ in lanes])),round(max(x for x,_ in lanes)),'bare of houses',round(med([x for _,x in lanes])),round(max(x for _,x in lanes)),'refused',[r[6] for r in R if r[6]],'| farthest house from its gate, change m',round(med(far)),(round(min(far)),round(max(far))),'| quarters outside under 1 ha',len(small),'least',round(min(small),2) if small else '-')
    print('dropped',[ (r[5],r[7]) for r in R if r[7]])
if '-v' in sys.argv:
    for r in sorted(R): print('  ',r[5],'part',round(r[0],3),'patches',r[1],'ha',round(r[2],2),'wall with houses',round(r[3],2),'->',round(r[4],2))
