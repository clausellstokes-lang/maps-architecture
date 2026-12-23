#!/usr/bin/env python3
"""forms.py [towns...] : the alley forms A and B against the plain step 3/4 (the ruled repair counted in). Landing: each spine's first chord against the crossed way's chord at the shared vertex."""
import json,sys,os,math,collections,statistics as st
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); T=sys.argv[1:] or ['integrated-1','integrated-2','integrated-3','integrated-4','fusion-1','fusion-2','fusion-3','river-1','relief-3000-1']; sys.argv=sys.argv[:1]
from detail import area,ln,q
from court import box
W='/home/user/maps-scratch'; D={'plain':W+'/towns/ship','A':W+'/form/A','B':W+'/form/B','H':W+'/form/H'}
D={k:v for k,v in D.items() if all(os.path.exists(f'{v}/{t}.json') for t in T)}; TG={'modest':(.296,.148),'comfortable':None,'prosperous':(.146,.049)}
def inside(x,y,r):
    c=False
    for a,b in zip(r,r[1:]+r[:1]):
        if (a['y']>y)!=(b['y']>y) and x<(b['x']-a['x'])*(y-a['y'])/(b['y']-a['y'])+a['x']: c=not c
    return c
def one(p):
    ship='/ship/' in p
    j=json.load(open(p))
    if 'failed' in j or j.get('noInfill') or not j['record']['faces']['blocks']: return None
    r=j['record']; B=j['doc']['blocks']; w=collections.Counter(); why=collections.Counter(); cls=collections.Counter()
    for d in j['report']['districts']:
        w.update(d['warnings']); [why.update([u.get('why')]) for u in d['rungs'] if u['rung']=='deep' and u['outcome']!='cut']; cls.update(l['cls'] for l in d['laneLengths'])
    V=collections.defaultdict(list)
    for y in j['doc']['ways']:
        for i,p in enumerate(y['line']): V[(p['x'],p['y'])].append((y['id'],i,y))
    sp=[]; deg=[]
    kerbs=[(b,[(p['x'],p['y']) for p in b['ring']]) for b in B if b['interior'] in('back_lane','through_alley')]
    ids=set(j['laneIds'])
    Y=[(y,(y['line'][0]['x']+y['line'][-1]['x'])/2,(y['line'][0]['y']+y['line'][-1]['y'])/2) for y in j['doc']['ways'] if y['id'].split('#')[0] in ids and len(y['line'])>1]
    for k,P in kerbs: # the block's own spine: the lane whose middle lies inside its outer kerb, nearest the box's centre
        X0,X1,Y0,Y1=min(p[0] for p in P),max(p[0] for p in P),min(p[1] for p in P),max(p[1] for p in P); c=[(math.hypot(mx-(X0+X1)/2,my-(Y0+Y1)/2),i) for i,(y,mx,my) in enumerate(Y) if X0<=mx<=X1 and Y0<=my<=Y1 and inside(mx,my,k['ring'])]
        if not c: continue
        y=Y[min(c)[1]][0]; a,b=y['line'][0],y['line'][-1]; sp.append((k,y))
        for e,n in((a,y['line'][1]),(b,y['line'][-2])):
            for i2,i,z in V[(e['x'],e['y'])]:
                L=z['line']
                if i2!=y['id'] and 0<i<len(L)-1:
                    u=(n['x']-e['x'],n['y']-e['y']); v=(L[i+1]['x']-L[i-1]['x'],L[i+1]['y']-L[i-1]['y']); q0=abs(u[0]*v[0]+u[1]*v[1])/(math.hypot(*u)*math.hypot(*v)); deg.append(math.degrees(math.acos(min(1,q0)))); break
    halves=[]
    for k,y in sp:
        a,b=y['line'][0],y['line'][-1]; P=[(p['x']/100,p['y']/100) for p in k['ring']]; l=math.hypot(b['x']-a['x'],b['y']-a['y']); d=((b['x']-a['x'])/l,(b['y']-a['y'])/l)
        from court import half
        for s in(1,-1):
            x=box(half(P,(a['x']/100,a['y']/100),d,1.25,s)); 
            if x: halves.append(x[1])
    wall=j['doc'].get('wall'); perHa=sum(1 for b in B if len(b['ring'])>2 and b.get('content') not in('square','green','yard') and inside(sum(p['x'] for p in b['ring'])/len(b['ring']),sum(p['y'] for p in b['ring'])/len(b['ring']),wall))/(area(wall)/1e4) if wall else float('nan')
    deep=[b for b in B if b.get('depthClass')=='deep']; ref=w['W_DEEP_SPINE_REFUSED']; court=sum(b['interior']=='court' for b in deep)-(ref if ship else 0)
    band=collections.defaultdict(collections.Counter)
    for b in deep: band[b['band']][b['interior']]+=1
    free=sum(1 for y in j['doc']['ways'] for e in(y['line'][0],y['line'][-1]) if len(V[(e['x'],e['y'])])==1)
    return dict(blocks=len(B),alley=sum(b['interior']=='through_alley' for b in deep),lane=sum(b['interior']=='back_lane' for b in deep),deep=len(deep),court=court,perHa=perHa,laneM=sum(ln(y['line']) for y in j['doc']['ways'] if y['id'].split('#')[0] in ids),j3=r['junction']['nodes']-r['junction']['nodes4'],j4=r['junction']['nodes4'],free=free,refused=ref,why=why,boxc=w['W_FN_BOX_CENTRE'],swap=w['W_FN_SWAPPED'],s8=j['stampsMs']['S8']/1000,bad=r['refusals']['s8']+r['refusals']['s9']+r['hausdorff']['beyond']+r['hausdorff']['driftBeyond']+len(r['bugs']),deg=deg,halves=halves,band=band,p5=r['junction']['p5'],root=r['rootS5'][:6])
