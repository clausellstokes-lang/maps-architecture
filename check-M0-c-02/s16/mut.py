#!/usr/bin/env python3
# mut.py <mirror dir> <mutant id> : apply one mutant of the closing check to the mirror, run its tests, restore, record.
import sys, os, json, subprocess, shutil, filecmp
D = '/home/user/maps-scratch/waves/check-M0-c-02/s16'
BASE = '/home/user/maps-scratch/base-f5983c63/plat/packages/layout/src/enceinte'
ORIG = D + '/orig/enceinte'
mirror, mid = sys.argv[1], sys.argv[2]
SRC = mirror + '/packages/layout/src/enceinte'
T = 'packages/layout/test/enceinte/'
C13 = [T + 'repair.test.ts', T + 'course.test.ts']
C2 = [T + 'banks.test.ts', T + 'repair.test.ts', T + 'course.test.ts', T + 'trace.test.ts', T + 'laid.test.ts']
LOOP = "    line = putAgain(line.flatMap((a, i) => (cut.has(i) ? [a, ...pointsOf(a, line[i + 1 === line.length ? 0 : i + 1], stretchOf(line, i))] : [a])));\n  }\n"
PUT = "        const cut = putGate(street, bends.map((q) => q.at), false);\n"
M = {
 # id: (files, test name filter or None, [(file, old, new), ...])
 '0-none': (C2 + [T + 'words.test.ts'], None, []),
 '1a-middle-on-short': (C13, None, [('course.ts', "    if (gap <= CORNER_STRETCH_CM && corners.length > 0) return corners.map(({ p, s }) => ({ at: p, s, kind: 'set' }));\n", "")]),
 '1b-nearest-corner-only': (C13, None, [('course.ts', "    if (gap <= CORNER_STRETCH_CM && corners.length > 0) return corners.map(({ p, s }) => ({ at: p, s, kind: 'set' }));\n", "    if (gap <= CORNER_STRETCH_CM && corners.length > 0) { const c1 = corners.reduce((u, v) => (Math.abs(v.go - gap * 0.5) < Math.abs(u.go - gap * 0.5) ? v : u)); return [{ at: c1.p, s: c1.s, kind: 'set' }]; }\n")]),
 '1c-corners-of-edge-given': (C13, None, [('course.ts', "    g.crossed.forEach((p, j) => {\n      const go = roundOf(loop.along[j] - a.s, length);\n      if (go > CORNER_CLEAR_CM && go < gap - CORNER_CLEAR_CM) corners.push({ p, s: loop.along[j], go });\n", "    input.edge.forEach((p) => {\n      const sp = loop.of(p);\n      const go = roundOf(sp - a.s, length);\n      if (go > CORNER_CLEAR_CM && go < gap - CORNER_CLEAR_CM) corners.push({ p, s: sp, go });\n")]),
 '1d-no-100cm': (C13, None, [('course.ts', "const CORNER_CLEAR_CM = 100;", "const CORNER_CLEAR_CM = 0;")]),
 '1e-no-corner-at-the-cut': (C13, None, [('course.ts', "Math.abs(q.go - go) <= CORNER_CLEAR_CM", "Math.abs(q.go - go) <= -1")]),
 '2a-whole-crossed-edge': (C2, None, [('course.ts', "const lines = [edge, ...made.shores.map(thereAndBack)];", "const lines = [edge, made.ring];")]),
 '2b-not-in-proof-before': (C2, None, [('trace.ts', ".filter((i) => [ring0, ...banks].every((r) =>", ".filter((i) => [ring0].every((r) =>")]),
 '2c1-not-in-proof-inserted-run': (C2, None, [('trace.ts', " && banks.every((r) => sideDeparture(q, placed[i + 1 === placed.length ? 0 : i + 1], r, proofBand) > proofBand))", ")")]),
 '2c2-not-in-proof-inserted-placed': (C2, None, [('trace.ts', "![ring0, ...banks].some((r) => sideHolds(", "![ring0].some((r) => sideHolds(")]),
 '2d-closed-ring': (C2, None, [('plane.ts', "  return [...line, ...line.slice(1, -1).reverse()];", "  return [...line];")]),
 '2e-commit-hands-none': (C2, None, [('commit.ts', "crossings: c.crossings, shores: c.shores }", "crossings: c.crossings, shores: [] }")]),
 '2f-band-widened': (C2, None, [('course.ts', "const inBand = (a: XY, b: XY): boolean => lines.some((l) => sideDeparture(a, b, l, limit) <= limit);", "const inBand = (a: XY, b: XY): boolean => sideDeparture(a, b, edge, limit + 1500) <= limit + 1500 || lines.some((l) => sideDeparture(a, b, l, limit) <= limit);")]),
 '2g-far-bank': (C2, None, [('water.ts', "        shores.push([entry, ...arc.vertices, end]);", "        shores.push([entry, ...waters[a.w].ring.filter((v) => !arc.vertices.some((q) => q.x === v.x && q.y === v.y)).map((v) => lat(v)), end]);")]),
 '2h-a-crossing-gives-one': (C2, None, [('water.ts', "    const pinnedInside = between.some(", "    shores.push([entry, end]);\n    const pinnedInside = between.some(")]),
 '2i-not-in-simplify': (C2, None, [('trace.ts', "      if (sideHolds(a, b, ring, limit) || banks.some((r) => sideHolds(a, b, r, limit))) continue;", "      if (sideHolds(a, b, ring, limit)) continue;")]),
 '2j-not-in-rung': (C2, None, [('rungs.ts', "  const banks = shores.map(thereAndBack);", "  const banks: XY[][] = [];")]),
 '2k-not-in-course': (C2, None, [('course.ts', "const lines = [edge, ...made.shores.map(thereAndBack)];", "const lines = [edge];")]),
 '3a-not-again': (C13, None, [('course.ts', "    const start = stops.findIndex((p) => p.kind === 'shape');\n    if (start < 0) return stops;", "    const start = -1;\n    if (start < 0) return stops;")]),
 '3b-middle-beside-gate': (C13, None, [('course.ts', "const off = Math.max(half, Math.min(GATE_SPACING * spacing, gap - GATE_BANK_CM));", "const off = half;")]),
 '3c-from-the-other-stop': (C13, None, [('course.ts', "return a.kind === 'gate' ? off : gap - off;", "return a.kind === 'gate' ? gap - off : off;")]),
 '3d-no-24m': (C13, None, [('course.ts', "Math.min(GATE_SPACING * spacing, gap - GATE_BANK_CM)", "Math.min(GATE_SPACING * spacing, gap - HALVING_MIN_CM)")]),
 '3e-once-after-loop': (C13, None, [('course.ts', LOOP, LOOP.replace("line = putAgain(line.flatMap(", "line = (line.flatMap(").replace("  }\n", "  }\n  line = putAgain(line);\n"))]),
 '3f-own-side-alone': (C13, None, [('course.ts', PUT, "        const own = bends.slice(1, -1).filter((q) => go(q.s) <= go(p.s)).length;\n        const cut0 = putGate(street, [bends[own].at, bends[own + 1].at], false);\n        const cut = cut0 === null ? null : { ...cut0, side: own };\n")]),
 '3g-next-gate-only': (C13, None, [('course.ts', PUT, "        const ix = run.indexOf(p);\n        const nextTo = run[ix - 1]?.kind === 'set' || (run[ix + 1] ?? ring[to]).kind === 'set';\n        const cut = nextTo ? putGate(street, bends.map((q) => q.at), false) : null;\n")]),
 '3h-band-asked': (C13, None, [('course.ts', PUT, PUT.replace("false", "true"))]),
 '3i-point-between-two-gates': (C13, None, [('course.ts', "if (a.kind === 'gate' && b.kind === 'gate' && stops.some((p) => p.kind !== 'gate')) {", "if (a.kind === 'gate' && b.kind === 'gate' && stops.some((p) => p.kind !== 'gate') && length < 0) {")]),
 '3j1-beyond-first-only': (C13, None, [('course.ts', "const beyond = [first, last].filter(", "const beyond = [first].filter(")]),
 '3j2-beyond-last-only': (C13, None, [('course.ts', "const beyond = [first, last].filter(", "const beyond = [last].filter(")]),
 '3k-beyond-however-short': (C13, None, [('course.ts', ".filter((j) => stretchOf(stops, j) >= 2 * GATE_BANK_CM);", ".filter((j) => stretchOf(stops, j) >= 0);")]),
 '3l-list-order': (C13, None, [('course.ts', ".sort((p, q) => p.off - q.off);", ";")]),
 '3m-keeps-its-place-along-edge': (C13, None, [('course.ts', "const s = cut === null ? p.s : a.s + cut.share * roundOf(bends[side + 1].s - a.s, length);", "const s = p.s;")]),
 '3n-entry-stays': (C13, None, [('course.ts', "    unplaced.delete(index);\n", "")]),
 '3o-entries-before-loop': (C13, None, [('course.ts', "  for (let round = 0; round < HALVING_ROUNDS; round += 1) {\n    const cut = cutSides(line);", "  const early = new Map(unplaced);\n  for (let round = 0; round < HALVING_ROUNDS; round += 1) {\n    const cut = cutSides(line);"), ('course.ts', "unplaced.get(anchor.index) : undefined;", "early.get(anchor.index) : undefined;")]),
 '3p-streets-order': (C13, None, [('course.ts', "  for (const { anchor } of slots) {\n    const why = anchor?.kind === 'gate'", "  for (const { anchor } of slots.filter((q) => q.anchor?.kind === 'gate').sort((p, q) => (p.anchor?.index ?? 0) - (q.anchor?.index ?? 0))) {\n    const why = anchor?.kind === 'gate'")]),
 '3q-first-lawful-cut': (C13, None, [('course.ts', "        if (d >= far || waters.some((w) => inside(w.ring, p) || distToRing(p, w.ring) < GATE_CLEAR_CM)) continue;\n        far = d;\n        best = { p, side, share: x.u };", "        if (best !== null || waters.some((w) => inside(w.ring, p) || distToRing(p, w.ring) < GATE_CLEAR_CM)) continue;\n        far = d;\n        best = { p, side, share: x.u };")]),
 '3q2-first-cut-in-again-alone': (C13, None, [('course.ts', "        if (d >= far || waters.some((w) => inside(w.ring, p) || distToRing(p, w.ring) < GATE_CLEAR_CM)) continue;\n        far = d;\n        best = { p, side, share: x.u };", "        if ((best !== null && !banded) || d >= far || waters.some((w) => inside(w.ring, p) || distToRing(p, w.ring) < GATE_CLEAR_CM)) continue;\n        far = d;\n        best = { p, side, share: x.u };")]),
 '3r-nearest-to-where-it-stands': (C13, None, [('course.ts', "        const p = between(line[j], line[j + 1], x.t);\n        const d = dist(p, old);", "        const p = between(line[j], line[j + 1], x.t);\n        const d = dist(p, banded ? old : gates[index]);")]),
 '3s-no-reach-in-again': (C13, None, [('course.ts', "if (best === null || far > GATE_REACH_BANDS * bandCm ||", "if (best === null || (banded && far > GATE_REACH_BANDS * bandCm) ||")]),
 '3t-old-place-gate-first-side': (C13, None, [('course.ts', "const side = cut === null ? bends.slice(1, -1).filter((q) => go(q.s) <= go(p.s)).length : cut.side;", "const side = cut === null ? 0 : cut.side;")]),
 '3v-always-from-first-shape-stop': (C13, None, [('course.ts', "    return again ? out : stops;", "    return out;")]),
 '3w-old-place-not-restored': (C13, None, [('course.ts', "      gates[index] = old;\n      unplaced.set(", "      unplaced.set(")]),
 '4a-two-places-count-twice': ([T + 'course.test.ts'], None, [('course.ts', "dist(z, p) < 100", "dist(z, p) < 0")]),
 '4b-gate-at-the-sides-end': ([T + 'course.test.ts'], None, [('course.ts', "x.u < 0.02 || x.u > 0.98", "x.u < 0 || x.u > 1")]),
 '4c-no-core-clearance': ([T + 'course.test.ts'], None, [('course.ts', "const CORE_CLEAR_CM = 200;", "const CORE_CLEAR_CM = 0;")]),
 '4d-always-empty': ([T + 'words.test.ts'], None, [('trace.ts', "why = un.detail === 'fixed' ? 'pin_lost' : 'empty';", "why = 'empty';")]),
}
# the same mutants with ONE test alone (addendum 3)
ALONE = {
 '3s-P10': ('3s-no-reach-in-again', [T + 'course.test.ts'], 'over water: a pond lies across'),
 '3t-P10': ('3t-old-place-gate-first-side', [T + 'course.test.ts'], 'over water: a pond lies across'),
 '3v-P10': ('3v-always-from-first-shape-stop', [T + 'course.test.ts'], 'over water: a pond lies across'),
 '3w-P10': ('3w-old-place-not-restored', [T + 'course.test.ts'], 'over water: a pond lies across'),
 '4a-alone': ('4a-two-places-count-twice', [T + 'course.test.ts'], 'N-109'),
 '4b-alone': ('4b-gate-at-the-sides-end', [T + 'course.test.ts'], 'P15: a gate whose street'),
 '4c-alone': ('4c-no-core-clearance', [T + 'course.test.ts'], 'N-111'),
 '4d-alone': ('4d-always-empty', [T + 'words.test.ts'], 'pin_lost'),
 '3q-AGAIN-alone': ('3q-first-lawful-cut', [T + 'repair.test.ts'], 'AGAIN: a street that doubles back'),
 '3q-HAIRPIN-alone': ('3q-first-lawful-cut', [T + 'repair.test.ts'], 'a street that doubles back has its gate at the nearer cut'),
 '3q2-AGAIN-alone': ('3q2-first-cut-in-again-alone', [T + 'repair.test.ts'], 'AGAIN: a street that doubles back'),
 '3q2-HAIRPIN-alone': ('3q2-first-cut-in-again-alone', [T + 'repair.test.ts'], 'a street that doubles back has its gate at the nearer cut'),
 '3r-AGAIN-alone': ('3r-nearest-to-where-it-stands', [T + 'repair.test.ts'], 'AGAIN: a street that doubles back'),
 '3p-ORDER-alone': ('3p-streets-order', [T + 'repair.test.ts'], 'a street that doubles back has its gate at the nearer cut'),
}
FILES = ['course.ts', 'trace.ts', 'commit.ts', 'water.ts', 'plane.ts', 'rungs.ts', 'types.ts']
def restore():
    for f in os.listdir(ORIG):
        shutil.copyfile(ORIG + '/' + f, SRC + '/' + f)
    for f in os.listdir(SRC):
        assert os.path.isfile(ORIG + '/' + f) and filecmp.cmp(ORIG + '/' + f, SRC + '/' + f, shallow=False), f
