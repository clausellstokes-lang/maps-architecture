#!/usr/bin/env python3
# fold.py — check/M0-c-02-close-s8, re-entry 1: the fold of chain r2 (run it once chain.done exists; it only reads).
import json, glob, os
D = '/home/user/maps-scratch/waves/check-M0-c-02/s8'; O = D + '/r2'
def rc(p):
    try: return open(p).read().strip()
    except FileNotFoundError: return 'MISSING'
def rep(p):
    try: return json.load(open(p))
    except Exception as e: return None
print('== 1 the five undeclared RELATED reds: ALONE in the tree (alone-*) and on the base mirror mb (mb-*), PLAT_FUZZ_RUNS=1000, seed 20261225')
for n in ['drift', 'trim', 'run', 'coverage', 'rungs8']:
    for side in ['alone', 'mb']:
        r = rep(f'{O}/{side}-{n}.json')
        if r is None: print(f'  {side}-{n}: rc {rc(f"{O}/{side}-{n}.rc")} NO REPORT'); continue
        print(f'  {side}-{n}: rc {rc(f"{O}/{side}-{n}.rc")} {r["numPassedTests"]} passed, {r["numFailedTests"]} failed')
        for t in r['testResults']:
            for a in t['assertionResults']:
                if a['status'] == 'failed':
                    print('      red:', a['fullName'][:150]); print('          ', a['failureMessages'][0].split('\n')[0][:200])
            if t['status'] != 'passed' and not any(a['status'] == 'failed' for a in t['assertionResults']): print('      FILE RED:', str(t.get('message', ''))[:300])
print('   RULE: red on BOTH sides with the same message = the base\'s, a note; red alone and GREEN on mb = charged to the round (expected: drift only, the builder\'s N-96).')
print('== 2 s3seeds, the whole list (PLAT_SITE_SEEDS=full), cell by cell')
P = F = 0; ran = set(); every = set()
for l in open(O + '/s3jobs.tsv'):
    n = l.split('\t')[0]; r = rep(f'{O}/{n}.json')
    if r is None: print(f'  {n}: rc {rc(f"{O}/{n}.rc")} NO REPORT'); continue
    secs = sum((t['endTime'] - t['startTime']) for t in r['testResults']) / 1000
    print(f'  {n}: rc {rc(f"{O}/{n}.rc")} {r["numPassedTests"]} passed, {r["numFailedTests"]} failed, {round(secs)} s')
    P += r['numPassedTests']; F += r['numFailedTests']
    for t in r['testResults']:
        for a in t['assertionResults']:
            every.add(a['fullName'])
            if a['status'] in ('passed', 'failed'): ran.add(a['fullName'])
            if a['status'] == 'failed': print('      red:', a['fullName'][-160:]); print('          ', a['failureMessages'][0].split('\n')[0][:300])
print(f'  TOTAL {P} passed, {F} failed; cases run {len(ran)} of {len(every)} registered (expected 123 of 123)')
for c in sorted(every - ran): print('    NOT RUN:', c[-120:])
print('== 3 the committed traces, read by traceLine before each layStrips call (store/ma2.jsonl AFTER, store/mb2.jsonl BEFORE)')
def load(p):
    d = {}
    try:
        for l in open(p):
            r = json.loads(l); d[r['name']] = r
    except FileNotFoundError: pass
    return d
A = load(D + '/store/ma2.jsonl'); B = load(D + '/store/mb2.jsonl')
for n in sorted(set(A) | set(B)):
    a = A.get(n); b = B.get(n)
    if a is None or b is None: print(f'  {n}: only on {"AFTER" if b is None else "BEFORE"}'); continue
    ta = {s['enceinte']: s.get('trace') for s in a['strips']}; tb = {s['enceinte']: s.get('trace') for s in b['strips']}
    out = []
    for e in sorted(set(ta) | set(tb)):
        x = ta.get(e); y = tb.get(e)
        out.append(f'{e} trace {"EQUAL" if x == y and x is not None else "MOVED" if x and y else "one side only"} ({(y or {}).get("points")} -> {(x or {}).get("points")} points)')
    sa = {s['enceinte']: (s.get('faces'), s.get('nLines'), s.get('longestSideCm'), s.get('loose'), s.get('lines')) for s in a['strips']}
    sb = {s['enceinte']: (s.get('faces'), s.get('nLines'), s.get('longestSideCm'), s.get('loose'), s.get('lines')) for s in b['strips']}
    print(f'  {n}: refused before {bool(b["refusals"])} after {bool(a["refusals"])}; bugs before {b["bugs"]} after {a["bugs"]}; ' + '; '.join(out))
    for e in sorted(set(sa) | set(sb)):
        print(f'      {e} strips BEFORE faces {sb.get(e, [None])[0]} longest side {sb.get(e, [None]*3)[2]} cm | AFTER faces {sa.get(e, [None])[0]} longest side {sa.get(e, [None]*3)[2]} cm loose {sa.get(e, [None]*4)[3]}; lines {"EQUAL" if sa.get(e, [0]*5)[4] == sb.get(e, [1]*5)[4] else "MOVED"}')
    print(f'      warnings AFTER {a["warnings"]}')
print('   EXPECTED by the round\'s shift sentences: the first wall\'s trace EQUAL in every town here; a later wall\'s trace EQUAL where the first wall\'s strips are equal')
print('   (flat/river/relief-60: lines 1-3 move no trace that committed; line 8 moves strips, not traces); on relief-3000 the first wall\'s strips move (line 7), so stage 2')
print('   runs on other ground and its trace may move with it: a declared consequence, to be said. A first-wall trace MOVED, or a later trace MOVED on a town whose')
print('   first-wall strips are EQUAL, is NOT covered by the round\'s declaration: look into it before the verdict (replay the trace inputs on both sides).')
