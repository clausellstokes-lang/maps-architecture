#!/usr/bin/env python3
# redcmp.py <tree out dir> <base out dir>: each red test of the tree's run with its first failure message, and the base's for the same test.
import glob, json, sys, re
def reds(d):
    out = {}
    tot = [0, 0, 0]
    for f in sorted(glob.glob(d + '/*.json')):
        try:
            r = json.load(open(f))
        except Exception as e:
            print('UNREADABLE', f, e); continue
        for t in r['testResults']:
            name = t['name']
            for root in ('/home/user/maps-architecture/plat/', '/home/user/maps-scratch/waves/check-M0-c-04/s20/base/', '/home/user/maps-scratch/waves/check-M0-c-04/s20/m0/'):
                if name.startswith(root): name = name[len(root):]
            if t['status'] != 'passed' and not t['assertionResults']:
                out[(name, '<file did not load>')] = (t.get('message') or '')[:400]
            for a in t['assertionResults']:
                if a['status'] == 'passed': tot[0] += 1
                elif a['status'] == 'failed':
                    tot[1] += 1
                    out[(name, a['fullName'])] = ' | '.join(m.split('\n')[0][:330] for m in a.get('failureMessages', [])[:2])
                else: tot[2] += 1
    return out, tot
a, ta = reds(sys.argv[1]); b, tb = reds(sys.argv[2])
print('tree passed/failed/other', ta, 'base', tb)
for k in sorted(a):
    print('\nRED', k[0], '>', k[1][:150]); print('  tree:', a[k]); print('  base:', b.get(k, '<<NOT RED ON THE BASE>>'))
    if k in b: print('  SAME WORDS' if a[k] == b[k] else '  DIFFERENT WORDS')
print('\nred on the base only:')
for k in sorted(b):
    if k not in a: print('  ', k[0], '>', k[1][:160], '\n      ', b[k][:300])
