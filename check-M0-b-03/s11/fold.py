#!/usr/bin/env python3
"""fold.py: what the chain of check/M0-b-03-close-s11 left, in one reading (for the seat that writes the verdict)."""
import json, glob, os, re
D = '/home/user/maps-scratch/waves/check-M0-b-03/s11'
TREE = '/home/user/maps-architecture/plat/'
def rc(p):
    try: return open(p).read().strip()
    except Exception: return 'MISSING'
def tests(j):
    n = {'passed': 0, 'failed': 0, 'other': 0}; red = []
    for t in j.get('testResults', []):
        for a in t.get('assertionResults', []):
            s = a.get('status')
            if s == 'passed': n['passed'] += 1
            elif s == 'failed': n['failed'] += 1; red.append((t['name'].replace(TREE, '').split('/mirror/')[-1].split('/mirror2/')[-1], a.get('fullName', '')[:150]))
            else: n['other'] += 1
        if t.get('status') == 'failed' and not any(a.get('status') == 'failed' for a in t.get('assertionResults', [])):
            red.append((t['name'].replace(TREE, ''), 'FILE FAILED: ' + (t.get('message') or '')[:200]))
    return n, red
def load(p):
    try: return json.load(open(p))
    except Exception: return None
print('== A gates'); [print(' ', os.path.basename(f)[:-3], rc(f)) for f in sorted(glob.glob(D + '/gates/*.rc'))]
for f in ['lint', 'verify-item', 'verify-notes', 'scan']:
    try: print('  --', f, '|', ' | '.join(open(f'{D}/gates/{f}.log').read().strip().splitlines()[-4:])[:700])
    except Exception: pass
print('== B probes')
for d in ['p4', 'p1', 'p2', 'p3']:
    for f in sorted(glob.glob(f'{D}/{d}/*.rc')):
        name = f[:-3]; j = load(name + '.json'); n, red = tests(j) if j else ({}, [])
        print(' ', d, os.path.basename(name), 'rc', rc(f), n, red[:3])
        try:
            for line in open(name + '.log'):
                if 'PROBE' in line: print('      ', line.strip()[:900])
        except Exception: pass
print('== mutants: stage 1 (hand tests), stage 2 (bench pins)')
import subprocess
ids = subprocess.run(['python3', D + '/mutants.py', D + '/mirror', 'list'], capture_output=True, text=True).stdout.strip().splitlines()
for line in ids:
    i, f, ln, why = line.split('\t')
    h = rc(f'{D}/mut/{i}.hand.rc'); j = load(f'{D}/mut/{i}.hand.json'); killer = ''
    if j:
        n, red = tests(j); killer = f"{n['failed']} red; first: {red[0][0].split('/')[-1]} '{red[0][1][:90]}'" if red else 'no red test'
    s2 = rc(f'{D}/mut/{i}.s2.rc') if os.path.exists(f'{D}/mut/{i}.s2.rc') else ''
    print(f'  {i}\t{f}\t{ln}\t{why[:70]}\thand rc {h}\t{killer}\t{s2}')
print('== D NEAR rc', rc(D + '/near.rc'))
tot = {'passed': 0, 'failed': 0, 'other': 0}; reds = []; files = 0
for f in sorted(glob.glob(D + '/near/*.json')):
    j = load(f)
    if not j: print('  unreadable', f); continue
    n, red = tests(j); files += len(j.get('testResults', []))
    for k in tot: tot[k] += n[k]
    reds += red
print('  files', files, tot, 'seed', rc(D + '/near/seed')); [print('   RED', r) for r in reds]
try: print('  near.log tail:', ' | '.join(open(D + '/near.log').read().strip().splitlines()[-3:])[:500])
except Exception: pass
print('== E scans rc', rc(D + '/scans/scans.rc')); j = load(D + '/scans/scans.json')
if j: print('  ', len(j['testResults']), 'files', tests(j))
print('== F RELATED@1000, seed', rc(D + '/seed'))
tot = {'passed': 0, 'failed': 0, 'other': 0}; reds = []; files = 0; chunks = 0
for f in sorted(glob.glob(D + '/related/chunk-??.json')):
    j = load(f); chunks += 1
    if not j: print('  unreadable', f); continue
    n, red = tests(j); files += len(j.get('testResults', []))
    for k in tot: tot[k] += n[k]
    reds += red
print('  chunks', chunks, 'rcs', ' '.join(rc(f) for f in sorted(glob.glob(D + '/related/chunk-??.rc'))), 'files', files, tot)
try: print('  listed', len(open(D + '/related/files').read().split()))
except Exception: pass
[print('   RED', r) for r in reds]
print('== H the reds alone (tree) and on the base (mirror2)')
try:
    for line in open(D + '/alone/index.txt'):
        n, f = line.split()
        out = [n, f]
        for side in ['tree', 'base']:
            j = load(f'{D}/alone/{n}.{side}.json')
            out.append(f"{side} rc {rc(f'{D}/alone/{n}.{side}.rc')} " + (str(tests(j)) if j else ''))
        print('  ', ' | '.join(out)[:1500])
except Exception as e: print('  none', e)
print('chain.done', os.path.exists(D + '/chain.done'))
