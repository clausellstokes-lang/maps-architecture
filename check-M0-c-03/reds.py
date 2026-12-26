#!/usr/bin/env python3
"""reds.py list <near out dir>            : every red of a near.sh run: file | full name | first line of the failure
reds.py cmp <tree out dir> <base out dir> : reds of the tree's run that the base's run lacks, or has with other words (and the reverse)
reds.py new <out dir> <list file> <files out> : reds not on the managing seat's list (file | title | words | line) by name, or with other words;
                                             writes the test files that hold one to <files out> (one path a line, relative to plat/)"""
import json, sys, glob, os, re
def reds(o):
    out = {}
    for f in sorted(glob.glob(o + '/*.json')):
        try: r = json.load(open(f))
        except Exception: continue
        if 'testResults' not in r: continue
        for t in r['testResults']:
            name = 'layout/test/' + t['name'].split('/packages/layout/test/')[-1]
            fa = [a for a in t['assertionResults'] if a['status'] == 'failed']
            for a in fa:
                msg = (a.get('failureMessages') or [''])[0].split('\n')[0].strip()
                out[(name, a['fullName'])] = msg
            if t['status'] != 'passed' and not fa: out[(name, '(the file itself)')] = str(t.get('message', ''))[:200]
    return out
norm = lambda s: re.sub(r'\s+', ' ', s).strip()
if sys.argv[1] == 'list':
    for (n, t), m in sorted(reds(sys.argv[2]).items()): print(f'{n} | {t} | {m}')
elif sys.argv[1] == 'cmp':
    a, b = reds(sys.argv[2]), reds(sys.argv[3])
    ran = {'layout/test/' + l.strip().split('packages/layout/test/')[-1] for l in open(sys.argv[3] + '/files')} if os.path.exists(sys.argv[3] + '/files') else None
    if ran is not None:  # the base ran only some files: the tree's reds are compared in those alone
        skipped = len({k for k in a if k[0] not in ran}); a = {k: v for k, v in a.items() if k[0] in ran}; print(f'files the base ran: {len(ran)}; reds of the tree in other files, not compared: {skipped}')
    print(f'tree reds {len(a)}, base reds {len(b)}, on both with the same words {sum(1 for k in a if k in b and norm(a[k]) == norm(b[k]))}')
    for k in sorted(a):
        if k not in b: print('TREE ONLY:', ' | '.join(k), '|', a[k])
        elif norm(a[k]) != norm(b[k]): print('WORDS DIFFER:', ' | '.join(k), '\n    tree:', a[k], '\n    base:', b[k])
    for k in sorted(b):
        if k not in a: print('BASE ONLY:', ' | '.join(k), '|', b[k])
elif sys.argv[1] == 'new':
    a = reds(sys.argv[2]); known = {}
    for l in open(sys.argv[3]):
        if l.startswith('#') or ' | ' not in l: continue
        p = l.rstrip('\n').split(' | ')
        known[(p[0], norm(p[1]))] = norm(' | '.join(p[2:-1]))
    files = set(); n_new = n_words = 0
    for (n, t), m in sorted(a.items()):
        k = (n, norm(t))
        if k not in known: n_new += 1; files.add(n); print('NOT ON THE LIST:', n, '|', t, '|', m)
        elif known[k] != norm(m): n_words += 1; files.add(n); print('OTHER WORDS:', n, '|', t, '\n    now :', m, '\n    list:', known[k])
    gone = [k for k in known if k not in {(n, norm(t)) for (n, t) in a} and '/backbone/' not in k[0]]
    print(f'reds {len(a)}, on the list with its words {len(a) - n_new - n_words}, not on the list {n_new}, other words {n_words}; on the list (not backbone) and green here {len(gone)}')
    for k in sorted(gone): print('LISTED, GREEN HERE:', ' | '.join(k))
    open(sys.argv[4], 'w').write(''.join('packages/' + f + '\n' for f in sorted(files)))
