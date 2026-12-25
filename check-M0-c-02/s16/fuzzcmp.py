#!/usr/bin/env python3
import json,sys,collections
D='/home/user/maps-scratch/waves/check-M0-c-02/s16'
def load(n):
    try: return {r['seed']:r for r in map(json.loads,open(f'{D}/{n}'))}
    except FileNotFoundError: return {}
new,base=load('fuzz2-new.jsonl'),load('fuzz2-base.jsonl')
def flags(r):
    f=[]
    if 'gates' not in r: return f
    for g in r['gates']:
        left=('missed' in g['whys']) or ('far' in g['whys'])
        if not g['onLine']: f.append(f"g{g['i']}:not-on-line"); continue
        if g['off2']>3 and not left: f.append(f"g{g['i']}:off{g['off2']:.0f}cm(strict {g['off']:.0f})-untold,turn{g['t0']:.0f}")
        elif g['off']>3 and not left: f.append(f"g{g['i']}:beside-a-left-gate(strict off {g['off']:.0f}cm)")
        if g['off']<=3 and left and g['dOld']>0: f.append(f"g{g['i']}:left-but-moved")
        if left and g['dOld']>0: f.append(f"g{g['i']}:told-left-not-at-old-place")
        if not left and g['dOld']>12000: f.append(f"g{g['i']}:dOld{g['dOld']/100:.0f}m")
    if r.get('twice') is False: f.append('not-deterministic')
    return f
t=collections.Counter()
for s in sorted(new):
    n=new[s]; b=base.get(s)
    t['new']+=1
    if 'threw' in n: t['new threw']+=1; print(s,'NEW THREW',n['threw'])
    fn=flags(n)
    if fn: t['new flagged']+=1; print(s,{k:n[k] for k in ('h','r','n','water','slide')},'NEW FLAGS',fn)
    if 'why' in n: t['new why:'+n['why']]+=1
    if b is None: continue
    t['both']+=1
    fb=flags(b)
    if fb: t['base flagged']+=1
    if 'why' in b: t['base why:'+b['why']]+=1
    if 'why' in n and 'why' not in b and 'threw' not in b: t['course lost']+=1; print(s,{k:n[k] for k in ('h','r','n','water','slide')},'COURSE LOST',n['why'],'base flags',fb)
    if 'why' in b and 'why' not in n: t['course gained']+=1
    if 'sha' in n and 'sha' in b:
        if n['sha']!=b['sha']:
            t['moved']+=1
            if not fb: t['moved though base had no bent gate']+=1; print(s,{k:n[k] for k in ('h','r','n','water','slide')},'MOVED-WITHOUT-BENT-GATE base pts',b['points'],'new pts',n['points'],'held',b['held'],'->',n['held'])
        else: t['same']+=1
for k,v in sorted(t.items()): print(f'{k}: {v}')
