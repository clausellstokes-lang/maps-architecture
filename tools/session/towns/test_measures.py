"""python3 test_measures.py : every measure on a small made town without the fault (no hit) and on the same town with it (the hits asked).

The sound town: two round walls of 500 and 900 m, a square, four main roads to the map's edge, a side street, twelve quarters inside,
four suburbs of two quarters, a river far out with a bridge. Each case changes one thing.
"""
import copy, json, math, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
from geom import Town
from measures import LACK, MEASURES, NA
import sheet

cm = lambda pts: [[round(x * 100), round(y * 100)] for x, y in pts]
outer = lambda g: list(g.exterior.coords)[:-1]


def round_wall(r):
    """24 corners and, in the middle of four sides, the gates on the axes."""
    pts = []
    for k in range(24):
        a = math.radians(7.5 + 15 * k)
        pts.append((r * math.cos(a), r * math.sin(a)))
        if k % 6 == 5:
            q, m = (k + 1) // 6 % 4, r * math.cos(math.radians(7.5))
            pts.append([(m, 0), (0, m), (-m, 0), (0, -m)][q])
    return [(round(x, 2), round(y, 2)) for x, y in pts]


AX = [(1, 0), (0, 1), (-1, 0), (0, -1)]
G1, G2 = (round(r * math.cos(math.radians(7.5)), 2) for r in (500, 900))
W1, W2 = round_wall(500), round_wall(900)
SQUARE = [(30, 0), (0, 30), (-30, 0), (0, -30)]


def sound(river=(2000, 2030), role='far', east=(900, 1400)):
    """The sound town as a raw line."""
    a1, a2 = Polygon(W1).area, Polygon(W2).area
    ways = []
    for i, (x, y) in enumerate(AX):
        s = [30, 200, G1, G2] + ([river[0], river[1]] if i == 0 else []) + [2500]
        ways.append(dict(c='primary', s=1, pts=cm([(x * r, y * r) for r in s])))
    ways.append(dict(c='secondary', s=1, pts=cm([(200, 0), (200, 100)])))
    q = []
    for i in range(4):
        sec = Polygon([(0, 0)] + [(2000 * math.cos(math.radians(a)), 2000 * math.sin(math.radians(a))) for a in range(90 * i, 90 * i + 91, 15)])
        ring = Polygon(W2).difference(Polygon(W1))
        q.append((Polygon(W1).intersection(sec).difference(Polygon(SQUARE)), 'central'))
        for j in (0, 1):
            half = Polygon([(0, 0)] + [(2000 * math.cos(math.radians(a)), 2000 * math.sin(math.radians(a))) for a in range(90 * i + 45 * j, 90 * i + 45 * j + 46, 15)])
            q.append((ring.intersection(half), 'craft'))
    subs = []
    for i, (x, y) in enumerate(AX):
        f, t = east if i == 0 else (900, 1400)
        for side in (1, -1):
            c = [(f if f > 910 else 880, 0), (t, 0), (t, 300 * side), (f if f > 910 else 800, 300 * side)]
            subs.append(Polygon([(px * x - py * y, px * y + py * x) for px, py in c]).difference(Polygon(W2)))
    q += [(s, 'sprawl') for s in subs]
    land = a2 / 1e4
    st = lambda k, ask, walled, n: dict(k=k, n=n, walled=walled, landHa=ask, askHa=ask, outline=cm(W1), shared=None)
    town = unary_union([Polygon(W2)] + [s.buffer(0.01) for s in subs])
    per = max(getattr(town, 'geoms', [town]), key=lambda g: g.area)
    wl = lambda no, w, g: dict(stage=no, ring=cm(w), main=cm([(x * g, y * g) for x, y in AX]), water=[], off=0, offAt=[])
    at = [(200, 0)] + [(x * g, y * g) for x, y in AX for g in (30, G1, G2, 2500)] + [(200, 100)]
    return dict(kind='made', seed=1, sheet=2, log=[], ms=dict(S1=100, S3=200, S4=100, S5=900, S6=100), centre=[0, 0], frame=cm([(-2500, -2500), (2500, -2500), (2500, 2500), (-2500, 2500)]),
                plaza=cm(SQUARE), water=[cm(outer(box(river[0], -2500, river[1], 2500)))], rivers=dict(limitM=40, rivers=[dict(widthM=river[1] - river[0], role=role)]),
                walls=[wl(1, W1, G1), wl(2, W2, G2)], slopes=[[1] * len(W1), [1] * len(W2)], net=ways, netx=[dict(id=f'way:{i}', w=600) for i in range(len(ways))],
                junctions=[dict(at=p) for p in cm(at)], bridges=[dict(deck=cm([(river[0], 0), (river[1], 0)]))], asked1=dict(n=4), stagesHa=[a1 / 1e4, (a2 - a1) / 1e4, 100],
                stages=[st(1, a1 / 1e4, True, 4), st(2, land, True, 4), st(3, land + 120, False, 4)], loose=[dict(k=k, cm2=0, rings=[]) for k in (1, 2, 3)],
                six=dict(dis=[dict(id=f'q{i}', kind=k) for i, (_, k) in enumerate(q)]), disRings=[dict(id=f'q{i}', faces=[[cm(outer(g))]]) for i, (g, _) in enumerate(q)],
                l1open=[dict(o='plaza:0', rings=[cm(SQUARE)])], perimeter=cm(outer(per)), s6rep=dict(landHa=land, nd=12, bandHa=[0.5 * land / 12, 1.5 * land / 12], districts=20, apart=list(range(12, 20)), unowned=0, leftOpen=dict(parts=0, areaCm2=0)))


