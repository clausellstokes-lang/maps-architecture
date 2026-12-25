#!/usr/bin/env python3
"""sum.py : the made towns of probe.mts and probe2.mts, base against tree."""
import json, collections
S = '/home/user/maps-scratch/waves/check-M0-c-03/s6/probe'
for fam in ('near', 'lattice'):
    side = {}
    for s in ('base', 'tree'):
        side[s] = {}
        try:
            for l in open(f'{S}/{fam}-{s}.jsonl'):
                d = json.loads(l); side[s][d['seed']] = d
        except FileNotFoundError: pass
    for s in ('base', 'tree'):
        c = collections.Counter()
        for d in side[s].values():
            if d.get('skipped'): c['skipped'] += 1; continue
            if 'threw' in d: c['THREW'] += 1; continue
            c['towns'] += 1
            if not d['ok']: c['refused'] += 1; c['refused: ' + d['detail'][:60]] += 1; continue
            if d['batches'] > 1: c['second batch (the first refused)'] += 1
            if d['fault']: c['a way that is not one open path between its ends'] += 1
            if d['lostKept']: c['a kept point of the routes as given on no way'] += 1
        print(fam, s, json.dumps(dict(sorted(c.items())), ensure_ascii=False))
    b, t = side['base'], side['tree']
    cls = collections.Counter(); ex = collections.defaultdict(list)
    for seed in sorted(set(b) & set(t)):
        x, y = b[seed], t[seed]
        if x.get('skipped') or 'threw' in x or 'threw' in y: continue
        if x['ok'] and not y['ok']:
            k = 'base ok, tree REFUSED; the base had ' + ('lost a kept point' if x['lostKept'] else 'a broken way' if x['fault'] else 'kept every kept point, each way one path') ; cls[k] += 1; ex[k].append(seed)
        elif not x['ok'] and y['ok']:
            k = 'base refused, tree ok' + ('; the tree with a kept point on no way' if y['lostKept'] else '') + ('; the tree with a broken way' if y['fault'] else ''); cls[k] += 1; ex[k].append(seed)
        elif x['ok'] and y['ok']:
            k = 'both ok' + ('; base broken way' if x['fault'] else '') + ('; TREE BROKEN WAY' if y['fault'] else '') + ('; base second batch' if x['batches'] > 1 else '') + ('; tree second batch' if y['batches'] > 1 else ''); cls[k] += 1
            if 'TREE' in k or 'tree second' in k: ex[k].append(seed)
        else: cls['both refused'] += 1
    for k, v in sorted(cls.items()): print('   ', fam, k, v, ex[k][:12])
for s in ('base', 'tree'):
    try: print('graph', s, [l for l in open(f'{S}/graph-{s}.jsonl')][-1].strip())
    except FileNotFoundError: print('graph', s, 'no file')
