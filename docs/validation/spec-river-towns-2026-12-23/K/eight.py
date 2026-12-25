"""S8's blocks on whole towns: eight.py label=file ... Blocks by their kerb. 'uncut': land of a district no block's kerb (grown by 8 m) covers, parts over 2 000 m2."""
import json,sys,statistics as st
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
from shapely.strtree import STRtree
from shapely.validation import make_valid
P=lambda r: make_valid(Polygon([(x/100,y/100) for x,y in r]))
for a in sys.argv[1:]:
    lab,f=a.split('=',1); S=dict(n=0,b=0,big=0,bigha=0,noroad=0,uncut=0,uncutha=0,ref=0,min=[],worst=(0,''))
    for l in open(f):
        d=json.loads(l); S['n']+=1; nm=f"{d['kind']} {d['seed']}"; s8=d.get('s8')
        if d.get('log') or d.get('thrown'): print('  REFUSED',lab,nm,(d.get('log') or [d['thrown']])[0][:200])
        if not s8: continue
        S['ref']+=len(s8['refused']); B=[P(b['kerb']) for b in s8['blocks'] if len(b['kerb'])>2]; hw={}
        for b in s8['blocks']: hw[b['how']]=hw.get(b['how'],0)+1
        W=[LineString([(x/100,y/100) for x,y in w['pts']]) for w in d['net']+[dict(pts=p) for p in s8.get('lanes',[])] if len(w['pts'])>1]; T=STRtree(W); walls=[P(w['ring']) for w in d['walls']]
        big=[b for b in B if b.area>7000]; no=[b for b in B if T.query_nearest(b,return_distance=True)[1].min()>15]
        D=[(x,unary_union([P(r) for r in x['rings'] if len(r)>2])) for x in d['six']['dis']]; cov=unary_union([b.buffer(8) for b in B]); un=[]
        for x,p in D:
            h=p.difference(cov).buffer(-4)
            for q in getattr(h,'geoms',[h]):
                if q.area>1500: 
                    c=q.representative_point(); where='ribbon' if not walls[-1].contains(c) else 'beside a wall' if min(w.exterior.distance(q) for w in walls)<30 else 'old core' if walls[0].contains(c) and len(walls)>1 else 'inside'
                    un.append((round(q.area),where,(round(c.x),round(c.y))))
        m=max((b.area for b in B),default=0); S['b']+=len(B); S['big']+=len(big); S['bigha']+=sum(b.area for b in big)/1e4; S['noroad']+=len(no); S['uncut']+=len(un); S['uncutha']+=sum(u[0] for u in un)/1e4; S['min'].append(sum(d['ms'].values())/6e4); S['worst']=max(S['worst'],(round(m),nm))
        print(f"  {lab} {nm}: districts {len(D)} refused {[(r['code'],r['detail'][:90]) for r in s8['refused']]} | blocks {len(B)} {hw} med {st.median(b.area for b in B):.0f} m2 | over 7000: {len(big)}, {sum(b.area for b in big)/1e4:.1f} ha, largest {m:.0f} | no road within 15 m {len(no)} | uncut {len(un)}: {sorted(un,reverse=True)[:4]} | residue {sum(x['res'] for x in s8['dis'])/1e8:.2f} ha built {sum(x['built'] for x in s8['dis'])/1e8:.0f} ha | S8 {d['ms'].get('S8',0)/6e4:.1f} min")
    print(lab,{k:(round(v,1) if isinstance(v,float) else v) for k,v in S.items() if k!='min'},'minutes a town',round(st.median(S['min']),1) if S['min'] else '-')