def blocks(d, *shapes, rings=()):
    """The town laid to S8: a block in each quarter that fills it, less a street's half width, and the given ones."""
    d['s8'] = dict(lanes=[], blocks=[dict(how=how, seeds=[], kerb=cm(p)) for how, p in shapes], refused=[], dis=[])
    d['net'] = d['net'][:4] + [dict(c='lane', s=1, pts=cm([(100, 50), (400, 50)]))]
    d['netx'] = d['netx'][:4] + [dict(id='way:4', w=600)]
    d['disRings'] = [dict(id='q0', faces=[[cm([(100, 50), (400, 50), (400, 76), (100, 76)])]]), *d['disRings'][12:]]
    d['disRings'][1:] = []
    d['loose'][2]['rings'] = [cm(r) for r in rings]
    return d


def sq(x, y, w, h):
    return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]


FULL = ('stop', sq(102, 53, 296, 23))
RIVER = dict(river=(910, 940), role='wide', east=(950, 1450))
CROSSED = dict(river=(300, 330), role='crossed')


def gate_move(d, no, k, p):
    """Moves a gate of a wall, with the wall's own point there, to another place."""
    w, old = d['walls'][no], d['walls'][no]['main'][k]
    w['ring'][w['ring'].index(old)] = cm([p])[0]
    w['main'][k] = cm([p])[0]


def crossing_gates(d, slanted=0, second=False):
    y = 850
    d['walls'][1]['water'] = [cm([(300, y), (330, y + slanted)]), cm([(300, -y), (330, -y)])]
    if second:
        d['walls'][1]['water'].append(cm([(480, 760), (510, 740)]))


def add_way(d, cls, pts, stage=2, joints=()):
    d['net'].append(dict(c=cls, s=stage, pts=cm(pts)))
    d['netx'].append(dict(id=f'way:{len(d["net"]) - 1}', w=600))
    d['junctions'] += [dict(at=p) for p in cm(joints)]


def into(d, i, p, after):
    """Puts a point on way i after its n-th."""
    d['net'][i]['pts'].insert(after + 1, cm([p])[0])


def quarter(d, i, *shapes, kind='craft'):
    if i == len(d['disRings']):
        d['disRings'].append(dict(id=f'q{i}', faces=[]))
        d['six']['dis'].append(dict(id=f'q{i}', kind=kind))
    d['disRings'][i]['faces'] = [[cm(s)] for s in shapes]


def inner_wall(d, ring, gates=None):
    d['walls'][0]['ring'], d['slopes'][0] = cm(ring), [1] * len(ring)
    if gates is not None:
        d['walls'][0]['main'] = cm(gates)


def corner(d, slope=1, where=6):
    """Pushes one corner of the outer wall 120 m out."""
    x, y = W2[where]
    d['walls'][1]['ring'][where] = cm([(x * 1.3, y * 1.3)])[0]
    d['slopes'][1][where] = slope
    return d


def shared(d):
    """The outer wall takes the inner one's line on the west side: an inner town that hangs on it."""
    ring = [p for p in W1 if p[0] <= 100] + [(130, -482), (300, -780), (800, -400), (G2, 0), (800, 400), (300, 780), (130, 482)]
    k = max(range(len(ring) - 1), key=lambda i: ring[i][1] > 0 and ring[i + 1][1] < 0)
    d['walls'][1]['ring'], d['slopes'][1], d['walls'][1]['main'] = cm(ring), [1] * len(ring), cm([(G2, 0)])
    return d


