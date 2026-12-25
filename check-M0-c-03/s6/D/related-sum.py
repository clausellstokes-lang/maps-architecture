#!/usr/bin/env python3
"""related-sum.py : RELATED's chunks summed from their JSON reports; every red named."""
import json, glob, os
D = '/home/user/maps-scratch/waves/check-M0-c-03/s6/D/related'
files = open(D + '/files').read().split()
seen = set(); p = f = sk = 0; reds = []; bad = []
for c in sorted(glob.glob(D + '/chunk-*.files')):
    n = c[:-6]
    rc = open(n + '.rc').read().strip() if os.path.exists(n + '.rc') else 'none'
    try: r = json.load(open(n + '.json'))
    except Exception: bad.append((os.path.basename(n), rc)); continue
    p += r['numPassedTests']; f += r['numFailedTests']; sk += r.get('numPendingTests', 0)
    for t in r['testResults']:
        seen.add(t['name'])
        fa = [a for a in t['assertionResults'] if a['status'] == 'failed']
        reds += [(os.path.basename(n), t['name'].split('/plat/')[-1], a['fullName'], (a.get('failureMessages') or [''])[0][:300]) for a in fa]
        if t['status'] != 'passed' and not fa: reds.append((os.path.basename(n), t['name'].split('/plat/')[-1], '(the file itself)', str(t.get('message', ''))[:300]))
print(f'RELATED@1000 seed 20261225: {len(seen)} of {len(files)} files, {p} passed, {f} failed, {sk} skipped; chunks without a report: {bad}; files not run: {sorted(set(files) - seen)[:5]}')
for r in reds: print('  RED', *r, sep=' | ')
