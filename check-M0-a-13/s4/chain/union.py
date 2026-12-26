#!/usr/bin/env python3
"""check/M0-a-13-close-s4: sums RELATED@1000's chunk reports (chain/rel-NN.json) and lists every red with its message."""
import json, glob, os, sys
C = os.path.dirname(os.path.abspath(__file__))
n = int(open(C + '/chunks.txt').read())
want = [l.strip() for l in open(C + '/related-files.txt') if l.strip()]
seen = {}
tot = dict(fileRuns=0, tests=0, passed=0, failed=0, pending=0, todo=0)
rcs = []
reds = []
missing = []
for i in range(1, n + 1):
    k = '%02d' % i
    rcp = f'{C}/rel-{k}.rc'
    if not os.path.exists(rcp):
        missing.append(k)
        continue
    rcs.append((k, open(rcp).read().strip()))
    j = json.load(open(f'{C}/rel-{k}.json'))
    tot['tests'] += j['numTotalTests']; tot['passed'] += j['numPassedTests']; tot['failed'] += j['numFailedTests']
    tot['pending'] += j.get('numPendingTests', 0); tot['todo'] += j.get('numTodoTests', 0)
    for t in j['testResults']:
        tot['fileRuns'] += 1
        seen[t['name']] = seen.get(t['name'], 0) + 1
        bad = [a for a in t['assertionResults'] if a['status'] == 'failed']
        if t['status'] == 'failed' and not bad:
            reds.append((k, t['name'].split('plat/')[-1], '(the file itself)', (t.get('message') or '')[:300].replace('\n', ' ')))
        for a in bad:
            reds.append((k, t['name'].split('plat/')[-1], a['fullName'], ((a.get('failureMessages') or [''])[0])[:300].replace('\n', ' ')))
print('chunks with an exit code: %d of %d; missing: %s' % (len(rcs), n, ' '.join(missing) or 'none'))
print('exit codes:', ' '.join(f'{k}:{r}' for k, r in rcs))
print('file runs %(fileRuns)d, tests %(tests)d, passed %(passed)d, failed %(failed)d, skipped %(pending)d, todo %(todo)d' % tot)
print('distinct files reported %d of %d listed; listed but unreported: %d' % (len(seen), len(want), len([w for w in want if w not in seen])))
warp = [f for f in seen if '/test/warp/' in f]
print('files of packages/kernel/test/warp reported: %d' % len(warp))
for r in reds:
    print('RED chunk %s | %s | %s | %s' % r)
