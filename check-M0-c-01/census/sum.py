import json,collections
D='/home/user/maps-scratch/waves/check-M0-c-01/census/'; B='/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/'
def load(p): return {json.dumps(json.loads(l)['o'],sort_keys=True):json.loads(l) for l in open(p)}
t=load(D+'third.jsonl'); b=load(B+'b0/base-0.jsonl'); n1=load(B+'b1/new-0.jsonl')
fam=lambda o: o['fix']+(' area%s'%o['area'] if 'area' in o else '')+(' centre' if 'centre' in o else '')+(' w%s'%o['widthM'] if 'widthM' in o else '')
print('towns',len(t),'base records',len(b),'common',len(set(t)&set(b)))
ref=lambda r: ('threw' in r) or (not r.get('committed')) or bool(r.get('bugs'))
F=collections.defaultdict(lambda: collections.Counter())
for k,r in t.items():
    o=r['o']; f=fam(o); c=F[f]; c['towns']+=1
    if ref(r): c['refused after']+=1; print('REFUSED AFTER',k,r.get('bugs'),r.get('threw','')[:200], 'roles', r.get('roles'))
    if k in b and ref(b[k]): c['refused before']+=1; print('  refused before',k,b[k].get('bugs'),str(b[k].get('threw',''))[:150])
    if r.get('bank'):
        c['bounded']+=1
        if r['riverGates']['bridge']!='none': c['bridge']+=1
        if r['lineOver'] or r['wallOver'] or r['farSel'] or r['landOver'] or r['landQuay'] or r['landFar'] or r['bridgeOff'] or r['gateWet'] or r['s4'].get('roadOver'): c['INVARIANT BREAK']+=1; print('BREAK',k,{x:r[x] for x in ('lineOver','wallOver','farSel','landOver','landQuay','landFar','bridgeOff','gateWet')},r['s4'])
        if r['s4']['unserved']: c['s4 unserved (bounded)']+=1; print('  s4 unserved in a bounded town',k,r['s4']['unserved'])
        if not r['course']['laid']: c['trace for course']+=1
        if r['riverGates']['bridge']!='none' and not any(sp[0]=='gate:0/out' and r['riverGates']['bridge'] in sp[1] for sp in r['s4']['spans']): c['bridge road without its span']+=1; print('  no span',k,r['riverGates'],r['s4'])
    elif k in b and 'd' in b[k] and 'd' in r:
        c['unbounded']+=1
        if b[k]['d']==r['d']: c['S3 same as base']+=1
        else: c['S3 DIFFERS FROM BASE']+=1; print('DIFFERS FROM BASE',k,r.get('roles'))
    if k in n1 and n1[k].get('d')!=r.get('d'): c['differs from the builder new store']+=1
for f,c in F.items(): print(f, dict(c))
tot=collections.Counter()
for c in F.values(): tot.update(c)
print('TOTAL',dict(tot))
bd=[r for r in t.values() if r.get('bank')]
print('bounded: line nearest', min(r['lineNear'] for r in bd), 'wall nearest', min(r['wallNear'] for r in bd if r['wallNear'] is not None), 'land gate nearest', min(r['gateNearest'] for r in bd if r['gateNearest'] is not None))
print('roles seen', collections.Counter(x.split(':')[0].split(' ')[0] for r in t.values() for x in (r.get('roles') or [])))
print('lines under 15 m:', [(k[:70], r['lineNear'], r['wallNear']) for k,r in t.items() if r.get('bank') and (r['lineNear']<1500 or (r['wallNear'] or 9e9)<1490)])
