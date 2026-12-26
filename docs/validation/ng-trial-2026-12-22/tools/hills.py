#!/usr/bin/env python3
"""hills.py <scratch> : Q278's lines, S8 against S9 on the six hill towns, from fn-town.ts's dumps."""
import json,sys,collections
W=sys.argv[1]; T=['relief-3000-1','relief-3000-2','relief-3000-3','relief-60-1','relief-60-2','relief-60-3']
print("# S8 against S9 on the six hill towns (Q278)\n\nThe bound is 73.5 cm (2 · √2 · the snap distance). One line a block beyond it, from the measuring run's own list; no search for a cause. `none` = S9 has no outline for the block at all.\n")
L=[]; print('| town | blocks today | beyond today | blocks new | beyond new |\n|---|---|---|---|---|')
for n in T:
    row=[]
    for s,p in(('today','towns/today'),('new','rank1')):
        d=json.load(open(f'{W}/{p}/{n}.json')); h=d['record']['hausdorff']; B=d['doc']['blocks']; O={b['id']:b['district'] for b in B}; H=dict(zip([b['id'] for b in B],d['how'])) if len(B)==len(d['how']) else {}
        row+=[h['blocks'],h['beyond']+h['driftBeyond']]
        for m in h['misses']:
            if m['beyond']: L.append([n,s,O.get(m['block'],'?'),m['block'],'none' if m['cm'] is None else f"{m['cm']:.0f}",H.get(m['block'],'?'),m['why']])
    print(f'| {n} | '+' | '.join(map(str,row))+' |')
print("\n| town | set | district | block | cm | S8's rung | what the check wrote |\n|---|---|---|---|---|---|---|")
for l in L: print('| '+' | '.join(l[:6])+' | '+l[6][:120].replace('|','/')+' |')
c=collections.Counter((l[0],l[1],l[2]) for l in L); print('\nBy district:',', '.join(f'{a} {b} {d} ×{k}' for (a,b,d),k in c.most_common()))
