#!/usr/bin/env python3
"""bars.py <base dir[,dir]> <tree dir[,dir]>: the round's bars over the count (one JSON a town, written by the managing seat's count.mts)."""
import json, sys, glob
load = lambda ds: {x['town']: x for d in ds.split(',') for x in (json.load(open(f)) for f in glob.glob(d + '/*.json'))}
a, b = load(sys.argv[1]), load(sys.argv[2])
print('towns: base', len(a), 'tree', len(b), 'on both', len(set(a) & set(b)))
for n, m in (('base', a), ('tree', b)):
    ref = sorted(t for t, x in m.items() if x['thrown'] or x.get('refusals') or 'found' not in x or x['log'])
    F = [x for x in m.values() if 'found' in x]
    s = lambda f: sum(f(x) for x in F)
    short = sorted((x['town'], r['id'], r['short']) for x in F for r in x['found']['roads'] if r['short'] > 100)
    rnd = sorted((x['town'], r['id'], r['ratio'], r['m'], r['target']) for x in F for r in x['found']['roads'] if r['target'] in ('bank', 'rim') and r['ratio'] > 2)
    led = sum(1 for x in F for r in x['found']['roads'] if r['target'] in ('bank', 'rim'))
    print(f"{n}: refused or thrown or a stage's refusal logged {len(ref)} {ref[:8]}; bugs {s(lambda x: len(x.get('bugs', [])))}; crossings without a junction {s(lambda x: len(x['found']['crossings']))}; "
          f"way vertices of two ways without a junction row {s(lambda x: len(x['found']['noJunction']))}; chain ends within 26 cm of a chain that does not hold them {s(lambda x: len(x['found']['near']))} "
          f"in {sum(1 for x in F if x['found']['near'])} towns; ways that branch {s(lambda x: len(x['found']['branched']))}; unsmoothed {s(lambda x: x['unsmoothed'])}; unserved {s(lambda x: len(x['unserved']))}")
    print(f"   roads short of the edge by more than 1 m: {len(short)} {short}")
    print(f"   roads led to the bank's node or a rim node: {led}; over 2 times the straight line: {rnd}; over 2.5: {[r for r in rnd if r[2] > 2.5]}; over 3 (any target): {s(lambda x: sum(r['ratio'] > 3 for r in x['found']['roads']))}")
k = sorted(set(a) & set(b)); mv = [t for t in k if a[t].get('digest') != b[t].get('digest')]
print('S3 differs:', sum(a[t].get('s3') != b[t].get('s3') for t in k), '| roots S1..S3 differ:', sum(any(a[t].get('roots', {}).get(s) != b[t].get('roots', {}).get(s) for s in ('S1', 'S2', 'S3')) for t in k))
print('moved (S4 digest):', len(mv), sorted(mv))
for t in sorted(mv):
    for n, x in (('base', a[t]), ('tree', b[t])):
        if 'found' not in x: print('  ', t, n, 'refused', x['log']); continue
        F = x['found']; print('  ', t, n, dict(cross=len(F['crossings']), near=[(q['at'], q['d']) for q in F['near']], noJ=len(F['noJunction']), short=[(r['id'], r['short']) for r in F['roads'] if r['short'] > 100], led=[(r['id'], r['ratio'], r['m'], r['end']) for r in F['roads'] if r['target'] in ('bank', 'rim')], uns=f"{x['unsmoothed']}/{x['chains']}"))
# every road led to a bank or rim node outside the moved towns is the same (the digests say so); say it of the roads themselves too
same = sum(1 for t in k if t not in mv and 'found' in a[t] and a[t]['found']['roads'] == b[t]['found']['roads'])
print('towns not moved whose roads out read the same:', same, 'of', len(k) - len(mv))