# measure -> (how the sound town is made, what makes the fault, hits asked)
CASES = {
    '2a': ({}, lambda d: d['water'].append(cm(sq(20, -40, 40, 80))), 1),
    '2b': ({}, lambda d: d['water'].append(cm(sq(35, -40, 40, 80))), 1),
    '2c': ({}, lambda d: d.update(plaza=cm([(450, 0), (0, 30), (-30, 0), (0, -30)])), 1),
    '3a': ({}, lambda d: d['net'][1]['pts'].__setitem__(slice(0, 1), []) or d['net'][1]['pts'].__setitem__(slice(0, 1), []), 2),
    '3b': ({}, lambda d: d['walls'][0]['main'].append(cm([(G1, 40)])[0]), 1),
    '3c': ({}, lambda d: gate_move(d, 1, 0, (G2 + 20, 0)), 1),
    '3d': ({}, lambda d: d['walls'][1]['main'].__setitem__(0, cm([(G2 + 3, 0)])[0]), 1),
    '3e': ({}, lambda d: d['walls'][1]['main'].pop(), 1),
    '4a': (RIVER, lambda d: d['walls'][1]['main'].pop(0), 1),
    '4b': (RIVER, lambda d: d['net'][0].update(pts=d['net'][0]['pts'][:4]), 1),
    '4c': (RIVER, lambda d: (d['disRings'].pop(12), d['disRings'].pop(12)), 1),
    '4d': (CROSSED, lambda d: crossing_gates(d, 60), 1, lambda d: crossing_gates(d)),
    '4e': (CROSSED, lambda d: crossing_gates(d, 0, True), 1, lambda d: crossing_gates(d)),
    '5a': ({}, lambda d: inner_wall(d, [(x * 1.6, y * 1.6) for x, y in W1]), 1),
    '5b': ({}, lambda d: d['walls'][0]['ring'].__setitem__(3, cm([(W1[3][0] * 1.53, W1[3][1] * 1.53)])[0]), 1),
    '5c': ({}, lambda d: inner_wall(d, [(x * 1.785, y * 1.785) for x, y in W1]), 1),
    '5d': ({}, lambda d: d['walls'][0].update(main=[]), 1),
    '6a': ({}, lambda d: gate_move(d, 1, 0, (G2 + 80, 0)), 1),
    '6b': ({}, lambda d: corner(d)['water'].append(cm(sq(W2[6][0] * 1.3 - 30, W2[6][1] * 1.3 + 10, 60, 20))), 1),
    '6c': ({}, lambda d: corner(d, 25), 1),
    '6d': ({}, shared, None),
    '6e': ({}, corner, 1),
    '7a': ({}, lambda d: add_way(d, 'primary', [(G2 + 300, 30), (2500, 30)]), 1, lambda d: add_way(d, 'primary', [(1200, 400), (2500, 400)])),
    '7b': ({}, lambda d: add_way(d, 'primary', [(G2 + 300, 100), (2500, 100)]), 1, lambda d: add_way(d, 'primary', [(1200, 400), (2500, 400)])),
    '7c': ({}, lambda d: d['net'][1]['pts'].__setitem__(-1, cm([(0, 2470)])[0]), 1),
    '7d': ({}, lambda d: (into(d, 1, (0, 1600), 3), add_way(d, 'primary', [(-2500, 1600), (0, 1600), (2500, 1600)])), 1, lambda d: (into(d, 1, (0, 1600), 3), add_way(d, 'primary', [(-2500, 1600), (0, 1600), (2500, 1600)], joints=[(0, 1600)]))),
    '7e': ({}, lambda d: add_way(d, 'primary', [(0, 2500), (0, 1500), (300, 1500), (300, 2500)]), 1),
    '7f': ({}, lambda d: add_way(d, 'primary', [(200, 200), (1200, 1200)]), 2),
    '7g': ({}, lambda d: add_way(d, 'primary', [(W2[2][0] + 30, W2[2][1] + 30), (W2[3][0] + 30, W2[3][1] + 30)]), 1),
    '7h': ({}, lambda d: d.update(bridges=[]), 1),
    '7j': ({}, lambda d: add_way(d, 'primary', [(1200, 400), (2500, 400)]), 1),
    '7i': ({}, lambda d: add_way(d, 'primary', [(1000, 2450), (2000, 2450), (2050, 2500)]), 1),
    '8a': ({}, lambda d: add_way(d, 'lane', [(200, 100), (700, 600)]), 2),
    '8b': ({}, lambda d: add_way(d, 'lane', [(20, 700), (50, 700)]), 1, lambda d: (into(d, 1, (0, 700), 2), add_way(d, 'lane', [(0, 700), (50, 700)]))),
    '8c': ({}, lambda d: d['net'][4]['pts'].__setitem__(-1, cm([(200, 8)])[0]), 1),
    '8d': ({}, lambda d: (into(d, 1, (0, 700), 2), into(d, 1, (0, 701), 3), add_way(d, 'lane', [(0, 700), (0, 701), (50, 720)], joints=[(0, 700)])), 1,
           lambda d: (into(d, 1, (0, 700), 2), into(d, 1, (0, 701), 3), add_way(d, 'lane', [(0, 700), (0, 701), (50, 720)], joints=[(0, 700), (0, 701)]))),
    '9a1': ({}, lambda d: d['stages'][0].update(landHa=d['stages'][0]['askHa'] * .95), 1),
    '9a2': ({}, lambda d: d['stages'][1].update(landHa=d['stages'][1]['askHa'] * 1.05), 1),
    '9a3': ({}, lambda d: d['stages'][2].update(landHa=d['stages'][2]['askHa'] * .95), 1, lambda d: (d['stages'][2].update(landHa=d['stages'][2]['askHa'] - 20), d['loose'][2].update(cm2=20e8))),
    '9b': ({}, lambda d: d.update(stagesHa=[60, 192, 100]), 1),
    '9c': ({}, lambda d: d['disRings'].__setitem__(slice(14, 20), []), 1),
    '9d': ({}, lambda d: d['disRings'].pop(1), 1),
    '9e': ({}, lambda d: quarter(d, 20, sq(-1500, -1500, 100, 100)), 1, lambda d: (quarter(d, 20, sq(-1500, -1500, 100, 100)), d['loose'][2].update(rings=[cm(sq(-1500, -1500, 100, 100))]))),
    '9f': ({}, lambda d: d['disRings'][14]['faces'][0].append(cm(sq(-250, 1100, 100, 100))) or d['disRings'][15]['faces'][0].append(cm(sq(100, 1100, 100, 100))), None),
    '9g': ({}, lambda d: quarter(d, 20, sq(-1500, -1500, 100, 100)), 1),
    '10a': ({}, lambda d: d['s6rep'].update(nd=9), 1),
    '10b': ({}, lambda d: d['s6rep'].update(bandHa=[5, 20]), None),
    '10c': ({}, lambda d: d['s6rep'].update(bandHa=[20.5, 40]), None),
    '10g': ({}, lambda d: quarter(d, 20, sq(-2000, -2000, 700, 700)), 1),
    '10d': ({}, lambda d: quarter(d, 20, sq(1450, 0, 30, 20)), 1),
    '10e': ({}, lambda d: d['disRings'].pop(1), 1),
    '10h': ({}, lambda d: d['disRings'].pop(12), 1),
    '10f': ({}, lambda d: quarter(d, 20, sq(1450, 0, 30, 40), sq(1500, 0, 30, 40)), 1, lambda d: quarter(d, 20, sq(1450, 0, 30, 40), sq(1480, 0, 30, 40))),
    '13a': ({}, lambda d: (into(d, 0, (530, 30), 2), into(d, 0, (555, 0), 3)), 1, lambda d: into(d, 0, (550, 20), 2)),
    '13b': ({}, lambda d: (into(d, 0, (1300, 60), 3), into(d, 0, (1320, 0), 4)), 2, lambda d: into(d, 0, (1300, 20), 3)),
    '13c': ({}, lambda d: into(d, 0, (1990, -40), 3), 1, lambda d: into(d, 0, (1900, -20), 3)),
    '13d': ({}, lambda d: into(d, 0, (30, 8), 0), 1, lambda d: into(d, 0, (38, 1), 0)),
    '13e': ({}, lambda d: beside_wall(d, 5), 1, lambda d: beside_wall(d, 40)),
    '13f': ({}, lambda d: (into(d, 0, (1200, 0), 3), add_way(d, 'primary', [(1200, 0), (2500, 500)])), 1, lambda d: (into(d, 0, (1200, 0), 3), add_way(d, 'primary', [(1200, 0), (2000, 800)]))),
    '13g': ({}, lambda d: [bow(d, i) for i in (1, 2, 3)], None, lambda d: [bow(d, i) for i in range(4)]),
    '13h': ({}, lambda d: next_gate(d, False), 1, lambda d: next_gate(d, True)),
    '13i': ({}, lambda d: (into(d, 1, (380, 250), 1), into(d, 1, (-380, 280), 2)), 1, lambda d: into(d, 1, (60, 300), 1)),
    '13j': ({}, lambda d: None, 4, lambda d: d['walls'][1]['main'].extend(cm([p for i, p in enumerate(W2) if i % 7 == 3]))),
    '13k': ({}, lambda d: (shared(d), quarter(d, 20, sq(-600, -400, 105, 800))), 1, lambda d: (shared(d), clear_west(d))),
    '13l': ({}, lambda d: d['water'].__setitem__(0, cm([(2000, -2500), (2030, -2500), (2030, 0), (2080, 10), (2080, 2500), (2000, 2500)])), 1),
    '13v': ({}, lambda d: d['water'].__setitem__(0, cm([(1000, -2500), (1030, -2500), (1230, 0), (1030, 2500), (1000, 2500), (1190, 60), (1100, 0), (1190, -60)])), 1),
    '13m': ({}, lambda d: None, 1, lambda d: d['water'].__setitem__(0, cm([(1000, -2500), (1030, -2500), (2500, 2300), (2500, 2400)]))),
    '13n': ({}, lambda d: None, 4, lambda d: [add_way(d, 'lane', [(r * math.cos(math.radians(a)), r * math.sin(math.radians(a))) for r in (150, 800)]) for a in range(15, 360, 15) if a % 90]),
    '13o': ({}, lambda d: d['water'].append(cm([(-1000, 400), (-1000, 380), (-200, 850), (-200, 1000), (-220, 1000), (-220, 870)])), 1),
    '13p': ({}, lambda d: quarter(d, 20, sq(-1500, -1500, 400, 400)), 1, lambda d: quarter(d, 20, sq(-1500, -1500, 100, 100))),
    '13q': ({}, lambda d: quarter(d, 20, sq(-300, 2300, 600, 180)), 1, lambda d: quarter(d, 20, sq(-300, 2200, 600, 180))),
    '13r': ({}, lambda d: quarter(d, 20, sq(1400, -7, 100, 14)), 1, lambda d: quarter(d, 20, sq(1400, -30, 100, 60))),
    '13s': ({}, lambda d: hamlet(d, 1000), 1, lambda d: hamlet(d, 1600)),
}
BLOCKS = {
    '11a': (lambda d: blocks(d, ('stop', sq(102, 53, 150, 23))), 1),
    '11b': (lambda d: blocks(d, ('stop', sq(105, 53, 290, 56))), 1),
    '11c': (lambda d: blocks(d, FULL, ('stop', [(60, G2 + 8), (110, G2 + 8), (110, G2 + 60), (-110, G2 + 60), (-110, G2 + 8)])), 1, lambda d: blocks(d, FULL, ('stop', sq(-60, G2 + 8, 60, 30)))),
    '11d': (lambda d: blocks(d, FULL, ('stop', sq(-1500, -1500, 100, 90)), rings=[sq(-1505, -1505, 120, 110)]), 1, lambda d: blocks(d, FULL, ('stop', sq(-1500, -1500, 60, 90)), rings=[sq(-1505, -1505, 120, 110)])),
    '11e': (lambda d: blocks(d, FULL, ('stop', sq(105, 90, 290, 15))), 1),
    '11f': (lambda d: blocks(d, FULL, ('stop', sq(105, 53, 10, 5))), 1),
    '11g': (lambda d: blocks(d, FULL, ('court', sq(105, 53, 50, 30))), 1),
    '11i': (lambda d: blocks(d, FULL, ('stop', sq(105, 90, 100, 90))), 1),
    '11j': (lambda d: blocks(d, FULL, ('stop', [(60, G2 + 8), (110, G2 + 8), (110, G2 + 60), (-110, G2 + 60), (-110, G2 + 8)])), 1, lambda d: blocks(d, FULL, ('stop', sq(-60, G2 + 8, 60, 30)))),
    '11k': (lambda d: blocks(d, FULL, ('stop', sq(-1500, -1500, 100, 90)), rings=[sq(-1505, -1505, 120, 110)]), 1, lambda d: blocks(d, FULL, ('stop', sq(-1500, -1500, 60, 90)), rings=[sq(-1505, -1505, 120, 110)])),
    '11l': (lambda d: blocks(d, FULL, ('court', sq(105, 53, 50, 30)), ('unresolved', sq(205, 53, 50, 30))), 2),
    '11h': (lambda d: blocks(d, FULL, ('empty', [])), 1),
    '13t': (lambda d: blocks(d, FULL, ('stop', sq(105, 90, 100, 10))), 1),
    '13u': (lambda d: blocks(d, ('stop', sq(105, 53, 90, 50)), ('stop', sq(1000, 50, 50, 40))), 1, lambda d: blocks(d, ('stop', sq(105, 53, 50, 40)), ('stop', sq(1000, 50, 50, 40)))),
}


