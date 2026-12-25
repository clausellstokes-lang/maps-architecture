#!/usr/bin/env python3
"""mut.py <mirror dir> <id>... : each mutant applied in the mirror, run against its test files (one worker, --bail=1),
a survivor then against the rest of test/siting; every source restored from the tree and compared. Re-entrant: a mutant with its .rc
(and, where it survived, its .all.rc) is not run again. mut.py list prints the ids."""
import os, shutil, subprocess, sys, filecmp
TREE = '/home/user/maps-architecture/plat'
D = '/home/user/maps-scratch/waves/check-M0-c-01'
S = 'packages/layout/src/siting/'
T = 'packages/layout/test/siting/'
SEED = '1226172501'
t = lambda *names: [T + n + '.test.ts' for n in names]
M = {}
def m(id, what, edits, tests):
    M[id] = (what, edits, tests)

# ---- LINE 1
m('L1a', "K the stream shared with 'route'", [(S+'land.ts', "site.stream(CONCERNS['site.land'])", "site.stream(CONCERNS.route)")], t('land'))
m('L1b', 'K the direction read at the edge and not at the furlong\'s point', [(S+'land.ts', "const off = cos[f] * dy - sin[f] * dx;", "const tt = PI * (TURN_SHARE * turning(mx, my) + OWN_SHARE * own[f]); const off = dmath.cos(tt) * dy - dmath.sin(tt) * dx;")], t('land'))
m('L1c', 'K the factor below 1 along the grain (0.9 + k sin^2)', [(S+'land.ts', "return (1 + across * quot(off * off", "return (0.9 + across * quot(off * off")], t('land'))
m('L1d', 'K the grain on the routes and not on T (the field reads the weights without the land)', [
    (S+'lattice.ts', "  const graph: SearchGraph = { n, offsets, targets: Int32Array.from(targets), weights: Float64Array.from(weights), xy };",
     "  const graph: SearchGraph = { n, offsets, targets: Int32Array.from(targets), weights: Float64Array.from(weights), xy };\n  { const bareW = new Float64Array(targets.length); for (let i = 0; i < n; i += 1) for (let e = offsets[i]; e < offsets[i + 1]; e += 1) bareW[e] = edgeCost(costs, points[i], points[targets[e]], heights[i], heights[targets[e]], spacingCm, rings); (graph as unknown as { bare: Float64Array }).bare = bareW; }"),
    (S+'field.ts', "      let w = g.weights[e];", "      let w = ((g as unknown as { bare?: Float64Array }).bare ?? g.weights)[e];")], t('land'))
