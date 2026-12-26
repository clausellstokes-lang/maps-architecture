"""The measures of the fault sheet, one function a sub-measure. Each takes a Town (geom.py) and gives its hits.

A hit is (amount, x, y, text): metres from the market. A measure gives
  hits(...)              what is wrong, the town's figure being the sum (or the share, or the greatest) of the amounts
  NA('no river')         the town has nothing to measure; it is left out of the denominator
  LACK('field')          the raw line lacks a field; the town is told as not measured, never as a zero
"""
import heapq, math
from collections import defaultdict
from shapely.geometry import LineString, Point, Polygon, box
from shapely import buffer, distance, points, prepare, shortest_line, union_all
from shapely.ops import linemerge, polygonize, unary_union
from shapely.strtree import STRtree
from geom import areas, crossings, joined, left_of, lines, parts, poly, shared_runs, turn

MEASURES = []          # in the order of the sheet
HA = 1e4


class NA(Exception):
    """Nothing to measure in this town."""


class LACK(Exception):
    """A field the measure reads is not on the line."""


def measure(no, name, limit, queue, unit='', how='sum', need='S6', figure=None, small=True, tell=False):
    """`small=False`: the small frame has it by its size, so it stands in its own column and not in the total. `tell=True`: no fault, a figure under the table."""
    def put(f):
        MEASURES.append(dict(no=no, name=name, limit=limit, queue=queue, unit=unit, how=how, need=need, figure=figure, small=small, tell=tell, run=f, says=(f.__doc__ or '').strip()))
        return f
    return put


def mid(g):
    p = g.interpolate(.5, normalized=True) if g.geom_type in ('LineString', 'LinearRing') else g.representative_point()
    return p.x, p.y