def two_ways(d, more=True):
    """The east road is two ways that meet at the inner gate with a bend of 60 degrees; with `more`, another bend 40 m out."""
    p = d['net'][0]['pts']
    k = p.index(cm([(G1, 0)])[0])
    d['net'][0]['pts'] = p[:k + 1]
    add_way(d, 'primary', [(G1, 0), (G1 + 20, 35)] + ([(G1 + 100, 35)] if more else [(G1 + 190, 325)]) + [(1300, 400), (2500, 400)])


def bow(d, i):
    """Main road i in long bows, so that no 500 m of it lie on one line."""
    x, y = AX[i]
    d['net'][i]['pts'] = cm([(x * r - y * o, y * r + x * o) for r in range(30, 2501, 50) for o in (30 * math.sin(math.radians(r)),)])


def beside_wall(d, off):
    """A main road that leaves the outer wall's south gate and runs `off` metres inside the wall's side."""
    a, b = (0, -G2), next(p for p in W2 if p[0] > 0 and p[1] < 0 and abs(p[0]) < 200)
    n = math.dist(a, b)
    ux, uy = (b[0] - a[0]) / n, (b[1] - a[1]) / n
    add_way(d, 'primary', [a, (a[0] + ux * 15 - uy * off, a[1] + uy * 15 + ux * off), (a[0] + ux * 85 - uy * off, a[1] + uy * 85 + ux * off), (a[0] + ux * 100, a[1] + 200)])


