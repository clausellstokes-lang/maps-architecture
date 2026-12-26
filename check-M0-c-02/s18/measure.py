# measure.py <base census dir> <new replay jsonl> [<new census dir>] : the count of M0-c-02 S18 by the checker's own measures.
import sys, json, gzip, os, math, hashlib, glob
import numpy as np
S = '/home/user/maps-scratch/waves/check-M0-c-02/s18/'
bdir, rep = sys.argv[1], sys.argv[2]
ndir = sys.argv[3] if len(sys.argv) > 3 else None
def inside(ring, p):
    x, y = ring[:, 0], ring[:, 1]; x2, y2 = np.roll(x, -1), np.roll(y, -1)
    c = ((y > p[1]) != (y2 > p[1])) & (p[0] < (x2 - x) * (p[1] - y) / np.where(y2 == y, 1, y2 - y) + x)
    return bool(np.count_nonzero(c) % 2)
def width(ring, a, b, shares, dirs, box):
    """The least, over the places of the chord that lie in the water, of the shortest chord of the OUTER ring through the place among `dirs` directions."""
    a, b = np.array(a, float), np.array(b, float); l = float(np.hypot(*(b - a)))
    c, d = ring, np.roll(ring, -1, axis=0)
    least = math.inf
    for s in shares:
        p = a + s * (b - a)
        if not inside(ring, p): continue
        for k in range(dirs):
            u = np.array([math.cos(k * math.pi / dirs), math.sin(k * math.pi / dirs)])
            oc = u[0] * (c[:, 1] - p[1]) - u[1] * (c[:, 0] - p[0]); od = u[0] * (d[:, 1] - p[1]) - u[1] * (d[:, 0] - p[0])
            m = (oc > 0) != (od > 0)
            if not m.any(): continue
            t = oc[m] / np.where(oc[m] == od[m], 1, oc[m] - od[m])
            q = c[m] + t[:, None] * (d[m] - c[m])
            if box:
                lo, hi = np.minimum(a, b) - l, np.maximum(a, b) + l
                keep = (q[:, 0] >= lo[0]) & (q[:, 0] <= hi[0]) & (q[:, 1] >= lo[1]) & (q[:, 1] <= hi[1]); q = q[keep]
            at = (q - p) @ u
            if not (at >= 0).any() or not (at < 0).any(): continue
            least = min(least, float(at[at >= 0].min() - at[at < 0].max()))
    return least
def turns(line):
    n = len(line); out = []
    for i in range(n):
        a, b, d = line[i - 1], line[i], line[(i + 1) % n]
        out.append(math.degrees(math.atan2((b['x'] - a['x']) * (d['y'] - b['y']) - (b['y'] - a['y']) * (d['x'] - b['x']), (b['x'] - a['x']) * (d['x'] - b['x']) + (b['y'] - a['y']) * (d['y'] - b['y']))))
    return out
def area(line): return abs(sum(p['x'] * line[(i + 1) % len(line)]['y'] - line[(i + 1) % len(line)]['x'] * p['y'] for i, p in enumerate(line))) / 2e8
def read(answer, waters):
    if 'line' not in answer: return {'why': answer.get('why', answer.get('thrown'))}
    key = lambda p: (p['x'], p['y'])
    gates = {key(g) for g in answer['gates']}; ends = {key(e) for x in answer['crossings'] for e in (x['entry'], x['exit'])}
    xs = []
    for x in answer['crossings']:
        a, b = key(x['entry']), key(x['exit']); l = math.hypot(a[0] - b[0], a[1] - b[1])
        rings = [np.array([[q['x'], q['y']] for q in w['ring']], float) for w in waters if w['body'] == x['body']]
        w1 = min([width(r, a, b, (0.25, 0.5, 0.75), 60, True) for r in rings] or [math.inf])
        w2 = min([width(r, a, b, [k / 8 for k in range(1, 8)], 360, False) for r in rings] or [math.inf])
        xs.append({'l': round(l / 100, 1), 'w': round(w1 / 100, 1), 'ratio': round(l / w1, 2) if w1 < math.inf else 0, 'fine': round(l / w2, 2) if w2 < math.inf else 0, 'chord': x['chord'], 'long': bool(x['chord']) and l > 1.5 * w1})
    t = turns(answer['line'])
    return {'xs': xs, 'corners': [round(v) for p, v in zip(answer['line'], t) if abs(v) > 60], 'cornersFree': [round(v) for p, v in zip(answer['line'], t) if abs(v) > 60 and key(p) not in gates and key(p) not in ends],
            'held': answer['held'], 'ha': area(answer['line']), 'points': len(answer['line']), 'lays': sum(1 for l in answer['counts']['layings'] if l['pass'] == 0 and not l['unslid']), 'layings': len(answer['counts']['layings']), 'shores': len(answer['shores'])}
