#!/usr/bin/env python3
"""check/M0-c-01-close-s9's mutants: mut.py <mirror dir> <id>...   one mutant at a time in the mirror, each its own log and rc.
rc file: 'killed <file-set>' when a run is red, 'SURVIVED' when the targets and then the whole siting folder stay green.
A mutant with an .rc is never run again. The mirror's file is restored from the tree and compared after each."""
import subprocess, sys, os, shutil, filecmp
TREE = '/home/user/maps-architecture/plat'
D = '/home/user/maps-scratch/waves/check-M0-c-01'
S = 'packages/layout/src/siting/'
T = 'packages/layout/test/siting/'
LS, GA, SL, RO = S + 'levelset.ts', S + 'gates.ts', S + 'slice.ts', S + 'rounded.ts'
KEY = "a.reachCm === b.reachCm && a.first === b.first && (a.keep ?? null) === (b.keep ?? null)"
PUSH = "gates.push({ ...g, at, edge: [r.nodes[near.at], r.nodes[near.at + 1]], routeIndex: near.at });"
SPAN = "!(spanned[i] === 1 && share[i] >= 0.5)"
M = {
 # LINE 1
 'A01': (LS, [("  if (a === undefined || b === undefined) return a === b;\n", "  return true;\n")], ['selection', 'stage-edge'], 'the memory key without the rounding'),
 'A02': (LS, [(KEY, "a.reachCm === b.reachCm && a.first === b.first")], ['selection'], 'the memory key without the held nodes'),
 'A03': (LS, [(KEY, "a.reachCm === b.reachCm && (a.keep ?? null) === (b.keep ?? null)")], ['selection'], 'the memory key without first or later'),
 'A04': (LS, [(KEY, "a.first === b.first && (a.keep ?? null) === (b.keep ?? null)")], ['selection', 'stage-edge'], 'the memory key without the reach'),
 'A05': (GA, [("at: crossingPoint(pts, u, v, set.rounded),", "at: crossingPoint(pts, u, v),")], ['stage-edge', 'gates'], 'the gate at the midpoint'),
 'A06': (LS, [("  if (clear.length > 0) clearNodes(field, keep, clear);\n  let wantNodes = 0;", "  let wantNodes = 0;")], ['clear', 'stage-edge'], 'clearNodes left out of the held nodes'),
 'A07': (LS, [("if (lattice.interior[i] === 1 && lattice.water[i] === 0 && T[i] <= t) wantNodes += 1;", "if (lattice.water[i] === 0 && chosen[i] === 1) wantNodes += 1;")], ['clear', 'stage-edge', 'levelset'], 'the chosen land asked for in place of the threshold\'s'),
 'A08': (LS, [("const f = rounded === undefined ? 0.5 : crossingAt(rounded, u, v);", "const f = 0.5;")], ['levelset', 'stage-edge', 'clear'], 'the contour and the gates at midpoints on a rounded set'),
 'A09': (SL, [("  if (site.tables.table('regimes').value(site.land.regimes[0], 'walled') !== true) return undefined;\n", "")], ['stage-edge'], 'an unwalled stage 1 rounded too'),
 'A10': (SL, [("* 100, first: true };", "* 100, first: false };")], ['stage-edge', 'shore', 'rounded'], 'the first wall taken for a later one'),
 'A11': (SL, [("reachCm: site.tables.table('walls').num('trace', 'edgeReachM') * 100", "reachCm: 15000")], ['stage-edge'], 'the reach a constant'),
 'A12': (SL, [("let set = stageOneSet(lattice, field, t, round, gates.map((g) => g.at));", "let set = stageOneSet(lattice, field, t, undefined, gates.map((g) => g.at));")], ['one-selection', 'stage-edge'], 'the committed outline asked without the rounding'),
 'A13': (LS, [("    filled = r.filled;\n", "")], ['levelset', 'rounded', 'selection'], 'filled left at the chosen pockets on a rounded set'),
 'A14': (SL, [("const pickSet = levelSet(pickField, pickT.t);", "const pickSet = levelSet(pickField, pickT.t, { round });")], ['stage-edge'], 'the pick contour rounded'),
 'A15': (RO, [("return Math.min(1 - CROSS_MIN, Math.max(CROSS_MIN, f));", "return f;")], ['rounded'], 'the crossing not held in [0.1, 0.9]'),
 'A16': (RO, [("if (Math.abs(land - opts.wantNodes) > miss) break;", "if (Math.abs(land - opts.wantNodes) >= miss) break;")], ['rounded'], 'two equally near: the smaller land'),
 'A17': (LS, [("for (let i = 0; i < selected.length; i += 1) if (lattice.water[i] === 0) count += selected[i];", "for (let i = 0; i < selected.length; i += 1) if (lattice.water[i] === 0) count += chosen.selected[i];")], ['levelset', 'stage-edge', 'clear'], 'landCm2 counted from the chosen, not the rounded'),
 'A18': (LS, [("const keep = round.keep?.slice() ?? new Uint8Array(chosen.length);", "const keep = round.keep ?? new Uint8Array(chosen.length);")], ['selection'], 'the caller\'s held nodes written'),
 'A19': (RO, [("rimAt: opts.first ? CROSS_MIN : 0.5", "rimAt: 0.5")], ['rounded', 'stage-edge'], 'the first wall no shorter at the frame'),
 # LINE 2
 'B01': (GA, [("const draw = bearingDraws(stream);", "const draw = (_b: number): number => stream.float01();")], ['picks'], 'one draw per candidate in list order'),
 'B02': (GA, [("PICK_JITTER * draw(bearing[c])", "PICK_JITTER * draw((c % 360) * 100)")], ['picks'], 'the draw keyed on the candidate\'s index'),
 'B03': (GA, [("const DEGREES = 360;", "const DEGREES = 359;")], ['picks'], '359 draws'),
 'B04': (GA, [("u[Math.floor(bearing * 0.01)]", "u[Math.round(bearing * 0.01) % DEGREES]")], ['picks'], 'the nearest degree, not the whole degree'),
 'B05': (GA, [("    const draw = bearingDraws(stream);\n", ""), ("  const taken = new Set<number>();\n", "  const taken = new Set<number>();\n  const draw = bearingDraws(stream);\n")], ['picks'], 'one set of draws for all picks'),
 # LINE 3
 'C01': (SL, [("destinations: slice.destinations.map((d) => ({ ...d, at: placeOf.get(d.id) ?? d.at })),", "destinations: slice.destinations,")], ['moved-gates'], 'the destination left at the old point'),
 'C02': (SL, [(PUSH, "gates.push({ ...g, at, edge: [r.nodes[near.at], r.nodes[near.at + 1]] });")], ['moved-gates'], 'routeIndex left'),
 'C03': (SL, [(PUSH, "gates.push({ ...g, at, routeIndex: near.at });")], ['moved-gates'], 'edge left'),
 'C04': (SL, [("gateSites: slice.gateSites.map((q, i) => ({ ...q, at: points[i] })),", "gateSites: slice.gateSites,")], ['moved-gates'], 'the gate site left'),
 'C05': (SL, [("export const GATE_OFF_ROUTE_CM = 60;", "export const GATE_OFF_ROUTE_CM = 62;")], ['moved-gates'], '62 cm for 60'),
 'C06': (SL, [("    if (d < d2) {\n      at = k;", "    if (d <= d2) {\n      at = k;")], ['moved-gates'], 'of two edges the higher index'),
 'C07': (SL, [("    " + PUSH, "    (g as { at: LatticePoint }).at = at;\n    " + PUSH)], ['moved-gates'], 'the given slice written'),
 'C08': (SL, [("  if (points.length !== slice.gates.length) return err('E_INVARIANT', `withGatesAt: ${String(points.length)} points for ${String(slice.gates.length)} gates`);\n", "  if (points.length < slice.gates.length) return err('E_INVARIANT', `withGatesAt: ${String(points.length)} points for ${String(slice.gates.length)} gates`);\n")], ['moved-gates'], 'a longer list taken'),
 'C09': (SL, [("near.d2 > GATE_OFF_ROUTE_CM * GATE_OFF_ROUTE_CM) return err(", "near.d2 > GATE_OFF_ROUTE_CM * GATE_OFF_ROUTE_CM) throw new RangeError(")], ['moved-gates'], 'off its route: a throw, not a typed failure'),
 'C10': (SL, [("routeIndex: near.at });", "routeIndex: near.at, bearingCdeg: bearingCdeg(at.x - slice.site.centre.x, at.y - slice.site.centre.y) });")], ['moved-gates'], 'the bearing the place\'s, not the route\'s'),
 # LINE 4
 'D01': (LS, [(SPAN, "!(share[i] >= 0.5)")], ['span-water'], 'one bank enough'),
 'D02': (LS, [("  return [...first, ...fillPockets(field, selected)];", "  return first;")], ['span-water'], 'the pockets not filled again'),
 'D03': (LS, [(SPAN, "!(spanned[i] === 1)")], ['span-water'], 'the land share not asked'),
 'D04': (LS, [("if (water[i] === 1 && field.T[i] !== 0 && !(", "if (water[i] === 1 && !(")], ['span-water'], 'the enclosure\'s water (T = 0) dropped'),
 'D05': (LS, [("  if (clear.length > 0) clearNodes(field, selected, clear);\n  const first = pockets.filter", "  const first = pockets.filter")], ['span-water'], 'the triangles of keepClear not laid again'),
 'D06': (LS, [("had.t === t && had.span === span && sameRound", "had.t === t && sameRound")], ['selection', 'span-water'], 'the memory key without the water\'s reach'),
 'D07': (LS, [("const span = round === undefined ? opts.spanReachCm : undefined;", "const span = opts.spanReachCm;"), ("  } else if (span !== undefined) filled = spanWater(", "  }\n  if (span !== undefined) filled = spanWater(")], ['selection', 'span-water', 'stage-edge'], 'the water\'s reach read with round too'),
 'D08': (RO, [("      if (dx * dx + dy * dy > 4 * reachCm * reachCm) continue;\n", "")], ['span-water', 'rounded'], 'banks at any distance span the water'),
}
ENV = dict(os.environ, PATH='/root/.local/bin:/opt/node24/bin:' + os.environ['PATH'])
ENV.pop('PLAT_FUZZ_RUNS', None)

