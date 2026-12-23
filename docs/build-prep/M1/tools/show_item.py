#!/usr/bin/env python3
"""show_item.py <id>...: an index item with the full text of every clause, hand-down, gap, share, bar and choices row it carries."""
import json, os, re, sys
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = lambda p: json.load(open(f'{F}/{p}'))
ix = {i['id']: i for i in L('M1-index.json')['items']}
cl = {c['n']: c for c in L('scope-2026-12-22.json')['clauses']}
h = L('handdowns-2026-12-22.json')
R = {r['id']: r for k in ('handdowns', 'compounding', 'gaps') for r in h[k]}
R.update({s['id']: s for s in L('refresh/shares.json')['shares']})
B = {b['id']: b for b in L('refresh/bars.json')['bars']}
ch = [l for l in open(F + '/choices-M1.md') if l.startswith('| M1-C')]
for a in sys.argv[1:]:
    i = ix[a]
    print(f"\n=== {a} {i['title']}"); print(json.dumps({k: v for k, v in i.items() if k not in ('id', 'title')}, ensure_ascii=False))
    for n in i.get('clauses', []): c = cl[n]; print(f"clause {n} [{c['mark']}] {c['clause']} | {'; '.join(c['sources'])} | tests: {'; '.join(map(str, c['tests']))} | {c['why']}")
    for k in ('handdowns', 'compounding', 'gaps', 'shares'):
        for x in i.get(k, []): print(x, {a: b for a, b in R[x].items() if a != 'id'})
    for x in i.get('bars', []): print('bar', B[x])
    for l in ch:
        if a in l: print('choice', l.strip())
