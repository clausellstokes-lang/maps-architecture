#!/usr/bin/env python3
"""Rewrite the table of children in docs/TAKEOVER.md from live.json, so that it is kept in ONE place.

usage: takeover_table.py
live.json: a child that runs has no `state`; `plain` says in a few words what it repairs, `class` 1 to 3 (docs/TAKEOVER.md section 1), `base` the commit it builds on,
`ids` its next round number and its blocks of ledger rows, `again` where it stands and what a new session of it reads.
"""
import json
R = '/home/user/maps-architecture'
L, T = f'{R}/workflows/lane-prompts/session-seats/children/live.json', f'{R}/docs/TAKEOVER.md'
kids = [c for c in json.load(open(L, encoding='utf-8'))['children'] if 'state' not in c]
kids.sort(key=lambda c: (c.get('class', 9), c['letter']))
cell = lambda s: str(s or '').replace('|', '/')
rows = [f"| {c['letter']} | {c.get('class', '')} | {cell(c.get('plain') or c['round'])} | `{c['branch']}` | {cell(c.get('base'))} | {cell(c.get('ids'))} | {cell(c.get('again'))} |" for c in kids]
a, b = '<!-- children -->', '<!-- /children -->'
t = open(T, encoding='utf-8').read(); assert t.count(a) == 1 and t.count(b) == 1
i, j = t.index(a) + len(a), t.index(b)
open(T, 'w', encoding='utf-8').write(t[:i] + '\n| child | class | what it repairs | branch | base | next round number, ledger rows | where it stands, what a new session of it reads |\n|---|---|---|---|---|---|---|\n' + '\n'.join(rows) + '\n' + t[j:])
print(len(rows), 'children in the table:', ', '.join(c['letter'] for c in kids))