if __name__=='__main__':
    R={(t,f):one(f'{D[f]}/{t}.json') for t in T for f in D if os.path.exists(f'{D[f]}/{t}.json')}; T=[t for t in T if all(R.get((t,f)) for f in D)]
    print('| town | form | alleys | back lanes | deep blocks with one | court share | blocks a walled ha | lane km | T | X | S8 or S9 refusals, bugs | S8 s |\n|---|---|---|---|---|---|---|---|---|---|---|---|')
    for t in T:
        for f in D:
            x=R[(t,f)]; print(f"| {t} | {f} | {x['alley']} | {x['lane']} | {(x['alley']+x['lane'])/x['deep']:.3f} | {x['court']/x['deep']:.3f} | {x['perHa']:.2f} | {x['laneM']/1000:.1f} | {x['j3']} | {x['j4']} | {x['bad']} | {x['s8']:.0f} |")
    for f in D:
        X=[R[(t,f)] for t in T]; dg=[v for x in X for v in x['deg']]; h=[v for x in X for v in x['halves']]; S=lambda k:sum(x[k] for x in X); wh=sum((x['why'] for x in X),collections.Counter())
        print(f"\n{f}: alleys {S('alley')}, back lanes {S('lane')} of {S('deep')} deep ({(S('alley')+S('lane'))/S('deep'):.3f}); court {S('court')/S('deep'):.3f}; blocks {S('blocks')}; lane km {S('laneM')/1000:.1f}; T {S('j3')} X {S('j4')} (X share {S('j4')/(S('j3')+S('j4')):.4f}); S8 s {S('s8'):.0f}; through the box centre {S('boxc')}, swapped from a back lane {S('swap')}\n   refused by cause {dict(wh)}\n   landing angle p5/p50 {q(dg,.05):.0f}/{q(dg,.5):.0f}, under 60 deg {sum(d<60 for d in dg)} of {len(dg)}; halves' short side p5/p50/p95 {q(h,.05):.1f}/{q(h,.5):.1f}/{q(h,.95):.1f} m")
        for b in('squalid','poor','modest','comfortable','prosperous','rich'):
            c=sum((x['band'].get(b,collections.Counter()) for x in X),collections.Counter()); n=sum(c.values())
            if n: print(f"   {b}: deep {n}, alley {c['through_alley']/n:.3f}, back lane {c['back_lane']/n:.3f}")
