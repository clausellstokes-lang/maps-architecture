#!/usr/bin/env python3
"""townsweep.py [towns...] : the five steps on whole towns: built blocks whose centroid lies inside the outermost wall."""
import json,os,sys,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); A=sys.argv[1:] or ['integrated-4','fusion-3']; sys.argv=sys.argv[:1]
from detail import rect,area,q,ln
W='/home/user/maps-scratch/towns'
def inside(x,y,r):
    c=False
    for a,b in zip(r,r[1:]+r[:1]):
        if (a['y']>y)!=(b['y']>y) and x<(b['x']-a['x'])*(y-a['y'])/(b['y']-a['y'])+a['x']: c=not c
    return c
def mid(r):
    s=x=y=0
    for a,b in zip(r,r[1:]+r[:1]):
        k=a['x']*b['y']-b['x']*a['y']; s+=k; x+=(a['x']+b['x'])*k; y+=(a['y']+b['y'])*k
    return x/3/s,y/3/s
f=lambda v,d=1:' / '.join(f'{q(v,p):.{d}f}' for p in(.1,.5,.9))
B=['squalid','poor','modest','comfortable','prosperous','rich']
for t in A:
    print(f'\n**{t}, CITY, inside the walls**\n\n| step | blocks | depth p10/p50/p90 m | area p10/p50/p90 m2 | length p50 m | blocks a walled ha | lane m a walled ha | four-arm share | S8 refused | S5 root |\n|---|---|---|---|---|---|---|---|---|---|\n| town generator, size 80 (130) | – | 28.9 / 45.5 / 70.3 | not in the files | – | 2.31, 2.03 to 3.16 (2.53, 2.41 to 2.81) | – | – | – | – |')
    band=[]
    for s,d in(('0','today'),('1/4','0.25'),('1/2','0.5'),('3/4','0.75'),('1','cells')):
        p=f'{W}/{d}/{t}.json'
        if not os.path.exists(p): continue
        j=json.load(open(p))
        if 'doc' not in j: print(s,j); continue
        w=j['doc']['wall']; ha=area(w)/1e4; X=[]; by=collections.defaultdict(list)
        for b in j['doc']['blocks']:
            if b.get('content') in('square','green','yard') or not inside(*mid(b['ring']),w): continue
            x=(area(b['ring']),)+rect(b['ring']); X.append(x); by[b.get('band')].append(x)
        L=sum(ln(l['line']) for l in j['doc']['ways'] if l['id'].split('#')[0] in set(j['laneIds']) and inside(l['line'][len(l['line'])//2]['x'],l['line'][len(l['line'])//2]['y'],w)); r=j['record']
        print(f"| {s} | {len(X)} of {len(j['doc']['blocks'])} | {f([x[1] for x in X])} | {f([x[0] for x in X],0)} | {q([x[2] for x in X],.5):.1f} | {len(X)/ha:.2f} | {L/ha:.0f} | {r['junction']['share4']:.3f} | {r['refusals']['s8']} | {r['rootS5'][:8]} |")
        band.append((s,by,len(X)))
    print('\n| band | '+' | '.join(f'step {s}: share of blocks, depth p10/p50/p90' for s,_,_ in band)+' |\n|---|'+'---|'*len(band))
    for b in B:
        if any(by[b] for _,by,_ in band): print(f'| {b} | '+' | '.join(f"{100*len(by[b])/n:.0f} %, {f([x[1] for x in by[b]])}" if by[b] else '–' for _,by,n in band)+' |')