def next_gate(d, through):
    """A second east gate of the outer wall whose road leads in to the first one, or on to the square's road."""
    g = W2[0]
    d['walls'][1]['main'].append(cm([g])[0])
    into(d, 0, (700, 0), 2)
    add_way(d, 'primary', [(1200, 300), g, (860, 60), (700, 0) if through else (G2, 0)])


def clear_west(d):
    """No quarter west of the inner wall."""
    west = Polygon(sq(-2500, -2500, 2500, 5000))
    for q in d['disRings'][:]:
        g = Polygon([(x / 100, y / 100) for x, y in q['faces'][0][0]])
        if g.intersection(west).area > 1 and g.difference(Polygon(W1).buffer(1)).area > 1:
            d['disRings'].remove(q)


def hamlet(d, x):
    """A loose group north of the east road with a lane to it that leaves the road at x: through the east suburb, or beyond it."""
    g = sq(x - 40, 600, 80, 60)
    quarter(d, 20, g)
    d['loose'][2]['rings'] = [cm(g)]
    into(d, 0, (x, 0), 3)
    add_way(d, 'lane', [(x, 0), (x, 600)])


def cut_off(d):
    """The north road is taken off the square: its gate, a main road and a side street hang together and reach nothing."""
    del d['net'][1]['pts'][0]
    into(d, 1, (0, 700), 1)
    add_way(d, 'lane', [(0, 700), (50, 700)])


