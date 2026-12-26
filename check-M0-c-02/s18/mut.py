# mut.py check | run <slot> <of> | table : the checker's targeted mutants of M0-c-02 S18 (each one edit of the tree's source, in a mirror)
import sys, os, subprocess, json, hashlib, shutil
S = '/home/user/maps-scratch/waves/check-M0-c-02/s18/'
E = 'packages/layout/test/enceinte/'
L1 = [E + 'slant.test.ts', E + 'course.test.ts', E + 'repair.test.ts', E + 'spike.test.ts']
L23 = [E + 'spike.test.ts', E + 'repair.test.ts', E + 'course.test.ts']
W, C = 'water.ts', 'course.ts'
M = [
 # id, line, promise, file, old, new
 ('W01', 1, 'ratio 1.5 made 3', W, 'export const SLANT_RATIO = 1.5;', 'export const SLANT_RATIO = 3;'),
 ('W02', 1, 'ratio 1.5 made 1.05', W, 'export const SLANT_RATIO = 1.5;', 'export const SLANT_RATIO = 1.05;'),
 ('W03', 1, 'islands read as banks (clause 1)', W, '  let least = Infinity;\n  for (const share of WIDTH_SHARES) {', '  for (const hole of ((face as { holes?: XY[][] }).holes ?? [])) hole.forEach((c, i) => sides.push([c, hole[i + 1 === hole.length ? 0 : i + 1]]));\n  let least = Infinity;\n  for (const share of WIDTH_SHARES) {'),
 ('W04', 1, 'the width at the middle alone, not the least of three', W, 'const WIDTH_SHARES = [0.25, 0.5, 0.75] as const;', 'const WIDTH_SHARES = [0.5] as const;'),
 ('W05', 1, 'a crossing without a chord asked too', W, 'return c.chord && dist(c.entry, c.exit) > SLANT_RATIO', 'return dist(c.entry, c.exit) > SLANT_RATIO'),
 ('W06', 1, 'only the lesser turn tried', W, 'return out.sort((p, q) => p.deg - q.deg).map((o) => o.chord);', 'return out.sort((p, q) => p.deg - q.deg).map((o) => o.chord).slice(0, 1);'),
 ('W08', 1, 'the settled chord not asked again for its length', W, 'if (!clear || !chordInWater(w, entry, exit) || dist(entry, exit) > SLANT_RATIO * riverWidth(w, entry, exit)) continue;', 'if (!clear || !chordInWater(w, entry, exit)) continue;'),
 ('W10', 1, 'inside and outside swapped (8 m / 15 m)', W, 'const WALK_INNER_CM = 800;\nconst WALK_OUTER_CM = 1500;', 'const WALK_INNER_CM = 1500;\nconst WALK_OUTER_CM = 800;'),
 ('W11', 1, 'the walk on the bank itself', W, 'const WALK_INNER_CM = 800;\nconst WALK_OUTER_CM = 1500;', 'const WALK_INNER_CM = 50;\nconst WALK_OUTER_CM = 50;'),
 ('W14', 1, 'the frame not asked of the walk', W, 'const holds = (a: XY, b: XY): boolean => (!s.framed(a) || s.framed(b)) && !water.over(a, b)', 'const holds = (a: XY, b: XY): boolean => !water.over(a, b)'),
 ('W16', 1, 'the walk not asked to be dry', W, '(!s.framed(a) || s.framed(b)) && !water.over(a, b) && s.lawful(a, b)', '(!s.framed(a) || s.framed(b)) && s.lawful(a, b)'),
 ('W18', 1, 'the walk not drawn taut', W, '    return taut;\n  };', '    return out;\n  };'),
 ('W20', 1, 'no stop asked where the wall leaves the edge', W, '      if (s.stops.some((z) => dist(z, q) < STOP_CLEAR_CM)) return go;\n', ''),
 ('W21', 1, 'the place the wall leaves the edge at not found by halving', W, 'const LEAVE_HALVINGS = 12;', 'const LEAVE_HALVINGS = 0;'),
 ('C01', 1, 'the walked bank not told in shores', C, '    shores: [...g.shores, ...made.walks.map((o) => o.line)],', '    shores: g.shores,'),
 ('C02', 1, 'the standing ways not asked of the walk', C, 'lawful: (a, b) => !g.tooNear(a, b) && offCore(a, b) && !segments.some(([u, v]) => segmentsCross(a, b, u, v)),', 'lawful: (a, b) => !g.tooNear(a, b) && offCore(a, b),'),
 ('C03', 1, 'the core not asked of the walk', C, 'lawful: (a, b) => !g.tooNear(a, b) && offCore(a, b) && !segments.some(', 'lawful: (a, b) => !g.tooNear(a, b) && !segments.some('),
 ('C04', 1, 'apart not asked of the walk', C, 'lawful: (a, b) => !g.tooNear(a, b) && offCore(a, b) && !segments.some(', 'lawful: (a, b) => offCore(a, b) && !segments.some('),
 ('C05', 1, "the street's place no stop", C, 'stops: [...input.streets.map((s) => s.at), ...g.found.flatMap(', 'stops: [...g.found.flatMap('),
 ('C07', 1, 'the squared crossing slid afterwards', C, 'g.found.map((c, i) => (g.squared.has(i) ? c : slideCrossing(g, c)))', 'g.found.map((c) => slideCrossing(g, c))'),
 ('C08', 1, "'slant' not told", C, '  if (slants.length === 0) return now.course;', '  if (slants.length >= 0) return now.course;'),
 ('C09', 1, "'slant' not told where another word stands", C, '  const slants = longIn(now);', "  const slants = longIn(now).filter((i) => !now.course.held.some((h) => h.at === 'water' && h.index === i));"),
 ('C10', 1, 'one crossing a wall alone', C, '    if (next === null) stays.add(index);\n    else now = next;', '    if (next === null) stays.add(index);\n    else {\n      now = next;\n      break;\n    }'),
 ('C11', 1, 'the distance from the walked bank not kept in the course', C, '    nearWalk: nearnessOf(walks, input.bandCm, made.ring),', '    nearWalk: () => false,'),
 ('C12', 1, 'points pushed and pulled to the walked bank', C, None, None),
 ('C16', 1, 'only the middle M tried', W, 'export const TURN_ABOUT = [0.5, 0.25, 0.75] as const;', 'export const TURN_ABOUT = [0.5] as const;'),
 ('C17', 1, 'all three M always laid (the layings pin, C-0047)', C, '    if (k === 0 && f.left <= had.left && f.outward <= had.outward) break;\n', ''),
 ('C18', 1, 'the middle stands whatever it costs', C, '    if (k === 0 && f.left <= had.left && f.outward <= had.outward) break;', '    if (k === 0) break;'),
 ('C20', 1, 'a wall without a course not tried with its long crossings squared', C, '    if (long.length === 0) return { why };', '    if (long.length >= 0) return { why };'),
 ('C21', 1, "the walk's corners not taken by a cut side", C, "    if (walk.length > 0) return walk.map(({ p, s }) => ({ at: p, s, kind: 'set' }));\n", ''),
 ('D01', 2, 'LINE 2 left out', C, '  if (!plain) line = easedFrom(line, drawnIn(line));\n', ''),
 ('D02', 2, 'the whole way always', C, 'const DRAWN_SHARES = [0.25, 0.5, 0.75, 1] as const;', 'const DRAWN_SHARES = [1] as const;'),
 ('D03', 2, 'the gates not put again', C, 'const line = besideLeft(putAgain(stops.map((q, j) => (j === i ? drawn : q))));', 'const line = stops.map((q, j) => (j === i ? drawn : q));'),
 ('D04', 2, '60 degrees made 90', C, 'const SHARP_DEG = 60;', 'const SHARP_DEG = 90;'),
 ('D05', 2, 'the metre off the edge not asked', C, '(offEdge(p) > ON_EDGE_CM || Math.max(offEdge(a), offEdge(b)) < OFF_EDGE_CM)', '(Math.max(offEdge(a), offEdge(b)) < OFF_EDGE_CM)'),
 ('D06', 2, "the neighbour's 12 m not asked", C, '(offEdge(p) > ON_EDGE_CM || Math.max(offEdge(a), offEdge(b)) < OFF_EDGE_CM)', '(offEdge(p) > ON_EDGE_CM)'),
 ('D07', 2, "a crossing's neighbour drawn in", C, 'if (a === b || a === p || !isFree(a) || !isFree(b)) return null;', 'if (a === b || a === p) return null;'),
 ('D08', 2, 'a corner along a walked bank not exempt from the metre', C, 'if (![a, p, b].some((q) => g.walked.has(keyOf(q.at))) && (offEdge(p)', 'if ((offEdge(p)'),
 ('D09', 2, "'no more sides break a law' not asked of a share", C, 'unplaced.size <= was.unplaced.size && broken(line) <= had.broken && offGates', 'unplaced.size <= was.unplaced.size && offGates'),
 ('D10', 2, "'no more gates missed or far' not asked of a share", C, 'if (unplaced.size <= was.unplaced.size && broken(line) <= had.broken', 'if (broken(line) <= had.broken'),
 ('D14', 2, 'the laying not put together again without LINES 2 and 3', C, '      if (!laid.ok && laid.eased) laid = layOnce(g, crossings, unheld, at, true);\n', ''),
 ('E01', 3, 'LINE 3 left out', C, '    if (plain) return stops;\n    const was = placing();', '    if (plain || !plain) return stops;\n    const was = placing();'),
 ('E02', 3, 'not done after the gates are put again', C, '    line = easedFrom(again, besideLeft(again));', '    line = again;'),
 ('E03', 3, 'done once, not until none is lost', C, '      if (unplaced.size === left) break;\n    }\n    if (!moved) return stops;', '      break;\n    }\n    if (!moved) return stops;'),
 ('E04', 3, 'the undoing left out', C, 'if ((!touches(now) || touches(stops)) && broken(now) <= broken(stops)) return now;', 'if (moved) return now;'),
 ('E05', 3, 'undone for a touch alone', C, 'if ((!touches(now) || touches(stops)) && broken(now) <= broken(stops)) return now;', 'if (!touches(now) || touches(stops)) return now;'),
 ('E06', 3, 'undone for the laws alone', C, 'if ((!touches(now) || touches(stops)) && broken(now) <= broken(stops)) return now;', 'if (broken(now) <= broken(stops)) return now;'),
]
C12 = [('if (!g.within(out, limit) || g.barred(out) || g.nearWalk(out, out)) continue;', 'if (!g.within(out, limit) || g.barred(out)) continue;'),
       ('return !g.barred(p) && !g.nearWalk(p, p) && g.within(p, g.limit);', 'return !g.barred(p) && g.within(p, g.limit);'),
       ('if (!g.barred(p) && !g.nearWalk(p, p) && g.within(p, g.limit) && breachesAt(q) <= before[i] + 1) return;', 'if (!g.barred(p) && g.within(p, g.limit) && breachesAt(q) <= before[i] + 1) return;')]
