"""meas.py <tag> <list>: this lane's own reading of the three faults on S1's drawn water, per town (metres, degrees)."""
import sys, json, glob, math, bisect
from multiprocessing import Pool
def at(P, A, s):
    s %= A[-1]; i = min(len(A) - 2, bisect.bisect_right(A, s) - 1); t = (s - A[i]) / ((A[i+1] - A[i]) or 1)
    return (P[i][0] + (P[i+1][0] - P[i][0]) * t, P[i][1] + (P[i+1][1] - P[i][1]) * t)
def arcs(P):
    A = [0.0]
    for p, q in zip(P, P[1:]): A.append(A[-1] + math.dist(p, q))
    return A
def turn(a, b, c):
    u = (b[0]-a[0], b[1]-a[1]); w = (c[0]-b[0], c[1]-b[1])
    return math.degrees(math.atan2(u[0]*w[1]-u[1]*w[0], u[0]*w[0]+u[1]*w[1]))
def one(l):
    d = json.loads(l); h = d['frame'][0] / 100 if 'frame' in d else 0
    r = {k: d.get(k) for k in ('id', 'dB', 'dT', 'dOut', 'refused', 'thrown', 'dropped', 'fallbacks', 'retried', 'sites', 'outfalls', 'rivers', 'req', 'ms', 'warnings')}
    if 'water' not in d: return r
    edge = lambda p: h - max(abs(p[0]), abs(p[1]))
    pts, share, tot = [], 0.0, 0.0
    for f in d['water']:
        P = [(x / 100, y / 100) for x, y in f[0]]; P.append(P[0]); A = arcs(P); n = int(A[-1] // 4); hits = []
        for k in range(n):
            s = 4 * k; b = at(P, A, s)
            if edge(b) < 60: continue
            v = turn(at(P, A, s - 30), b, at(P, A, s + 30))
            if abs(v) > 90: hits.append((s, b, abs(v)))
            e = at(P, A, s + 4); g = math.degrees(math.atan2(e[1]-b[1], e[0]-b[0])) % 45; tot += 1; share += min(g, 45 - g) <= 3
        while hits:
            m = max(hits, key=lambda q: q[2]); pts.append([round(m[1][0]), round(m[1][1]), round(m[2], 1)]); hits = [q for q in hits if abs(q[0] - m[0]) > 30]
    r['points'] = pts; r['share'] = round(share / tot, 3) if tot >= 100 else None
    g = 0; fall = 0
    for c, w in zip(d['course'], d['widths']):
        C = [(x / 100, y / 100) for x, y in c]; A = arcs(C)
        for v in range(len(w) - 1):
            fall += w[v+1] < w[v]
            if edge(C[v]) < 0: continue
            s = A[v] + 60; j = bisect.bisect_right(A, s) - 1
            a = w[j] if j + 1 >= len(A) else w[j] + (w[j+1] - w[j]) * (s - A[j]) / ((A[j+1] - A[j]) or 1)
            g = max(g, a / w[v])
    r['grow'] = round(g, 3); r['fall'] = fall
    return r
if __name__ == '__main__':
    tag, name = sys.argv[1:3]
    L = [l for f in sorted(glob.glob(f'{name}-{tag}-?.jsonl')) for l in open(f)]
    with Pool(3) as p: R = p.map(one, L, chunksize=4)
    json.dump(R, open(f'{name}-{tag}.json', 'w'))
    on = [r for r in R if r.get('share') is not None]
    print(tag, 'towns', len(R), 'with bank on the map', len(on), 'refused', [r['id'] for r in R if r['refused'] or r['thrown']], 'dropped', sum(len(r['dropped'] or []) for r in R), 'fallbacks', sum(1 for r in R if r['fallbacks']), 'retried', sum(bool(r['retried']) for r in R))
    print('  points', sum(len(r['points']) for r in on), 'in', sum(1 for r in on if r['points']), 'towns; over 1.6x', sum(1 for r in R if r.get('grow', 0) > 1.6), 'largest', max(r.get('grow', 0) for r in R), '; a third in eight directions', sum(1 for r in on if r['share'] > 1/3), '; widths that fall', sum(r.get('fall', 0) for r in R))