m('L1e', 'K 1.5 in S10 LINE 1 (RADIUS_DEARER)', [(S+'routes.ts', "export const RADIUS_DEARER = 2.5;", "export const RADIUS_DEARER = 1.5;")], t('land'))
m('L1g', 'O the draw order of a furlong y, x, u', [(S+'land.ts', "      x[k] = (i + POINT_FROM + POINT_SPAN * stream.float01()) * size;\n      y[k] = (j + POINT_FROM + POINT_SPAN * stream.float01()) * size;", "      y[k] = (j + POINT_FROM + POINT_SPAN * stream.float01()) * size;\n      x[k] = (i + POINT_FROM + POINT_SPAN * stream.float01()) * size;")], t('land'))
m('L1h', 'O |sin| for sin^2 (the same at 0 and 90 degrees, not convex)', [(S+'land.ts', "quot(off * off, dx * dx + dy * dy, 'area', 'the grain')", "Math.sqrt(quot(off * off, dx * dx + dy * dy, 'area', 'the grain'))")], t('land'))
m('L1j', 'O minCostPerCm read before the land\'s factor', [(S+'lattice.ts', "const per = quot(w, len, 'length', 'cost per cm');", "const per = quot(edgeCost(costs, a, b, heights[i], heights[j], spacingCm, rings), len, 'length', 'cost per cm');")], t('land', 'wide', 'lattice'))
# ---- LINE 2
m('L2a', 'K the lengths left as they were after the move', [(S+'wide.ts', "        length[e] = cm;\n", "")], t('wide'))
m('L2b', 'K the bound of the short edges left as it was', [(S+'wide.ts', "        if (graph.weights[e] < Infinity) minCostPerCm = Math.min(minCostPerCm, quot(graph.weights[e], cm, 'length', 'cost per cm'));\n", "")], t('wide'))
m('L2m', 'K the bound of the long steps left as it was', [(S+'wide.ts', "      if (z !== -1) longPerCm = Math.min(longPerCm, quot((lattice.long as LongSteps).weight[6 * v + d], distance(points[v], points[z]), 'length', 'cost per cm'));\n", "")], t('wide'))
m('L2c', 'K a long step beside a closed edge', [(S+'wide.ts', "      if (!(byA + byB < Infinity)) continue;", "      if (!(Math.min(byA, byB) < Infinity)) continue;")], t('wide'))
m('L2d', 'K a long step over a deck', [(S+'wide.ts', "return e === -1 || !(weights[e] < Infinity) || deck(u, adjacency[6 * u + d]) ? Infinity : weights[e];", "return e === -1 || !(weights[e] < Infinity) ? Infinity : weights[e];")], t('wide', 'decks'))
m('L2e', 'K the middle node moved where another course bends', [(S+'wide.ts', "|| pair.get(v) === null || interior[v] !== 1", "|| interior[v] !== 1")], t('wide'))
m('L2f', 'K the points moved before the edge is read (a node beside the edge moves)', [(S+'wide.ts', "interior[v] !== 1 || besideEdge(v)) continue;", "interior[v] !== 1) continue;")], t('wide', 'stage-edge'))
m('L2g', 'K six directions in the turn-price search', [(S+'course.ts', "  const count = stepsOf(lattice);", "  const count = 6;")], t('wide', 'course'))
m('L2i', 'O the factor of a long step the sum, not the mean', [(S+'wide.ts', "long.weight[6 * u + d] * 0.5 * (", "long.weight[6 * u + d] * (")], t('wide', 'course'))
m('L2k', 'O the least triangle not asked', [(S+'wide.ts', "      if (!holds) continue;\n", "")], t('wide'))
m('L2o', 'O the straight-line bound ignores the long steps', [(S+'wide.ts', "  return Math.min(lattice.minCostPerCm, lattice.long?.minCostPerCm ?? Infinity);", "  return lattice.minCostPerCm;")], t('wide', 'radius', 'land'))
# ---- LINE 3
J = S + 'join.ts'
m('L3a', 'K the join in the land left out', [(J, "const c = inLand(b.nodes, outward);", "const c = { nodes: b.nodes, to: null as GateRoute | null };")], t('join'))
m('L3b', 'K the join in the land taken from the gate\'s first node on', [(J, "const LAND_FROM = 4;", "const LAND_FROM = 0;")], t('join'))
m('L3c', 'K the join inside searched from the plaza', [(J, "for (let i = own.length - 1; i > 0; i -= 1) {", "for (let i = 1; i < own.length; i += 1) {")], t('join'))
m('L3d', 'K the attach point left', [(J, "const { attach, attachIndex } = a.to ?? r;", "const { attach, attachIndex } = r;")], t('join'))
m('L3e', 'K the outside rule applied to the inside', [(J, "const a = inside(r.nodes.slice(0, gate.routeIndex + 1), inward);", "const a0 = outside(r.nodes.slice(0, gate.routeIndex + 1), inward); const a = { nodes: a0.nodes, to: a0.to.length === 0 ? null : a0.to[0] };")], t('join'))
m('L3f', 'O beside another within six nodes of its own gate it joins too', [(J, "          if (i > own.length - 1 - BESIDE_NODES) continue;\n", "")], t('join'))
m('L3g', 'O beside another within six nodes of the plaza it joins too', [(J, "p >= BESIDE_NODES && directionOf", "directionOf")], t('join'))
m('L3i', 'O of several earlier streets met at one node the highest ordinal wins', [(J, "      for (const q of earlier) {\n        const at = q.place.get(own[i]);", "      for (const q of [...earlier].reverse()) {\n        const at = q.place.get(own[i]);")], t('join'))
m('L3k', 'O outside: the order of the two shared nodes not asked', [(J, "      if (until <= from) continue;\n", "")], t('join'))
m('L3m', 'O in the land the node between may stand inside the edge', [(J, "      if (selected[x] === 1) continue;\n", "")], t('join'))
# ---- LINE 4
m('L4a', 'K clearPoint: the bound left out', [(S+'gates.ts', "      if (s >= (step < 0 ? inward : outward)) continue;\n", "")], t('shore'))
m('L4b', 'K clearPoint: the order turned round', [(S+'gates.ts', "for (const step of [-s, s]) {", "for (const step of [s, -s]) {")], t('shore'))
m('L4c', 'K selectionOf: filled = r.filled left out', [(S+'levelset.ts', "    filled = r.filled;\n", "")], t('stage-edge'))
m('L4d', 'K spanReachCm read whether or not round is given, the water\'s rule over the rounded selection too', [
    (S+'levelset.ts', "const span = round === undefined ? opts.spanReachCm : undefined;", "const span = opts.spanReachCm;"),
    (S+'levelset.ts', "  } else if (span !== undefined) filled = spanWater(field, selected, chosen.pockets, span, clear).length;", "  }\n  if (span !== undefined) filled = spanWater(field, selected, chosen.pockets, span, clear).length;")], t('selection'))