out = D + '/mut/' + mid
if os.path.exists(out + '.rc'):
    print(mid, 'done already'); sys.exit(0)
try:
    fd = os.open(out + '.lock', os.O_CREAT | os.O_EXCL | os.O_WRONLY); os.write(fd, mirror.encode()); os.close(fd)
except FileExistsError:
    print(mid, 'taken in the other mirror'); sys.exit(0)
R, Cc, Bk, Tr, La, Wo = T + 'repair.test.ts', T + 'course.test.ts', T + 'banks.test.ts', T + 'trace.test.ts', T + 'laid.test.ts', T + 'words.test.ts'
L2 = 'LINE 2|a wide river|out of the band: a river 600 m wide|passed round its end'
if mid == '0-base':
    runs, edits = [([R, Bk], None)], None
elif mid in ALONE:
    src, files, name = ALONE[mid]; edits = M[src][2]; runs = [(files, name)]
else:
    files, name, edits = M[mid]
    if mid.startswith('3'): runs = [([R], 'LINE 3')]
    elif mid.startswith('1'): runs = [([R, Cc], 'LINE 1|passed round its end|over water: a pond')]
    elif mid.startswith('2f'): runs = [([Bk, Tr, La], None), ([R, Cc], L2)]
    elif mid.startswith('2'): runs = [([Bk, Tr], None), ([R, Cc], L2)]
    elif mid.startswith('4d'): runs = [([Wo], None)]
    else: runs = [(files, name)]
