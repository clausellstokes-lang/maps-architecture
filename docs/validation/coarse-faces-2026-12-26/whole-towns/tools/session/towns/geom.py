"""Reads one raw line (town.mts) into metres, and the small geometry the measures share."""
import json, math
from collections import defaultdict
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from shapely.validation import make_valid
from shapely import prepare

MAIN = ('primary', 'through')
FAMILIES = ['flat', 'river', 'relief-60', 'relief-60c', 'relief-3000', 'relief-3000c', 'river 30x6']


def poly(ring, holes=()):
    """A polygon of a ring in metres; a ring that touches itself keeps all its land."""
    if len(ring) < 3:
        return Polygon()
    p = Polygon(ring, [h for h in holes if len(h) > 2])
    return p if p.is_valid else unary_union([g for g in parts(make_valid(p)) if g.geom_type == 'Polygon'] or [Polygon()])


def parts(g):
    """The single pieces of a shape, none for an empty one."""
    if g is None or g.is_empty:
        return []
    return [q for s in g.geoms for q in parts(s)] if hasattr(g, 'geoms') else [g]


def areas(g):
    return [p for p in parts(g) if p.geom_type == 'Polygon']


def lines(g):
    return [p for p in parts(g) if p.geom_type in ('LineString', 'LinearRing') and p.length > 0]


def turn(a, b, c, d):
    """Degrees from the side a-b to the side c-d; positive turns left (outward on a counter-clockwise ring)."""
    ux, uy, vx, vy = b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]
    return math.degrees(math.atan2(ux * vy - uy * vx, ux * vx + uy * vy))


def left_of(a, v, b, p):
    """Is the direction v-p on the left of the path a-v-b?"""
    t = lambda q: math.atan2(q[1] - v[1], q[0] - v[0])
    return (t(p) - t(b)) % (2 * math.pi) < (t(a) - t(b)) % (2 * math.pi)


def ccw(ring):
    return ring if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(ring, ring[1:] + ring[:1])) > 0 else ring[::-1]


class Way:
    __slots__ = ('i', 'cls', 'stage', 'pts', 'line', 'main', 'id', 'width')

    def __init__(self, i, cls, stage, pts, wid, width):
        self.i, self.cls, self.stage, self.pts, self.id, self.width = i, cls, stage or 1, pts, wid, width
        self.line, self.main = LineString(pts), cls in MAIN


class Wall:
    __slots__ = ('no', 'stage', 'ring', 'line', 'area', 'gates', 'water', 'on', 'slopes', 'doors', 'banks')


