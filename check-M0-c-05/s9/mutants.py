#!/usr/bin/env python3
"""check/M0-c-05-close-s9: the checker's own mutants. `mutants.py apply <id> <plat mirror>` / `restore <id> <plat mirror>` / `list`.
Each mutant: one file, an exact text that occurs exactly once, its replacement; the mirror's file is restored from mirror T."""
import sys, shutil
T = '/home/user/maps-scratch/waves/check-M0-c-05/s9/T/plat/'
PR = 'packages/layout/src/growth/proposals.ts'
LE = 'packages/layout/src/growth/legality.ts'
PN = 'packages/layout/src/growth/prune.ts'
TS = 'packages/testkit/test/layout/growth-s5cd/support.ts'
CT = 'packages/layout/test/growth/s5cd/city.test.ts'
ME = 'bench/src/fusion/measure.ts'
# id: (line of the brief, promise, file, old, new, tests)
A = 'ends edge legality trim prune'  # the hand tests of the three files and trim/prune (no town)
M = {
 # ---- LINE 1 ----
 'L1-01': ('the vertex asked at the recorded point', PR, "const at = line.points[line.points.length - 1];", "const at = P.at;", A),
 'L1-02': ('the own crossing not looked for', PR, "const crossing = own.find((j) => j.kind === 'X');", "const crossing = own.find((j) => j.kind === 'X' && j.arms.length > 9);", A),
 'L1-03': ('any junction of its own taken for it', PR, "const crossing = own.find((j) => j.kind === 'X');", "const crossing = own.find((j) => j.kind !== 'end');", A),
 'L1-04': ('the way that stands there not looked for', PR, "?? waysAt(kernel, key, v).filter((w) => !joined.includes(w)).sort(compareKeys).at(0);", "?? ([] as Id[]).at(0);", A),
 'L1-05': ('the ways its own junctions join not left out', PR, "const joined = [st.way.id, ...own.flatMap((j) => j.arms)];", "const joined = [st.way.id];", A),
 'L1-06': ('the first way not taken by id (deadEnd)', PR, "?? waysAt(kernel, key, v).filter((w) => !joined.includes(w)).sort(compareKeys).at(0);", "?? waysAt(kernel, key, v).filter((w) => !joined.includes(w)).sort(compareKeys).at(-1);", A),
 'L1-07': ('the T of its own written as an end', PR, "met === undefined ? [st.way.id] : [met, st.way.id], met === undefined ? 'end' : 'T');", "met === undefined ? [st.way.id] : [met, st.way.id], 'end');", A),
 'L1-08': ('the T of its own not offered to the snap', PR, "if (kind !== 'end') junctionPts.push({ id, at });", "if (kind !== 'end' && arms.length !== 2) junctionPts.push({ id, at });", A),
 'L1-09': ('ends and meets not written (deadEnd)', PR, "          if (met !== undefined) {\n            st.ends = 'T';\n            st.meets = met;\n          }\n", "", A),
 'L1-10': ('a crossing with a stop left an X at the close', PR, "    for (const j of falseCrossings(kernel, key, rec.junctions)) j.kind = 'T';\n", "", A),
 'L1-11': ('... and after the trim', PN, "        for (const j of falseCrossings(kernel, key, rec.junctions)) setJunction({ ...j, kind: 'T' });\n", "", A),
 'L1-12': ('a T only where neither way runs through', PR, "return j.arms.some((a) => ways.indexOf(a) === ways.lastIndexOf(a));", "return j.arms.every((a) => ways.indexOf(a) === ways.lastIndexOf(a));", A),
 'L1-13': ('every crossing made a T', PR, "return j.arms.some((a) => ways.indexOf(a) === ways.lastIndexOf(a));", "return ways.length > 0;", A),
 'L1-14': ('the crossing on the last point left out again', PR, "if (i > 0 && (i < last || v.ends === null)) knotOf.set", "if (i > 0 && i < last) knotOf.set", A),
 'L1-15': ('an X beside a snap', PR, "if (i > 0 && (i < last || v.ends === null)) knotOf.set", "if (i > 0 && (i < last || v.ends === null || v.ends === 'snap')) knotOf.set", A),
 'L1-16': ('the bare end laid with the chain where the segments run out', PR, "if (v.ends !== null && v.ends !== 'snap') {", "if ((v.ends !== null || P.remainingSegments <= 1) && v.ends !== 'snap') {", A),
 'L1-17': ('the refused mark not counted', PR, "      rec.intermediates['W_END_UNMARKED'] = (rec.intermediates['W_END_UNMARKED'] ?? 0) + 1;\n", "", A),
 'L1-18': ('the ends not read again', PN, "      joinEnds(kernel, key, rec, setJunction);\n", "", A),
 'L1-19': ('the junctions there not asked (joinEnds)', PR, "const joined = rec.junctions.filter((x) => rows.includes(x.id) && x.arms.includes(st.way.id)).flatMap((x) => x.arms);", "const joined: Id[] = [];", A),
 'L1-20': ('the way there not the first by id (joinEnds)', PR, "const met = waysAt(kernel, key, at.vertices[0]).filter((w) => !joined.includes(w)).sort(compareKeys).at(0);", "const met = waysAt(kernel, key, at.vertices[0]).filter((w) => !joined.includes(w)).sort(compareKeys).at(-1);", A),
 'L1-21': ('ends and meets not written there (joinEnds)', PR, "    st.ends = 'T';\n    st.meets = met;\n  }\n}", "  }\n}", A),
 'L1-22': ('a street without a line kept where another has ended on it', PN, "if (meets.length > 0 && len > 0) continue;", "if (meets.length > 0) continue;", A),
 'L1-23': ('the junctions that name it left as they are', PN, "          for (const j of meets) setJunction({ ...j, arms: j.arms.map((a) => (a === st.way.id ? st.parent : a)).sort(compareKeys) });\n", "", A),
 'L1-24': ("the other's meets left", PN, "          for (const x of rec.streets) if (x.meets === st.way.id) x.meets = st.parent;\n", "", A),
 'L1-25': ('a street that others meet pruned for its length', PN, "          if (meets.length > 0 && len > 0) continue;\n", "", A),
 'L1-26': ("the line read in the arena's order", PR, "  if (vertices[0] !== origin) for (const list of [points, halfEdges, vertices]) list.reverse();\n", "", A),
 'L1-27': ('the line read from its other end', PR, "  if (vertices[0] !== origin) for (const list of [points, halfEdges, vertices]) list.reverse();\n  return vertices[0] === origin ? { points, halfEdges, vertices } : null;", "  if (vertices[0] === origin) for (const list of [points, halfEdges, vertices]) list.reverse();\n  return { points, halfEdges, vertices };", A),
 # ---- LINE 2 ----
 'L2-01': ("what is met in the step's first centimetre left out of the hits", LE, "    if (t !== null) hits.push({ t, i });", "    if (t !== null && t * Math.sqrt(seg.x * seg.x + seg.y * seg.y) >= 1) hits.push({ t, i });", A + ' towns'),
 'L2-02': ('the centimetre forgiven for every kind', LE, "return f.kind === 'way' && footOn(c.at, f.a, f.b).d2 < 1;", "return footOn(c.at, f.a, f.b).d2 < 1;", A + ' towns'),
 'L2-03': ('a way met at its start', LE, "return f.kind === 'way' && footOn(c.at, f.a, f.b).d2 < 1;", "return f.kind === 'way' && footOn(c.at, f.a, f.b).d2 < 0;", A),
 'L2-04': ('the end as laid not read', LE, "?? (f.kind === 'way' ? null : crossParams(c.at, lat(to), f.a, f.b));", "?? null;", A),
 'L2-05': ("a touch of the laid path read at the step's end", LE, "  const x = crossParams(c.at, to, f.a, f.b) ?? (f.kind === 'way' ? null : crossParams(c.at, lat(to), f.a, f.b));\n  return x === null ? null : x.t;", "  const x = crossParams(c.at, to, f.a, f.b);\n  if (x !== null) return x.t;\n  return f.kind === 'way' || crossParams(c.at, lat(to), f.a, f.b) === null ? null : 1;", A),
 'L2-06': ("the path to a square foot asked of nothing", LE, "if (sq !== null && !blocked(ctx.index, c, sq.at, sq.i)) {", "if (sq !== null) {", A),
 'L2-07': ("the path to a near miss asked of nothing", LE, " && !blocked(ctx.index, c, bestAt, best)) {", ") {", A),
 'L2-08': ('the bay not seen', LE, "n < 8 && e.length > 1 && e[0] < 1 - 1e-9;", "n < 0 && e.length > 1 && e[0] < 1 - 1e-9;", A),
 'L2-09': ('the step ended on the second meeting', LE, "const t = (e[0] + e[1]) / 2;", "const t = e[1];", A),
 'L2-10': ("a second meeting at the step's own end left alone", LE, "n < 8 && e.length > 1 && e[0] < 1 - 1e-9;", "n < 8 && e.length > 1 && e[1] < 1 - 1e-9;", A),
 'L2-11': ("the bay's middle not asked again", LE, "n < 8 && e.length > 1 && e[0] < 1 - 1e-9;", "n < 1 && e.length > 1 && e[0] < 1 - 1e-9;", A),
 'L2-12': ('a side run along not read as an exit', LE, "    else if (segmentsMeet(at, laid, f.a, f.b)) out.push(Math.min(footOn(f.a, at, laid).t, footOn(f.b, at, laid).t));\n", "", A),
 'L2-13': ('the exit the first meeting, as S8 has it', PN, "if (best === null || lengthOf([left, m.at]) < lengthOf([left, best.at])) best = m;", "if (best === null) best = m;", A),
 'L2-14': ('a first point beyond the edge not counted', PN, "let best: { at: XY; seg: number } | null = inside(line[0]) ? null : { at: line[0], seg: 0 };", "let best: { at: XY; seg: number } | null = null;", A),
 'L2-15': ('a last point inside not asked for', PN, "  if (inside(line[line.length - 1])) return null;\n", "", A),
 'L2-16': ('a crossing beyond the cut left to go with the tail', PN, "          for (let i = first.seg + 1; i < pts.length - 1; i += 1) if (rowsOn(p, 'vertex', vertices[i]).some((r) => junctionOf(rowKey(p, r).entity)?.arms.includes(st.way.id) === true)) met = i;\n", "", A),
 'L2-17': ('the end laid back inside left provisional', PN, "          if (first === null) {\n            settle(st);\n            continue;\n          }", "          if (first === null) continue;", A),
 'L2-18': ("settle without the way's own flag", PN, "    st.way.provisional = false;\n    st.provisional = false;\n    st.ends = 'dead';\n    st.meets = null;\n  };", "    st.provisional = false;\n    st.ends = 'dead';\n    st.meets = null;\n  };", A),
 'L2-19': ('the exit read from the whole line asked for', PN, "const last = asked.slice(-2);", "const last = asked.slice();", A),
 # ---- LINE 3 ----
 'L3-01': ('a run never turned in fromOrigin', TS, "return z.x === o.x && z.y === o.y ? run.slice().reverse() : run;", "return run;", 'bar1'),
 'L3-02': ("the record's first point in metricDoc again", TS, "const line = grown !== undefined && opts.arenaOrder !== true ? fromOrigin(r.k, grown, run.points) : run.points;", "const o0 = streets.find((s) => s.way.id === l.way)?.points[0];\n      const z0 = run.points[run.points.length - 1];\n      const line = o0 !== undefined && opts.arenaOrder !== true && z0.x === o0.x && z0.y === o0.y ? run.points.slice().reverse() : run.points;", 'bar1'),
 'L3-03': ("the record's point in city.test.ts", CT, "const o = originOf(g.k, s.way);", "const o = s.points[0];", 'city'),
 'L3-04': ("the record's point in metricDocOf", ME, "const origin = new Map(streets.map((s) => [s.way.id, originOf(d, s.way)]));", "const origin = new Map(streets.map((s) => [s.way.id, s.points[0]]));", 'derive'),
 # ---- LINE 5 ----
 'L5-01': ('the farthest such vertex taken (findLastIndex)', PN, "let met = pts.findIndex((q, i) => i > first.seg", "let met = pts.findLastIndex((q, i) => i > first.seg", 'trim rim31'),
 'L5-02': ('the class not asked by the prune', PN, "          if (st.way.class !== 'secondary' && len > 0) continue;\n", "", 'trim rim31'),
}
def main():
    cmd = sys.argv[1]
    if cmd == 'list':
        for k, v in M.items(): print(k, v[4], v[0], sep='\t')
        return
    mid, mirror = sys.argv[2], sys.argv[3].rstrip('/') + '/'
    assert mirror.startswith('/home/user/maps-scratch/waves/check-M0-c-05/s9/M'), mirror
    what, f, old, new, tests = M[mid]
    if cmd == 'restore':
        shutil.copyfile(T + f, mirror + f); return
    src = open(T + f, encoding='utf8').read()
    n = src.count(old)
    if n != 1: sys.exit(f'{mid}: the text occurs {n} times in {f}')
    open(mirror + f, 'w', encoding='utf8').write(src.replace(old, new))
main()
