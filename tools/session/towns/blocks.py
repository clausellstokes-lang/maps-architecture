"""The blocks that are too large and the land the cutter leaves, told by cause.

  python3 blocks.py <raw folder> [--jobs N] [--largest N]     prints markdown; towns laid to S8

Three kinds of place:
  large     a block over 7 000 m2 (measures 11b to 11d)
  bare      land that no block holds (11a): the cutter has left it out of its record
  court     a block for which no cut was found: a court, which the law allows, or a face given up (11l)
Each place has one cause, the first that holds: a loose group; a row along the wall outside; within 25 m of a wall; within 25 m of water; at the edge of the town
(within 2 m of open land); inside. Beside it stand the quarter's kind and the shape: long (the box over three times as long as wide), else bent (under 0.7 of its box), else compact.
"""
import argparse, glob, os, sys
from collections import defaultdict
from multiprocessing import Pool
from statistics import median
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapely import minimum_rotated_rectangle
from shapely.geometry import Point
from shapely.ops import unary_union
from shapely.strtree import STRtree
from geom import Town, areas, read
from measures import GIVEN_UP, HA, LANE, bare, blocks, dist, lanes, mid, recorded
from sheet import no_map

LARGE, NEAR = 7000, 25
CAUSES = ['loose group', 'row along the wall', 'against a wall', 'against the river', "at the town's edge", 'inside']


def shape(g):
    c = list(minimum_rotated_rectangle(g).exterior.coords)
    a, b = sorted((dist(c[0], c[1]), dist(c[1], c[2])))
    return a, b, 'long' if b > 3 * a else 'bent' if g.area < 0.7 * a * b else 'compact'


def cause(t, g, where):
    if where in ('loose', 'wall'):
        return CAUSES[where == 'wall']
    if any(w.line.distance(g) < NEAR for w in t.walls):
        return CAUSES[2]
    if not t.water.is_empty and t.water.distance(g) < NEAR:
        return CAUSES[3]
    return CAUSES[4 if t.rim.distance(g) < 2 else 5]


def town(path):
    name = os.path.basename(path)[:-6]
    d = read(path)
    if d is None or no_map(d) or not d.get('s8'):
        return None
    t = Town(d, name)
    bs, out = blocks(t), []
    home = [(t.kinds.get(i), g) for i, g in t.quarters]
    tree = STRtree([g for _, g in home])
    ls = lanes(t)
    ways = STRtree(ls)

    def put(what, g, where, how, split=False):
        p = mid(g)
        kind = next((home[i][0] for i in tree.query(Point(p)) if home[i][1].contains(Point(p))), '?')
        a, b, form = shape(g)
        out.append(dict(town=name, what=what, m2=g.area, x=round(p[0]), y=round(p[1]), cause=cause(t, g, where), kind=kind, how=how, form=form, wide=round(a), long=round(b), split=split))

    for g, how, where, seeds in bs:
        if g.area > LARGE:
            halves = areas(g.difference(unary_union([ls[i].buffer(LANE / 2) for i in ways.query(g)]))) if len(seeds) > 1 else [g]
            put('large', g, where, how, max((h.area for h in halves), default=0) <= LARGE)
        if g.area > 0 and (how == 'court' or how in GIVEN_UP):
            put('court', g, where, how)
    left = bare(t, bs)
    known = {id(p) for p in recorded(t, left)}
    for p in left:
        if id(p) not in known:
            c = p.representative_point()
            last = t.walls[-1]
            row = not last.area.contains(c) and max(last.line.distance(Point(q)) for q in p.exterior.coords) < 75
            put('bare', p, 'loose' if any(l.contains(c) for l in t.loose) else 'wall' if row else 'town', 'not recorded')
    return dict(name=name, places=out, further=sum(p.area for p in left if id(p) in known), land={w: sum(b[0].area for b in bs if b[2] == w) for w in ('town', 'wall', 'loose')},
                n={w: sum(1 for b in bs if b[2] == w and b[0].area > 0) for w in ('town', 'wall', 'loose')}, big={w: sum(b[0].area for b in bs if b[2] == w and b[0].area > LARGE) for w in ('town', 'wall', 'loose')})