def vitest(mirror, files, log):
    with open(log, 'w') as f:
        return subprocess.run(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--bail=1'] + files, cwd=mirror, env=ENV, stdout=f, stderr=subprocess.STDOUT).returncode

def main():
    mirror = sys.argv[1]
    if sys.argv[2:] == ['--list']:
        for k, v in M.items(): print(k, v[0].split('/')[-1], v[3], sep='\t')
        return
    if sys.argv[2:] == ['--check']:
        for k, (path, reps, _, _) in M.items():
            s = open(f'{TREE}/{path}').read()
            for old, new in reps:
                assert s.count(old) == 1, (k, s.count(old), old[:50])
                s = s.replace(old, new)
        print('every mutant applies once'); return
    for k in sys.argv[2:]:
        rc = f'{D}/mut/{k}.rc'
        if os.path.exists(rc): continue
        path, reps, targets, _ = M[k]
        for q in (LS, GA, SL, RO):  # a run cut off by a restart may have left a mutant in the mirror: the tree's sources first
            if not filecmp.cmp(f'{TREE}/{q}', f'{mirror}/{q}', shallow=False): shutil.copyfile(f'{TREE}/{q}', f'{mirror}/{q}')
        s = open(f'{TREE}/{path}').read()
        for old, new in reps:
            assert s.count(old) == 1, (k, old[:40])
            s = s.replace(old, new)
        open(f'{mirror}/{path}', 'w').write(s)
        try:
            r = vitest(mirror, [T + t + '.test.ts' for t in targets], f'{D}/mut/{k}.log')
            verdict = f'killed by its targets ({" ".join(targets)}) rc {r}'
            if r == 0:
                r = vitest(mirror, [T], f'{D}/mut/{k}.full.log')
                verdict = f'killed in the whole folder only rc {r}' if r != 0 else 'SURVIVED targets and the whole siting folder'
        finally:
            shutil.copyfile(f'{TREE}/{path}', f'{mirror}/{path}')
        assert filecmp.cmp(f'{TREE}/{path}', f'{mirror}/{path}', shallow=False)
        open(rc, 'w').write(verdict + '\n')

main()
