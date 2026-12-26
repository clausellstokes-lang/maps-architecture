# fixtures.py: the twenty stored walls of the round (fixtures/edge-*.json) against the checker's own dumps of those walls on the base
import json, gzip, re, os
S = '/home/user/maps-scratch/waves/check-M0-c-02/s18/'
F = '/home/user/maps-architecture/plat/packages/layout/test/enceinte/fixtures/'
B = '/home/user/maps-scratch/trial-wt/plat/packages/layout/test/enceinte/fixtures/'
new = sorted(f for f in os.listdir(F) if f.startswith('edge-') and not os.path.exists(B + f))
print(len(new), 'fixtures the round adds')
ok = 0
for f in new:
    m = re.match(r'edge-(river|relief-60|relief-3000)(-coarse)?-(\d+)(-small)?-wall(\d)\.json', f)
    fam = m.group(1) + ('c' if m.group(2) else '') + ('s' if m.group(4) else ''); seed = m.group(3); wall = int(m.group(5))
    x = json.load(open(F + f))
    try: calls = json.load(gzip.open(f'{S}census-b/{fam}-{seed}.dump.json.gz'))
    except Exception as e: print(f, 'NO DUMP', e); continue
    hits = []
    for k, c in enumerate(calls):
        p = c['plain']
        same = [key for key in ('edge', 'streets', 'ways', 'waters', 'core', 'bandCm', 'frame', 'apart') if x.get(key) == p.get(key)]
        if len(same) == 8: hits.append(k + 1)
    t = x['terrain']; full = calls[wall - 1]['terrain'] if wall <= len(calls) else None
    print(f, 'wall', wall, 'of', len(calls), 'calls; the same edge, streets, ways, waters, core, band, frame, apart as call', hits, '; near points', len(x.get('nearPts', [])), '; terrain cell', t['cellCm'], full and full['cellCm'], 'cols x rows', t['cols'], t['rows'])
    ok += hits == [wall]
print(ok, 'of', len(new), 'equal the checker\'s dump of that wall')
