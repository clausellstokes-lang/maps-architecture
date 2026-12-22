#!/usr/bin/env python3
"""Read a site run's results (tools/session/gates/longrun.sh, kind site; `results.tgz` unpacked) and print the figures its README block needs.

usage: read_site_run.py <folder with site-*.json> [--cases OUT.json]
Per group (fixture, configuration): derivations that reach S6, the median number of districts and N_d, district faces without a spine, rivers
without a spine; every refused stage with its text; the causes of the lost spines. --cases writes the towns whose water face has no spine."""
import argparse
import collections
import glob
import json
import statistics

p = argparse.ArgumentParser()
p.add_argument('folder')
p.add_argument('--cases')
a = p.parse_args()
G = collections.OrderedDict()
cases, refused = [], []
causes = {'district': collections.Counter(), 'water': collections.Counter()}


def flat(o, pre=''):
    for k, v in o.items():
        if isinstance(v, dict):
            yield from flat(v, pre + k + '.')
        elif isinstance(v, (int, float)) and v:
            yield pre + k, v


for f in sorted(glob.glob(a.folder.rstrip('/') + '/site-*.json')):
    for r in json.load(open(f, encoding='utf-8'))['records']:
        g = G.setdefault((r['fixture'], r['config']), collections.defaultdict(list))
        ok = all(v == 'ok' for v in r['stages'].values()) and not r['bugs']
        g['ok'].append(ok)
        if not ok:
            refused.append((r['fixture'], r['config'], r['seed'], [k + ': ' + v for k, v in r['stages'].items() if v != 'ok'], [json.dumps(b, ensure_ascii=False)[:300] for b in r['bugs']]))
        d = r.get('districts')
        if d:
            g['n'].append(d['districts'])
            g['nd'].append(d['nd'])
        c = r.get('corpus') or {}
        for kind in ('district', 'water'):
            s = (c.get(kind) or {}).get('spine')
            if s and s['faces']:
                g[kind + 'Faces'].append(s['faces'])
                g[kind + 'Lost'].append(s['downgrades'])
                for k, v in flat(s.get('causes') or {}):
                    causes[kind][k] += v
                if kind == 'water' and s['downgrades']:
                    cases.append({'fixture': r['fixture'], 'config': r['config'], 'seed': r['seed'], 'cause': next(iter(dict(flat(s.get('causes') or {}))), '?')})
for (fx, cf), g in G.items():
    print(f"{fx} {cf}: to S6 {sum(g['ok'])} of {len(g['ok'])}; districts median {statistics.median(g['n']) if g['n'] else '-'} (N_d {statistics.median(g['nd']) if g['nd'] else '-'}); "
          f"district faces without a spine {sum(g['districtLost'])} of {sum(g['districtFaces'])}; water faces without a spine {sum(g['waterLost'])} of {sum(g['waterFaces'])}")
print('causes, district:', dict(causes['district']), '| water:', dict(causes['water']))
for x in refused:
    print('REFUSED', *x)
if a.cases:
    open(a.cases, 'w', encoding='utf-8').write('[\n' + ',\n'.join(json.dumps(c) for c in cases) + '\n]\n')
    print(len(cases), 'water cases written')