def dead_end_of_two(d, far):
    """A dead end made of two ways: 8 m, and before it a longer or a shorter one."""
    into(d, 1, (0, 700), 2)
    add_way(d, 'lane', [(0, 700), (far, 700)])
    add_way(d, 'lane', [(far, 700), (far + 8, 700)])


def slips_out(d, back):
    """A main road inside the outer wall that passes it to the outside and comes back `back` metres on."""
    a, b = W2[1], W2[2]
    at = lambda u, off: (a[0] + (b[0] - a[0]) * u + off * math.cos(math.radians(30)), a[1] + (b[1] - a[1]) * u + off * math.sin(math.radians(30)))
    n = back / math.dist(a, b)
    add_way(d, 'primary', [at(.2, -60), at(.2, -20), at(.2, 5), at(.2 + n, 5), at(.2 + n, -20), at(.2 + n, -60)])


def on_side(d, *cuts):
    """The outer wall's side between two corners gets points off its line: (share of the side, metres outward)."""
    a, b = W2[6], W2[7]
    k = d['walls'][1]['ring'].index(cm([b])[0])
    n = math.dist(a, b)
    nx, ny = (b[1] - a[1]) / n, -(b[0] - a[0]) / n
    d['walls'][1]['ring'][k:k] = cm([(a[0] + (b[0] - a[0]) * u + nx * o, a[1] + (b[1] - a[1]) * u + ny * o) for u, o in cuts])
    d['slopes'][1][k:k] = [1] * len(cuts)


def beside_in(d, *runs):
    """A main road 30 m beside the east road on the given stretches, 90 m off between them."""
    add_way(d, 'primary', [q for a, b in runs for q in ((a - 1, 90), (a, 30), (b, 30), (b + 1, 90))])


