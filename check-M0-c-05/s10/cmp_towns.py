#!/usr/bin/env python3
"""check/M0-c-05-close-s10: base against tree, town by town. Usage: cmp_towns.py <base dir> <tree dir> [dual log dir]."""
import json, os, sys, math, glob
A, B = sys.argv[1], sys.argv[2]
logs = {}
if len(sys.argv) > 3:
    for f in sorted(glob.glob(sys.argv[3] + '/*.log')):
        for l in open(f):
            r = json.loads(l); logs.setdefault(r['tag'], []).append(r)
def sign(r):
    b, t, c = r['base'], r['tree'], r['c']
    if r['movedB'] == 0 and r['movedT'] == 0: return 'FAULT: no end moved behind a crossing in either code'
    def last(v): return v['crossings'][-1]['at'] if v['verdict'] == 'accept' and v['crossings'] else None
    kb = last(b)
    out = []
    if b['verdict'] == 'accept' and kb and r['movedB'] > 0:
        d = ((b['to']['x'] - kb['x']) * (kb['x'] - c['at']['x']) + (b['to']['y'] - kb['y']) * (kb['y'] - c['at']['y']))
        u = (kb['x'] - c['at']['x'], kb['y'] - c['at']['y']); v = (b['to']['x'] - kb['x'], b['to']['y'] - kb['y'])
        turn = abs(math.degrees(math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])))
        out.append(f"base: {b['ends']}/{b['via']} on {b['meets']} behind {b['crossings'][-1]['way']}, turn {turn:.0f} deg" + (' (HOOK: the foot lies before the crossing)' if d <= 0 else ' (foot ahead)'))
    elif b['verdict'] == 'accept': out.append(f"base: {b['ends']}/{b['via']} meets {b['meets']} X{[x['way'] for x in b['crossings']]}" + (' (a foot taken behind a crossing in a first attempt, then deflected)' if r['movedB'] > 0 else ''))
    else: out.append(f"base: reject {b['why']}" + (' after a foot behind a crossing' if r['movedB'] > 0 else ''))
    kt = last(t)
    if t['verdict'] == 'accept':
        straight = abs(math.sin(t['heading'] - c['heading'])) < 1e-9
        out.append(f"tree: {t['ends']}/{t['via']} meets {t['meets']} X{[x['way'] for x in t['crossings']]}" + (' on its own line' if straight else ' (bent or deflected)') + (' [a foot behind a crossing joined]' if r['movedT'] > 0 else ''))
    else: out.append(f"tree: reject {t['why']}" + (' [a foot behind a crossing tried]' if r['movedT'] > 0 else ''))
    return '; '.join(out)
same = diff = 0; rows = []
for f in sorted(set(os.listdir(A)) & set(os.listdir(B))):
    if not f.endswith('.json'): continue
    a, b = json.load(open(f'{A}/{f}')), json.load(open(f'{B}/{f}'))
    a.pop('sec', None); b.pop('sec', None)
    tag = f[:-5].replace('-', ':')
    L = logs.get(tag, [])
    if 'error' in a or 'error' in b: rows.append((tag, 'ERROR', a.get('error'), b.get('error'))); continue
    if a == b:
        same += 1
        if L: rows.append((tag, 'EQUAL with differing verdicts', len(L), sign(L[0])))
        continue
    diff += 1
    keys = [k for k in a if a.get(k) != b.get(k)]
    roots = ''
    if 'roots' in a: roots = ' '.join(f"{k} {a['roots'][k][:8]}>{b['roots'][k][:8]}" for k in sorted(a['roots']) if a['roots'][k] != b['roots'].get(k)) + ' | equal: ' + ' '.join(k for k in sorted(a['roots']) if a['roots'][k] == b['roots'].get(k))
    if not L: rows.append((tag, 'MOVES WITHOUT A DIFFERING VERDICT — FAULT', keys, roots)); continue
    r = L[0]
    rows.append((tag, 'moves', f"{len(L)} differing verdicts; first: street {r['c']['street']} step {r['c']['steps']} from ({r['c']['at']['x']}, {r['c']['at']['y']}) L {r['c']['stepCm']:.0f}: {sign(r)}", roots, 'faults ' + str(sum(1 for x in L if x['movedB'] == 0 and x['movedT'] == 0))))
print(f'{same + diff} runs on both sides: {same} equal (every field but the time), {diff} differ')
for r in rows: print('  ', *r)
ref = lambda d: sum(sum((v or 0) if not isinstance(v, dict) else sum(v.values()) for v in (e if isinstance(e, list) else [e])) for f in os.listdir(d) if f.endswith('.json') for x in [json.load(open(f'{d}/{f}'))] if 'refused' in x for e in (x['refused'][0], x['refused'][2], x['refused'][3]) for e in [[q for q in e if q]])
def census(d):
    tot = dict(runs=0, errors=0, refused=0, batchRefused=0, pruneRefused=0, rimPruneRefused=0, unmarked=0, fnumReject=0, bugs=0, stray=0)
    for f in os.listdir(d):
        if not f.endswith('.json'): continue
        x = json.load(open(f'{d}/{f}')); tot['runs'] += 1
        if 'error' in x: tot['errors'] += 1; continue
        def s(e):
            if e is None: return 0
            if isinstance(e, dict): return sum(s(v) for v in e.values())
            if isinstance(e, list): return sum(s(v) for v in e)
            if isinstance(e, (int, float)): return e
            return 1
        tot['refused'] += s(x['refused'][0]); tot['batchRefused'] += s(x['refused'][1]); tot['pruneRefused'] += s(x['refused'][2]); tot['rimPruneRefused'] += s(x['refused'][3])
        tot['unmarked'] += sum(i.get('W_END_UNMARKED', 0) for i in x['intermediates'])
        tot['fnumReject'] += sum(1 for g in x['rungs'] for r in g if 'reject' in r)
        tot['bugs'] += 0 if x.get('bugs') in (None, [], {}) else 1
        tot['stray'] += len(x.get('stray') or [])
    return tot
print('census base', census(A)); print('census tree', census(B))