# ---- LINE 5
R = S + 'rounded.ts'
m('L5a', 'K spannedWater read on chosen again', [(R, "const now = spannedWater(field, rounded.selected, reachCm);", "const now = spannedWater(field, chosen, reachCm);")], t('rounded', 'clear'))
m('L5b', 'K the added water given its share of all the ground after all', [
    (R, "  for (;;) {\n    const share = land.map", "  const tried = new Set<number>();\n  for (;;) {\n    const share = land.map"),
    (R, "      if (now[i] === 0 || spanned[i] === 1) continue;\n      spanned[i] = 1;", "      if (now[i] === 0 || spanned[i] === 1 || tried.has(i)) continue;\n      tried.add(i);")], t('rounded', 'clear'))
m('L5c', 'K the loop left after the first pass', [(R, "    if (!wet) return rounded;", "    if (wet || !wet) return rounded;")], t('rounded', 'clear'))
m('L5d', 'K the land of the selection taken for chosen in the next pass', [
    (R, "  const land = landShare(field, chosen, reachCm);", "  let land = landShare(field, chosen, reachCm);"),
    (R, "  const open = wet ? landShare(field, chosen, reachCm, true) : land;", "  let open = wet ? landShare(field, chosen, reachCm, true) : land;"),
    (R, "    if (!again) return rounded;", "    if (!again) return rounded;\n    land = landShare(field, rounded.selected, reachCm);\n    open = landShare(field, rounded.selected, reachCm, true);")], t('rounded', 'clear'))
# ---- beside the lines
m('X1', 'O no straight way through the gate', [(S+'course.ts', "  return new Set(all).size === all.length && amiss(all) <= amiss(nodes) ? all : nodes;", "  return all.length < 0 ? all : nodes;")], t('course'))
m('X2', 'O a node inside the plaza is a pick candidate', [(S+'gates.ts', "&& water[u] === 0 && !inside.has(u)) set.add(u);", "&& water[u] === 0) set.add(u);")], t('picks'))
m('X3', 'O nothing amiss beside the boundary', [(S+'course.ts', "besideIt(side === 1 ? nodes.slice(0, -CORRIDOR_NODES) : nodes.slice(CORRIDOR_NODES));", "0 * besideIt(side === 1 ? nodes.slice(0, -CORRIDOR_NODES) : nodes.slice(CORRIDOR_NODES));")], t('course'))

def restore(mirror, files):
    ok = True
    for f in files:
        shutil.copyfile(f'{TREE}/{f}', f'{mirror}/{f}')
        ok = ok and filecmp.cmp(f'{TREE}/{f}', f'{mirror}/{f}', shallow=False)
    return ok

def vitest(mirror, files, log, extra=()):
    env = dict(os.environ, PLAT_FUZZ_SEED=SEED)
    with open(log, 'w') as out:
        return subprocess.call(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--bail=1', *extra, *files], cwd=mirror, env=env, stdout=out, stderr=subprocess.STDOUT)

def run(mirror, id):
    what, edits, tests = M[id]
    files = sorted({f for f, _, _ in edits})
    base = f'{D}/mut/{id}'
    need_first = not os.path.exists(base + '.rc')
    survived = (not need_first) and open(base + '.rc').read().strip() == '0'
    if not need_first and (not survived or os.path.exists(base + '.all.rc')): return
    restore(mirror, files)
    for f, old, new in edits:
        p = f'{mirror}/{f}'; s = open(p).read()
        if s.count(old) != 1:
            open(base + '.rc', 'w').write('APPLY-ERROR %d occurrences in %s\n' % (s.count(old), f)); restore(mirror, files); return
        open(p, 'w').write(s.replace(old, new))
    if need_first:
        rc = vitest(mirror, tests, base + '.log')
        open(base + '.rc', 'w').write(str(rc) + '\n')
        survived = rc == 0
    if survived:
        rest = sorted(T + f for f in os.listdir(f'{mirror}/{T}') if f.endswith('.test.ts') and T + f not in tests)
        rc = vitest(mirror, rest, base + '.all.log')
        open(base + '.all.rc', 'w').write(str(rc) + '\n')
    open(base + '.restored', 'w').write('restored and compared: %s\n' % ('ok' if restore(mirror, files) else 'DIFFERS'))

if __name__ == '__main__':
    if sys.argv[1] == 'list':
        for k, (what, edits, tests) in M.items(): print(k, '|', what, '|', ' '.join(os.path.basename(x) for x in tests))
    elif sys.argv[1] == 'check':
        bad = 0
        for k, (what, edits, tests) in M.items():
            for f, old, new in edits:
                c = open(f'{TREE}/{f}').read().count(old)
                if c != 1: print('BAD', k, f, c); bad += 1
            for x in tests:
                if not os.path.exists(f'{TREE}/{x}'): print('NO TEST', k, x); bad += 1
        print(len(M), 'mutants,', bad, 'bad')
    else:
        for id in sys.argv[2:]: run(sys.argv[1], id)