def rows(title, places, key, land, most=None):
    print(f'\n| {title} | places | ha | share of these ha | middle, m2 |\n|---|---|---|---|---|')
    by = defaultdict(list)
    for p in places:
        by[key(p)].append(p['m2'])
    for k, v in sorted(by.items(), key=lambda q: -sum(q[1]))[:most]:
        print(f'| {k} | {len(v)} | {sum(v) / HA:.1f} | {100 * sum(v) / max(1, land):.0f} % | {median(v):.0f} |')


def main(raw, jobs, largest):
    with Pool(jobs) as pool:
        ts = [t for t in pool.map(town, sorted(glob.glob(raw + '/*.jsonl')), 4) if t]
    print(f'{len(ts)} towns laid to S8.\n\n| blocks | towns | blocks | ha | over 7 000 m2 | share of the land, all towns together | a town: middle, worst | towns over 5 % |\n|---|---|---|---|---|---|---|---|')
    allp = [p for t in ts for p in t['places']]
    for text, ws in (('town', ['town']), ('rows along the wall', ['wall']), ('loose groups', ['loose']), ('all together', ['town', 'wall', 'loose'])):
        v = [(100 * sum(t['big'][w] for w in ws) / a, t['name']) for t in ts if (a := sum(t['land'][w] for w in ws)) > 0]
        land, big = (sum(t[k][w] for t in ts for w in ws) for k in ('land', 'big'))
        n = sum(1 for p in allp if p['what'] == 'large' and {'loose group': 'loose', 'row along the wall': 'wall'}.get(p['cause'], 'town') in ws)
        print(f'| {text} | {len(v)} | {sum(t["n"][w] for t in ts for w in ws)} | {land / HA:.0f} | {n} | {100 * big / max(1, land):.2f} % | {median(x for x, _ in v):.1f}, {max(v)[0]:.1f} ({max(v)[1]}) | {sum(x > 5 for x, _ in v)} |' if v else f'| {text} | 0 | | | | | | |')
    s = [p for p in allp if p['what'] == 'large' and p['split']]
    print(f'\nOf the large blocks {len(s)} ({sum(p["m2"] for p in s) / HA:.1f} ha) have a lane or an alley through them that leaves no part over 7 000 m2.')
    for what, text in (('large', 'Blocks over 7 000 m2'), ('bare', 'Land that no block holds'), ('court', 'Block land without a cut: courts and faces given up')):
        ps = [p for p in allp if p['what'] == what]
        a = sum(p['m2'] for p in ps)
        by = [sum(p['m2'] for p in t['places'] if p['what'] == what) / HA for t in ts]
        print(f'\n## {text}: {len(ps)} places, {a / HA:.1f} ha in {sum(x > 0 for x in by)} towns; a town {median(by):.2f} ha in the middle, {max(by):.2f} the most')
        rows('cause', ps, lambda p: p['cause'], a)
        rows('cause and shape', ps, lambda p: p['cause'] + ', ' + ('no cut found' if what == 'large' and p['how'] != 'stop' else p['form']), a, 12)
        rows('shape, all causes', ps, lambda p: 'no cut found' if what == 'large' and p['how'] != 'stop' else p['form'], a)
        rows("quarter's kind", ps, lambda p: p['kind'], a)
        print(f'\nThe largest: town (east, north) m2, box, cause, kind, how it stopped\n')
        # The coarse river leaves many places as they are under the default one: such a pair is one line.
        same = defaultdict(list)
        for p in sorted(ps, key=lambda p: -p['m2']):
            same[(p['town'].replace('c-', '-'), p['x'], p['y'], round(p['m2'], -1))].append(p)
        for q in list(same.values())[:largest]:
            p = q[0]
            print(f'- {" and ".join(sorted(x["town"] for x in q))} ({p["x"]}, {p["y"]}) {p["m2"]:.0f}, {p["wide"]} x {p["long"]} m, {p["cause"]}, {p["kind"]}, {p["how"]}' + (', a lane through it' if p['split'] else ''))
    f = [t['further'] for t in ts if t['further'] > 0]
    print(f'\nBeside this, {sum(f) / HA:.1f} ha in {len(f)} towns are further parts of blocks, which the cutter did record.')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('raw')
    p.add_argument('--jobs', type=int, default=2)
    p.add_argument('--largest', type=int, default=20)
    a = p.parse_args()
    main(a.raw, a.jobs, a.largest)
