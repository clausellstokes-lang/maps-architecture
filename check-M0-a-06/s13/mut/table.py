#!/usr/bin/env python3
# The mutant table for the verdict: each own mutant, the fault, how many distinct tests of the seven changed files turn red (@1000,
# both kernel projects), the first of them; survivors with their runs against NEAR full and the RELATED subset.
import json, os, re
D='/home/user/maps-scratch/waves/check-M0-a-06/s13'
why=[l.rstrip('\n').split('\t') for l in open(D+'/mut/table.tsv')]
def reds(stage,n):
    f=f'{D}/mut/{stage}/{n}.json'
    if not os.path.exists(f'{D}/mut/{stage}/{n}.rc'): return None
    r=json.load(open(f))
    return sorted({(t['name'].split('/test/')[-1], a['fullName']) for t in r['testResults'] for a in t['assertionResults'] if a['status']=='failed'}), r['numTotalTests'], open(f'{D}/mut/{stage}/{n}.rc').read().strip()
def short(name):
    m=re.search(r'(Q\d+|K3|X\d+|N-19|J1|\(e\)|\(f\)|J:|R:|S:|W3|I:|S4)',name)
    return name[-70:]
print('| id | the fault | red tests (distinct, of the seven changed files @1000) | the first |')
print('|---|---|---|---|')
rows=[('BASE',"the round's base `relevel.ts` under the tree's tests")]+[tuple(x) for x in why]
for n,w in rows:
    p=reds('pins',n)
    if p is None: print(f'| {n} | {w} | PENDING | |'); continue
    rs,tot,rc=p
    if rs:
        print(f"| {n} | {w.replace('LINE 1: ','').replace('LINE 2: ','').replace('LINE 3: ','')} | {len(rs)} | `{rs[0][0].replace('tx/','')}` … {rs[0][1][-80:]} |")
    else:
        nf=reds('nearfull',n); rl=reds('rel',n)
        a='PENDING' if nf is None else f'{len(nf[0])} red of {nf[1]} (exit {nf[2]})'
        b='PENDING' if rl is None else f'{len(rl[0])} red of {rl[1]} (exit {rl[2]}): '+'; '.join(x[0] for x in rl[0])
        print(f"| {n} | {w.replace('LINE 1: ','').replace('LINE 2: ','')} | **0 — SURVIVES**; NEAR full: {a}; RELATED subset @1000: {b} | |")
