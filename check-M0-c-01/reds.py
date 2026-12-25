#!/usr/bin/env python3
"""reds.py: the reds of this check's run of the four neighbour folders at 10 runs (near10/*.json) against the builder's run
(/home/user/maps-scratch/waves/near10/*.json, the 49 it declares one by one in the notes' section 'Hardening round S9')."""
import json, glob, collections
def reds(d):
    out = {}; files = set(); tests = 0
    for f in glob.glob(d + '/*.json'):
        try: r = json.load(open(f))
        except Exception as e: print('unreadable', f, e); continue
        for t in r['testResults']:
            name = t['name'].split('/plat/')[-1]; files.add(name)
            for a in t['assertionResults']:
                if a['status'] in ('passed', 'failed'): tests += 1
                if a['status'] == 'failed': out[(name, a['fullName'])] = (a.get('failureMessages') or [''])[0][:300].replace('\n', ' ')
            if t['status'] != 'passed' and not any(a['status'] == 'failed' for a in t['assertionResults']): out[(name, '(the file itself)')] = str(t.get('message', ''))[:300]
    return out, files, tests
B, bf, bt = reds('/home/user/maps-scratch/waves/near10')
C, cf, ct = reds('/home/user/maps-scratch/waves/check-M0-c-01/near10')
fold = lambda s: collections.Counter(k[0].split('/')[3] for k in s)
print(f"builder: {len(bf)} files, {bt} tests run, {len(B)} red {dict(fold(B))}")
print(f"this check: {len(cf)} files, {ct} tests run, {len(C)} red {dict(fold(C))}")
print(f"red in both: {len(set(B) & set(C))}")
print("RED HERE AND NOT IN THE BUILDER'S RUN (each to be judged: the head's declared list, a seed-dependent case, or the round's):")
for k in sorted(set(C) - set(B)): print('  ', k[0], '>', k[1][:200], '::', C[k][:260])
print("red in the builder's run and green here:")
for k in sorted(set(B) - set(C)): print('  ', k[0], '>', k[1][:200])