def edits(m):
    return [(m[3], a, b) for a, b in C12] if m[0] == 'C12' else [(m[3], m[4], m[5])]
def mutated(m):
    out = {}
    for f, a, b in edits(m):
        t = out.get(f) or open(S + 'pristine/' + f).read()
        assert t.count(a) == 1, (m[0], f, t.count(a), a[:60])
        out[f] = t.replace(a, b)
    return out
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def run(slot, of):
    mir = S + f'm{slot + 1}/plat/'
    src = mir + 'packages/layout/src/enceinte/'
    for f in ('course.ts', 'water.ts', 'plane.ts'): shutil.copy(S + 'pristine/' + f, src + f)
    for i, m in enumerate(M):
        if i % of != slot or os.path.exists(S + f'mut/{m[0]}.rc'): continue
        for f, t in mutated(m).items(): open(src + f, 'w').write(t)
        files = L1 if m[1] == 1 or m[0] == 'D08' else L23
        try: r = subprocess.run(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--bail=1', '--reporter=default', '--reporter=json', f'--outputFile={S}mut/{m[0]}.json'] + files, cwd=mir, stdout=open(S + f'mut/{m[0]}.log', 'w'), stderr=subprocess.STDOUT, timeout=3000)
        except subprocess.TimeoutExpired:
            class R: returncode = 124
            r = R()
        for f in ('course.ts', 'water.ts', 'plane.ts'):
            shutil.copy(S + 'pristine/' + f, src + f)
            assert sha(src + f) == sha(S + 'pristine/' + f)
        open(S + f'mut/{m[0]}.rc', 'w').write(str(r.returncode) + '\n')
def table():
    for m in M:
        p = S + f'mut/{m[0]}'
        if not os.path.exists(p + '.rc'): print(m[0], f'L{m[1]}', 'PENDING', '|', m[2]); continue
        rc = open(p + '.rc').read().strip(); reds = []; passed = 0
        try:
            j = json.load(open(p + '.json')); passed = j['numPassedTests']
            for t in j['testResults']:
                for a in t['assertionResults']:
                    if a['status'] == 'failed': reds.append(os.path.basename(t['name']).replace('.test.ts', '') + ': ' + a['fullName'][:110])
                if t['status'] != 'passed' and not any(a['status'] == 'failed' for a in t['assertionResults']) and t.get('message'): reds.append(os.path.basename(t['name']) + ' FILE ' + t['message'][:80])
        except Exception as e: reds.append('no report: ' + str(e)[:60])
        print(m[0], f'L{m[1]}', 'RED' if rc != '0' else 'GREEN (alive)', f'rc={rc} passed={passed}', '|', m[2], '|', reds[0] if reds else '')
if sys.argv[1] == 'check':
    for m in M: mutated(m)
    print(len(M), 'mutants, every edit found once')
elif sys.argv[1] == 'run': run(int(sys.argv[2]), int(sys.argv[3]))
elif sys.argv[1] == 'table': table()
