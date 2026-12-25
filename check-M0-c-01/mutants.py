#!/usr/bin/env python3
# The closing checker's own mutants (plan.md). mutants.py <ids…|all> : each mutant in a free mirror (m1..mN), the pin files of the
# siting folder at one worker, the first red ends the run; its log and exit code in mut/<id>.{log,rc}; the mirror restored and compared.
import hashlib, os, shutil, subprocess, sys, threading, queue
D = '/home/user/maps-scratch/waves/check-M0-c-01'
TREE = '/home/user/maps-architecture/plat'
SRC = 'packages/layout/src/siting/'
R, C, S = SRC + 'routes.ts', SRC + 'course.ts', SRC + 'slice.ts'
PINS = ['radius', 'fwall', 'course', 'gates', 'picks', 'decks', 'moved-gates', 'shore', 'stage-edge', 'one-selection', 'apart']
M = {
 'CTRL': [],
 # LINE 1
 'M01': [(S, "num('gateLaw', 'apartM') * 100;", "num('gateLaw', 'apartM') * 0;")],
 'M02': [(S, "tried < GATE_REDRAWS ? nextPlace", "tried < 0 ? nextPlace")],
 'M03': [(S, "  return next;\n}", "  return FALLBACK.at < ranked.length ? FALLBACK.at : -1;\n}\nconst FALLBACK = { at: 0 };"),
         (S, "      const place = tried < GATE_REDRAWS", "      FALLBACK.at = tried + 1;\n      const place = tried < GATE_REDRAWS")],
 'M04': [(S, "angularGap(b, bearing) * n >= 18_000", "angularGap(b, bearing) * n >= 0")],
 'M05': [(S, "?? new Set([0]);", "?? new Set<number>();")],
 'M06': [(R, "const search = outwardHeuristic(lattice, lattice.points[end], limit);", "const search = outwardHeuristic(lattice, null, limit);"),
         (R, "pick, [end], search.h);", "pick, rimNodes(lattice), search.h);")],
 'M07': [(R, "RADIUS_DEARER = 2.5;", "RADIUS_DEARER = 1.5;")],
 'M08': [(R, "if (room < RADIUS_ROOM_CM) return", "if (room < 0) return")],
 'M09': [(R, "out.value.cost * room > RADIUS_DEARER * first.cost * straight(lattice, pick, end)", "out.value.cost > RADIUS_DEARER * first.cost")],
 'M10': [(R, "bearingCdeg(p.x - centre.x, p.y - centre.y));", "bearingCdeg(p.x - lattice.frame.minX, p.y - lattice.frame.minY));")],
 'M11': [(R, "out = astar(outside, from, [own], toOwn.h);\n    if (!out.ok) out = astar(outside, from, rimNodes(lattice), toAny.h);", "out = astar(outside, from, rimNodes(lattice), toAny.h);")],
 'M12': [(S, "<= apartCm * apartCm", "< apartCm * apartCm")],
 'M15': [(R, "const radius = req === undefined ? alongRadius", "const radius = lattice !== undefined ? alongRadius")],
 'M16': [(R, "    charged += radius.charged;\n", "")],
 'M17': [(R, "if (e instanceof WorkLimitReached) return { way: null, charged: e.count };", "if (e instanceof WorkLimitReached) throw e;")],
 'M18': [(R, "const end = lattice.points[outward[outward.length - 1]];\n    const bearing = req", "const end = lattice.points[out.value.nodes[out.value.nodes.length - 1]];\n    const bearing = req")],
 'M20': [(R, "centre === undefined ? { nodeLimit: limit } : { nodeLimit: limit, centre });", "{ nodeLimit: limit });")],
 'M21': [(S, "angularGap(b, bearing) * n >= 18_000", "angularGap(b, bearing) * n >= 36_000")],
 'M22': [(S, "g !== null && g.ordinal !== later).map", "g !== null && g.ordinal === earlier).map")],
 'M24': [(S, "tried < GATE_REDRAWS ? nextPlace", "tried <= GATE_REDRAWS ? nextPlace")],
 'M25': [(R, "    if (!out.ok) out = astar(outside, from, rimNodes(lattice), toAny.h);\n", "")],
 'M26': [(S, "const routeOpts = { nodeLimit: limit, centre: site.centre };", "const routeOpts = { nodeLimit: limit };")],
 'M29': [(S, "    if (hit !== null) {", "    if (hit !== null && picks.find((q) => q.ordinal === routes[hit[1]].ordinal)?.requestedBearingCdeg === undefined) {")],
 # LINE 2
 'K01': [(S, "    solvedRoutes,\n    field: b.field,", "    solvedRoutes: routes,\n    field: b.field,")],
 'K02': [(C, "if (found.nodes === null || new Set(found.nodes).size !== found.nodes.length) continue;", "if (found.nodes === null) continue;")],
 'K03': [(C, "const perCm = STANDING_SHARE * lattice.minCostPerCm;", "const perCm = lattice.minCostPerCm;")],
 'K04': [(C, "const price = TURN_PRICE_CM * quot(cost, length, 'length', 'the mean cost of a course');", "const price = TURN_PRICE_CM * lattice.minCostPerCm;")],
 'K05a': [(C, "1, new Set(outside), -1, v);", "1, new Set(outside), -1, -1);")],
 'K05b': [(C, "const outer = lay(outside, 0, new Set(), u, -1);", "const outer = lay(outside, 0, new Set(), -1, -1);")],
 'K06': [(C, "return sixths <= 1 ? 0 : sixths === 2 ? s.price : Infinity;", "return sixths === 0 ? 0 : sixths <= 2 ? s.price : Infinity;")],
 'K07': [(C, "if (Math.abs(along[i] - along[j]) <= NEAR_ARC_CM) continue;", "if (i === j) continue;")],
 'K08': [(C, "if (selected[v] !== side || closed.has(v)", "if ((side === 1 && selected[v] !== side) || closed.has(v)")],
 'K09': [(C, " || (!own.has(e) && meets(e, u, v))) return Infinity;", ") return Infinity;")],
 'K10': [(C, "if (bends.nearCm < best.bends.nearCm || (bends.nearCm === best.bends.nearCm && bends.turnBacks < best.bends.turnBacks))", "if (bends.nearCm > best.bends.nearCm || (bends.nearCm === best.bends.nearCm && bends.turnBacks > best.bends.turnBacks))")],
 'K12': [(C, "return g.weights[e] * BESIDE[steps[v]] * (standing[e] === 1 ? STANDING_SHARE : 1);", "return g.weights[e] * (standing[e] === 1 ? STANDING_SHARE : 1);")],
 'K13': [(C, "BESIDE[steps[v]] * (standing[e] === 1 ? STANDING_SHARE : 1);", "BESIDE[steps[v]];")],
 'K14': [(C, ".sort((a, b) => a.gate.ordinal - b.gate.ordinal);", ";")],
 'K15': [(C, "      placed[i] = { ...gate, routeIndex };\n", "")],
 'K16': [(C, "pickAt: passes === -1 ? Math.min(r.pickAt, routeIndex) : passes, cost, charged", "pickAt: r.pickAt, cost, charged")],
 'K17': [(C, "pickAt: passes === -1 ? Math.min(r.pickAt, routeIndex) : passes, cost, charged", "pickAt: passes === -1 ? Math.min(r.pickAt, routeIndex) : passes, cost: r.cost, charged")],
 'K18': [(C, "{ nearCm, before, after, limit });", "{ nearCm, before, after });")],
 'K19': [(C, "const PRICES = [1, 2, 4] as const;", "const PRICES = [1] as const;")],
 'K20': [(C, "if (part.length < 2 || (best.bends.nearCm === 0 && best.bends.turnBacks === 0)) return best;", "if (part.length < 2) return best;")],
 'K21': [(S, "work: { 'route.nodes': work + laid.settled },", "work: { 'route.nodes': work },")],
 'K22': [(C, "near[i] = Math.round(bendsOf(nodes.map(", "near[i] = Math.round(bendsOf(outer.nodes.map(")],
 'K23': [(C, "if (selected[v] !== side || closed.has(v)", "if ((side === 0 && selected[v] !== side) || closed.has(v)")],
}
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
QUICK = ['course', 'fwall', 'radius', 'gates', 'picks', 'moved-gates', 'one-selection']
SLOW = ['decks', 'shore', 'stage-edge', 'apart']
REST = ['clear', 'field', 'fixture', 'geom', 'lattice-rows', 'lattice', 'levelset', 'plaza', 'rings', 'rounded', 'selection', 'span-water', 'threshold']
def run(mid, mirror, files=None):
    # three sets in turn, the mutant standing: the quick pin files, the slow ones, the rest of the folder; the first red set ends it.
    P = f'{D}/{mirror}'
    edits = M[mid]
    touched = sorted({f for f, _, _ in edits})
    rc = 0
    try:
        for f in touched:
            assert sha(f'{P}/{f}') == sha(f'{TREE}/{f}'), f'{mirror} {f} not pristine'
        for f, old, new in edits:
            t = open(f'{P}/{f}').read()
            assert t.count(old) == 1, f'{mid}: {t.count(old)} matches in {f}: {old[:50]}'
            open(f'{P}/{f}', 'w').write(t.replace(old, new))
        env = dict(os.environ, PATH='/root/.local/bin:/opt/node24/bin:' + os.environ['PATH'], PLAT_FUZZ_SEED='21801170')
        for k, names in enumerate([QUICK, SLOW, REST]):
            tests = [f'packages/layout/test/siting/{n}.test.ts' for n in names]
            with open(f'{D}/mut/{mid}.{k}.log', 'w') as log:
                rc = subprocess.call(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--bail=1'] + tests, cwd=P, stdout=log, stderr=subprocess.STDOUT, env=env)
            if rc != 0: break
    except AssertionError as e:
        rc = f'ERR {e}'
    finally:
        for f in touched:
            shutil.copyfile(f'{TREE}/{f}', f'{P}/{f}')
            assert sha(f'{P}/{f}') == sha(f'{TREE}/{f}')
    open(f'{D}/mut/{mid}.rc', 'w').write(str(rc) + '\n')
def main():
    args = sys.argv[1:]
    n = int(args[0]); ids = args[1:]
    rest = None
    if ids and ids[0] == '--rest':
        rest = ['clear', 'field', 'fixture', 'geom', 'lattice-rows', 'lattice', 'levelset', 'plaza', 'rings', 'rounded', 'selection', 'span-water', 'threshold']; ids = ids[1:]
    if ids == ['all']: ids = list(M)
    q = queue.Queue()
    for i in ids:
        tag = i if rest is None else i + '.rest'
        if not os.path.exists(f'{D}/mut/{tag}.rc'): q.put(i)
    def work(mirror):
        while True:
            try: i = q.get_nowait()
            except queue.Empty: return
            run(i, mirror, rest)
    ts = [threading.Thread(target=work, args=(f'm{k+1}',)) for k in range(n)]
    [t.start() for t in ts]; [t.join() for t in ts]
main()