class Town:
    """One raw line in metres from the market. `cm` keys are kept for ways and rings, so that equal points stay equal."""

    def __init__(self, d, name):
        self.d, self.name = d, name
        self.family = family(name)
        self.stages = d.get('stages') or []
        c = d.get('centre') or [0, 0]
        m = lambda p: ((p[0] - c[0]) / 100, (p[1] - c[1]) / 100)
        self.m = m
        ring = lambda r: [m(p) for p in r]
        self.plaza = poly(ring(d['plaza'])) if d.get('plaza') else None
        self.faces = [poly(ring(w)) for w in d.get('water') or []]
        self.water = unary_union(self.faces) if self.faces else Polygon()
        if not self.water.is_empty:
            prepare(self.water)
        nx = d.get('netx')
        self.ways = []
        for i, w in enumerate(d.get('net') or []):
            pts = [q for j, q in enumerate(w['pts']) if j == 0 or q != w['pts'][j - 1]]
            if len(pts) > 1:
                self.ways.append(Way(i, w['c'], w['s'], ring(pts), nx[i]['id'] if nx else f'net {i}', nx[i]['w'] / 100 if nx and nx[i]['w'] else None))
        self.mains = [w for w in self.ways if w.main]
        self.sides = [w for w in self.ways if not w.main]
        self.walls = []
        for no, w in enumerate(d.get('walls') or []):
            W = Wall()
            W.no, W.stage = no + 1, w['stage']
            r = [q for j, q in enumerate(w['ring']) if q != w['ring'][j - 1]]
            r = ring(r)
            sl = d['slopes'][no] if d.get('slopes') else None
            W.slopes = dict(zip(ring(w['ring']), sl)) if sl else None
            W.ring = ccw(r)
            W.line, W.area = LineString(W.ring + W.ring[:1]), poly(W.ring)
            prepare(W.area)
            W.on = set(W.ring)
            W.gates = ring([(q[0] if isinstance(q[0], list) else q) for q in w['main']])
            W.water = [ring(q) for q in w['water'] if len(q) == 2]
            self.walls.append(W)
        for W in self.walls:
            # Where a later wall shares the older one's line, the older wall's gates there serve both.
            near = lambda p: W.line.distance(Point(p)) < 0.5
            W.doors = W.gates + [g for o in self.walls if o is not W for g in o.gates if g not in W.gates and near(g)]
            W.banks = [p for q in W.water for p in q] + [p for o in self.walls if o is not W for q in o.water for p in q if near(p)]
        fr = ring(d['frame']) if d.get('frame') else []
        self.box = (min(p[0] for p in fr), min(p[1] for p in fr), max(p[0] for p in fr), max(p[1] for p in fr)) if fr else None
        self.junctions = {m(j['at']) for j in d['junctions'] if j['at']} if d.get('junctions') is not None else None
        self.decks = [LineString(ring(b['deck'])) for b in d.get('bridges') or [] if all(b['deck'])] if d.get('bridges') is not None else None
        self.links = defaultdict(set)
        for w in self.ways:
            for a, b in zip(w.pts, w.pts[1:]):
                self.links[a].add(b)
                self.links[b].add(a)
        self.loose = [poly(ring(r)) for s in d.get('loose') or [] for r in s['rings']]
        self.outline = [poly(ring(s['outline'])) if s.get('outline') else None for s in self.stages]
        self.quarters = [(q['id'], unary_union([poly(ring(f[0]), [ring(h) for h in f[1:]]) for f in q['faces'] if f and f[0]])) for q in d['disRings']] if d.get('disRings') is not None else None
        kinds = {q['id']: q['kind'] for q in (d.get('six') or {}).get('dis', [])}
        self.kinds = kinds
        self.rest = [(f['o'], poly(ring(f['rings'][0]), [ring(h) for h in f['rings'][1:]])) for f in d['l1open']] if d.get('l1open') is not None else None
        self.perimeter = poly(ring(d['perimeter'])) if d.get('perimeter') else None
        self._body = self._rim = None
        #: The quarters alone, without the strips at the walls.
        self.town = unary_union([q for _, q in self.quarters]).difference(self.water) if self.quarters is not None else None

    @property
    def body(self):
        """The town's land as S6 leaves it: the quarters, the strips at the walls, the square."""
        if self._body is None and self.quarters is not None:
            held = [g for _, g in self.quarters] + [g for o, g in self.rest if o and o.split(':')[0] in ('wall_strip', 'plaza')]
            self._body = unary_union(held).difference(self.water)
        return self._body

    @property
    def rim(self):
        """The edge of the town's land, quarters and all; None on a line without quarters."""
        if self._rim is None and self.quarters is not None:
            self._rim = unary_union([p.boundary for p in areas(unary_union([q for _, q in self.quarters]).buffer(0.05))])
        return self._rim

    def edge(self, p):
        """How far a point is inside the map's edge."""
        x0, y0, x1, y1 = self.box
        return min(p[0] - x0, x1 - p[0], p[1] - y0, y1 - p[1])


def family(name):
    k, small = name.rsplit('-', 1) if not name.endswith('-30x6') else (name[:-5].rsplit('-', 1)[0], '')
    return k + ' 30x6' if name.endswith('-30x6') else k


def read(path):
    """The last whole line of a raw file, or None."""
    last = None
    with open(path) as f:
        for l in f:
            if l.strip():
                last = l
    return json.loads(last) if last else None


def joined(net_links, start, allowed=None):
    """Every point the streets reach from the start points; `allowed(a, b)` may refuse a piece."""
    seen, todo = set(start), list(start)
    while todo:
        a = todo.pop()
        for b in net_links.get(a, ()):
            if b not in seen and (allowed is None or allowed(a, b)):
                seen.add(b)
                todo.append(b)
    return seen


def crossings(way, wall):
    """Where a way goes from one side of a wall to the other: the points it shares with the wall there (or the crossing point)."""
    out, side, on = [], None, []
    pts = way.pts
    for j, p in enumerate(pts):
        if p in wall.on:
            on.append(p)
        elif wall.line.distance(Point(p)) < 0.01:
            on.append(p)
        else:
            s = wall.area.contains(Point(p))
            if side is not None and s != side:
                if not on:
                    x = LineString([pts[j - 1], p]).intersection(wall.line)
                    on = [(q.x, q.y) if q.geom_type == 'Point' else q.coords[0] for q in parts(x)] or [p]
                out.append(on)
            elif side is not None and not on and j:
                # The same side at both ends, but the piece between may cut a corner of the wall.
                x = [q for q in parts(LineString([pts[j - 1], p]).intersection(wall.line)) if q.geom_type == 'Point']
                out.extend([[(q.x, q.y)] for q in x] if len(x) > 1 else [])
            side, on = s, []
    return out


def shared_runs(a, b):
    """The runs of points way a has in common with way b: [(first index in a, last index in a)]."""
    where = {p: i for i, p in enumerate(b.pts)}
    runs, k = [], None
    for i, p in enumerate(a.pts):
        if p in where:
            if k is not None and abs(where[p] - where[a.pts[i - 1]]) == 1 and k[1] == i - 1:
                k[1] = i
            else:
                k = [i, i]
                runs.append(k)
        else:
            k = None
    return [(i, j, where[a.pts[i]], where[a.pts[j]]) for i, j in runs]
