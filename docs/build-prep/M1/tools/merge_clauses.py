#!/usr/bin/env python3
"""Merges part B's readers' files (refresh/K1..K5.json, then the refuter's R.json) onto October's scope.json:
writes scope-2026-12-22.json and .md. New clauses are numbered after 132 in reader order; numbers are stable while the
readers' files keep their order. A clause entry: {n | new, clause?, sources, mark, why, m0, crossing, tests, struck}."""
import json, os, sys, collections
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MARKS = {'buildable-now', 'when-m0-lands', 'needs-crossing', 'research-side', 'struck'}
old = {c['n']: c for c in json.load(open(F + '/scope.json'))['clauses']}
out, errs, nxt, newid = {}, [], 133, {}
for k in ['K1', 'K2', 'K3', 'K4', 'K5', 'R']:
    p = f'{F}/refresh/{k}.json'
    if not os.path.exists(p):
        print('absent', p); continue
    d = json.load(open(p))
    for e in d['clauses']:
        if e.get('mark') not in MARKS: errs.append(f'{k}: mark {e.get("mark")!r} on {e.get("n") or e.get("new")}')
        if e.get('n') is not None:
            n = int(e['n'])
            if n not in old and n not in out: errs.append(f'{k}: no clause {n}'); continue
        elif e['new'] in newid: n = newid[e['new']]
        else:
            n = nxt; nxt += 1; newid[e['new']] = n
        o = old.get(n, {})
        prev = out.get(n, {})
        r = dict(n=n, kind=o.get('kind', 'new-2026-12'), clause=e.get('clause') or prev.get('clause') or o.get('clause'),
                 sources=e.get('sources') or prev.get('sources') or o.get('sources'), mark=e['mark'], why=e.get('why', ''),
                 m0=e.get('m0', prev.get('m0', [])), crossing=e.get('crossing', prev.get('crossing', [])),
                 tests=e.get('tests', prev.get('tests', [])), group=e.get('group', prev.get('group', '')), reader=k)
        if e.get('new'): r['temp'] = e['new']
        if k != 'R' and n in out and n in old: errs.append(f'{k}: clause {n} already read by {out[n]["reader"]}')
        if not r['clause'] or not r['sources']: errs.append(f'{k}: clause {n} has no text or source')
        if r['mark'] != 'buildable-now' and not r['why']: errs.append(f'{k}: clause {n} marked {r["mark"]} without a reason')
        out[n] = r
for n in old:
    if n not in out: errs.append(f'clause {n} read by nobody')
cl = [out[n] for n in sorted(out)]
cnt = collections.Counter(c['mark'] for c in cl)
json.dump(dict(date='2026-12-22', base='scope.json (2026-10-05)', counts=cnt, clauses=cl), open(F + '/scope-2026-12-22.json', 'w'), indent=1, ensure_ascii=False)
esc = lambda s: str(s).replace('|', '/').replace('\n', ' ')
md = ['# M1 scope, refreshed 2026-12-22', '', '*Written by `tools/merge_clauses.py` from `refresh/`. Clauses 1 to 132 keep October\'s numbers; later ones are new. The JSON twin is what the validator reads.*', '',
      ', '.join(f'{v} {k}' for k, v in cnt.most_common()) + f'; {len(cl)} clauses.', '', '| # | clause | source | mark | why, and what it waits for |', '|---|---|---|---|---|']
md += [f"| {c['n']} | {esc(c['clause'])} | {esc('; '.join(c['sources']))} | {c['mark']} | {esc(c['why'])}{esc(' M0: ' + ', '.join(c['m0'])) if c['m0'] else ''}{esc(' Crossing: ' + ', '.join(c['crossing'])) if c['crossing'] else ''} |" for c in cl]
open(F + '/scope-2026-12-22.md', 'w').write('\n'.join(md) + '\n')
print(len(cl), dict(cnt)); [print('RED', e) for e in errs]; sys.exit(1 if errs else 0)
