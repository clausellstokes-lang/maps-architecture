#!/usr/bin/env python3
# csum.py: the closing check's census read, base against tree (stores census-base/ and census-tree/, one record a town by ctown.mts).
import glob
import json
import os

D = '/home/user/maps-scratch/waves/check-M0-c-04/s20'


def load(side):
    out = {}
    for f in glob.glob(f'{D}/census-{side}/*.json'):
        r = json.load(open(f))
        out[r['name']] = r
    return out


base, tree = load('base'), load('tree')
names = sorted(set(base) | set(tree))
census = [n for n in names if not (n.startswith('bend:') or (n.startswith('river:') and int(n.split(':')[1]) > 45))]
print(f'towns: base {len(base)}, tree {len(tree)}; the round\'s census list {len(census)}, seven more (river 76 84 91 190 207 413, bend 2)')
for side, s in (('base', base), ('tree', tree)):
    bad = {n: (r.get('refused'), r.get('threw')) for n, r in s.items() if r.get('refused') or r.get('threw') or not r.get('hasS6')}
    print(f'{side}: refused / threw / no S6: {len(bad)}', json.dumps(bad)[:1500])
new = [n for n in names if n in tree and n in base and (tree[n].get('refused') or tree[n].get('threw')) and not (base[n].get('refused') or base[n].get('threw'))]
print('REFUSED IN THE TREE AND NOT ON THE BASE:', new)


def tot(s, key, over=None):
    return sum((r.get(key) or 0) for n, r in s.items() if (over is None or n in over) and isinstance(r.get(key) or 0, (int, float)))


for key in ('laterRoads', 'lastRoads', 'lastPicks', 'lastUnserved', 'lastShort', 'waterGates', 'waterGatesSplit', 'districts', 'wallOutsidePerimeterHa', 'wallOutsidePieces', 'dryOutsidePerimeter', 'dryOutsideEdge'):
    print(f'{key}: census list base {round(tot(base, key, census), 2)} -> tree {round(tot(tree, key, census), 2)}; all towns {round(tot(base, key), 2)} -> {round(tot(tree, key), 2)}')
for side, s in (('base', base), ('tree', tree)):
    print(f'{side}: later roads left out:', {n: r['laterUnserved'] for n, r in sorted(s.items()) if r.get('laterUnserved')})
rose = [n for n in names if n in base and n in tree and len(tree[n].get('laterUnserved') or []) > len(base[n].get('laterUnserved') or [])]
print('TOWNS WHOSE LATER ROADS LEFT OUT ROSE:', rose)
moved = [n for n in names if n in base and n in tree and base[n].get('walledDigest') != tree[n].get('walledDigest')]
print('WALLED STAGES THAT MOVED (boundary, wall, gates, picks, roads by digest):', moved)
for side, s in (('base', base), ('tree', tree)):
    print(f'{side}: water gates split:', {n: f"{r['waterGatesSplit']} of {r['waterGates']}" for n, r in sorted(s.items()) if r.get('waterGatesSplit')})
    w = [(r.get('wallOutsidePerimeterHa'), n) for n, r in s.items() if isinstance(r.get('wallOutsidePerimeterHa'), (int, float))]
    odd = {n: r.get('wallOutsidePerimeterHa') for n, r in s.items() if isinstance(r.get('wallOutsidePerimeterHa'), str)}
    w.sort()
    if w:
        print(f'{side}: land inside the last wall outside S6\'s perimeter (ha): {len(w)} towns, median {w[len(w) // 2][0]}, max {w[-1]}, over 0.05 ha: {[x for x in w if x[0] > 0.05][:40]}; refused booleans: {odd}')
    print(f'{side}: last stages of more than one part over 1 000 m2:', {n: r['parts'] for n, r in sorted(s.items()) if (r.get('partsOver1000m2') or 0) > 1})
    print(f'{side}: roads of the last stage under 60 m from the last wall, over 80 m from a gate:', {n: r['footUnder60'] for n, r in sorted(s.items()) if r.get('footUnder60')})
    print(f'{side}: perimeter not simple:', [n for n, r in sorted(s.items()) if r.get('hasS6') and not r.get('perimeterSimple')])
    print(f'{side}: dry nodes of the stage in the edge and outside the perimeter:', {n: r['dryOutsidePerimeter'] for n, r in sorted(s.items()) if r.get('dryOutsidePerimeter')})
    print(f'{side}: chosen dry nodes outside the stage\'s own edge:', {n: r['dryOutsideEdge'] for n, r in sorted(s.items()) if r.get('dryOutsideEdge')})
rivers = [f'river:{i}' for i in range(1, 46)]
print('river 1 to 45 with a bounding river:', [n for n in rivers if tree.get(n, {}).get('bank')])
print('far banks of river 1 to 45 (ha): base', round(tot(base, 'farHa', rivers), 1), '-> tree', round(tot(tree, 'farHa', rivers), 1))
acts = []
for n in names:
    b, t = base.get(n, {}), tree.get(n, {})
    if not t.get('bank') or not b.get('order') or not t.get('order'):
        continue
    ob, ot = [x[0] for x in b['order']], [x[0] for x in t['order']]
    if ob != ot:
        acts.append(f"{n}: {ob[:6]} -> {ot[:6]}, far bank {b.get('farHa')} -> {t.get('farHa')} ha")
    elif b.get('farHa') != t.get('farHa'):
        acts.append(f"{n}: order as drawn, far bank {b.get('farHa')} -> {t.get('farHa')} ha")
print('the order of the roads outside, or the far bank, differs:')
for a in acts:
    print('  ' + a)
same = [n for n in names if n in base and n in tree and base[n].get('lastDigest') == tree[n].get('lastDigest')]
print(f'last stage byte-identical by digest (edge and roads): {len(same)} of {len(names)}; S6 identical: {len([n for n in names if n in base and n in tree and base[n].get("s6Digest") == tree[n].get("s6Digest")])}')
print('no bounding river and the last stage moved (LINE 5 alone can do that):', [n for n in names if n in base and n in tree and not tree[n].get('bank') and base[n].get('lastDigest') != tree[n].get('lastDigest')])
