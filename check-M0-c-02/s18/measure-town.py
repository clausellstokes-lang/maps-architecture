# measure-town.py <base census dir> <new census dir>: the COMMITTED walls of the towns (town.mts's records), by the checker's measures:
# every water gate's length against the river's width at it; corners over 60 degrees on the committed ring; the walled land.
import sys, json, glob, os, math
import numpy as np
sys.argv = [sys.argv[0], sys.argv[1], '/dev/null'] + sys.argv[2:]
S = '/home/user/maps-scratch/waves/check-M0-c-02/s18/'
src = open(S + 'measure.py').read()
ns = {}
exec(src[src.index('def inside'):src.index('def turns')], {'np': np, 'math': math}, ns)
width = lambda *a: ns['width'](*a)
ns['width'].__globals__.update(ns)
bdir, ndir = sys.argv[1], sys.argv[3]
def rec(d, t):
    try: return json.loads(open(f'{d}/{t}.jsonl').read().strip().split('\n')[-1])
    except Exception: return None
def walls(r):
    out = []
    faces = [np.array(f, float) for f in r.get('water', [])]
    for k, w in enumerate(r.get('walls', [])):
        ring = w['ring']; n = len(ring); xs = []
        for g in w['water']:
            if len(g) != 2: xs.append({'pts': len(g)}); continue
            a, b = g; l = math.hypot(a[0] - b[0], a[1] - b[1])
            w1 = min([width(f, a, b, (0.25, 0.5, 0.75), 60, True) for f in faces] or [math.inf])
            w2 = min([width(f, a, b, [i / 8 for i in range(1, 8)], 360, False) for f in faces] or [math.inf])
            xs.append({'l': round(l / 100, 1), 'ratio': round(l / w1, 2) if w1 < math.inf else 0, 'fine': round(l / w2, 2) if w2 < math.inf else 0})
        corners = 0
        for i in range(n):
            a, b, d = ring[i - 1], ring[i], ring[(i + 1) % n]
            t = math.degrees(math.atan2((b[0] - a[0]) * (d[1] - b[1]) - (b[1] - a[1]) * (d[0] - b[0]), (b[0] - a[0]) * (d[0] - b[0]) + (b[1] - a[1]) * (d[1] - b[1])))
            corners += abs(t) > 60
        ha = abs(sum(p[0] * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * p[1] for i, p in enumerate(ring))) / 2e8
        out.append({'k': k + 1, 'stage': w['stage'], 'xs': xs, 'corners': corners, 'ha': ha, 'off': w['off'], 'gates': len(w['main'])})
    return out
T = {'base': dict(towns=0, walls=0, gates=0, over=0, fineOver=0, over60m=0, corners=0, off=0, refused=0), 'new': dict(towns=0, walls=0, gates=0, over=0, fineOver=0, over60m=0, corners=0, off=0, refused=0)}
rows = []
for f in sorted(glob.glob(bdir + '/*.jsonl')):
    t = os.path.basename(f)[:-6]
    b = rec(bdir, t); n = rec(ndir, t); rerun = n is not None
    if n is None: n = b
    for name, r in (('base', b), ('new', n)):
        A = T[name]; A['towns'] += 1
        if r is None or 'thrown' in r or r.get('log') or r.get('failures', 0) > 0: A['refused'] += 1; print('REFUSED or thrown', name, t, r and (r.get('thrown') or r.get('log'))); continue
        for w in walls(r):
            A['walls'] += 1; A['gates'] += len(w['xs']); A['corners'] += w['corners']; A['off'] += w['off']
            A['over'] += sum(x.get('ratio', 0) > 1.5 for x in w['xs']); A['fineOver'] += sum(x.get('fine', 0) > 1.5 for x in w['xs']); A['over60m'] += sum(x.get('l', 0) > 60 for x in w['xs'])
    if b and n and 'walls' in b and 'walls' in n:
        wb, wn = walls(b), walls(n)
        for x, y in zip(wb, wn):
            if any(q.get('ratio', 0) > 1.5 for q in x['xs'] + y['xs']) or (rerun and (x['xs'] != y['xs'] or abs(x['ha'] - y['ha']) > 1e-9)):
                rows.append(f"  {t} wall {x['k']}: base {[(q.get('l'), q.get('ratio'), q.get('fine')) for q in x['xs']]} {x['ha']:.2f} ha corners {x['corners']} | new {[(q.get('l'), q.get('ratio'), q.get('fine')) for q in y['xs']]} {y['ha']:.2f} ha ({100 * (y['ha'] - x['ha']) / x['ha']:+.2f} %) corners {y['corners']}")
        if len(wb) != len(wn): rows.append(f'  {t}: walls {len(wb)} -> {len(wn)}')
for k in T['base']: print(f"  {k:10} base {T['base'][k]:>6}   new {T['new'][k]:>6}")
print('COMMITTED WALLS with a water gate over 1.5 widths on either side, or that differ:'); print('\n'.join(rows))