def tally(rows):
    T = dict(walls=0, nocourse=0, crossings=0, long=0, longWalls=0, maxRatio=0, fineOver=0, over60m=0, corners=0, cornersFree=0, outGate=0, outWater=0, left=0, slant=0, unslid=0)
    for r in rows:
        T['walls'] += 1
        if 'why' in r: T['nocourse'] += 1; continue
        T['crossings'] += len(r['xs']); n = sum(x['long'] for x in r['xs']); T['long'] += n; T['longWalls'] += n > 0
        T['maxRatio'] = max([T['maxRatio']] + [x['ratio'] for x in r['xs'] if x['chord']]); T['fineOver'] += sum(x['chord'] and x['fine'] > 1.5 for x in r['xs']); T['over60m'] += sum(x['l'] > 60 for x in r['xs'])
        T['corners'] += len(r['corners']); T['cornersFree'] += len(r['cornersFree'])
        for h in r['held']:
            if h.get('turnCdeg', 0) > 1000: T['turn10Gate' if h['at'] == 'gate' else 'turn10Water'] = T.get('turn10Gate' if h['at'] == 'gate' else 'turn10Water', 0) + 1
            if h['why'] == 'outward': T['outGate' if h['at'] == 'gate' else 'outWater'] += h.get('turnCdeg', 0) > 1000
            if h['why'] in ('missed', 'far'): T['left'] += 1
            if h['why'] == 'slant': T['slant'] += 1
            if h['why'] == 'unslid': T['unslid'] += 1
    return T
new = {}
for l in open(rep):
    r = json.loads(l); new[r['file']] = r['rows']
B, N, moved, bad = [], [], [], []
towns = {}
for f in sorted(glob.glob(bdir + '/*.dump.json.gz')):
    name = os.path.basename(f); town = name[:-len('.dump.json.gz')]
    calls = json.load(gzip.open(f))
    if name not in new: bad.append(('no replay', town)); continue
    towns[town] = {'walls': len(calls), 'long': False, 'moves': False, 'water': False}
    for k, c in enumerate(calls):
        waters = c['plain']['waters']; nr = new[name][k]
        b = read(c['answer'], waters); n = read(nr['answer'], waters)
        b['id'] = n['id'] = f'{town}-{k + 1}'
        B.append(b); N.append(n)
        if 'thrown' in nr['answer']: bad.append(('thrown', n['id'], nr['answer']['thrown'][:200]))
        if nr['noTerrain']: bad.append(('no terrain', n['id']))
        if 'xs' in b and b['xs']: towns[town]['water'] = True
        if 'xs' in b and any(x['long'] for x in b['xs']): towns[town]['long'] = True
        if not nr['same']:
            towns[town]['moves'] = True
            moved.append((b, n))
print('TOWNS', len(towns), 'WALLS (layCourse calls)', len(B), 'PROBLEMS', bad)
tb, tn = tally(B), tally(N)
for k in sorted(set(tb) | set(tn)): print(f'  {k:12} base {tb.get(k, 0):>8}   new {tn.get(k, 0):>8}')
print('WALLS THAT MOVE (the new source on the base input):', len(moved))
for b, n in moved:
    fx = lambda r: ' '.join(f"{x['l']}/{x['w']}={x['ratio']}(fine {x['fine']})" + ('' if x['chord'] else 'c') for x in r.get('xs', []))
    hd = lambda r: ','.join(f"{h['at']}{h['index']}{h['why']}{h.get('turnCdeg', '')}" for h in r.get('held', []))
    if 'why' in b or 'why' in n: print(' ', b['id'], 'base', b.get('why', 'course'), '| new', n.get('why', 'course')); continue
    print(f"  {b['id']}: base {fx(b)} ; corners {b['corners']} ; held {hd(b)} ; {b['ha']:.2f} ha ; {b['points']} pts")
    print(f"  {'':{len(b['id'])}}  new  {fx(n)} ; corners {n['corners']} ; held {hd(n)} ; {n['ha']:.2f} ha ({100 * (n['ha'] - b['ha']) / b['ha']:+.2f} %) ; {n['points']} pts ; laid {n['lays']} times ({n['layings']} layings) ; shores {n['shores']}")
