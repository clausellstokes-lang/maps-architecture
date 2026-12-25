import json,collections
D='/home/user/maps-scratch/waves/check-M0-c-02/s16'
R={s:{json.loads(l)['seed']:json.loads(l) for l in open(f'{D}/fuzz3-{s}.jsonl')} for s in ('new','base')}
def corner(r):
    """gates not told as left that stand off the straight line between their two neighbours in the line by over 3 cm, no neighbour a gate left at its old place"""
    out=[]
    for g in r.get('gates',[]):
        left=('missed' in g['whys']) or ('far' in g['whys'])
        if left or not g['onLine']: continue
        if g['offN']>3 and not g['besideLeft']: out.append((g['i'],round(g['offN']),round(g['t0'],1)))
    return out
def spike(r):
    return [(g['i'],round(g['offN'])) for g in r.get('gates',[]) if g['onLine'] and not(('missed' in g['whys']) or ('far' in g['whys'])) and g['offN']>3 and g['besideLeft']]
t=collections.Counter()
for s in sorted(R['new']):
    n,b=R['new'][s],R['base'][s]
    cn,cb=corner(n),corner(b)
    t['towns']+=1
    t['new: gates']+=len(n.get('gates',[])); t['base: gates']+=len(b.get('gates',[]))
    t['new: gate on a corner, untold']+=len(cn); t['base: gate on a corner, untold']+=len(cb)
    t['new: towns with one']+=bool(cn); t['base: towns with one']+=bool(cb)
    t['new: gate beside a left gate']+=len(spike(n)); t['base: gate beside a left gate']+=len(spike(b))
    t['new: left gates']+=sum(1 for g in n.get('gates',[]) if ('missed' in g['whys']) or ('far' in g['whys']))
    t['base: left gates']+=sum(1 for g in b.get('gates',[]) if ('missed' in g['whys']) or ('far' in g['whys']))
    for side,r in (('new',n),('base',b)):
        if 'why' in r: t[f'{side}: no course: {r["why"]}']+=1
        if 'threw' in r: t[f'{side}: threw']+=1
        if r.get('twice') is False: t[f'{side}: two calls differ']+=1
        for g in r.get('gates',[]):
            left=('missed' in g['whys']) or ('far' in g['whys'])
            if left and g['dOld']>0: t[f'{side}: left gate not at its old place']+=1
            if not left and g['dOld']>12000: t[f'{side}: placed gate over 120 m from its old place']+=1
    if cn: print(s,{k:n[k] for k in ('h','r','n','water','slide')},'NEW CORNER',cn,'held',n['held'])
    if 'sha' in n and 'sha' in b:
        if n['sha']==b['sha']: t['same bytes']+=1
        else:
            t['moved']+=1
            if not cb: t['moved, base had no gate on a corner']+=1; print(s,{k:n[k] for k in ('h','r','n','water','slide')},'MOVED, base without a corner gate: pts',b['points'],'->',n['points'],'held',[(h['index'],h['why']) for h in b['held']],'->',[(h['index'],h['why']) for h in n['held']])
    if 'why' in n and 'sha' in b: print(s,{k:n[k] for k in ('h','r','n','water','slide')},'COURSE LOST:',n['why'],'| base corner gates',cb,'held',[(h['index'],h['why'],h.get('turnCdeg')) for h in b['held']])
    if 'why' in b and 'sha' in n: t['course gained']+=1
for k,v in sorted(t.items()): print(f'{k}: {v}')
