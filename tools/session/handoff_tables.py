#!/usr/bin/env python3
"""Rewrite the two tables at the top of docs/HANDOFF.md (the round and spec children; the compute runs) from
workflows/lane-prompts/session-seats/children/live.json, so that the live table is edited in ONE place.

usage: handoff_tables.py            (rewrites the tables of the FIRST 'RUNNING NOW' block in place)

live.json: children[] = {letter, session, branch, round, lanes, created, state?}; runs[] = {name, session, what, state?}.
A child or a run that is done stays in the file with its state ("landed J825", "done 17:19Z, archived") and leaves the table.
"""
import json, re, sys
R = '/home/user/maps-architecture'
H, L = f'{R}/docs/HANDOFF.md', f'{R}/workflows/lane-prompts/session-seats/children/live.json'
d = json.load(open(L, encoding='utf-8'))
gone = lambda x: re.match(r'(landed|done)', x.get('state', '') or '') is not None
kids = [f"| {c['letter']} | {c['session']} | `{c['branch']}` | {c['round']} |" for c in d['children'] if not gone(c)]
runs = [f"| {r['name']} | {r['session']} | {r['what']} | {r.get('state') or 'running'} |" for r in d['runs'] if not gone(r)]
t = open(H, encoding='utf-8').read().split('\n')


def swap(head, rows, columns):
    i = next(k for k, l in enumerate(t) if l.startswith(head))
    j = i + 2
    while t[j].startswith('|'):
        j += 1
    t[i:j] = [head + columns, '|' + '---|' * (head + columns).count('|', 1), *rows]


swap('| child | session |', kids, ' branch | round |')
swap('| run | session |', runs, ' what | state |')
open(H, 'w', encoding='utf-8').write('\n'.join(t))
print(f'{len(kids)} children, {len(runs)} runs in the table; done and left out:', ', '.join([c['letter'] for c in d['children'] if gone(c)] + [r['name'] for r in d['runs'] if gone(r)]) or 'none')