print('NEW: long crossings left and how told:', [(n['id'], [(x['l'], x['ratio']) for x in n['xs'] if x['long']], [h for h in n['held'] if h['why'] == 'slant']) for n in N if 'xs' in n and (any(x['long'] for x in n['xs']) or any(h['why'] == 'slant' for h in n['held']))])
print('NEW: fine measure over 1.5 (a note, not the rule):', [(n['id'], [(x['l'], x['ratio'], x['fine']) for x in n['xs'] if x['chord'] and x['fine'] > 1.5]) for n in N if 'xs' in n and any(x['chord'] and x['fine'] > 1.5 for x in n['xs'])])
print('NEW: walls laid more than once though nothing moved, or over the pin:', [(n['id'], n['lays']) for b, n in zip(B, N) if 'xs' in n and 'xs' in b and (n['lays'] > 1 + 3 * sum(x['long'] for x in b['xs']) + 1)])
print('LAND: greatest change of one wall %.2f %%' % max([0] + [abs(100 * (n['ha'] - b['ha']) / b['ha']) for b, n in moved if 'ha' in b and 'ha' in n]))
want = sorted(t for t, v in towns.items() if v['water'] or v['moves'])
open(S + 'towns-new.txt', 'w').write(''.join(f"{t.rsplit('-', 1)[0]} {t.rsplit('-', 1)[1]}\n" for t in want))
open(S + 'towns-long.txt', 'w').write(''.join(f"{t.rsplit('-', 1)[0]} {t.rsplit('-', 1)[1]}\n" for t, v in sorted(towns.items()) if v['long']))
print('TOWNS with a wall over water or a wall that moves:', len(want), '; with a long crossing:', sorted(t for t, v in towns.items() if v['long']))
json.dump({'towns': towns, 'base': tb, 'new': tn}, open(S + 'measure.json', 'w'))
if ndir:
    def rec(d, t):
        try: r = json.loads(open(f'{d}/{t}.jsonl').read().strip().split('\n')[-1])
        except Exception as e: return None
        return r
    def refused(r): return r is None or 'thrown' in r or bool(r.get('log')) or r.get('failures', 0) > 0
    def strip(r): return hashlib.sha256(json.dumps({k: v for k, v in r.items() if k != 'ms'}, sort_keys=True).encode()).hexdigest()[:12]
    allb = {t: rec(bdir, t) for t in towns}
    print('BASE S1-S5: towns', len(allb), 'refused', sorted(t for t, r in allb.items() if refused(r)), 'off a gate', sum(w['off'] for r in allb.values() if r and 'walls' in r for w in r['walls']))
    same, differ, s5 = [], [], []
    for t in want:
        b, n = allb[t], rec(ndir, t)
        if n is None: print('  NEW RECORD MISSING', t); continue
        if refused(n): print('  NEW REFUSED', t, n.get('thrown'), n.get('log'))
        (same if strip(b) == strip(n) else differ).append(t)
        ob, on = sum(w['off'] for w in b['walls']), sum(w['off'] for w in n['walls'])
        if towns[t]['long']: s5.append((t, b['ms'].get('S5'), n['ms'].get('S5')))
        if strip(b) != strip(n): print(f"  {t}: walls {len(b['walls'])}->{len(n['walls'])} ways {b['ways0']}->{n['ways0']} off a gate {ob}->{on} S5 {b['ms'].get('S5')}->{n['ms'].get('S5')} ms; expected to move: {towns[t]['moves']}")
    print('NEW S1-S5 on', len(want), 'towns: the same bytes', len(same), '; differ', len(differ), '; differ though no wall moved on the base input:', [t for t in differ if not towns[t]['moves']], '; same though a wall moves:', [t for t in same if towns[t]['moves']])
    print('off a gate, the', len(want), 'towns: base', sum(w['off'] for t in want for w in allb[t]['walls']), 'new', sum(w['off'] for t in want if rec(ndir, t) for w in rec(ndir, t)['walls']))
    if s5: print('S5 of the towns with a long crossing (ms, base -> new; informative):', s5, 'mean %.0f -> %.0f' % (sum(x[1] for x in s5) / len(s5), sum(x[2] for x in s5) / len(s5)))
