#!/usr/bin/env python3
"""The long run's reader (longrun.sh). usage: longrun-sum.py <site|fusion|edge> <results dir>
site   — runs, runs refused, and per refusal class (stage, code, the detail with its numbers masked) its runs: fixture, configuration, seed
fusion — runs, bugs, restarts, S8's refused faces, kerb reads refused, S8 = S9 beyond the bound, and the seeds of each; S8's time
edge   — per fixture: seeds, handling counts, failures and lawful-input refusals, each named (the first few of each)
Everything else is in the result files; nothing is judged here."""
import collections
import glob
import json
import re
import sys

kind, d = sys.argv[1:3]
files = sorted(glob.glob(d + '/*.json'))
if kind == 'site':
    rs = [r for f in files for r in json.load(open(f))['records']]
    cls = collections.defaultdict(list)
    for r in rs:
        for st, x in r['refusals'].items():
            text = re.sub(r'-?\d+(?:\.\d+)?', '#', x['detail'])[:170]
            cls[(st, x['code'], text)].append(f"{r['fixture']} {r['config']} {r['seed']}")
    bad = [r for r in rs if r['refusals'] or r['bugs']]
    print(f"site: {len(files)} chunks, {len(rs)} runs, {len(bad)} with a refused stage or a bug entry")
    for (st, code, text), who in sorted(cls.items(), key=lambda t: -len(t[1])):
        print(f"  {st} {code} x{len(who)}: {text}\n      " + '; '.join(who[:24]) + (f' … and {len(who) - 24} more' if len(who) > 24 else ''))
    other = [f"{r['fixture']} {r['config']} {r['seed']}: {r['bugs'][:3]}" for r in bad if not r['refusals']]
    if other:
        print('  bug entries with no recorded refusal: ' + '; '.join(other[:12]))
elif kind == 'fusion':
    rs = [r for f in files for r in json.load(open(f))['records']]
    print(f'fusion: {len(files)} chunks, {len(rs)} runs')
    for run in sorted({r['run'] for r in rs}):
        q = [r for r in rs if r['run'] == run]
        s8 = sorted(r['stampsMs'].get('S8', 0) for r in q)
        hd = [r['hausdorff'] for r in q]
        print(f"  {run}: {len(q)} seeds; S8 median {s8[len(s8) // 2] / 1000:.0f} s, largest {s8[-1] / 1000:.0f} s; restarts {sum(r['restarts'] for r in q)}; "
              f"blocks {sum(r['faces']['blocks'] for r in q)}; exact share {sum(h['zero'] for h in hd) / max(1, sum(h['compared'] for h in hd)):.4f}")
        for name, get in (('bugs', lambda r: len(r['bugs'])), ('s8 refused faces', lambda r: r['faces']['s8Refused']), ('beyond the bound', lambda r: r['hausdorff']['beyond']),
                          ('s9 refused', lambda r: r['hausdorff']['s9Refused']), ('kerb reads refused', lambda r: r['hausdorff']['kerbReads']), ('drift beyond', lambda r: r['hausdorff']['driftBeyond']),
                          ('commit differs', lambda r: r['hausdorff']['commit'])):
            hit = [(r['seed'], get(r)) for r in q if get(r)]
            print(f"    {name}: {sum(n for _, n in hit)} on {len(hit)} seeds" + (': ' + ' '.join(f'{s}({n})' for s, n in hit[:40]) + (' …' if len(hit) > 40 else '') if hit else ''))
        for r in q:
            if r['bugs']:
                print(f"    seed {r['seed']}: {r['bugs'][:3]}")
else:
    by = collections.defaultdict(list)
    for f in files:
        x = json.load(open(f))
        if not x.get('none'):
            by[(x['index'], x['id'])].append(x)
    print(f"edge: {len(files)} chunks, {len(by)} fixtures, {sum(x['seeds'] for v in by.values() for x in v)} runs")
    for (i, name), v in sorted(by.items()):
        c = collections.Counter()
        for x in v:
            c.update(x['counts'])
        fails = [s for x in v for s in x['failures']]
        law = [s for x in v for s in x['lawful']]
        print(f"  [{i}] {name}: {sum(x['seeds'] for x in v)} seeds; " + ' '.join(f'{k} {n}' for k, n in c.items() if n) + f"; {sum(x['ms'] for x in v) / max(1, sum(x['seeds'] for x in v)):.0f} ms a run")
        for s in fails[:4]:
            print('      FAIL ' + s[:260])
        if len(fails) > 4:
            print(f'      … {len(fails)} failures')
        for s in law[:4]:
            print('      LAWFUL ' + s[:260])
        if len(law) > 4:
            print(f'      … {len(law)} lawful refusals')
