#!/usr/bin/env python3
# mut.py <mirror plat dir> <mutant id> apply|restore|list — the closing check's own mutants (plan.md). Exact text, found once.
import sys, shutil, filecmp
TREE = '/home/user/maps-architecture/plat'
MR = 'packages/layout/src/growth/mainRoads.ts'
BD = 'packages/layout/src/growth/boundary.ts'
BS = 'packages/layout/src/pipeline/base.ts'
PM = 'packages/layout/src/districts/perimeter.ts'
CP = 'packages/layout/src/growth/capacity.ts'
G = 'packages/layout/test/growth/s5ab/'
FB = [G + 'far-bank.test.ts']
L1B = [G + 'later-bank.test.ts', G + 'far-bank-towns.test.ts']
L2B = [G + 'far-bank-towns.test.ts']
L3A = ['packages/layout/test/pipeline/base/outline.test.ts']
L3B = ['packages/layout/test/districts/outline-towns.test.ts', 'packages/layout/test/enceinte/bend.test.ts', 'packages/layout/test/pipeline/base/run.test.ts']
L4B = [G + 'later-bank.test.ts', G + 'far-bank-towns.test.ts', G + 'far-bank-more.test.ts']
L5A = [G + 'wall-foot.test.ts']
L5B = [G + 'wall-foot-towns.test.ts', G + 'later-roads.test.ts', G + 'later-fork.test.ts', G + 'growth.test.ts']
SWAP = "  if (over > 1) [order[1], order[over]] = [order[over], order[1]];\n"
OVERSKIP = "    if (over.has(i)) continue;\n"
M = {
 # LINE 1
 'M1a': (MR, "const field = ribbonField(ground, enclosure,", "const field = ribbonField(state.field, enclosure,", FB, L1B, 'the field on the plain lattice'),
 'M1b': (MR, "const along = wallRows({ lattice, wall,", "const along = wallRows({ lattice: state.slice.lattice, wall,", FB, L1B, 'the rows on the plain lattice alone'),
 'M1c': (CP, "const from = ribbon ? b.source : { ...state.field, lattice: b.source.lattice };", "const from = ribbon ? { ...b.source, lattice: state.slice.lattice } : state.field;", FB, L1B, 'the growing on over the plain lattice'),
 'M1d1': (MR, "    room[i] = 0;\n    water[i] = 1;\n    rim[i] = 1;\n", "    room[i] = 0;\n    water[i] = 1;\n", FB, L1B, 'the quay no rim: a pocket that holds a quay node filled'),
 'M1d2': (MR, "    if (bank.wet[i] === 1) rim[i] = 1;\n", "", FB, L1B, 'the bounding river no rim: a pocket that holds a river node filled'),
 # LINE 2
 'M2a': (MR, SWAP + "  const fall = even(cells.pair('gateLaw', 'outsideFall'), roadDraw[0]);\n  let askedCm2 = -landOf(ground, enclosure);\n  for (const ha of site.land.stagesHa.slice(0, k)) askedCm2 += ha * HA_CM2;\n  const byRank = roadWeights(order.length, fall, askedCm2, cells.num('gateLaw', 'outsideLeastHa') * HA_CM2);\n",
         "  const fall = even(cells.pair('gateLaw', 'outsideFall'), roadDraw[0]);\n  let askedCm2 = -landOf(ground, enclosure);\n  for (const ha of site.land.stagesHa.slice(0, k)) askedCm2 += ha * HA_CM2;\n  const byRank = roadWeights(order.length, fall, askedCm2, cells.num('gateLaw', 'outsideLeastHa') * HA_CM2);\n  if (over > 1 && byRank[over] > 0) [order[1], order[over]] = [order[over], order[1]];\n", FB, L2B, 'the exchange after the roads have fallen out'),
 'M2b': (MR, SWAP, "  if (over > 1) [order[0], order[over]] = [order[over], order[0]];\n", FB, L2B, 'moved to the first place'),
 'M2c': (MR, SWAP, "  if (over > 1) order.splice(1, 0, ...order.splice(over, 1));\n", FB, L2B, 'the roads between moved up by one'),
 'M2d': (MR, "nodesOver(state, bank, courses[i].nodes, (v) => lattice.water[v] === 0) !== null);", "nodesOver(state, bank, courses[i].nodes, (v) => state.slice.lattice.water[v] === 0) !== null);", FB, L2B, 'asked on the plain lattice'),
 'M2e': (MR, "const over = bank === null ? -1 : order.findIndex((i) => nodesOver(", "const over = bank === null ? -1 : order.findLastIndex((i) => nodesOver(", FB, L2B, '(mine) the last road that leads over asked, not the first'),
 # LINE 3
 'M3a': (BD, "  if (outer(over('difference', [wall], [edge])).length > 0) {\n", "  if (false) {\n", L3A, L3B, 'the union left out'),
 'M3b': (BS, "  const wall = o.walls.at(-1);\n", "  const wall = o.walls[0];\n", L3A, L3B, "the first wall's line for the last one's"),
 'M3c': (BD, "  if (outer(over('difference', [wall], [edge])).length > 0) {\n", "  if (true) {\n", L3A, L3B, 'the ring made again where the edge holds the whole wall'),
 'M3d': (BD, "for (const piece of wet.filter(", "for (const piece of wet.slice(0, 0).filter(", L3A, L3B, 'the water beside a crossed chord kept'),
 'M3e': (BD, "    return less.length < ring.length && ringIsSimple(less) ? less : ring.slice();\n", "    return ring.slice();\n", L3A, L3B, 'the vertex on the chord kept'),
 'M3f': (PM, "return own.length === lobes.length && beside ? largestOuter(own) : null;", "return own.length === lobes.length && beside ? withoutRepeats(ring) : null;", ['packages/layout/test/districts/perimeter.test.ts', 'packages/layout/test/districts/ribbon.test.ts'], ['packages/testkit/test/edge/repins.test.ts', 'packages/testkit/test/edge/ep01-s6-s8.test.ts'], 'regionRing: the pinched ring as it stands'),
 'M3g': (BD, "      if (!held.every((p) => insideRing(without, p, true))) continue;\n", "", L3A, L3B, "(mine) the guard of the stage's dry nodes dropped"),
 'M3h': (BS, "  const laid = [...input.state.stages].reverse().find((st) => st.wall !== null)?.trace ?? input.commit;\n", "  const laid = input.commit;\n", L3A, L3B, "(mine) the water gates always from S3's commit"),
 'M3i': (BD, "const passed = of.chords.filter((c) => passesChord(edge, c));", "const passed = of.chords.slice();", L3A, L3B, '(mine) a chord the edge only touches counted as crossed'),
 # LINE 4
 'M4a': (MR, OVERSKIP + "    if (bank.wet[i] === 1) rim[i] = 1;\n    if (lattice.water[i] === 1 || state.enclosure[i] === 1) continue;\n    const onQuay = bank.own[i] === 1 && bank.off[i] < near && distToRing(lattice.points[i], wall) < near;\n    if (!onQuay && long?.nodes[i] !== 1) continue;\n    room[i] = 0;\n    water[i] = 1;\n    rim[i] = 1;\n",
         "    if (bank.wet[i] === 1 && !over.has(i)) rim[i] = 1;\n    if (lattice.water[i] === 1 || state.enclosure[i] === 1) continue;\n    const onQuay = bank.own[i] === 1 && bank.off[i] < near && distToRing(lattice.points[i], wall) < near;\n    if (!onQuay && long?.nodes[i] !== 1) continue;\n    room[i] = 0;\n    water[i] = 1;\n    if (!over.has(i)) rim[i] = 1;\n", FB, L4B, "the road's nodes closed (no rim mark)"),
 'M4b': (MR, OVERSKIP, "    if (over.has(i)) {\n      rim[i] = 1;\n      continue;\n    }\n", FB, L4B, "the road's nodes' rim mark kept (not closed)"),
 'M4c': (MR, "    if (!onQuay && long?.nodes[i] !== 1) continue;\n", "    if (long?.nodes[i] !== 1) continue;\n", FB, L4B, 'every node of the quay opened'),
 'M4d': (MR, "(v) => lattice.water[v] === 0 && long?.nodes[v] !== 1) ?? []));", "(v) => lattice.water[v] === 0) ?? []));", FB, L4B, '(mine) the long-bridge clause dropped: a road over 310 m keeps its quay nodes open'),
 # LINE 5
 'M5a': (MR, "starts.filter((s) => inFrame(s) || !some.has(wayOf(s)))", "starts.filter((s) => inFrame(s) || some.size === 0)", L5A, L5B, 'rule (a) out: the 500 m asked of the town, not road by road'),
 'M5b': (MR, "    const to = nearestReached(lattice, free.map((s) => s.node), openGround, rims.filter((v) => v === bearing || beside[v] !== 1), bearing);\n", "    const to = bearing;\n", L5A, L5B, "rule (b) out: the bearing's node alone"),
 'M5c': (MR, "r = shut || (c.outside && starts.length > 0) ? { why: 'invalid', faults: ['way'] }", "r = shut ? { why: 'invalid', faults: ['way'] }", L5A, L5B, 'rule (c) out: a pick on closed ground laid by its own place'),
 'M5d': (MR, "rims.filter((v) => v === bearing || beside[v] !== 1), bearing);", "rims, bearing);", L5A, L5B, 'the nearest node taken though it stands beside a road'),
 'M5e': (MR, "if (d < bestD || (d === bestD && v < best)) {", "if (d < bestD || (d === bestD && v > best)) {", L5A, L5B, 'ties to the higher node'),
 'M5f': (MR, "rims.filter((v) => v === bearing || beside[v] !== 1), bearing);", "rims.filter((v) => beside[v] !== 1), bearing);", L5A, L5B, "(mine) the bearing's own node refused where it stands beside a road"),
 'M5g': (MR, "nearestReached(lattice, free.map((s) => s.node), openGround,", "nearestReached(lattice, starts.map((s) => s.node), openGround,", L5A, L5B, '(mine) the reach asked from every start, not the free ones'),
 'M5h': (MR, "r = shut || (c.outside && starts.length > 0) ? { why: 'invalid', faults: ['way'] }", "r = shut || c.outside ? { why: 'invalid', faults: ['way'] }", L5A, L5B, '(mine) rule (c) also in a stage without starts'),
}
def main():
    mirror, mid, what = sys.argv[1], sys.argv[2], sys.argv[3]
    if what == 'list':
        print(' '.join(M)); return
    f, old, new, a, b, why = M[mid]
    path = mirror + '/' + f
    if what == 'restore':
        shutil.copyfile(TREE + '/' + f, path)
        assert filecmp.cmp(TREE + '/' + f, path, shallow=False)
        return
    if what == 'apply':
        s = open(path).read()
        assert s.count(old) == 1, f'{mid}: the text stands {s.count(old)} times in {f}'
        assert old != new
        open(path, 'w').write(s.replace(old, new))
        return
    if what == 'a': print(' '.join(a)); return
    if what == 'b': print(' '.join(b)); return
    if what == 'why': print(why); return
    if what == 'file': print(f); return
main()