restore()
try:
    if edits is None:
        for f in FILES: shutil.copyfile(BASE + '/' + f, SRC + '/' + f)
    else:
        for f, old, new in edits:
            s = open(SRC + '/' + f).read()
            if s.count(old) != 1:
                open(out + '.rc', 'w').write('EDIT-ERR %s count %d\n' % (f, s.count(old))); print(mid, 'EDIT-ERR', f, s.count(old)); sys.exit(3)
            open(SRC + '/' + f, 'w').write(s.replace(old, new))
    reds = []; passed = failed = 0; rc = 0
    for n, (files, name) in enumerate(runs):
        js = out + ('.json' if n == 0 else '.%d.json' % n)
        cmd = ['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--reporter=default', '--reporter=json', '--outputFile=' + js] + files + (['-t', name] if name else [])
        with open(out + '.log', 'a') as log:
            log.write('\n### ' + ' '.join(cmd) + '\n'); log.flush()
            rc = max(rc, subprocess.call(cmd, cwd=mirror, stdout=log, stderr=subprocess.STDOUT, env={**os.environ, 'PLAT_FUZZ_SEED': '20261225'}))
        try:
            r = json.load(open(js)); passed += r['numPassedTests']; failed += r['numFailedTests']
            for t in r['testResults']:
                fa = [a for a in t['assertionResults'] if a['status'] == 'failed']
                for a in fa:
                    reds.append(os.path.basename(t['name']) + ' > ' + a['fullName'] + ' || ' + ' '.join((a.get('failureMessages') or [''])[0].split())[:260])
                if t['status'] != 'passed' and not fa: reds.append(os.path.basename(t['name']) + ' > (the file itself) ' + str(t.get('message', ''))[:200])
        except Exception as e:
            reds.append('NO REPORT ' + str(e))
    open(out + '.reds', 'w').write('\n'.join(reds) + ('\n' if reds else ''))
    open(out + '.rc', 'w').write('%d passed %d failed %d\n' % (rc, passed, failed))
    print(mid, 'rc', rc, 'passed', passed, 'failed', failed)
finally:
    restore()
