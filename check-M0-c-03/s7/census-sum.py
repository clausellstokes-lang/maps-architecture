#!/usr/bin/env python3
"""census-sum.py [store ...] — the checker's figures of a census store (census.mts); with two stores, base then tree, the comparison too.
With --builder: the tree store's S4 digests against the builder's own store (the same formula), town by town."""
import json, sys, os, glob
D = '/home/user/maps-scratch/waves/check-M0-c-03/s7'
FAMS = {'flat': 70, 'river': 23, 'relief60': 15, 'relief3000': 15, 'flat240': 30, 'relief60t': 40, 'rivert': 300, 'smallriver': 1000}
def load(store):
    out = {}
    for f in glob.glob(f'{store}/*/*.json'):
        r = json.load(open(f)); out[(r['family'], r['seed'])] = r
    return out
def figures(name, T):
    print(f'== {name}: {len(T)} towns of {sum(FAMS.values())}')
    miss = [(f, s) for f, n in FAMS.items() for s in range(1, n + 1) if (f, s) not in T]
    if miss: print('  MISSING', len(miss), miss[:10])
    refused = sorted(k for k, r in T.items() if r.get('refused') or r.get('threw') or not r.get('hasS4'))
    print('  towns refused / thrown / without S4:', len(refused), [(k, (T[k].get('refused') or [T[k].get('threw', 'no s4')])[0][:150]) for k in refused][:8])
    print('  towns with a bug entry:', sum(1 for r in T.values() if r.get('bugs')))
    uns = sorted((k, u) for k, r in T.items() for u in r.get('unserved', []))
    roads = [(k, o) for k, r in T.items() for o in r.get('out', [])]
    print('  parts unserved:', len(uns), '| roads leaving:', len(roads))
    short = [(k, o) for k, o in roads if o['inset'] != 0]
    print('  ends off the frame line:', len(short), '| outside the frame:', sum(1 for k, o in short if o['inset'] < 0), '| points outside the frame on any road:', sum(o['outside'] for k, o in roads))
    dryway = [(k, o['id'], o['inset'], o.get('footWet'), o.get('onWet'), o.get('onCm')) for k, o in short if o.get('footWet') is False or o.get('onWet') is False]
    print('  ... of them with a DRY way to the frame (the foot, or straight on within two steps):', len(dryway), dryway[:12])
    print('  ... under 1 m short:', sum(1 for k, o in short if 0 < o['inset'] < 100))
    print('  last piece over 60 m:', sum(1 for k, o in roads if o['last'] > 6000), '| the longest (m):', max((o['last'] for k, o in roads), default=0) / 100)
    runs = [(o['run'], k, o['id']) for k, o in roads if o['run'] > 15000]
    print('  runs within 60 m of the edge over 150 m:', len(runs), '| the longest (m):', max((o['run'] for k, o in roads), default=0) / 100, sorted(runs)[-3:])
    byfam = {}
    for k, o in roads:
        b = byfam.setdefault(k[0], [0, 0, 0]); b[0] += 1; b[1] += o['inset'] != 0; b[2] += o['run'] > 15000
    print('  by family (roads, off the line, runs over 150 m):', {f: tuple(v) for f, v in sorted(byfam.items())})
    again = [(k, x) for k, r in T.items() for x in r.get('rungs', []) if x[2]]
    print('  held rungs:', len(again), '| by target:', {t: sum(1 for k, x in again if x[3] == t) for t in ('', 'bank', 'rim')})
    print('  merges:', sum(r.get('merges', 0) for r in T.values()), '| into a gate:', sum(r.get('mergesIntoGate', 0) for r in T.values()), '| kept apart from a gate under 1 m:', sum(r.get('keptGateUnder1m', 0) for r in T.values()))
    print('  off gate / unsmoothed:', sum(r.get('offGate', 0) for r in T.values()), '/', sum(r.get('unsmoothed', 0) for r in T.values()))
    rec = [(k, r['outward']) for k, r in T.items() if 'outward' in r]
    if rec:
        print('  record outward: towns', len(rec), '| rows != outward parts:', sum(1 for k, o in rec if o['rows'] != o['parts']), '| not in ordinal order:', sum(1 for k, o in rec if not o['sorted']),
              '| bad rows:', sum(len(o['bad']) for k, o in rec), [(k, o['bad']) for k, o in rec if o['bad']][:6], '| courses cut short of S3 end:', sum(o['cut'] for k, o in rec),
              '| last node not a rim node:', sum(1 for k, o in rec for e in o['ends'] if e[2] != 1))
    return {'refused': refused, 'uns': uns}
args = [a for a in sys.argv[1:] if not a.startswith('--')]
S = [load(a) for a in args]
F = [figures(a, t) for a, t in zip(args, S)]
if len(S) == 2:
    B, T = S
    print('== base -> tree')
    print('  refused the same:', F[0]['refused'] == F[1]['refused'], '| unserved the same parts:', F[0]['uns'] == F[1]['uns'])
    both = [k for k in T if k in B]
    print('  towns in both:', len(both), '| S3 digest differs:', sum(1 for k in both if B[k].get('s3') != T[k].get('s3')), '| S4 digest differs (towns that move):', sum(1 for k in both if B[k].get('digest') != T[k].get('digest')))
    worse = []
    for k in both:
        bo = {o['id']: o for o in B[k].get('out', [])}
        for o in T[k].get('out', []):
            p = bo.get(o['id'])
            if p is not None and p['inset'] == 0 and o['inset'] != 0: worse.append((k, o['id'], o['inset']))
    print('  roads on the line on the base and off it on the tree:', len(worse), worse[:10])
    print('  roads only on one side:', sum(1 for k in both if sorted(o['id'] for o in B[k].get('out', [])) != sorted(o['id'] for o in T[k].get('out', []))))
if '--builder' in sys.argv:
    T = S[-1]; n = d = m = 0
    for (f, s), r in T.items():
        p = f'/home/user/maps-scratch/waves/build-M0-c-03-s7/l4-census-tree/{f}/{s}.json'
        if not os.path.exists(p): m += 1; continue
        b = json.load(open(p)); n += 1; d += b.get('digest') != r.get('digest')
    print(f'== the tree store against the builder\'s own (same digest formula): {n} towns compared, {d} differ, {m} not in the builder\'s store')
