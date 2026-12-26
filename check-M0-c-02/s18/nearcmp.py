# nearcmp.py <near out dir> [<other near out dir>]: the reds of a near.sh run against the base's list reds-j3c.txt (file | title | words | line),
# or, with a second directory, against the reds of that run (the same seed on the base mirror).
import json, glob, sys, os
o = sys.argv[1]
def reds(d):
    P = F = 0; out = {}
    for f in sorted(glob.glob(d + '/*.json')):
        j = json.load(open(f)); P += j['numPassedTests']; F += j['numFailedTests']
        for t in j['testResults']:
            n = 'layout/' + t['name'].split('/packages/layout/')[-1]
            failed = [a for a in t['assertionResults'] if a['status'] == 'failed']
            if t['status'] != 'passed' and not failed: out[(n, '(the file itself)')] = str(t.get('message'))[:200]
            for a in failed: out[(n, a['fullName'])] = (a['failureMessages'] or [''])[0].split('\n')[0]
    return P, F, out
P, F, mine = reds(o)
print(open(o + '/seed').read().strip(), 'seed;', P, 'passed,', F, 'failed (a case read by two jobs counts twice),', len(mine), 'distinct reds')
if len(sys.argv) > 2:
    P2, F2, other = reds(sys.argv[2])
    print('the other run:', P2, 'passed,', F2, 'failed,', len(other), 'distinct reds')
    for k, m in sorted(mine.items()):
        print('  ', 'ALSO RED THERE' + ('' if other.get(k, '')[:90] == m[:90] else ' (other words: ' + other.get(k, '')[:120] + ')') if k in other else 'NOT RED THERE', '|', k[0], '|', k[1][:150], '|', m[:150])
else:
    base = {}
    for l in open('/home/user/maps-architecture/docs/validation/ribbon-switch-2026-12-25/reds-j3c.txt'):
        if l.startswith('#') or ' | ' not in l: continue
        p = [x.strip() for x in l.split(' | ')]; base[(p[0], p[1])] = p[2]
    known = [k for k in mine if k in base]; words = [k for k in known if base[k][:90] != mine[k][:90]]; new = [k for k in mine if k not in base]
    print('on the base list:', len(known), '; of them with other words:', len(words), '; not on it:', len(new))
    for k in words: print('  WORDS |', k[0], '|', k[1][:150], '\n      base:', base[k][:200], '\n      now: ', mine[k][:200])
    for k in new: print('  NEW |', k[0], '|', k[1][:200], '|', mine[k][:300])
    folders = sorted({k[0].split('/')[2] + ('/' + k[0].split('/')[3] if k[0].split('/')[2] == 'growth' else '') for k in mine})
    gone = [k for k in base if any(k[0].startswith('layout/test/' + f + '/') for f in folders) and k not in mine]
    print('on the base list in these folders and green now:', len(gone))
    for k in gone[:40]: print('  GONE |', k[0], '|', k[1][:150])