# Beside the two states above: places where a measure once read wrong. (measure, what, how the sound town is changed, hits asked, the sum of the amounts or None)
EXTRA = [
    ('5a', 'a strip of 200 m or more that begins at a shared line is told in full', lambda d: shared_strip(d), 1, None),
    ('6e', 'one tangle of three sharp turns within 25 m is one corner', lambda d: on_side(d, (.40, 0), (.41, 14), (.43, 14), (.44, 0)), 1, None),
    ('6e', 'a corner cut off by a short side is seen', lambda d: on_side(d, (.05, 0), (.48, 90), (.50, 93), (.52, 90), (.95, 0)), 1, None),
    ('6e', 'a kink of one metre is no corner', lambda d: on_side(d, (.40, 0), (.401, 1), (.402, 0)), 0, None),
    ('7a', 'two pieces of 140 m are no run of 150 m', lambda d: beside_in(d, (1200, 1270), (1600, 1670)), 0, None),
    ('7a', 'two pieces of 200 m are two places', lambda d: beside_in(d, (1200, 1400), (1600, 1800)), 2, None),
    ('7a', 'ground beside two other roads is counted once', lambda d: (beside_in(d, (1200, 1400)), add_way(d, 'primary', [(1200, -30), (1400, -30)])), 2, (260, 275)),
    ('7f', 'a road that slips out and back within 50 m is one place', lambda d: slips_out(d, 10), 1, None),
    ('7f', 'a road that comes back after 100 m is two places', lambda d: slips_out(d, 100), 2, None),
    ('8b', 'a cut-off part with a main road of its own is told', cut_off, 1, (2, 2)),
    ('8c', 'a short way at the end of a longer one is no short dead end', lambda d: dead_end_of_two(d, 40), 0, None),
    ('8c', 'a dead end of two ways of 3 and 8 m is one end', lambda d: dead_end_of_two(d, 3), 1, None),
    ('13a', 'the bend at the gate itself and one beside it, on two ways that end there', lambda d: two_ways(d), 1, None),
    ('13a', 'the bend at the gate alone is no zigzag', lambda d: two_ways(d, False), 0, None),
    ('13a', 'one right angle is enough', lambda d: d['net'][0]['pts'].__setitem__(slice(3, None), cm([(550, 0), (550, 400), (2500, 1200)])), 1, None),
    ('13a', 'a soft curve of many small turns is no bend', lambda d: [into(d, 0, (510 + 10 * k, 0.8 * k * k), 2 + k) for k in range(8)], 0, None),
    ('13d', 'a hook whose bend lies 18 m from the corner is told', lambda d: into(d, 0, (38, 18), 0), 1, None),
    ('13k', 'a second row of quarters close to the shared wall is told', lambda d: far_bank(d, False), 1, None),
    ('13k', 'the same houses over a river do not stand against it', lambda d: far_bank(d, True), 0, None),
    ('13p', 'a suburb over the river does not stand off', lambda d: (d['water'].append(cm(sq(-2400, -1240, 4800, 300))), quarter(d, 20, sq(-900, -1650, 400, 400))), 0, None),
    ('9e', 'a suburb over the river from the town is no island', lambda d: (d['water'].append(cm(sq(-1300, 1410, 2600, 100))), quarter(d, 20, sq(0, 1520, 100, 100))), 0, None),
    ('9e', 'a piece on the same river far off is one', lambda d: (d['water'].append(cm(sq(-2400, 1410, 4800, 100))), quarter(d, 20, sq(-2300, 1520, 100, 100))), 1, None),
    ('10e', 'land outside the wall that is left open is no fault', lambda d: d['disRings'].pop(12), 0, None),
    ('10e', 'pieces that S6 reports as owned by none', lambda d: d['s6rep'].update(unowned=2), 1, (2, 2)),
]


def west_arc(a, b, half=60):
    """The land west of the inner wall between two distances from the market."""
    on = lambda r, by: [(r * math.cos(math.radians(k)), r * math.sin(math.radians(k))) for k in range(180 - half, 181 + half, 5)[::by]]
    return on(a, 1) + on(b, -1)


def far_bank(d, river):
    """Houses 25 to 60 m outside the shared wall, with a river between or without."""
    shared(d)
    clear_west(d)
    quarter(d, len(d['disRings']), west_arc(525, 560))
    if river:
        d['water'].append(cm(west_arc(506, 524, 80)))


def shared_strip(d):
    """The outer wall shares the inner one's west side and runs 100 m beside its south-west before it goes out."""
    shared(d)
    ring = [p for p in W1 if p[0] <= 100 and not (p[1] < -200 and p[0] > -400)]
    low = [(600 * math.cos(math.radians(a)), 600 * math.sin(math.radians(a))) for a in range(225, 271, 5)]
    ring = [p for p in ring if p[1] > -330] + low + [(300, -780), (800, -400), (G2, 0), (800, 400), (300, 780), (130, 482)]
    d['walls'][1]['ring'], d['slopes'][1] = cm(ring), [1] * len(ring)


def hits(no, d):
    # Through text and back, as a raw line comes.
    try:
        return next(m for m in MEASURES if m['no'] == no)['run'](Town(json.loads(json.dumps(d)), 'flat-1'))
    except NA as e:
        return [f'nothing to measure: {e}']


