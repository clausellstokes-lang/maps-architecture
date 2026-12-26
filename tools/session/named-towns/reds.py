#!/usr/bin/env python3
"""reds.py <red list, e.g. reds-j3e.txt> <vitest json report> ...   holds the reds of a run against a list of known ones.
A line a red: KNOWN (same words), WORDS (known, other words now), NEW (not on the list); GREEN (on the list, its file ran, not red).
A list's line is 'file | title | message | line'. The lists leave out some folders (the ladders): then give a base copy's report as list: a .json file."""
import json, sys
cut = lambda m: m.split(' //')[0].split('\n')[0].strip()[:160]
rel = lambda f: f.split('test/', 1)[1]
def report(p):
    for t in json.load(open(p))['testResults']:
        f = rel(t['name'].replace('/test/', '/\0', 1).replace('\0', 'test/'))
        bad = [a for a in t['assertionResults'] if a['status'] == 'failed']
        yield f, {(f, ' '.join(a['ancestorTitles'] + [a['title']])): cut(a['failureMessages'][0]) for a in bad}, (t['endTime'] - t['startTime']) / 1000
        if t['status'] == 'failed' and not bad: print('FILE', f, str(t.get('message'))[:200])
known = {}
if sys.argv[1].endswith('.json'):
    for _, r, _ in report(sys.argv[1]): known.update(r)
else:
    for l in open(sys.argv[1]):
        if l.startswith('#') or l.count(' | ') < 3: continue
        a, m, _ = l.rstrip('\n').rsplit(' | ', 2); f, t = a.split(' | ', 1); known[(rel(f), t.strip())] = cut(m)
seen, files = {}, set()
for p in sys.argv[2:]:
    for f, r, s in report(p): files.add(f); seen.update(r); print(f'-- {f}: {len(r)} red, {s:.0f} s')
for k, m in sorted(seen.items()):
    w = known.get(k); print('NEW' if w is None else 'KNOWN' if w == m else 'WORDS', *k, m, *([] if w in (None, m) else ['WAS ' + w]), sep=' | ')
for k in sorted(known):
    if k[0] in files and k not in seen: print('GREEN', *k, sep=' | ')
