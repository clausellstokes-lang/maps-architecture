#!/usr/bin/env python3
"""sum.py — every figure of the chain, read from its files (nothing is run). python3 sum.py > summary.txt"""
import json, os, glob, collections, subprocess
D = '/home/user/maps-scratch/waves/check-M0-c-01/s7'
def rc(p):
    try: return open(p).read().strip()
    except Exception: return 'MISSING'
def recs(name):
    p = f'{D}/store/{name}.jsonl'
    if not os.path.exists(p): return {}
    return {json.loads(l)['key']: json.loads(l) for l in open(p) if l.strip()}
def cls(c): return 'committed' if c == 'committed' else c[:70]
print('== chain: done', os.path.exists(D + '/chain.done'))
print('== gates:', {os.path.basename(p)[:-3]: rc(p) for p in sorted(glob.glob(D + '/gates/*.rc'))})
print('== store rc:', {os.path.basename(p)[:-3]: rc(p) for p in sorted(glob.glob(D + '/store/*.rc'))})
print('\n== LINE 1, the towns (S1-S3)')
for n in ('town-mb-c239', 'town-ma-c239', 'town-mb-c91', 'town-ma-c91', 'town-mb-c242', 'town-ma-c242'):
    for k, r in recs(n).items(): print(' ', n, json.dumps(r)[:900])
print('\n== the pin construction on other seeds (p1, p1x)')
for side in ('ma', 'mb'):
    a = {**recs('p1-' + side), **recs('p1x-' + side)}
    print(' ', side, len(a), 'slices:', dict(collections.Counter(cls(r['commit']) for r in a.values())))
    if side == 'ma':
        bad = [k for k, r in a.items() if not (r['atWant'] and r['sameEdge'] and r['commit'] == 'committed' and r['vAt'] == [r['now']])]
        print('    not (at the own walk point, same edge, committed, vertex at the point):', bad)
        print('    lattice moved by the pond (routes/T differ from dry; the pond met a lattice edge):', [k for k, r in a.items() if not r['lattEq']])
        print('    shore distance after: min', min(r['nowShore'] for r in a.values()), 'max', max(r['nowShore'] for r in a.values()))
print('\n== own hand ponds (hand)')
for side in ('ma', 'mb'):
    a = {**recs(f'hand-{side}-a'), **recs(f'hand-{side}-b')}
    if not a: continue
    moved = {k: r for k, r in a.items() if r['wasShore'] <= 27}
    print(' ', side, len(a), 'slices,', len(moved), 'with the gate within 27 cm:', dict(collections.Counter(cls(r['commit']) for r in moved.values())), '| controls:', dict(collections.Counter(cls(r['commit']) for k, r in a.items() if k not in moved)))
    if side == 'ma':
        for k, r in moved.items():
            g = [x for x in r['gates'] if x['o'] == int(k.split('/')[2])]
            ok = r['atWant'] and r['sameEdge'] and r['othersEq'] and r['outlineEq'] and r['holds'] and g and g[0]['onOutline'] and g[0]['site'] and g[0]['dest'] == [g[0]['at']] and g[0]['shore'] > 27 and not g[0]['wet']
            if not ok or r['commit'] != 'committed': print('    ', k, 'slice ok' if ok else 'SLICE NOT AS ASKED', '| atWant', r['atWant'], 'tieInward', r['tieInward'], '| eq', r['routesEq'], r['TEq'], r['selEq'], r['reportEq'], '|', cls(r['commit']))
        print('    two-sided ties (want has two points):', sum(1 for r in moved.values() if len(r['want']['at']) == 2), 'taken inward:', sum(1 for r in moved.values() if r['tieInward']))
        print('    min gap from a moved gate to another outline vertex (cm):', min((g['minGap'] for r in moved.values() for g in r['gates']), default=None))
        print('    unmoved (control) slices equal to dry in the gate:', all(r['now'] == r['was'] for k, r in a.items() if k not in moved))
print('\n== hugging edges (hug, ma)')
for k, r in recs('hug-ma').items():
    print(' ', k, 'hugged', r['hugged'], 'edgeNew', r['edgeNew'], 'usesShut', r['usesShut'], 'gates', len(r['gates']), 'of n', r['n'], 'unserved', r['unserved'], 'dropped', r['dropped'], 'TEqDry', r['TEqDry'], 'selEqDry', r['selEqDry'], 'othersEqDry', r['othersEqDry'], 'holds', r['holds'], '|', cls(r['commit']), '| allClear', all(g['shore'] > 27 and not g['wet'] and g['onOutline'] and g['site'] for g in r['gates']))
