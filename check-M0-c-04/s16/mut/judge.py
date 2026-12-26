# judge.py <report.json> : exit 1 when the report has a failed test that the unmutated tree's NEAR (near/*.json) does not have
# (the mutant is killed), 0 when none (it lives so far), 3 when a file did not load (a broken mutant, not a kill).
import json, sys, glob, os
D = '/home/user/maps-scratch/waves/check-M0-c-04/s16'
def rel(n): return 'packages/' + n.split('/packages/', 1)[1]
base = set()
for p in glob.glob(D + '/near/*.json'):
    for t in json.load(open(p))['testResults']:
        for a in t['assertionResults']:
            if a['status'] == 'failed': base.add((rel(t['name']), a['fullName']))
try: r = json.load(open(sys.argv[1]))
except Exception as e: print('no report', e); sys.exit(3)
new = []; broken = []
for t in r['testResults']:
    fa = [a for a in t['assertionResults'] if a['status'] == 'failed']
    if t['status'] == 'failed' and not fa: broken.append(rel(t['name']) + ' ' + str(t.get('message', ''))[:300])   # a file that did not load; one a bail left unrun is no fault
    new += [(rel(t['name']), a['fullName'], (a.get('failureMessages') or [''])[0][:240].replace('\n', ' ')) for a in fa if (rel(t['name']), a['fullName']) not in base]
for n in new: print('KILLED BY', n[0].split('/')[-1], '>', n[1][:160], '|', n[2])
if new: sys.exit(1)
if broken:
    print('BROKEN', broken); sys.exit(3)
ran = sum(1 for t in r['testResults'] for a in t['assertionResults'] if a['status'] == 'passed')
print('LIVES:', ran, 'tests green,', sum(1 for t in r['testResults'] for a in t['assertionResults'] if a['status'] == 'failed'), 'red as on the tree')
sys.exit(0)