def dist(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def has(x, field):
    if x is None:
        raise LACK(field)
    return x


def wet(t):
    if t.water.is_empty:
        raise NA('no water')
    return t.water


def walled(t, n=1):
    if len(t.walls) < n:
        raise NA('one wall' if n > 1 else 'no wall')
    return t.walls


# ---- 2 the market square

@measure('2a', 'market square in the water', 'any', 'Q380', '% of the square', 'max')
def square_wet(t):
    """The share of the market square that lies in water."""
    s = has(t.plaza, 'plaza').intersection(wet(t)).area / t.plaza.area * 100
    return [(s, *mid(t.plaza), f'{s:.1f} % of the square in water')] if s > 0.01 else []


@measure('2b', 'market square on the bank', 'under 10 m', 'Q380', 'm', 'min', figure='distance to the water, m')
def square_bank(t):
    """How far the square stands from the water; nearer than 10 m there is no room for a row of houses or a quay (own limit)."""
    d = has(t.plaza, 'plaza').distance(wet(t))
    t.figure = d
    return [(d, *mid(t.plaza), f'{d:.1f} m from the water')] if d < 10 else []


@measure('2c', 'market square at the first wall', 'under 60 m', '-', 'm', 'min', figure='distance to the first wall, m')
def square_wall(t):
    """How far the square stands from the first wall; nearer than 60 m there is no room for a block and the strip behind the wall (own limit)."""
    d = has(t.plaza, 'plaza').distance(walled(t)[0].line)
    t.figure = d
    return [(d, *mid(t.plaza), f'{d:.0f} m from the first wall')] if d < 60 else []


# ---- 3 gates

@measure('3a', 'gate with no street to the square', 'any', 'Q380', 'gates')
def gate_cut_off(t):
    """Main gates from which no street, main or side, leads to the market square without leaving that gate's own wall."""
    out, sq = [], has(t.plaza, 'plaza').exterior
    start = [p for p in t.links if sq.distance(Point(p)) < 0.02]
    for w in walled(t):
        grown = w.area.buffer(0.05)
        prepare(grown)
        reach = joined(t.links, start, lambda a, b: grown.contains(LineString([a, b])))
        for g in w.gates:
            if g not in reach:
                out.append((1, *g, f'wall {w.no}: no street leads from this gate to the square inside the wall'))
    return out


@measure('3b', 'two gates of one wall too near', 'under 60 m', 'Q299', 'pairs')
def gates_near(t):
    """Pairs of main gates of one wall that stand nearer than 60 m to each other."""
    return [(1, *a, f'wall {w.no}: {dist(a, b):.0f} m from the next gate') for w in walled(t) for i, a in enumerate(w.gates) for b in w.gates[i + 1:] if dist(a, b) < 60]


def at(line, s):
    p = line.interpolate(s % line.length)
    return p.x, p.y


@measure('3c', 'gate on a corner that juts out', 'over 10 degrees', 'Q325', 'gates', small=False)
def gate_juts(t):
    """Main gates where the wall turns outward by more than 10 degrees, read over arms of 70 m as the wall's own rule reads it."""
    out = []
    for w in walled(t):
        for g in w.gates:
            s = w.line.project(Point(g))
            k = turn(at(w.line, s - 70), g, g, at(w.line, s + 70))
            if k > 10:
                out.append((1, *g, f'wall {w.no}: {k:.0f} degrees outward'))
    return out


@measure('3d', "gate off the wall's line", 'over 0.5 m', 'Q354', 'gates')
def gate_off(t):
    """Main gates that do not stand on their wall's line."""
    return [(1, *g, f'wall {w.no}: {w.line.distance(Point(g)):.1f} m off the line') for w in walled(t) for g in w.gates if w.line.distance(Point(g)) > 0.5]


@measure('3e', 'fewer gates than asked', 'any', 'Q300, Q370', 'gates')
def gates_short(t):
    """Main gates that a wall asks for and does not have."""
    out = []
    a1 = has(t.d.get('asked1'), 'asked1')
    n = {s['k']: s['n'] for s in t.stages}
    for w in walled(t):
        ask = a1['n'] if w.no == 1 else n.get(w.stage)
        if ask and len(w.doors) < ask:
            out.append((ask - len(w.doors), 0, 0, f'wall {w.no}: {ask} asked, {len(w.doors)} stand'))
    return out


# ---- 4 rivers

def bounded(t):
    """The walls a river bounds, as the town's own report says it: [(wall, the river)]."""
    wet(t)
    rv = has((t.d.get('rivers') or {}).get('rivers'), 'rivers')
    out = []
    for i, r in enumerate(rv):
        if r['role'] in ('wide', 'piece', 'first'):
            out += [(w, t.faces[i], r) for w in t.walls if r['role'] != 'first' or w.no == 1]
    # A river that bounds the walls may still stand far from an inner one: that one has no front on it.
    out = [(w, f, r) for w, f, r in out if w.line.intersection(f.buffer(100)).length >= 150]
    if not out:
        raise NA('no wall bounded by a river')
    return out


def over(t, face):
    """Where main roads and streets cross a river: [(piece over water, way)]."""
    return [(p, w) for w in t.ways if w.line.intersects(face) for p in lines(w.line.intersection(face)) if p.length > 3]


@measure('4a', 'river wall: no gate at a bridge', 'any', 'Q371', 'walls')
def no_bridge_gate(t):
    """Walls that a river bounds, with no main gate within 150 m of a road's crossing of that river that begins within 120 m of the wall."""
    out = []
    for w, f, _ in bounded(t):
        xs = [p for p, _ in over(t, f)]
        if not any(p.distance(w.line) <= 120 and p.distance(Point(g)) <= 150 for p in xs for g in w.doors):
            near = min((p.distance(w.line) for p in xs), default=None)
            out.append((1, *mid(f.boundary.intersection(w.area.buffer(80)).representative_point()), f'wall {w.no}: ' + ('no road crosses the river' if near is None else f'the nearest crossing is {near:.0f} m from the wall')))
    return out


@measure('4b', 'river wall: no road over the river', 'any', 'Q377', 'towns')
def no_road_over(t):
    """Towns whose wall a river bounds and where no street or road crosses that river anywhere on the map."""
    out = []
    for f in {id(f): f for _, f, _ in bounded(t)}.values():
        if not over(t, f):
            out.append((1, *mid(f.intersection(box(*t.walls[-1].area.buffer(200).bounds)).representative_point()), 'no road over this river'))
    return out


@measure('4c', 'river wall: no town beyond the river', 'under 1 ha', 'Q367', 'towns', figure='hectares beyond, middle town')
def beyond(t):
    """Towns whose wall a river bounds and a road crosses, with less than 1 ha of town on the far bank (own limit)."""
    out, ha = [], 0
    has(t.town, 'disRings')
    for f in {id(f): f for _, f, _ in bounded(t)}.values():
        if not over(t, f):
            raise NA('no road over the river')
        banks = areas(box(*t.box).difference(f))
        home = min(banks, key=lambda b: b.distance(t.plaza))
        far = sum(t.town.intersection(b).area for b in banks if b is not home) / HA
        ha += far
        if far < 1:
            out.append((1, *mid(over(t, f)[0][0]), f'{far:.2f} ha of town beyond the river'))
    t.figure = ha
    return out


def width_at(water, p):
    """The river's width at a point in it: the shortest of the chords through it, one each 3 degrees."""
    best = None
    for k in range(0, 180, 3):
        c, s = math.cos(math.radians(k)) * 600, math.sin(math.radians(k)) * 600
        ch = LineString([(p[0] - c, p[1] - s), (p[0] + c, p[1] + s)]).intersection(water)
        for g in lines(ch):
            if g.distance(Point(p)) < 0.05 and (best is None or g.length < best):
                best = g.length
    return best


@measure('4d', 'wall crosses the river at a slant', "over 1.5 of the river's width", 'Q365', 'crossings')
def slant(t):
    """Water gates longer than one and a half times the river's width there (the shortest chord through the gate's middle and its quarters)."""
    W, out, n = wet(t), [], 0
    for w in t.walls:
        for a, b in w.water:
            n += 1
            wd = [width_at(W, (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)) for u in (.25, .5, .75)]
            wd = [x for x in wd if x]
            if wd and dist(a, b) > 1.5 * min(wd):
                out.append((1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, f'wall {w.no}: {dist(a, b):.0f} m for a river of {min(wd):.0f} m'))
    if not n:
        raise NA('no wall crosses water')
    return out


@measure('4e', 'wall crosses the river twice in a short way', 'under 400 m', 'Q378', 'pairs')
def twice(t):
    """Two water gates of one wall that follow each other within 400 m of wall."""
    wet(t)
    out, n = [], 0
    for w in t.walls:
        c = sorted((w.line.project(Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) for a, b in w.water)
        n += len(c)
        for i in range(len(c) if len(c) > 2 else len(c) - 1):
            gap = (c[(i + 1) % len(c)][0] - c[i][0]) % w.line.length
            gap = min(gap, w.line.length - gap) if len(c) == 2 else gap
            if gap < 400:
                out.append((1, *c[i][1], f'wall {w.no}: the next crossing is {gap:.0f} m along'))
    if not n:
        raise NA('no wall crosses water')
    return out


# ---- 5 two walls

def near_runs(t):
    """The runs of each later wall nearer than 150 m to the wall before it: [(wall, from, to, touches a shared stretch, least distance)]; read each 5 m."""
    out = []
    for old, w in zip(t.walls, t.walls[1:]):
        n = int(w.line.length // 5)
        d = [old.line.distance(w.line.interpolate(i * 5)) for i in range(n)]
        kind = ['on' if x < 2 else 'near' if x < 150 else 'far' for x in d]
        if 'far' not in kind and 'on' not in kind:
            out.append((w, 0, n * 5, False, min(d)))
            continue
        i0 = next(i for i in range(n) if kind[i] != 'near')
        run = []
        for i in list(range(i0, n)) + list(range(i0 + 1)):
            if kind[i] == 'near':
                run.append(i)
            elif run:
                sides = (kind[(run[0] - 1) % n], kind[(run[-1] + 1) % n])
                out.append((w, run[0] * 5, run[0] * 5 + len(run) * 5, sides.count('on'), min(d[j] for j in run)))
                run = []
    return out


@measure('5a', 'two walls side by side', 'under 150 m for 200 m or more, no shared line', 'Q341', 'm', small=False)
def side_by_side(t):
    """Metres of a later wall that run nearer than 150 m to the wall before it without sharing its line, in runs of 200 m or more, each with its full length; a run may begin where the two part from a shared line."""
    walled(t, 2)
    return [(b - a, *at(w.line, (a + b) / 2), f'wall {w.no}: {b - a:.0f} m nearer than 150 m, least {least:.0f} m' + (f', beside a shared stretch at {on} end' + 's' * (on > 1) if on else ''))
            for w, a, b, on, least in near_runs(t) if b - a >= 200]


@measure('5b', 'waist between two walls', 'under 150 m for less than 200 m', 'Q341', 'waists')
def waist(t):
    """Short places, under 200 m, where a later wall comes nearer than 150 m to the one before it; the law lets them stand, so they are told apart. The short way in which a wall parts from a shared line is no waist."""
    walled(t, 2)
    return [(1, *at(w.line, (a + b) / 2), f'wall {w.no}: {b - a:.0f} m long, least {least:.0f} m') for w, a, b, on, least in near_runs(t) if not on and b - a < 200]


def between(t):
    """The pieces of land between a wall and the one before it, parted where the two share a line: [(outer wall, inner wall, piece without its water)]."""
    out = []
    for old, w in zip(t.walls, t.walls[1:]):
        for p in areas(w.area.difference(old.area)):
            if p.buffer(-1).area > 60:
                out.append((w, old, p.difference(t.water)))
    return out


@measure('5c', 'piece between two walls too small', 'under 7 ha', 'Q341', 'pieces', small=False)
def small_piece(t):
    """Pieces of land between two walls (parted by a shared line; a river does not part them) of less than 7 ha."""
    walled(t, 2)
    return [(1, *mid(p), f'{p.area / HA:.2f} ha between wall {o.no} and wall {w.no}') for w, o, p in between(t) if p.area < 7 * HA]


@measure('5d', 'piece between two walls without a gate in and out', 'any', 'Q341', 'pieces')
def shut_piece(t):
    """Pieces between two walls that lack a gate of the inner wall or a gate of the outer wall on their edge."""
    walled(t, 2)
    out = []
    for w, o, p in between(t):
        e = p.buffer(1)
        gi = any(e.intersects(Point(g)) for g in o.gates)
        go = any(e.intersects(Point(g)) for g in w.doors)
        if not (gi and go):
            out.append((1, *mid(p), f'{p.area / HA:.2f} ha between the walls has no gate ' + ('in or out' if not gi and not go else 'in from the older wall' if not gi else 'out through the later wall')))
    return out


# ---- 6 wall corners

ARM, TANGLE = 15, 25


def corners(t):
    """The wall's corners over 60 degrees with their cause: [(wall, point, degrees, cause, slope)]. Read at each point of the wall over arms of 15 m, so that a corner cut
    off by a short side is seen and a kink of a metre is none; corners within 25 m of wall of each other are one, told where it turns most."""
    out = []
    for w in walled(t):
        ln, r = w.line, w.ring
        old = [o for o in t.walls if o.no < w.no]
        joints = [r[i] for i in range(len(r)) if joint(old, r, i)]
        s, hot = 0, []
        for i, p in enumerate(r):
            k = turn(at(ln, s - ARM), p, p, at(ln, s + ARM))
            if abs(k) > 60:
                hot.append((s, p, k))
            s += dist(p, r[(i + 1) % len(r)])
        groups = []
        for h in hot:
            if groups and h[0] - groups[-1][-1][0] <= TANGLE:
                groups[-1].append(h)
            else:
                groups.append([h])
        if len(groups) > 1 and groups[0][0][0] + ln.length - groups[-1][-1][0] <= TANGLE:
            groups[0] = groups.pop() + groups[0]
        for g in groups:
            _, p, k = max(g, key=lambda h: abs(h[2]))
            q = Point(p)
            gate = min((dist(p, g_) for g_ in w.doors), default=1e9)
            river = min([dist(p, e) for e in w.banks] + ([t.water.distance(q)] if not t.water.is_empty else []) + [1e9])
            slope = None if w.slopes is None else w.slopes.get(p, 0)
            if any(dist(p, j) <= 200 for j in joints):
                cause = 'joint'
            elif gate <= 40:
                cause = 'gate'
            elif river <= 40:
                cause = 'river'
            elif slope is None:
                cause = None
            else:
                cause = 'hill' if slope >= 10 else 'none'
            out.append((w, p, k, cause, slope))
    return out


def joint(old, r, i):
    """Does the later wall leave or meet the line of an older one at this point?"""
    return any(o.line.distance(Point(r[i])) < 2 and max(o.line.distance(Point(r[i - 1])), o.line.distance(Point(r[(i + 1) % len(r)]))) > 2 for o in old)


def corner_measure(no, cause, name, queue):
    @measure(no, name, 'over 60 degrees', queue, 'corners')
    def f(t):
        c = corners(t)
        if any(x[3] is None for x in c) and cause in ('hill', 'none'):
            raise LACK('slopes')
        return [(1, *p, f'wall {w.no}: {abs(k):.0f} degrees {"outward" if k > 0 else "inward"}' + (f', ground {s:.0f} %' if s is not None else '')) for w, p, k, c_, s in c if c_ == cause]
    return f


corner_measure('6a', 'gate', 'wall corner at a gate', 'Q265, Q325')
corner_measure('6b', 'river', 'wall corner at a river', 'Q358')
corner_measure('6c', 'hill', 'wall corner on a hill side', 'Q268')
corner_measure('6d', 'joint', 'wall corner where it joins the older wall', 'Q341')
corner_measure('6e', 'none', 'wall corner without a cause', 'Q333')
SAYS = {'6a': 'Corners of a wall over 60 degrees within 40 m of one of its gates.', '6b': 'Such corners within 40 m of water or of a water gate.',
        '6c': 'Such corners on ground of 10 per cent slope or more (read over 30 m).', '6d': 'Such corners within 200 m of the point where a later wall leaves or meets the line it shares with the older one.',
        '6e': 'Such corners with none of these causes near.'}


# ---- 7 main roads

def meet(a, b):
    """The points two ways have in common, and ends of one that lie on the other."""
    x = parts(a.line.intersection(b.line))
    ends = [Point(p) for p in (a.pts[0], a.pts[-1]) if b.line.distance(Point(p)) < 0.5] + [Point(p) for p in (b.pts[0], b.pts[-1]) if a.line.distance(Point(p)) < 0.5]
    return x + ends


def pairs(t, lim, clear, least, middle):
    """The pieces of over `least` metres in which one main road keeps within `lim` of another. A hit's text has the piece's length; its amount is the ground not yet told for another pair."""
    out, told = [], []
    keep = Point(0, 0).buffer(middle)
    for i, a in enumerate(t.mains):
        for b in t.mains[i + 1:]:
            if a.line.distance(b.line) > lim:
                continue
            near = a.line.intersection(b.line.buffer(lim)).difference(keep)
            c = meet(a, b)
            if c:
                near = near.difference(unary_union([q.buffer(clear) for q in c]))
            for g in lines(linemerge(lines(near)) if len(lines(near)) > 1 else near):
                if g.length > least:
                    p = g.interpolate(.5, normalized=True)
                    new = g.difference(unary_union(told)).length if told else g.length
                    told.append(g.buffer(0.1))
                    out.append((new, p.x, p.y, f'{a.id} and {b.id} (stages {a.stage}, {b.stage}): {g.length:.0f} m, {b.line.distance(p):.0f} m apart here'))
    return out


@measure('7a', 'two main roads side by side', 'under 45 m for over 150 m', 'Q369, Q382', 'm')
def beside(t):
    """Metres a main road keeps within 45 m of another; 120 m about a point they share and 150 m about the market are left out. Each piece is asked on its own; the total counts ground once."""
    return pairs(t, 45, 120, 150, 150)


@measure('7b', 'two main roads near each other', 'under 130 m for over 400 m', 'Q369, Q267', 'm')
def near_each_other(t):
    """Metres a main road keeps within 130 m of another; 300 m about a point they share and about the market are left out. Each piece is asked on its own; the total counts ground once."""
    return pairs(t, 130, 300, 400, 300)


def loose_ends(t):
    """Ends of main roads where no other street, gate or square is: [(way, point, metres from the map's edge)]."""
    sq = has(t.plaza, 'plaza').buffer(1)
    return [(w, p, t.edge(p)) for w in t.mains for p in (w.pts[0], w.pts[-1]) if len(t.links[p]) == 1 and t.edge(p) > 1 and not sq.intersects(Point(p))]


@measure('7c', "main road ends short of the map's edge", '1 to 100 m', 'Q340, Q362', 'ends')
def short_end(t):
    """Loose ends of main roads that stop 1 to 100 m before the map's edge."""
    return [(1, *p, f'{w.id} ends {e:.0f} m from the edge') for w, p, e in loose_ends(t) if e <= 100]


@measure('7j', 'main road ends in the open or at a wall', "over 100 m from the map's edge", 'Q380', 'ends')
def bare_end(t):
    """Loose ends of main roads in the middle of the map: no street goes on from there (a gate cut off from the square is mostly the cause)."""
    return [(1, *p, f'{w.id} ends {e:.0f} m from the edge') for w, p, e in loose_ends(t) if e > 100]


@measure('7d', 'two main roads cross without a junction', 'any', 'Q301', 'places')
def bare_crossing(t):
    """Places where two main roads pass through each other and the map keeps no junction."""
    J, out = has(t.junctions, 'junctions'), []
    for i, a in enumerate(t.mains):
        for b in t.mains[i + 1:]:
            if not a.line.intersects(b.line):
                continue
            for i0, i1, j0, j1 in shared_runs(a, b):
                if i0 == 0 or i1 == len(a.pts) - 1 or min(j0, j1) == 0 or max(j0, j1) == len(b.pts) - 1:
                    continue
                s = 1 if j1 >= j0 else -1
                if i0 == i1:
                    s = 1
                b0, b1 = b.pts[j0 - s], b.pts[j1 + s]
                nxt = a.pts[i0 + 1] if i1 > i0 else b1
                prv = a.pts[i1 - 1] if i1 > i0 else b0
                if left_of(b0, a.pts[i0], nxt, a.pts[i0 - 1]) != left_of(prv, a.pts[i1], b1, a.pts[i1 + 1]) and not any(q in J for q in a.pts[i0:i1 + 1]):
                    out.append((1, *a.pts[i0], f'{a.id} and {b.id} cross'))
            both = set(a.pts) & set(b.pts)
            for q in parts(a.line.intersection(b.line)):
                if q.geom_type == 'Point' and not any(dist((q.x, q.y), p) < 0.05 for p in both):
                    out.append((1, q.x, q.y, f'{a.id} and {b.id} cross with no point in common'))
    return out


@measure('7e', 'main road goes far round', 'over 3 times the straight line', 'Q351, Q361', 'roads')
def far_round(t):
    """Main roads over three times as long as the straight line between their ends."""
    out = []
    for w in t.mains:
        s = dist(w.pts[0], w.pts[-1])
        if w.line.length > 3 * s and w.line.length > 100:
            p = w.line.interpolate(.5, normalized=True)
            out.append((1, p.x, p.y, f'{w.id}: {w.line.length:.0f} m for {s:.0f} m'))
    return out


def off_gates(t, ways):
    """Where a way passes a wall and no gate stands; passages of one way through one wall within 50 m of way are one place."""
    out = []
    for wall in walled(t):
        doors = wall.doors + wall.banks
        for w in ways:
            if w.line.intersects(wall.line):
                last = None
                for on in crossings(w, wall):
                    if not any(dist(p, g) < 0.5 for p in on for g in doors):
                        s = w.line.project(Point(on[0]))
                        if last is None or s - last > 50:
                            out.append((1, *on[0], f'{w.id} ({w.cls}, stage {w.stage}) passes wall {wall.no}; the nearest gate is {min((dist(on[0], g) for g in wall.doors), default=0):.0f} m away'))
                        last = s
    return out


@measure('7f', 'main road passes a wall off a gate', 'any', 'Q285, Q359', 'places')
def main_off_gate(t):
    """Places where a main road goes from one side of a wall to the other and no gate of that wall stands there."""
    return off_gates(t, t.mains)


@measure('7g', "main road at a wall's foot", 'within 45 m for over 30 m', 'Q344, Q368', 'm')
def wall_foot(t):
    """Metres of main road within 45 m of a wall and more than 100 m from every gate of that wall, in pieces of more than 30 m."""
    out = []
    seen = []
    for wall in walled(t):
        band = wall.line.buffer(45).difference(unary_union([Point(g).buffer(100) for g in wall.doors])) if wall.doors else wall.line.buffer(45)
        if seen:
            band = band.difference(unary_union(seen))
        for w in t.mains:
            if w.line.intersects(band):
                x = lines(w.line.intersection(band))
                for p in lines(linemerge(x)) if len(x) > 1 else x:
                    if p.length > 30:
                        q = p.interpolate(.5, normalized=True)
                        out.append((p.length, q.x, q.y, f'{w.id} (stage {w.stage}): {p.length:.0f} m at wall {wall.no}, {wall.line.distance(p):.0f} m off at the nearest'))
        # Ground told at one wall is not told again at the next; where two walls are one line a gate of either serves both.
        seen += [band]
    return out


@measure('7h', 'main road over water off a bridge', 'over 1 m', 'Q381', 'm')
def off_bridge(t):
    """Metres of main road over water where no bridge lies."""
    W, decks, out = wet(t), has(t.decks, 'bridges'), []
    span = unary_union([d.buffer(3) for d in decks]) if decks else None
    for w in t.mains:
        if w.line.intersects(W):
            for p in lines(w.line.intersection(W)):
                bare = sum(q.length for q in lines(p if span is None else p.difference(span)))
                if bare > 1:
                    out.append((bare, *mid(p), f'{w.id} (stage {w.stage}): {bare:.0f} m over water' + (" at the map's edge" if t.edge(mid(p)) < 100 else '')))
    return out


@measure('7i', "main road runs along the map's edge", 'within 60 m for over 150 m', 'Q340', 'm')
def along_edge(t):
    """Metres a main road runs within 60 m of the map's edge, counted back from its end there (beside the order's list)."""
    out = []
    for w in t.mains:
        for pts in (w.pts, w.pts[::-1]):
            if t.edge(pts[-1]) > 30:
                continue
            s = 0
            for p, q in zip(pts[::-1], pts[::-1][1:]):
                if t.edge(q) > 60:
                    break
                s += dist(p, q)
            if s > 150:
                out.append((s, *pts[-1], f'{w.id}: {s:.0f} m along the edge'))
    return out


# ---- 8 side streets

@measure('8a', 'side street through a wall', 'any', 'Q345', 'places')
def side_off_gate(t):
    """Places where a side street goes from one side of a wall to the other and no gate stands there."""
    return off_gates(t, t.sides)


def from_square(t):
    """Every point of the streets that a way leads to from the market square."""
    if getattr(t, '_reach', None) is None:
        sq = has(t.plaza, 'plaza').exterior
        t._reach = joined(t.links, [p for p in t.links if sq.distance(Point(p)) < 0.02])
    return t._reach


@measure('8b', 'streets not joined to the square', 'any', 'Q380', 'streets')
def loose_streets(t):
    """Streets, side or main, from which no way at all leads to the market square, told by the group that hangs together; the amount is the number of streets."""
    out, seen, reach = [], set(), from_square(t)
    for w in t.ways:
        if w.pts[0] not in reach and w.pts[0] not in seen:
            g = joined(t.links, [w.pts[0]])
            seen |= g
            m = [x for x in t.mains if x.pts[0] in g]
            s = [x for x in t.sides if x.pts[0] in g]
            p = max(s or m, key=lambda x: x.line.length).line.interpolate(.5, normalized=True)
            out.append((len(m) + len(s), p.x, p.y, f'{len(s)} side streets ({sum(x.line.length for x in s):.0f} m) and {len(m)} main roads ({sum(x.line.length for x in m):.0f} m) have no way to the square'))
    return out


@measure('8c', 'dead end too short', 'under 12 m', 'Q310', 'ends')
def stub(t):
    """Side streets' loose ends that lie less than 12 m from the nearest fork, walked over every way the dead end is made of."""
    out, seen = [], set()
    for w in t.sides:
        for e in (w.pts[0], w.pts[-1]):
            if len(t.links[e]) != 1 or t.edge(e) < 1 or e in seen:
                continue
            seen.add(e)
            s, back, p = 0, None, e
            while s < 12:
                nxt = [q for q in t.links[p] if q != back]
                if not nxt:
                    break
                s += dist(p, nxt[0])
                back, p = p, nxt[0]
                if len(t.links[p]) != 2:
                    break
            if s < 12:
                out.append((1, *e, f'{w.id} ({w.cls}): {s:.1f} m' + (', cut off by the edge of the town' if t.rim is not None and t.rim.distance(Point(e)) < 1.5 else '')))
    return out


@measure('8d', 'two streets share a stretch without a junction', 'any', 'Q363, Q372', 'stretches')
def shared_bare(t):
    """Stretches that two streets, side or main, have in common where an end of the stretch is no junction."""
    J, out = has(t.junctions, 'junctions'), []
    edge = defaultdict(list)
    for w in t.ways:
        for a, b in zip(w.pts, w.pts[1:]):
            edge[(a, b) if a < b else (b, a)].append(w)
    for a, b in {tuple(sorted({w.i for w in v})) for v in edge.values() if len({w.i for w in v}) == 2} | {(x, y) for v in edge.values() if len({w.i for w in v}) > 2 for x in {w.i for w in v} for y in {w.i for w in v} if x < y}:
        A, B = (next(w for w in t.ways if w.i == k) for k in (a, b))
        for i0, i1, _, _ in shared_runs(A, B):
            if i1 > i0 and not (A.pts[i0] in J and A.pts[i1] in J):
                s = sum(dist(p, q) for p, q in zip(A.pts[i0:i1], A.pts[i0 + 1:i1 + 1]))
                out.append((1, *A.pts[i0], f'{A.id} ({A.cls}) and {B.id} ({B.cls}): {s:.2f} m in common'))
    return out


# ---- 9 land

def stage_land(k):
    @measure(f'9a{k}', f'land of stage {k} off what was asked', 'over 3 %', {1: '-', 2: 'Q341', 3: 'Q367, Q375'}[k], '%', 'max', figure='held over asked, middle town')
    def f(t):
        s = next((s for s in t.stages if s['k'] == k), None)
        if s is None:
            raise NA('no such stage')
        ask, held = s.get('askHa'), s.get('landHa')
        sh = (s.get('shared') or {}).get('land') if s.get('shared') else None
        if sh and sh.get('heldCm2'):
            ask, held = sh['askedCm2'] / 1e8, sh['heldCm2'] / 1e8
        last = t.d['loose'][k - 1] if t.d.get('loose') and len(t.d['loose']) >= k else None
        if held is not None and s.get('walled') is False:
            # The loose groups are asked with the land outside, and stand in a figure of their own.
            held += (has(last, 'loose')['cm2'] or 0) / 1e8
        if ask is None:
            raise NA('the stage adds no land') if (s.get('n') is not None) else LACK('askHa')
        r = held / ask
        t.figure = r
        return [(abs(r - 1) * 100, 0, 0, f'stage {k}: {held:.1f} ha held, {ask:.1f} asked')] if abs(r - 1) > 0.03 else []
    return f


for _k in (1, 2, 3):
    stage_land(_k)
    SAYS[f'9a{_k}'] = f'Land of stages 1 to {_k} held against asked, as the stage records it (a wall that shares a line: what the wall holds).'


@measure('9b', 'land inside a wall off what was asked', 'over 3 %', 'Q341', '%', 'max', figure='held over asked, middle wall', small=False)
def wall_land(t):
    """The dry land inside each wall, read from the finished map, against the land of its stages."""
    ask, out, rs = has(t.d.get('stagesHa'), 'stagesHa'), [], []
    for w in walled(t):
        a, h = sum(ask[:w.stage]), w.area.difference(t.water).area / HA
        rs.append(h / a)
        if abs(h / a - 1) > 0.03:
            out.append((abs(h / a - 1) * 100, 0, 0, f'wall {w.no}: {h:.1f} ha inside, {a:.1f} asked'))
    t.figure = sum(rs) / len(rs)
    return out


@measure('9c', 'too little town outside the last wall', 'under 25 % of the land', 'Q343', '%', 'min', figure='share outside, %')
def outside(t):
    """The share of the town's land that stands outside its last wall, read from the quarters."""
    b = has(t.town, 'disRings')
    s = b.difference(walled(t)[-1].area).area / b.area * 100
    t.figure = s
    return [(s, 0, 0, f'{s:.0f} % of the land is outside')] if s < 25 else []


@measure('9d', 'open land shut in by a wall', 'over 100 m2', 'Q364', 'ha')
def open_inside(t):
    """Dry land inside the last wall that belongs to no quarter, strip or square: the open country's by its record."""
    out = []
    for p in areas(walled(t)[-1].area.difference(t.water).difference(has(t.body, 'disRings').buffer(0.05))):
        if p.area > 100 and p.buffer(-0.5).area > 0:
            out.append((p.area / HA, *mid(p), f'{p.area:.0f} m2 inside the wall is open land'))
    return out


@measure('9e', 'island of town', 'over 50 m from the rest', 'Q375', 'islands')
def island(t):
    """Pieces of town more than 50 m from the rest, that are no planned loose group; the water on the straight way between two pieces does not count, the banks do."""
    town = unary_union([has(t.town, 'disRings'), t.plaza])
    ps = [p.intersection(town) for p in areas(town.buffer(25))]
    grown = [p for p in ps if p.intersects(t.plaza)]
    rest = [p for p in ps if not p.intersects(t.plaza)]
    dry = lambda a, b: (lambda l: l.length - l.intersection(t.water).length)(shortest_line(a, b))
    while grown and rest:
        g = grown.pop()
        near = [dry(g, p) <= 50 for p in rest]
        grown += [p for p, n in zip(rest, near) if n]
        rest = [p for p, n in zip(rest, near) if not n]
    out = []
    for q in rest:
        if q.area > 60 and not any(g.buffer(5).intersection(q).area > 0.3 * q.area for g in t.loose):
            out.append((1, *mid(max(areas(q), key=lambda a: a.area)), f'{q.area / HA:.2f} ha apart from the town'))
    return out


@measure('9f', 'open land ringed by town', 'over 1 000 m2', '-', 'holes')
def hole(t):
    """Open land outside the walls with town all round it."""
    inner = t.walls[-1].area if t.walls else Polygon()
    out = []
    for p in areas(has(t.body, 'disRings').buffer(0.05)):
        for h in p.interiors:
            q = Polygon(h).difference(t.body).difference(t.water).difference(inner)
            if q.area > 1000:
                out.append((1, *mid(max(areas(q), key=lambda a: a.area)), f'{q.area / HA:.2f} ha of open land inside the town'))
    return out


@measure('9g', 'part outside the wall without a road', 'any over 60 m2', 'Q367, Q376', 'parts')
def no_road(t):
    """Pieces of town outside the last wall that no street joined to the network touches (within 10 m)."""
    net = joined(t.links, [p for w in t.mains for p in w.pts])
    ls = unary_union([w.line for w in t.ways if w.pts[0] in net])
    out = []
    for p in areas(has(t.town, 'disRings').difference(walled(t)[-1].area).buffer(0.05)):
        if p.buffer(-0.5).area > 60 and p.distance(ls) > 10:
            out.append((1, *mid(p), f'{p.area / HA:.2f} ha, the next street is {p.distance(ls):.0f} m away'))
    return out


# ---- 10 quarters

def rep(t):
    return has(t.d.get('s6rep'), 's6rep')


def inner_quarters(t):
    """The quarters the count law speaks of: those inside the last wall (a town without one: all)."""
    qs = has(t.quarters, 'disRings')
    if not t.walls or not rep(t)['apart']:
        return qs
    a = t.walls[-1].area
    return [(i, g) for i, g in qs if g.intersection(a).area > 0.5 * g.area]


@measure('10a', 'number of quarters off the law', 'more than 1 off', 'Q217', 'quarters', figure='quarters over the law, middle town')
def count(t):
    """Quarters inside the last wall against the count law's number."""
    r = rep(t)
    n = r['districts'] - len(r['apart'])
    t.figure = n - r['nd']
    return [(abs(n - r['nd']), 0, 0, f'{n} quarters, {r["nd"]} asked')] if abs(n - r['nd']) > 1 else []


@measure('10b', 'quarter too large', 'over 1.5 of the mean', 'Q217', 'quarters', figure='largest quarter over the band, middle town')
def large(t):
    """Quarters inside the last wall above the band's top (1.5 times the land for each quarter of the law)."""
    top = rep(t)['bandHa'][1] * HA
    qs = inner_quarters(t)
    t.figure = max(g.area for _, g in qs) / top if qs else None
    # A quarter is one or more pieces of land between main roads and streets; a piece larger than the band alone was never cut.
    one = {q['id']: max((poly([t.m(p) for p in f[0]]).area for f in q['faces'] if f and f[0]), default=0) for q in t.d['disRings']} if any(g.area > top for _, g in qs) else {}
    return [(1, *mid(g), f'{t.kinds.get(i)}: {g.area / HA:.1f} ha, at most {top / HA:.1f}, ' + ('one piece between streets alone is over it' if one[i] > top else 'put together of smaller pieces')) for i, g in qs if g.area > top]


@measure('10c', 'quarter too small', 'under 0.5 of the mean, gate wards aside', 'Q217, Q306', 'quarters', figure='smallest quarter over the least, middle town')
def small(t):
    """Quarters inside the last wall under the band's foot (0.5 times the land for each quarter); gate wards may be small by the law. So may castle, bridgehead and riverbank wards, which a line does not name for certain: the count may be a little high."""
    foot = rep(t)['bandHa'][0] * HA
    qs = [(i, g) for i, g in inner_quarters(t) if t.kinds.get(i) != 'gate']
    t.figure = min(g.area for _, g in qs) / foot if qs else None
    return [(1, *mid(g), f'{t.kinds.get(i)}: {g.area / HA:.2f} ha, at least {foot / HA:.1f}') for i, g in qs if g.area < foot]


@measure('10g', 'quarter outside the wall too large', 'over 2 times the mean inside', 'Q376', 'quarters')
def large_outside(t):
    """Quarters outside the last wall of more than the band's top and foot together, the limit Q376 reads them by."""
    top, inner = sum(rep(t)['bandHa']) * HA, {i for i, _ in inner_quarters(t)}
    out = [(i, g) for i, g in t.quarters if i not in inner]
    if not out:
        raise NA('no quarter outside')
    return [(1, *mid(g), f'{t.kinds.get(i)}: {g.area / HA:.1f} ha, at most {top / HA:.1f}') for i, g in out if g.area > top]


@measure('10d', 'scrap that is a quarter', 'under 1 000 m2', 'Q306', 'quarters')
def scrap(t):
    """Quarters, inside or outside, of less than 1 000 m2."""
    return [(1, *mid(g), f'{t.kinds.get(i)}: {g.area:.0f} m2') for i, g in has(t.quarters, 'disRings') if g.area < 1000]


def unheld(t):
    """Dry land within the town's outline that no quarter, strip or square holds: [(piece, does it lie inside the last wall)]."""
    b, w = has(t.body, 'disRings').buffer(0.05), t.walls[-1].area if t.walls else Polygon()
    land = unary_union([has(t.perimeter, 'perimeter')] + t.loose).difference(t.water).difference(b)
    return [(p, i) for i, g in ((True, land.intersection(w)), (False, land.difference(w))) for p in areas(g) if p.area > 60 and p.buffer(-0.5).area > 0]


@measure('10e', 'land that no quarter owns', 'any over 60 m2 inside the wall', 'Q364, Q376', 'places')
def unowned(t):
    """Dry land inside the last wall and the town's outline that no quarter, strip or square holds, and the pieces S6 itself reports as owned by none. The parts it leaves open outside the wall are 10h."""
    n = rep(t)['unowned']
    return [(1, *mid(p), f'{p.area:.0f} m2 inside the wall with no quarter') for p, inside in unheld(t) if inside] + ([(n, 0, 0, f'{n} pieces that S6 reports as owned by none')] if n else [])


@measure('10h', 'land left open outside the wall', 'none', 'Q376', 'ha', tell=True)
def left_open(t):
    """Parts of the outline outside the last wall, too small for a quarter of their own, that the law leaves to the open land."""
    return [(p.area / HA, *mid(p), f'{p.area:.0f} m2 left open') for p, inside in unheld(t) if not inside]


@measure('10f', 'quarter in two parts', 'any part over 60 m2', '-', 'quarters')
def two_parts(t):
    """Quarters whose land does not hang together: two parts or more that share no side."""
    out = []
    for i, g in has(t.quarters, 'disRings'):
        ps = sorted((p for p in areas(g) if p.area > 60), key=lambda p: -p.area)
        if len(ps) > 1:
            out.append((1, *mid(ps[1]), f'{t.kinds.get(i)}: {len(ps)} parts, {" + ".join(f"{p.area / HA:.2f}" for p in ps[:4])} ha'))
    return out


# ---- 11 blocks (lines laid to S8)

def blocks(t):
    """The blocks: [(shape, how it stopped, where: wall / loose / town)], worked out once a town."""
    if getattr(t, '_blocks', None) is None:
        s8 = t.d.get('s8')
        if s8 is None:
            raise NA('laid to S6')
        t._blocks = []
        last = t.walls[-1] if t.walls else None
        for b in s8['blocks']:
            g = poly([t.m(p) for p in b['kerb']])
            # A line holds a block's outer edge alone: the market square in the middle of a block is no land of it.
            if t.plaza is not None and g.contains(t.plaza):
                g = g.difference(t.plaza)
            where = 'town'
            if g.area > 0:
                c = g.representative_point()
                if any(l.contains(c) for l in t.loose):
                    where = 'loose'
                elif last is not None and last.line.distance(c) < 75 + g.length and not last.area.contains(c) and distance(last.line, points(g.exterior.coords)).max() < 75:
                    where = 'wall'
            t._blocks.append((g, b['how'], where, [t.m(p) for p in b.get('seeds') or []]))
    return t._blocks


def bare(t, bs):
    """The town's land beside blocks, streets, lanes and the square, in pieces wider than 6 m and over 200 m2.

    First with coarse round ends, which lie inside the true ones, so that no piece is missed; then truly, about the places found alone."""
    shapes = [g for g, _, _, _ in bs if g.area > 0]
    reach = [1] * len(shapes) + [(w.width or 6) / 2 + 1 for w in t.ways]
    shapes += [w.line for w in t.ways] + lanes(t) + [t.plaza]
    reach += [LANE / 2 + 1] * (len(shapes) - len(reach) - 1) + [1]
    wide = lambda g: [p for p in areas(g.buffer(-3).buffer(3)) if p.area > 200]
    rough = [p for p in areas(t.town.difference(union_all(buffer(shapes, reach, quad_segs=1)))) if p.area > 200 and wide(p)]
    tree = STRtree(shapes)
    return [q for p in rough for q in wide(p.difference(unary_union([shapes[i].buffer(reach[i]) for i in sorted(tree.query(p.buffer(20)))])))]


def cells_of(t):
    """The land between the lines of streets, lanes and quarters, cell by cell."""
    if getattr(t, '_cells', None) is None:
        t._cells = list(polygonize(unary_union([w.line for w in t.ways] + lanes(t) + [g.boundary for _, g in t.quarters])))
    return t._cells


def recorded(t, left):
    """Those of the bare pieces that the cutter did record, as a further part of a block: its edge is `land` on the block.

    A line laid before that field was written has the quarter's sum of all blocks and further parts (`built`), which counts them: what it holds beyond
    the blocks' own edges is their land. The quarter's largest pieces, as many as come nearest to it, are the recorded ones."""
    s8 = t.d['s8']
    if any('eLo' in q for q in s8['dis']):
        land = [poly([t.m(p) for p in l['kerb']]) for b in s8['blocks'] for l in b.get('land') or [] if l['kind'] == 'further']
        return [p for p in left if any(g.intersection(p).area > 0.5 * p.area for g in land)]
    out, k, bs = [], 0, blocks(t)
    if sum(q['blocks'] for q in s8['dis']) != len(bs):
        return out
    home = dict(t.quarters)
    for q in s8['dis']:
        more = q['built'] / HA - sum(b[0].area for b in bs[k:k + q['blocks']])
        k += q['blocks']
        # The cutter records the parts above a least size, the same all over a quarter: so the recorded ones are its largest.
        mine = sorted((p for p in left if more > 200 and q['id'] in home and home[q['id']].contains(Point(mid(p)))), key=lambda p: -p.area)
        n = min(range(len(mine) + 1), key=lambda n: abs(sum(p.area for p in mine[:n]) - more))
        out += mine[:n]
    return out


@measure('11a', 'land that no block holds', 'over 200 m2', 'Q220, Q280, Q286, Q305', 'ha', need='S8')
def uncut(t):
    """Land of a quarter that no finished block holds and that is no street, lane, square or water (1 m to spare on each), in pieces wider than 6 m; and blocks the cutter gave up. A further part of a block that the cutter did record is no bare land."""
    bs = blocks(t)
    has(t.town, 'disRings')
    given = [(g, how) for g, how, _, _ in bs if how in GIVEN_UP and g.area > 200]
    out = [(g.area / HA, *mid(g), f'{g.area:.0f} m2 given up ({how})') for g, how in given]
    left = bare(t, bs)
    done = {id(p) for p in recorded(t, left)}
    left = [p for p in left if id(p) not in done]
    if left:
        # The land between the lines of streets and lanes about each place: does a block stand on another part of it?
        cells = cells_of(t)
        tree, stand = STRtree(cells), [g for g, _, _, _ in bs if g.area > 0]
        for p in left:
            q = Point(mid(p))
            cell = next((cells[i] for i in tree.query(q) if cells[i].contains(q)), p)
            b = max((g.intersection(cell).area for g in stand if g.intersects(cell)), default=0)
            out.append((p.area / HA, *mid(p), f'{p.area:.0f} m2 without a block' + (f'; a block of {b:.0f} m2 stands on the other part of the land between these streets' if b > 5 else '; none stands between these streets')))
    return out


#: How a block stopped that the cutter could not finish; the width of its lanes, which a line does not say.
GIVEN_UP, LANE = ('work', 'unresolved', 'empty'), 6


def lanes(t):
    return [LineString([t.m(p) for p in l]) for l in t.d['s8']['lanes'] if len(l) > 1]


def big(no, where, name, queue):
    @measure(no, name, 'over 7 000 m2', queue, 'blocks', need='S8', figure='share of these blocks over the limit, %')
    def f(t):
        g = [b for b, _, w, _ in blocks(t) if w == where and b.area > 0]
        if not g:
            raise NA('no such block')
        x = [b for b in g if b.area > 7000]
        t.figure = 100 * len(x) / len(g)
        return [(1, *mid(b), f'{b.area:.0f} m2') for b in x]
    return f


big('11b', 'town', 'block too large', 'Q286, Q305')
big('11c', 'wall', 'block too large, row along the wall', 'Q314')
big('11d', 'loose', 'block too large, loose group', 'Q342')
SAYS.update({'11b': 'Blocks over 7 000 m2, those in rows along the wall and in loose groups aside.', '11c': 'The same among the blocks outside the last wall that lie wholly within 75 m of it.',
             '11d': 'The same among the blocks of the loose groups.'})


def share(no, where, name, queue):
    @measure(no, name, 'over 5 % of these blocks\' land', queue, '% of their land', 'max', need='S8', figure='share of the land, middle town, %')
    def f(t):
        g = [b.area for b, _, w, _ in blocks(t) if w == where and b.area > 0]
        if not g:
            raise NA('no such block')
        big = [a for a in g if a > 7000]
        t.figure = 100 * sum(big) / sum(g)
        return [(t.figure, 0, 0, f'{len(big)} of {len(g)} blocks hold {sum(big) / HA:.2f} of {sum(g) / HA:.2f} ha')] if t.figure > 5 else []
    return f


share('11i', 'town', 'land in blocks too large', 'Q250, Q305')
share('11j', 'wall', 'land in blocks too large, rows along the wall', 'Q314')
share('11k', 'loose', 'land in blocks too large, loose groups', 'Q342')
SAYS.update({'11i': 'The share of the block land that blocks over 7 000 m2 hold, rows along the wall and loose groups aside. A block with a back lane or an alley through it is one block.',
             '11j': 'The same among the rows along the wall (the blocks of 11c).', '11k': 'The same among the blocks of the loose groups.'})


@measure('11l', 'block land left uncut', 'none', 'Q250, Q305', 'ha', need='S8', figure='middle town, ha', tell=True)
def left_whole(t):
    """Land of the blocks for which no cut was found: courts, which the law allows, and faces the cutter gave up. The stage's own record calls it residue."""
    out = [(g.area / HA, *mid(g), f'{g.area:.0f} m2 ({how})') for g, how, _, _ in blocks(t) if g.area > 0 and (how == 'court' or how in GIVEN_UP)]
    t.figure = sum(h[0] for h in out)
    return out


@measure('11e', 'block without a street', 'over 2 m from any street edge', '-', 'blocks', need='S8')
def no_street(t):
    """Blocks whose edge no street, lane or square touches (2 m beyond the street's own half width; a lane of the cutter's counts as 6 m wide)."""
    bs = blocks(t)
    ls = [(w.line, (w.width or 8) / 2 + 2) for w in t.ways] + [(l, LANE / 2 + 2) for l in lanes(t)]
    tree = STRtree([l for l, _ in ls])
    out = []
    # The blocks that a street does touch, in one reading; the others are asked one by one.
    good = set(STRtree([g for g, _, _, _ in bs]).query([l for l, _ in ls], predicate='dwithin', distance=[r for _, r in ls])[1].tolist()) if ls and bs else set()
    for i, (g, how, where, _) in enumerate(bs):
        if g.area < 1 or i in good:
            continue
        near = tree.query(g.buffer(20))
        if not any(ls[k][0].distance(g) <= ls[k][1] for k in near) and g.distance(t.plaza) > 2:
            out.append((1, *mid(g), f'{g.area:.0f} m2 ({where}), the next street is {min((ls[k][0].distance(g) for k in near), default=99):.0f} m away'))
    return out


@measure('11f', 'sliver of a block', 'under 60 m2', 'Q291', 'blocks', need='S8')
def sliver(t):
    """Blocks of less than 60 m2; a block recorded with no land at all is told under 11h."""
    return [(1, *mid(g), f'{g.area:.0f} m2') for g, _, _, _ in blocks(t) if 0 < g.area < 60]


@measure('11g', 'block that keeps its court', 'none', 'Q270', 'blocks', need='S8', tell=True)
def court(t):
    """Blocks the cutter left whole because no cut was lawful (told as court), which the law allows; those over 7 000 m2 stand under 11b to 11d."""
    return [(1, *mid(g), f'{g.area:.0f} m2') for g, how, _, _ in blocks(t) if how == 'court']


@measure('11h', 'block recorded with no land', 'any', 'Q286', 'blocks', need='S8')
def empty(t):
    """Blocks whose recorded edge holds no land: pieces between streets that the streets' own widths cover whole. The place is that of a piece in which no block stands."""
    none = [how for g, how, _, _ in blocks(t) if g.area == 0]
    if not none:
        return []
    tree = STRtree([g for g, _, _, _ in blocks(t)])
    town = has(t.town, 'disRings').buffer(-0.01)
    prepare(town)
    at = [c for c in cells_of(t) if town.contains(c.representative_point()) and all(tree.geometries[i].intersection(c).area < 0.05 for i in tree.query(c))]
    at = sorted(at, key=lambda c: -c.area)[:len(none)]
    return [(1, *mid(c), f'{c.area:.0f} m2 between the streets, all under their width') for c in at] + [(1, 0, 0, f'told as {how}; no place found') for how in none[len(at):]]


# ---- 13 the kinds three readers of sixty towns named, that no measure above counts

BEND, REACH = 45, 10


def bends(line, pts, least=BEND):
    """The bends of a road over `least` degrees, read at its points over arms of 10 m: [(metres along, point, degrees)]. Points within 10 m of each other are one bend."""
    out, s, far = [], 0, line.length
    for i in range(1, len(pts) - 1):
        s += dist(pts[i - 1], pts[i])
        k = abs(turn(at_(line, max(0, s - REACH)), pts[i], pts[i], at_(line, min(far, s + REACH))))
        if k > least:
            if out and s - out[-1][-1][0] <= REACH:
                out[-1].append((s, pts[i], k))
            else:
                out.append([(s, pts[i], k)])
    return [max(g, key=lambda h: h[2]) for g in out]


def at_(line, s):
    p = line.interpolate(s)
    return p.x, p.y


def ways_out(t, g):
    """The main roads that leave a point, each as its points from there on; a road that passes through gives two."""
    out = []
    for w in t.mains:
        for i, p in enumerate(w.pts):
            if p == g:
                out += [q for q in (w.pts[i:], w.pts[i::-1]) if len(q) > 1]
    return out


def gate_bends(t, g):
    """The bends within 100 m of road of a gate, on either side of it and at the gate itself: ({point: degrees}, metres of road read)."""
    found, metres, heads = {}, 0, []
    for pts in ways_out(t, g):
        ln = LineString(pts)
        metres += min(100, ln.length)
        found.update({p: k for s, p, k in bends(ln, pts) if s <= 100})
        heads.append(at_(ln, min(REACH, ln.length)))
    if len(heads) == 2:
        k = abs(turn(heads[0], g, g, heads[1]))
        if k > BEND and not any(dist(p, g) <= REACH for p in found):
            found[g] = k
    return found, metres


@measure('13a', 'main road zigzags at a gate', 'two bends over 45 degrees or one over 75, within 100 m', 'Q285, Q288', 'gates', figure='bends a km of road within 100 m of a gate, middle town')
def zigzag(t):
    """Main gates with two or more bends of over 45 degrees, or one of over 75, on their main roads within 100 m of the gate, both sides of the wall taken together. A bend is read over arms of 10 m; the one at the gate itself counts."""
    out, n, metres, seen = [], 0, 0, set()
    for w in walled(t):
        for g in w.gates:
            b, m = gate_bends(t, g)
            n, metres = n + len([p for p in b if p not in seen]), metres + m
            seen |= set(b)
            if len(b) > 1 or max(b.values(), default=0) > 75:
                out.append((1, *g, f'wall {w.no}: {len(b)} bends, {sum(b.values()):.0f} degrees in all, the sharpest {max(b.values()):.0f}'))
    t.figure = n / metres * 1000 if metres else None
    return out


@measure('13b', 'main road bends away from gates', 'none', 'Q288', 'bends', tell=True, figure='bends a km of road, middle town')
def far_bends(t):
    """The same bends more than 200 m from every gate, 30 m from every bridge and 30 m from the square: the rate to hold 13a against."""
    near = unary_union([Point(g).buffer(200) for w in walled(t) for g in w.gates] + [d.buffer(30) for d in t.decks or []] + [has(t.plaza, 'plaza').buffer(30)])
    prepare(near)
    out = [(1, *p, f'{w.id}: {k:.0f} degrees') for w in t.mains for _, p, k in bends(w.line, w.pts) if not near.intersects(Point(p))]
    km = sum(w.line.difference(near).length for w in t.mains) / 1000
    t.figure = len(out) / km if km > 1 else None
    return out


@measure('13c', 'main road bends at a bridge', 'a bend over 45 degrees within 30 m', '-', 'bridges')
def bridge_bends(t):
    """Bridges whose main road bends by more than 45 degrees within 30 m of either end of the deck (which the road's class lets no approach do)."""
    out, n = [], 0
    for d in has(t.decks, 'bridges'):
        for w in t.mains:
            if w.line.distance(d) < 0.5 and w.line.intersection(d.buffer(0.5)).length > 0.6 * d.length:
                n += 1
                a, b = sorted(w.line.project(Point(p)) for p in (d.coords[0], d.coords[-1]))
                ks = [k for s, _, k in bends(w.line, w.pts) if a - 30 <= s <= b + 30]
                if ks:
                    out.append((1, *mid(d), f'{w.id}: {len(ks)} bends, the sharpest {max(ks):.0f} degrees, at a deck of {d.length:.0f} m'))
                break
    if not n:
        raise NA('no main road over a bridge')
    return out


@measure('13d', 'main road hooks at the square', 'over 60 degrees within 20 m', '-', 'ends')
def hook(t):
    """Ends of main roads at the market square where the road turns by more than 60 degrees in its last 20 m: the last piece runs beside the square's edge to its corner."""
    out, sq = [], has(t.plaza, 'plaza').exterior
    for w in t.mains:
        for pts in (w.pts, w.pts[::-1]):
            if sq.distance(Point(pts[0])) < 0.02:
                ln, s, best = LineString(pts), 0, 0
                for p, q in zip(pts, pts[1:-1]):
                    s += dist(p, q)
                    if s > 20:
                        break
                    if s >= 2:
                        best = max(best, abs(turn(pts[0], q, q, at_(ln, min(ln.length, s + 15)))))
                if best > 60:
                    out.append((1, *pts[0], f'{w.id}: {best:.0f} degrees'))
    return out


@measure('13e', "main road on the wall's line beside its gate", 'within 8 m for over 25 m', 'Q344, Q359', 'places')
def rides(t):
    """Pieces of over 25 m in which a main road keeps within 8 m of a wall's line, 20 to 100 m from a gate of it (beyond 100 m 7g reads)."""
    out = []
    for w in walled(t):
        if not w.doors:
            continue
        band = w.line.buffer(8).intersection(unary_union([Point(g).buffer(100) for g in w.doors])).difference(unary_union([Point(g).buffer(20) for g in w.doors]))
        for m in t.mains:
            x = lines(m.line.intersection(band)) if m.line.intersects(band) else []
            out += [(1, *mid(p), f'{m.id}: {p.length:.0f} m on wall {w.no}') for p in (lines(linemerge(x)) if len(x) > 1 else x) if p.length > 25]
    return out


@measure('13f', 'main roads part at a narrow angle', 'under 30 degrees', 'Q301, Q382', 'forks')
def narrow_fork(t):
    """Forks of main roads where two of them leave nearer than 30 degrees to each other, read over 20 m (the design's least crossing angle)."""
    out, arms = [], defaultdict(dict)
    for w in t.mains:
        for i, p in enumerate(w.pts):
            for j in (i - 1, i + 1):
                if 0 <= j < len(w.pts):
                    arms[p].setdefault(w.pts[j], (w, 1 if j > i else -1))
    for p, a in arms.items():
        if len(a) < 3:
            continue
        ends = []
        for w, way in a.values():
            s = w.line.project(Point(p)) + 20 * way
            if 0 <= s <= w.line.length:
                q = at_(w.line, s)
                ends.append(math.degrees(math.atan2(q[1] - p[1], q[0] - p[0])))
        ends.sort()
        gaps = [(b - c) % 360 for b, c in zip(ends[1:] + ends[:1], ends)] if len(ends) > 1 else []
        if gaps and min(gaps) < 30:
            out.append((1, *p, f'{min(gaps):.0f} degrees'))
    return out


@measure('13g', 'main road dead straight', '500 m within 3 m of one line', 'Q285, Q288', 'pieces')
def ruled(t):
    """Pieces of main road of 500 m, one after the other, that keep within 3 m of the straight line between their ends."""
    out = []
    for w in t.mains:
        s = 0
        while s + 500 <= w.line.length:
            ch = LineString([at_(w.line, s), at_(w.line, s + 500)])
            if all(ch.distance(w.line.interpolate(s + x)) < 3 for x in range(25, 500, 25)):
                out.append((1, *at_(w.line, s + 250), f'{w.id} (stage {w.stage})'))
                s += 500
            else:
                s += 50
    return out


def inward(t, w):
    """The shortest way by main roads from the gates of a wall to the next older wall's gates (the first wall: to the square), all inside the wall: (metres by point, the point before)."""
    grown, old = w.area.buffer(0.05), t.walls[w.no - 2] if w.no > 1 else None
    prepare(grown)
    links = defaultdict(dict)
    for m in t.mains:
        if m.line.intersects(grown):
            for a, b in zip(m.pts, m.pts[1:]):
                if grown.contains(LineString([a, b])):
                    links[a][b] = links[b][a] = dist(a, b)
    core = old.area.buffer(-0.05) if old else None
    if core is not None:
        prepare(core)
    sq = has(t.plaza, 'plaza').exterior
    todo = [(0, p, None) for p in (old.gates if old else [p for p in links if sq.distance(Point(p)) < 0.05])]
    heapq.heapify(todo)
    far, before = {}, {}
    while todo:
        d, p, b = heapq.heappop(todo)
        if p not in far:
            far[p], before[p] = d, b
            for q, l in links[p].items():
                if q not in far and (core is None or not core.contains(Point((p[0] + q[0]) / 2, (p[1] + q[1]) / 2))):
                    heapq.heappush(todo, (d + l, q, p))
    return far, before


@measure('13h', 'gate whose road runs to the next gate', 'within 30 m of it', 'Q299, Q330', 'gates')
def through_next(t):
    """Main gates whose way inward by main roads passes within 30 m of another gate of the same wall: the road comes in at one and runs along inside to the next."""
    out = []
    for w in walled(t):
        far, before = inward(t, w)
        both = t.walls[w.no - 2].gates if w.no > 1 else []
        for g in w.gates:
            p, hit = before.get(g), None
            while p is not None and hit is None:
                hit = next((q for q in w.gates if q != g and q not in both and dist(p, q) < 30), None)
                p, on = before[p], far[g] - far[p]
            if hit:
                out.append((1, *g, f'wall {w.no}: past the gate at ({hit[0]:.0f}, {hit[1]:.0f}), {on:.0f} m on'))
    return out


@measure('13i', "gate's road winds inside its wall", 'over twice the straight way', 'Q285, Q361', 'gates', figure='length over the straight way, middle gate')
def winds(t):
    """Main gates whose way by main roads to the square (from a later wall: to the nearest gate of the older one by road) is over twice the straight line to the nearest such place, and over 150 m longer."""
    out, rs = [], []
    for w in walled(t):
        far, _ = inward(t, w)
        ends = [Point(g) for g in t.walls[w.no - 2].gates] if w.no > 1 else [t.plaza]
        for g in w.gates:
            if far.get(g):
                s = min(e.distance(Point(g)) for e in ends)
                rs.append(far[g] / max(s, 1))
                if far[g] > 2 * s and far[g] - s > 150:
                    out.append((1, *g, f'wall {w.no}: {far[g]:.0f} m for {s:.0f} m'))
    t.figure = sorted(rs)[len(rs) // 2] if rs else None
    return out


@measure('13j', 'long wall without a gate', 'over 1 200 m, the river front aside', 'Q300, Q370', 'stretches', figure='longest stretch, middle town, m')
def no_gate(t):
    """Stretches of a wall between two gates that follow each other, of more than 1 200 m; what lies within 100 m of water is not counted (own limit)."""
    out, most = [], 0
    for w in walled(t):
        s = sorted(w.line.project(Point(g)) for g in w.doors)
        for a, b in zip(s, s[1:] + [x + w.line.length for x in s[:1]]):
            dry = 10 * sum(1 for k in range(int((b - a) // 10)) if t.water.is_empty or t.water.distance(Point(at(w.line, a + 10 * k))) > 100) if b - a > 600 else b - a
            most = max(most, dry)
            if dry > 1200:
                out.append((1, *at(w.line, (a + b) / 2), f'wall {w.no}: {dry:.0f} m, {len(s)} gates in {w.line.length:.0f} m of wall'))
    t.figure = most
    return out


@measure('13k', 'houses outside against a shared wall', 'over 300 m', 'Q341', 'm')
def bare_older(t):
    """Metres of the older wall that serve the later one too and have houses close outside (within 45 m, no water between), where that comes to more than 300 m a town: the later wall leaves them out."""
    walled(t, 2)
    town, out = has(t.town, 'disRings'), []
    for old, w in zip(t.walls, t.walls[1:]):
        shared = [p for k in range(int(old.line.length // 10)) for p in [old.line.interpolate(k * 10)] if w.line.distance(p) < 2]
        beyond_ = town.intersection(old.line.buffer(80)).difference(w.area.buffer(1)) if shared else None
        near = [p for p in shared if any(q.distance(p) < 45 and shortest_line(p, q).intersection(t.water).length < 1 for q in areas(beyond_))]
        if len(near) > 30:
            p = near[len(near) // 2]
            out.append((10 * len(near), p.x, p.y, f'{10 * len(near)} m of {10 * len(shared)} m shared'))
    return out


@measure('13l', 'river widens at a step', 'over 1.6 times within 60 m', 'Q281, Q294', 'places')
def widens(t):
    """Places where a river is over 1.6 times as wide 60 m on, with 60 m of steady width on either side (the bank to the bank over against it, read each 15 m, the map's edge aside)."""
    wet(t)
    out = []
    for f in t.faces:
        ring = LineString(f.exterior.coords)
        prepare(f)
        ws = []
        for k in range(int(ring.length // 15)):
            a, b = at(ring, 15 * k), at(ring, 15 * k + 1)
            if t.edge(a) < 80:
                ws.append(None)
                continue
            ux, uy = b[0] - a[0], b[1] - a[1]
            s = 1 if f.contains(Point(a[0] - uy * .5, a[1] + ux * .5)) else -1
            q, h, best = (a[0] - uy * .5 * s, a[1] + ux * .5 * s), math.atan2(ux * s, -uy * s), None
            for g in range(-40, 41, 10):
                e = h + math.radians(g)
                c = next((x for x in lines(LineString([q, (q[0] + 400 * math.cos(e), q[1] + 400 * math.sin(e))]).intersection(f)) if x.distance(Point(q)) < 0.01), None)
                if c is not None and (best is None or c.length < best):
                    best = c.length
            ws.append(best and (best, a))
        last = -99
        for i in range(len(ws) - 4):
            a, b = [w[0] for w in ws[max(0, i - 4):i + 1] if w], [w[0] for w in ws[i + 4:i + 9] if w]
            if len(a) > 3 and len(b) > 3:
                lo, hi = sorted((a, b), key=max)
                if min(hi) > 1.6 * max(lo) and i - last > 8 and ws[i] and not any(dist(ws[i][1], h[1:3]) < 150 for h in out):
                    out.append((1, *ws[i][1], f'from {max(lo):.0f} to {min(hi):.0f} m'))
                    last = i
    return out


@measure('13m', 'river drawn in steps of 45 degrees', 'over a third of its banks', 'Q123', '% of the banks', 'max', figure='share of the banks, middle town, %')
def stepped(t):
    """The share of the banks, read each 40 m, that runs within 3 degrees of the grid's eight directions, where it is over a third; chance gives 13 per cent."""
    wet(t)
    n = on = 0
    for f in t.faces:
        ring = LineString(f.exterior.coords)
        p = [at(ring, 40 * k) for k in range(int(ring.length // 40))]
        for a, b in zip(p, p[1:]):
            if min(t.edge(a), t.edge(b)) >= 20:
                k = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 45
                n, on = n + 1, on + (min(k, 45 - k) < 3)
    if n < 20:
        raise NA('under 800 m of bank on the map')
    t.figure = 100 * on / n
    return [(t.figure, 0, 0, f'{t.figure:.0f} % of {n * 40} m of bank')] if t.figure > 100 / 3 else []


@measure('13n', 'walled land far from a street', 'over 200 m from any, pieces over 1 000 m2', '-', 'ha')
def far_land(t):
    """Dry land inside the last wall more than 200 m from every main road, side street and the square. The back lanes of S8, which the pictures draw as gaps alone, do not count as streets (own limit)."""
    left = walled(t)[-1].area.difference(t.water).difference(unary_union([w.line.buffer(200, quad_segs=4) for w in t.ways] + [t.plaza.buffer(200)]))
    return [(p.area / HA, *mid(p), f'{p.area / HA:.2f} ha') for p in areas(left) if p.area > 1000]


@measure('13o', 'walled land without a street', 'any over 1 000 m2', 'Q377', 'ha')
def walled_off(t):
    """Pieces of land inside the last wall, parted by water, that no street joined to the main roads touches."""
    net = joined(t.links, [p for w in t.mains for p in w.pts])
    ls = unary_union([w.line for w in t.ways if w.pts[0] in net])
    return [(p.area / HA, *mid(p), f'{p.area / HA:.2f} ha, the next street is {p.distance(ls):.0f} m away') for p in areas(walled(t)[-1].area.difference(t.water)) if p.area > 1000 and p.distance(ls) > 0]


def outside_land(t):
    return has(t.town, 'disRings').difference(walled(t)[-1].area).buffer(0.05)


@measure('13p', 'suburb that stands off the wall', 'over 5 ha, over 80 m of open land', '-', 'ha')
def stands_off(t):
    """Broad parts of town outside (over 5 ha, what is wider than 50 m) with more than 80 m of open land to the last wall and to every broad part that does reach it; water between does not count."""
    dry = lambda a, b: (lambda l: l.length - l.intersection(t.water).length)(shortest_line(a, b))
    rest, grown, off = [p for p in areas(outside_land(t).buffer(-25).buffer(25)) if p.area > HA], [walled(t)[-1].area], {}
    while grown:
        g = grown.pop()
        for p in rest:
            off[id(p)] = min(off.get(id(p), 1e9), dry(p, g))
        grown += [p for p in rest if off[id(p)] <= 80]
        rest = [p for p in rest if off[id(p)] > 80]
    return [(p.area / HA, *mid(p), f'{p.area / HA:.0f} ha, {off[id(p)]:.0f} m off') for p in rest if p.area > 5 * HA]


@measure('13q', "town cut off along the map's edge", 'within 60 m for over 40 m', '-', 'm', small=False)
def sawn(t):
    """Metres of the town's outline that keep within 60 m of the map's edge."""
    has(t.quarters, 'disRings')
    out = []
    for p in areas(unary_union([q for _, q in t.quarters]).buffer(0.05)):
        c = list(p.exterior.coords)
        run = [LineString([a, b]) for a, b in zip(c, c[1:]) if max(t.edge(a), t.edge(b)) < 60]
        out += [(g.length, *mid(g), f'{g.length:.0f} m, {min(t.edge(q) for q in g.coords):.0f} m from the edge') for g in (lines(linemerge(run)) if len(run) > 1 else run) if g.length > 40]
    return out


@measure('13r', 'suburb too thin for houses', 'under 20 m wide along 40 m of main road', '-', 'm')
def thin(t):
    """Metres of main road that run through town outside the wall which is under 20 m wide, the road's own 8 to 12 m among them."""
    o, m = outside_land(t), unary_union([w.line for w in t.mains])
    out = []
    for p in areas(o.difference(o.buffer(-10).buffer(10.5))):
        l = p.intersection(m).length
        if p.area > 150 and l > 40:
            out.append((l, *mid(p), f'{l:.0f} m, {p.area / l:.0f} m wide on the way'))
    return out


@measure('13s', "hamlet's lane cuts across a suburb", 'over 30 m', 'Q342', 'lanes')
def lane_across(t):
    """Lanes of the loose groups that run for more than 30 m through other quarters on their way to the road."""
    if not t.loose:
        raise NA('no loose group')
    own = unary_union(t.loose)
    rest, out = has(t.town, 'disRings').difference(own.buffer(2)), []
    prepare(rest)
    for w in t.sides:
        if own.distance(Point(w.pts[0])) < 3 or own.distance(Point(w.pts[-1])) < 3:
            x = w.line.intersection(rest)
            if x.length > 30:
                out.append((1, *mid(max(lines(x), key=lambda l: l.length)), f'{w.id}: {x.length:.0f} of {w.line.length:.0f} m'))
    return out


@measure('13t', 'block too thin', 'under 12 m, over 60 m2', 'Q291', 'blocks', need='S8', figure='share of the blocks, %')
def thin_block(t):
    """Blocks of over 60 m2 that are nowhere 12 m thick (no circle of 12 m fits in)."""
    bs = [g for g, _, _, _ in blocks(t) if g.area > 60]
    out = [(1, *mid(g), f'{g.area:.0f} m2') for g in bs if g.buffer(-6).is_empty]
    t.figure = 100 * len(out) / len(bs) if bs else None
    return out


@measure('13u', 'blocks in the core larger than in the suburbs', 'over 1.5 times, middle block', 'Q250', 'times', 'max', need='S8', tell=True, figure='middle town')
def grain(t):
    """The middle block inside the first wall over the middle block outside the last one, rows along the wall and loose groups aside."""
    a, b = walled(t)[0].area, t.walls[-1].area
    bs = [(g.area, g.representative_point()) for g, _, where, _ in blocks(t) if where == 'town' and g.area > 60]
    inner, outer = sorted(x for x, c in bs if a.contains(c)), sorted(x for x, c in bs if not b.contains(c))
    if not inner or not outer:
        raise NA('no block inside or outside')
    t.figure = inner[len(inner) // 2] / outer[len(outer) // 2]
    return [(t.figure, 0, 0, f'{inner[len(inner) // 2]:.0f} m2 inside, {outer[len(outer) // 2]:.0f} outside')] if t.figure > 1.5 else []


@measure('13v', "river's bank bends to a point", 'over 90 degrees over arms of 30 m', 'Q281', 'places')
def pointed(t):
    """Places where a river's bank turns by more than 90 degrees, read each 5 m over arms of 30 m, 60 m or more inside the map's edge: a corner in place of a bend. Places within 100 m of each other are one."""
    if wet(t).intersection(box(*t.box)).area < 1:
        raise NA('no water on the map')
    found, out = [], []
    for f in t.faces:
        ring = LineString(f.exterior.coords)
        for k in range(int(ring.length // 5)):
            p = at(ring, 5 * k)
            if t.edge(p) >= 60:
                b = abs(turn(at(ring, 5 * k - 30), p, p, at(ring, 5 * k + 30)))
                if b > 90:
                    found.append((b, p))
    for b, p in sorted(found, reverse=True):
        if all(dist(p, h[1:3]) > 100 for h in out):
            out.append((1, *p, f'{b:.0f} degrees'))
    return out


for _m in MEASURES:
    _m['says'] = SAYS.get(_m['no'], _m['says'])
