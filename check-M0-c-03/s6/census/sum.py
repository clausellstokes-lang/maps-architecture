#!/usr/bin/env python3
"""sum.py census|twins : the two sides of run.py's store compared (this seat's own reading beside cmp-towns.py)."""
import json, sys, collections
S = '/home/user/maps-scratch/waves/check-M0-c-03/s6/census'
mode = sys.argv[1]
def load(side):
    r = {}
    for l in open(f'{S}/{mode}-{side}.jsonl'):
        d = json.loads(l); r[d['town']] = d
    return r
b, t = load('base'), load('tree')
print(mode, 'records: base', len(b), 'tree', len(t), '| only base', sorted(set(b) - set(t)), '| only tree', sorted(set(t) - set(b)))
for name, side in (('base', b), ('tree', t)):
    c = collections.Counter()
    for k, d in side.items():
        if 'crash' in d: c['CRASH'] += 1; print('  CRASH', name, k, d['crash'][-300:]); continue
        c['towns'] += 1
        if d['refusals']: c['towns with a refusal'] += 1
        for r in d['refusals']:
            c['refusal at ' + r.split(' ')[0]] += 1
        if d['bugs']: c['towns with a bug entry'] += 1
        if d['s4'] and d['s4']['chains'] > 0 and d['s4']['unsmoothed'] == d['s4']['chains']: c['first batch refused (unsmoothed = chains)'] += 1
        if any(v for v in d['named'].values()): c['a wall names a gate without a record'] += 1
        if d['first'] > 0: c['first wall crosses the river'] += 1
        if d['s4'] and 'crossing' in d['s4']['keptApart']: c["a pair kept apart as 'crossing'"] += 1
        if d['dup']: c['a gate id twice'] += 1
    print(name, dict(sorted(c.items())))
same = move = lists = 0
for k in sorted(b):
    if k not in t or 'crash' in b[k] or 'crash' in t[k]: continue
    x, y = b[k], t[k]
    hard = [f for f in ('roots', 'root', 'levels', 'refusals', 'bugs', 'mainsN') if x[f] != y[f]]
    keys = [q for q in sorted(set(x['keys']) | set(y['keys'])) if x['keys'].get(q) != y['keys'].get(q)]
    s4 = [q for q in (x['s4'] or {}) if x['s4'][q] != (y['s4'] or {}).get(q)]
    s5 = [q for q in (x['s5'] or {}) if x['s5'][q] != (y['s5'] or {}).get(q)]
    if hard:
        move += 1
        print('MOVES', k, hard, '| S4', x['roots'].get('S4', '')[:12], '->', y['roots'].get('S4', '')[:12], '| S5', x['roots'].get('S5', '')[:12], '->', y['roots'].get('S5', '')[:12],
              '| unsmoothed/chains', x['s4'] and (x['s4']['unsmoothed'], x['s4']['chains']), '->', y['s4'] and (y['s4']['unsmoothed'], y['s4']['chains']), '| refusals', x['refusals'], '->', y['refusals'], '| keys', keys, '| s4', s4, '| s5', s5)
    else:
        same += 1
        if keys or s4 or s5:
            lists += 1
            odd = [q for q in keys if q != 'gates'] + [q for q in s4 if q != 'gates'] + [q for q in s5]
            print('lists', k, 'keys', keys, 's4', s4, 's5', s5, '| water records', x['water'], '->', y['water'], '| named without record', {e: v for e, v in x['named'].items() if v}, '->', {e: v for e, v in y['named'].items() if v}, '| OTHER THAN THE GATE LIST: ' + str(odd) if odd else '')
print('equal in roots, levels, refusals, bugs and main gates:', same, '| move:', move, '| of the equal ones, a record list differs in:', lists)
