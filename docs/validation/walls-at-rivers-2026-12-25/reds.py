# The red tests of one near.sh report folder, one line a red: python3 reds.py <folder> <base list> <heading> > out. Line numbers fall away in the comparison.
import json, glob, re, sys
folder, base, head = sys.argv[1:4]
rows = {}; ran = ok = 0
for f in sorted(glob.glob(folder + '/*.json')):
    for t in json.load(open(f, encoding='utf-8')).get('testResults', []):
        file = 'layout/test/' + t['name'].split('/layout/test/')[1]
        for a in t['assertionResults']:
            if a['status'] == 'passed': ok += 1
            if a['status'] != 'failed': continue
            m = (a.get('failureMessages') or [''])[0]
            n = re.search(re.escape(file.split('/')[-1]) + r':(\d+)', m)
            rows[file, a['fullName'].strip()] = (m.split('\n')[0][:220], n.group(1) if n else '-')
old = {}
for l in open(base, encoding='utf-8'):
    p = l.rstrip('\n').split(' | ')
    if p[0] in ('N', 'W', '='): p = p[1:]   # a list this script wrote
    if l[0] != '#' and len(p) >= 3: old[p[0], ' | '.join(p[1:-2]).strip()] = p[-2][:220]
print('# ' + head)
print(f'# {ok} passed, {len(rows)} failed; mark N: not on the list before it, W: there with other words, =: the same')
for k, (m, n) in sorted(rows.items()):
    print(('N' if k not in old else '=' if old[k] == m else 'W') + ' | ' + ' | '.join([*k, m, n]))
gone = sorted(k for k in old if k not in rows)
print(f'# Green now, red before: {len(gone)}')
for k in gone: print('# ' + ' | '.join(k))
