#!/usr/bin/env python3
"""s5.py <base dir> <tree dir>: the towns whose later roads (S5b) or S5 root differ (after the managing seat's trial/s5cmp.py)."""
import json, glob, sys
load = lambda d: {x['town']: x for x in (json.load(open(f)) for f in glob.glob(d + '/*.json'))}
a, b = load(sys.argv[1]), load(sys.argv[2]); k = sorted(set(a) & set(b))
print(len(a), len(b), 'towns; with a refusal: base', sum(bool(a[t]['refusals']) or bool(a[t]['thrown']) for t in k), 'tree', sum(bool(b[t]['refusals']) or bool(b[t]['thrown']) for t in k))
wet = lambda x: [(r['way'], r['short']) for r in x.get('s5') or [] if r['short'] > 100]
print('later roads: base', sum(len(a[t].get('s5') or []) for t in k), 'tree', sum(len(b[t].get('s5') or []) for t in k), '; short of the edge by more than 1 m: base', sum(len(wet(a[t])) for t in k), 'tree', sum(len(wet(b[t])) for t in k))
for t in k:
    s4 = a[t].get('digest') != b[t].get('digest'); s5 = a[t].get('s5') != b[t].get('s5'); r = a[t]['roots'].get('S5') != b[t]['roots'].get('S5')
    if s4 or s5 or r or a[t]['refusals'] != b[t]['refusals']:
        ra = {q['way']: q for q in a[t].get('s5') or []}; rb = {q['way']: q for q in b[t].get('s5') or []}
        print(t, 'S4 moved' if s4 else '', 'later roads moved' if s5 else '', 'S5 root moved' if r else '', 'roads that differ:', sorted(w for w in set(ra) | set(rb) if ra.get(w) != rb.get(w)), 'short', wet(a[t]), '->', wet(b[t]), a[t]['refusals'], b[t]['refusals'])
print('short on the tree:', [(t, wet(b[t])) for t in k if wet(b[t])])