def main():
    bad = 0

    def check(what, ok, got=''):
        nonlocal bad
        bad += not ok
        print(('ok   ' if ok else 'FAIL ') + what + ('' if ok else f': {got}'))

    for no, (made, fault, asked, *rest) in CASES.items():
        a, b = sound(**made), sound(**made)
        for f in rest:
            f(a)
        fault(b)
        ha, hb = hits(no, a), hits(no, b)
        check(f'{no} sound town', ha == [], ha)
        check(f'{no} town with the fault', len(hb) == asked if asked else len(hb) > 0, hb)
    for no, (fault, asked, *rest) in BLOCKS.items():
        a = rest[0](sound()) if rest else blocks(sound(), FULL)
        check(f'{no} sound town', hits(no, a) == [], hits(no, a))
        hb = hits(no, fault(sound()))
        check(f'{no} town with the fault', len(hb) == asked, hb)
    for no, what, change, asked, total in EXTRA:
        d = sound()
        change(d)
        h = hits(no, d)
        check(f'{no} {what}', len(h) == asked and (total is None or total[0] <= sum(x[0] for x in h) <= total[1]), h)
    # Land in a street block that is otherwise full.
    d = blocks(sound(), ('stop', sq(102, 53, 150, 23)))
    h = hits('11a', d)
    check('11a tells the bare part of a block of streets that is half full, with its place', len(h) == 1 and 2800 < h[0][0] * 1e4 < 3300 and h[0][1] > 250, h)
    d = blocks(sound(), FULL, ('stop', sq(-45, -45, 90, 90)))
    check('11b the market square in the middle of a block is no land of it', hits('11b', d) == [], hits('11b', d))
    # The same bare part, recorded by the cutter as a further part of the block: by the edge the line carries, and by the quarter's sum on a line without it.
    part = sq(256, 53, 142, 23)
    d = blocks(sound(), ('stop', sq(102, 53, 150, 23)))
    d['s8']['blocks'][0]['land'] = [dict(kind='further', kerb=cm(part))]
    d['s8']['dis'] = [dict(id='q0', blocks=1, built=0, eLo=3000)]
    check('11a a recorded further part is no bare land', hits('11a', d) == [], hits('11a', d))
    d['s8']['blocks'][0]['land'][0]['kind'] = 'half'
    check('11a another kind of land record does not hide it', len(hits('11a', d)) == 1, hits('11a', d))
    del d['s8']['blocks'][0]['land']
    for built, n in ((150 * 23 + 142 * 23, 0), (150 * 23, 1), (150 * 23 + 300, 1)):
        d['s8']['dis'] = [dict(id='q0', blocks=1, built=built * 1e4)]
        check(f'11a a line without the edges, the quarter holds {built} m2', len(hits('11a', d)) == n, hits('11a', d))
    # The share is of the land, not of the number of blocks; an empty block between two streets is told at its place.
    h = hits('11i', blocks(sound(), ('stop', sq(105, 90, 100, 90)), ('stop', sq(300, 90, 60, 50))))
    check('11i the share is of the land', len(h) == 1 and abs(h[0][0] - 75) < 0.01, h)
    d = blocks(sound(), FULL, ('empty', []))
    d['net'].append(dict(c='lane', s=1, pts=cm([(390, 50), (390, 53), (394, 53), (394, 50), (390, 50)])))
    d['netx'].append(dict(id='way:5', w=600))
    h = hits('11h', d)
    check('11h the place of a block without land', len(h) == 1 and 389 < h[0][1] < 395, h)
    check('every measure has a case', {m['no'] for m in MEASURES} == set(CASES) | set(BLOCKS), {m['no'] for m in MEASURES} ^ (set(CASES) | set(BLOCKS)))
    # A lacking field is told as such, and never as a sound town.
    for field, no in [('plaza', '2a'), ('plaza', '3a'), ('asked1', '3e'), ('rivers', '4b'), ('junctions', '7d'), ('bridges', '7h'), ('disRings', '9c'), ('s6rep', '10b'), ('perimeter', '10e'), ('loose', '9a3')]:
        d = sound(**(RIVER if no == '4b' else {}))
        d.pop(field)
        try:
            check(f'{no} without the field {field}', False, hits(no, d))
        except LACK as e:
            check(f'{no} without the field {field}', True)
    # Measure 1: a refusal in the log, a throw, a line without land, a process that died.
    d = sound()
    check('1 sound town', sheet.no_map(d) is None, sheet.no_map(d))
    for what, change in [('a refusal', dict(log=['S5 E_SELF_INTERSECT the wall'])), ('a throw', dict(thrown='boom')), ('no stages', dict(stages=[])), ('no quarters', dict(six=None))]:
        check('1 ' + what, sheet.no_map({**d, **change}) is not None)
    with tempfile.TemporaryDirectory() as f:
        # The small frame stands in its own column, and out of the total, for the measures it fails by its size.
        rows = []
        for name in ('river-1', 'river-1-30x6'):
            open(f'{f}/{name}.jsonl', 'w').write(json.dumps({**sound(), 'stagesHa': [60, 192, 100]}))
            rows.append(sheet.measure_town(f'{f}/{name}.jsonl'))
        by = {x['m']['no']: x for x in sheet.summary(rows)}
        check('9b counts the small frame apart', (len(by['9b']['bad']), by['9b']['ok'], by['9b']['fam']['river 30x6']) == (1, 1, (1, 1)), by['9b'])
        check('8c counts it in', by['8c']['ok'] == 2)
        os.remove(f + '/river-1.jsonl'), os.remove(f + '/river-1-30x6.jsonl')
        open(f + '/flat-2.dead', 'w').write('rc 134')
        check('1 a run that died', bool(sheet.measure_town(f + '/flat-2.dead')['nomap']))
        open(f + '/flat-3.jsonl', 'w').write(json.dumps({**d, 'log': ['S3 E_X y']}))
        r = sheet.measure_town(f + '/flat-3.jsonl')
        check('a town without a map is measured by nothing else', r['nomap'] == ['S3', 'S3 E_X y'] or r['nomap'] == ('S3', 'S3 E_X y') and r['res'] == {})
    print('all right' if not bad else f'{bad} WRONG')
    return bad


if __name__ == '__main__':
    sys.exit(1 if main() else 0)
