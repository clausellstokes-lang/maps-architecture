#!/usr/bin/env python3
"""tcsweep.py [towns ...] : the steps with the TOWN's own bands; today's code (default cuts, today's tables) beside them. Built blocks inside the outermost wall; court share under the ruled repair (a refused spine is rear plots)."""
import json,sys,os,collections
from multiprocessing import Pool
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); A=sys.argv[1:]; sys.argv=sys.argv[:1]
from detail import rect,area,q,ln
W='/home/user/maps-scratch'; ST=[('shipped',W+'/towns/today'),('0',W+'/tc/0'),('1/2',W+'/tc/50'),('2/3',W+'/tc/67'),('3/4',W+'/tc/75'),('1',W+'/tc/100')]
CITY=['integrated-1','integrated-2','integrated-3','integrated-4','river-1','relief-3000-1']; SMALL=['integrated-1-test','integrated-2-test','integrated-3-test']; B=['squalid','poor','modest','comfortable','prosperous','rich']
def inside(x,y,r):
    c=False
    for a,b in zip(r,r[1:]+r[:1]):
        if (a['y']>y)!=(b['y']>y) and x<(b['x']-a['x'])*(y-a['y'])/(b['y']-a['y'])+a['x']: c=not c
    return c
def one(k):
    s,p,t=k; f=f'{p}/{t}.json'
    if not os.path.exists(f): return k,None
    j=json.load(open(f))
    if 'doc' not in j or not j['doc'].get('wall'): return k,None
    w=j['doc']['wall']; X=[]; by=collections.defaultdict(list); deep=court=0
    for b in j['doc']['blocks']:
        if b.get('depthClass')=='deep': deep+=1; court+=b['interior']=='court'
        if b.get('content') in('square','green','yard') or len(b['ring'])<3: continue
        if not inside(sum(p['x'] for p in b['ring'])/len(b['ring']),sum(p['y'] for p in b['ring'])/len(b['ring']),w): continue
        x=(rect(b['ring'])[0],area(b['ring'])); X.append(x); by[b.get('band')].append(x[0])
    court-=sum(d['warnings'].get('W_DEEP_SPINE_REFUSED',0) for d in j['report']['districts']); ids=set(j['laneIds']); ha=area(w)/1e4; r=j['record']; ds=collections.Counter({b['district']:b.get('band') for b in j['doc']['blocks'] if b.get('district')}.values())
    return k,dict(n=len(X),d=[q([x[0] for x in X],p) for p in(.1,.5,.9)],a=q([x[1] for x in X],.5),ha=len(X)/ha,court=court/max(1,deep),x4=r['junction']['share4'],lane=sum(ln(y['line']) for y in j['doc']['ways'] if y['id'].split('#')[0] in ids)/1000,bad=r['refusals']['s8']+r['refusals']['s9'],over=r['hausdorff']['beyond']+r['hausdorff']['driftBeyond'],by={b:(len(v),q(v,.5)) for b,v in by.items()},ds=ds,s5=r['rootS5'][:6])
if __name__=='__main__':
    T=A or CITY+SMALL
    with Pool(2) as p: R=dict(p.map(one,[(s,d,t) for t in T for s,d in ST],2))
    print('| town | step | blocks | depth p10/p50/p90 m | area p50 m2 | blocks a ha (1.83 to 3.48) | court share (0.266 to 0.596) | four arms (0.023 to 0.085) | lane km | refused | S8/S9 over |\n|---|---|---|---|---|---|---|---|---|---|---|')
    for t in T:
        for s,d in ST:
            x=R[(s,d,t)]
            if x: print(f"| {t} | {s} | {x['n']} | {x['d'][0]:.1f} / {x['d'][1]:.1f} / {x['d'][2]:.1f} | {x['a']:.0f} | {x['ha']:.2f} | {x['court']:.3f} | {x['x4']:.3f} | {x['lane']:.1f} | {x['bad']} | {x['over']} |")
    print("\nQuarters by the town's own cuts, and the median block depth (m) by band\n\n| town | quarters | step | "+' | '.join(B)+' |\n|---|---|---|'+'---|'*6)
    for t in T:
        for s,d in ST:
            x=R[(s,d,t)]
            if x: print(f"| {t} | {', '.join(f'{x['ds'][b]} {b}' for b in B if x['ds'][b])} | {s} | "+' | '.join(f"{x['by'][b][1]:.1f} ({x['by'][b][0]})" if b in x['by'] else '–' for b in B)+' |')