print('\n== NO SHIFT: digests ma vs mb')
for fam in ('dry', 'river', 'riverc', 'city'):
    a, b = recs(fam + '-ma'), recs(fam + '-mb')
    keys = sorted(set(a) | set(b))
    diff = [k for k in keys if a.get(k, {}).get('digest') != b.get(k, {}).get('digest')]
    thr = [k for k in keys if 'THROW' in a.get(k, {}) or 'THROW' in b.get(k, {})]
    print(f'  {fam}: ma {len(a)} mb {len(b)} records; digests differ on {len(diff)}; throws {thr}')
    for k in diff:
        ra, rb = a.get(k, {}), b.get(k, {})
        print('     differs', k, '| before: minShore', rb.get('minShore'), 'commit', cls(rb.get('commit', '?')), '| after: minShore', ra.get('minShore'), 'commit', cls(ra.get('commit', '?')), 'vOk', ra.get('vOk'))
    if fam.startswith('river'):
        near_b = [k for k in keys if b.get(k, {}).get('minShore', 1e9) <= 27]
        near_a = [k for k in keys if a.get(k, {}).get('minShore', 1e9) <= 27]
        print(f'     slices with a gate within 27 cm of the shore: before {near_b} after {near_a}; gate in water: before', [k for k in keys if b.get(k, {}).get('anyWet')], 'after', [k for k in keys if a.get(k, {}).get('anyWet')])
        print('     after: every gate one point in every record:', all(r.get('allOn') for r in a.values()), '| outline holds:', all(r.get('holds') for r in a.values()), '| n = gates + unserved + drops:', all(r['n'] == r['g'] + len(r['unserved']) + sum(1 for x in r['rungs'] if x[0] == 'drop') for r in a.values() if 'n' in r), '| min gap gate-outline vertex', min((r['minGap'] for r in a.values() if 'minGap' in r), default=None))
        if fam == 'riverc':
            print('     census, commit outcomes before:', dict(collections.Counter(cls(r.get('commit', '?')) for r in b.values())))
            print('     census, commit outcomes after :', dict(collections.Counter(cls(r.get('commit', '?')) for r in a.values())), '| gate vertices at their points:', dict(collections.Counter(str(r.get('vOk')) for r in a.values())))
print('\n== pins on the BEFORE side (shore, decks, one-selection, lattice-rows, lattice-rows-base on mb)')
try:
    r = json.load(open(D + '/store/pins-mb.json'))
    for t in r['testResults']:
        f = [x for x in t['assertionResults'] if x['status'] == 'failed']; p = [x for x in t['assertionResults'] if x['status'] == 'passed']
        print('  ', t['name'].split('/siting/')[-1], 'passed', len(p), 'failed', len(f))
        for x in f: print('      red:', x['title'][:110], '|', (x.get('failureMessages') or [''])[0].split('\n')[0][:150])
except Exception as e: print('  no report', e)
print('\n== mutants')
tab = {}
try:
    for l in subprocess.run(['python3', D + '/mutants.py', 'list'], capture_output=True, text=True).stdout.splitlines():
        i, f, d = [x.strip() for x in l.split('|')]; tab[i] = (f, d)
except Exception: pass
for i in ['BASE'] + list(tab):
    c = rc(f'{D}/mut/{i}.rc'); reds = []
    try:
        r = json.load(open(f'{D}/mut/{i}.json'))
        reds = [t['name'].split('/siting/')[-1].replace('.test.ts', '') + ': ' + x['title'][:60] for t in r['testResults'] for x in t['assertionResults'] if x['status'] == 'failed']
        reds += [t['name'].split('/siting/')[-1] + ' (file) ' + str(t.get('message', ''))[:80] for t in r['testResults'] if t['status'] != 'passed' and not any(x['status'] == 'failed' for x in t['assertionResults'])]
        tot = f"{r['numPassedTests']} passed {r['numFailedTests']} failed"
    except Exception: tot = 'no report'
    print(f"  {i:5} {tab.get(i, ('', 'no mutation'))[0]:12} {tab.get(i, ('', 'no mutation'))[1]:70} rc {c} {tot} {'KILLED' if c not in ('0', 'MISSING') else ('SURVIVED' if c == '0' and i != 'BASE' else '')}")
    for x in reds[:4]: print('          ', x)
    if len(reds) > 4: print('           …', len(reds) - 4, 'more')
print('  restore log:', open(D + '/mut/restore.log').read().strip() if os.path.exists(D + '/mut/restore.log') else 'MISSING')
print('\n== NEAR'); print(' ', rc(D + '/near/near.rc'), open(D + '/near/near.log').read().strip()[-600:] if os.path.exists(D + '/near/near.log') else '')
print('\n== scan test'); print(' ', rc(D + '/gates/scantests.rc'))
print('\n== RELATED@1000')
files = open(D + '/related/files.txt').read().split() if os.path.exists(D + '/related/files.txt') else []
seen = set(); p = f = 0; reds = []; chunks = sorted(glob.glob(D + '/related/chunk-*.rc')); norep = []
for c in chunks:
    try: r = json.load(open(c[:-3] + '.json'))
    except Exception: norep.append(os.path.basename(c)); continue
    p += r['numPassedTests']; f += r['numFailedTests']
    for t in r['testResults']:
        seen.add(t['name'])
        fa = [x for x in t['assertionResults'] if x['status'] == 'failed']
        reds += [t['name'].split('/plat/')[-1] + ' > ' + x['fullName'][:150] for x in fa]
        if t['status'] != 'passed' and not fa: reds.append(t['name'].split('/plat/')[-1] + ' > (the file itself) ' + str(t.get('message', ''))[:160])
nchunks = sum(1 for _ in open(D + '/related/chunks.txt')) if os.path.exists(D + '/related/chunks.txt') else 0
print(f"  list rc {rc(D + '/related/list.rc')}; {len(files)} files in {nchunks} chunks; chunks with rc {len(chunks)} ({dict(collections.Counter(rc(c) for c in chunks))}); files seen {len(seen & set(files))}; {p} passed, {f} failed; seed {rc(D + '/related/seed')}; chunks without a report {norep}; files not run {sorted(set(files) - seen)[:5]}")
for x in reds: print('    red:', x)
print('\n== landed:verify'); print(' ', rc(D + '/gates/verify.rc'), open(D + '/gates/verify.log').read().strip()[-500:] if os.path.exists(D + '/gates/verify.log') else '')
print('\n== scan'); print(' ', rc(D + '/gates/scan.rc'), open(D + '/gates/scan.log').read().strip()[-700:] if os.path.exists(D + '/gates/scan.log') else '')
