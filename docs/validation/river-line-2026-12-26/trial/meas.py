"""meas.py <out.json> <raw jsonl ...>: the sheet's own three measures (13v, 13l, 13m) on S1's lines, and each place of 13v with what the course does there."""
import sys, json, math
from multiprocessing import Pool
sys.path.insert(0, '/home/user/maps-scratch/tools/tools/session/towns')
import measures as M
from geom import poly
ring = lambda w: [(x / 100, y / 100) for x, y in w]
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
F = {m['no']: m for m in M.MEASURES}
class T: pass
def town(d):
    t = T(); h = d['reach'][0] / 1.6 / 100
    # the slice hands the sheet each water face's outer ring
    t.faces = [poly(ring(w[0])) for w in d.get('water', [])]
    t.water = unary_union(t.faces) if t.faces else Polygon()
    t.box = (-h, -h, h, h); t.edge = lambda p: min(p[0] + h, p[1] + h, h - p[0], h - p[1]); t.figure = None
    return t
def one(line):
    d = json.loads(line); r = {'id': d['id'], 'kind': d['kind'], 'ms': [d['msH'], d['msS1']], 'dB': d['dB'], 'dOut': d.get('dOut'), 'dT': d['dT'], 'uses': d['uses'], 'riv': d['rivers'], 'nSites': d.get('nSites'), 'refused': d.get('refused') or d.get('thrown'), 'fallbacks': d.get('fallbacks')}
    if 'water' not in d: return r
    t = town(d)
    for no in ('13v', '13l', '13m'):
        t.figure = None
        fn = next(v for v in F[no].values() if callable(v))
        try: r[no] = fn(t)
        except M.NA as e: r[no] = None
        r[no + 'f'] = t.figure
    kink = 0; ka = []
    for f in t.faces:
        R = LineString(f.exterior.coords); n = int(R.length // 4); q = [R.interpolate(4 * k).coords[0] for k in range(n)]; skip = 0
        for k in range(n):
            if k < skip or t.edge(q[k]) < 60: continue
            a, b, c_ = q[k - 3], q[k], q[(k + 3) % n]
            v = abs(M.turn(a, b, b, c_)) if hasattr(M, 'turn') else 0
            if v > 45: kink += 1; skip = k + 6; ka.append([round(b[0]), round(b[1]), round(v)])
    r['kink'] = kink; r['kinkAt'] = ka
    for b, (c, w) in enumerate(zip(d['course'], d['widths'])):
        c = [(x / 100, y / 100) for x, y in c]; L = LineString(c); arcs = [0]
        for p, q in zip(c, c[1:]): arcs.append(arcs[-1] + math.dist(p, q))
        at = lambda s: L.interpolate(max(0, min(L.length, s))).coords[0]
        why = []
        for h in r.get('13v') or []:
            p = h[1:3]; s = L.project(Point(p)); k = min(range(len(arcs)), key=lambda i: abs(arcs[i] - s)); hw = w[k] / 200
            # the sharpest bend of the course near: turn over arms of the half-width and of 30 m, within 60 m
            def tm(a): 
                best = (0, s)
                for i in range(-24, 25):
                    u = s + i * 5
                    if u - a < 0 or u + a > L.length: continue
                    x, y, z = at(u - a), at(u), at(u + a)
                    v = math.degrees(math.atan2((y[0]-x[0])*(z[1]-y[1])-(y[1]-x[1])*(z[0]-y[0]), (y[0]-x[0])*(z[0]-y[0])+(y[1]-x[1])*(z[1]-y[1])))
                    if abs(v) > abs(best[0]): best = (v, u)
                return best
            v, u = tm(max(hw, 15)); v30, _ = tm(30)
            a, q = at(u), at(u + 1); side = (q[0]-a[0])*(p[1]-a[1])-(q[1]-a[1])*(p[0]-a[0])
            why.append({'at': p, 'deg': h[3], 'dist': L.distance(Point(p)), 'hw': hw, 'turnHw': v, 'turn30': v30, 'inner': (side > 0) == (v > 0), 'arc': s, 'len': L.length, 'end': min(s, L.length - s)})
        r['why'] = why
    return r
if __name__ == '__main__':
    lines = [l for f in sys.argv[2:] for l in open(f)]
    with Pool(4) as p: R = p.map(one, lines, chunksize=4)
    json.dump(R, open(sys.argv[1], 'w'))
    for no in ('13v', '13l', '13m'):
        ms = [r for r in R if r.get(no) is not None]
        print(no, 'places', sum(len(r[no]) for r in ms), 'towns', sum(1 for r in ms if r[no]), 'of', len(ms))
    print('corners over 45 degrees on arms of 12 m:', sum(r.get('kink', 0) for r in R))
    print('no water', sum(1 for r in R if r.get('13v') is None), 'refused', sum(1 for r in R if r['refused']), 'ms', [round(sum(r['ms'][i] for r in R) / len(R)) for i in (0, 1)])
