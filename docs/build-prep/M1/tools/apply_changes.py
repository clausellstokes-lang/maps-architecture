#!/usr/bin/env python3
"""Folds part D's plan-changes/*.json into M1-index.json and work/*.json, once (2026-12-22). Kept as the record of what was folded."""
import json, glob, os, re, sys
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
ix = json.load(open(F + 'M1-index.json'))
if ix.get('foldedPlanChanges'): sys.exit('already folded')
I = {i['id']: i for i in ix['items']}
W = {g: json.load(open(f'{F}work/{g}.json')) for g in ix['groups']}
X = {x['id']: x for g in W.values() for x in g['items']}
exports = json.load(open(F + 'exports.json'))
made = {n: x['id'] for x in X.values() for n in x.get('creates', [])}
HAND = {'plat/packages/model/src/schema/staged.ts': ('M1-con-01', 'M1-int-01'), 'plat/packages/kernel/src/facade/types.ts': ('M1-kern-02', 'M1-pool-02'),
        'plat/packages/tables/data/workLimits.fit.json': ('M1-wl-00', 'M1-wl-01')}
rows, later = [], []
for p in sorted(glob.glob(F + 'plan-changes/*.json')):
    for c in json.load(open(p)): rows.append((os.path.basename(p)[:-5], c))
def agree(i, t): X[i].setdefault('agreed', []).append(t)
for g, c in rows:
    i, k, v = c['item'], c['change'], c['value']
    if k == 'addDependsOn':
        for d in (v if isinstance(v, list) else [v]):
            if d not in I[i]['dependsOn']: I[i]['dependsOn'].append(d)
        later.append((i, c['why']))
    elif k == 'addOwns':
        for q in (v if isinstance(v, list) else [v]):
            q = q.split(' (')[0]
            if q in HAND: continue
            if q not in I[i]['owns']: I[i]['owns'].append(q)
    elif k == 'hours': I[i]['hours'] = v
    elif k == 'other': agree(i, (v if isinstance(v, str) else json.dumps(v, ensure_ascii=False)) + ' — ' + c['why'])
for q, (a, b) in HAND.items():
    if q in I[b]['owns']: I[b]['owns'].remove(q)
    if q not in I[a]['owns']: I[a]['owns'].append(q)
    I[b].setdefault('takesOver', []).append(dict(path=q, **{'from': a}))
# the names the seats asked for once the dependency stands
for i, why in later:
    pkg = None
    for m in re.finditer(r'(@plat/[a-z]+):([A-Za-z_]\w*)|, ([A-Za-z_]\w*)|(?: and )([A-Za-z_]\w*)', why):
        if m.group(1): pkg, nm = m.group(1), m.group(2)
        else: nm = m.group(3) or m.group(4)
        if not pkg: continue
        n = f'{pkg}:{nm}'
        if (n in made or nm in exports.get(pkg, [])) and n not in X[i]['extends'] and made.get(n) != i: X[i]['extends'].append(n)
def drop(i, q):
    if q in I[i]['owns']: I[i]['owns'].remove(q)
drop('M1-fit-01', 'plat/packages/tables/data/regimes.json')
ix['foldedPlanChanges'] = len(rows)
def rewave():
    ch = True
    while ch:
        ch = False
        for i in ix['items']:
            w = max([I[d]['wave'] + 1 for d in i['dependsOn'] if d in I] + [i['wave']])
            if w != i['wave']: print('wave', i['id'], i['wave'], '->', w); i['wave'] = w; ch = True
rewave()
for x in X.values():
    for f in ('dependsOn', 'waitsFor'): x[f] = I[x['id']][f]
json.dump(ix, open(F + 'M1-index.json', 'w'), indent=1, ensure_ascii=False)
for g in W: json.dump(W[g], open(f'{F}work/{g}.json', 'w'), indent=1, ensure_ascii=False)
