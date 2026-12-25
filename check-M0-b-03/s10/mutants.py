#!/usr/bin/env python3
"""The closing checker's targeted mutants of M0-b-03 S10 (lane check/M0-b-03-close-s10).
usage: mutants.py list | check | apply <id> | restore | ids
Each mutant is one exact replacement in ONE file of the MIRROR (never the tree); `restore` copies the tree's file back
and compares. `check` verifies every `old` occurs exactly once in the tree's file."""
import sys, shutil, filecmp
TREE = '/home/user/maps-architecture/plat/'
MIRROR = '/home/user/maps-scratch/waves/check-M0-b-03/s10/mirror/'
T = 'packages/layout/src/infill/plan/town.ts'
S = 'bench/test/plan-first/support.ts'
Y = 'bench/test/plan-first/spy.ts'
FILES = [T, S, Y]
WAYS = "if (r.role === 'way' && r.ordinal === 0 && (r.level === 1 || widths.has(r.entity))) ids.add(r.entity);"
JROW = "if (r.level !== 1 || r.ordinal !== 0 || (r.role === 'way' && r.entity === way)) continue;"
JRET = "return [...count.values()].some((n) => n >= 2) && ![...count].some(([k, n]) => n < 2 && k.startsWith('way:'));"
PORT = "widthCm: lane.widthCm, line: at.line };"
M = [
 # id, file, the promise it aims at, old, new
 ('K1a', T, 'NAMED: a level-0 shore kept as a street (a shore row is a line)', WAYS,
  "if ((r.role === 'way' || r.role === 'shore') && r.ordinal === 0 && (r.level === 1 || r.role === 'shore' || widths.has(r.entity))) ids.add(r.entity);"),
 ('K1b', T, 'a level-0 way without a width is a line', WAYS,
  "if (r.role === 'way' && r.ordinal === 0 && r.level <= 1) ids.add(r.entity);"),
 ('K1c', T, 'NAMED (end state): a level-0 row (a shore) makes a junction of an end', JROW,
  "if (r.level > 1 || r.ordinal !== 0 || (r.role === 'way' && r.entity === way)) continue;"),
 ('K1d', T, 'the ways of a pair are its rows of ordinal 0 (the clause dropped in waysOf)', WAYS,
  "if (r.role === 'way' && (r.level === 1 || widths.has(r.entity))) ids.add(r.entity);"),
 ('K1e', T, 'ordinal 0 at a junction end (the clause dropped in junctionAmong)', JROW,
  "if (r.level !== 1 || (r.role === 'way' && r.entity === way)) continue;"),
 ('K2a', T, "NAMED: a portal of a neighbour's lane missed (only the district's own portals read)",
  "portals: s.portals.flatMap(portalOf) }]", "portals: s.portals.filter((q) => q.by === district).flatMap(portalOf) }]"),
 ('K2b', T, 'a portal round a far corner is read on the line that ends there',
  "for (const o of end !== null ? end.lines : linesAt(town, q.vertex)) {", "for (const o of end !== null ? [] : linesAt(town, q.vertex)) {"),
 ('K2c', T, 'the portals of EVERY seam that holds the line',
  "const on = l.seams.flatMap((s) => town.seams[s].portals)", "const on = l.seams.slice(0, 1).flatMap((s) => town.seams[s].portals)"),
 ('K2d', T, 'bounding also by a portal round an end',
  "return { portals, bounding: l.seams.length > 0 || across > 0 };", "return { portals, bounding: l.seams.length > 0 };"),
 ('K2e', T, "a lane's portal is recorded under the seam's line (the plan's portals first)", PORT, "widthCm: lane.widthCm, line };"),
 ('K2f', T, "a lane's portal has the lane's width", PORT, "widthCm: lane.widthCm / 2, line: at.line };"),
 ('K2g', T, 'a ring vertex end reads the portals of the lines through it NOW (the net), a portal round a near corner',
  "for (const o of end !== null ? end.lines : linesAt(town, q.vertex)) {", "for (const o of end !== null ? end.lines : []) {"),
 ('K3a', T, "NAMED: an undo that leaves a junction's arm",
  "    else if (end.junction.given === null) end.junction.arms.pop();\n", ""),
 ('K3b', T, 'undo takes a fresh junction back',
  "if (end.fresh) town.junctions.delete(end.vertex);\n    else if (end.junction.given === null) end.junction.arms.pop();",
  "if (!end.fresh && end.junction.given === null) end.junction.arms.pop();"),
 ('K3c', T, 'undo takes the portal back', "    if (end.portal !== null) town.seams[end.portal.seam].portals.pop();\n", ""),
 ('K3d', T, 'undo takes the lengthened lines back', "  for (const w of lane.was.slice().reverse()) town.lines[w.line].runs = w.runs;\n", ""),
 ('K3e', T, 'undo restores a line lengthened twice to its first state (reverse order)',
  "for (const w of lane.was.slice().reverse()) town.lines[w.line].runs = w.runs;", "for (const w of lane.was) town.lines[w.line].runs = w.runs;"),
 ('K3f', T, "undo takes the lane's line id back", "  town.lineOf.delete(l.id);\n", ""),
 ('K3g', T, "undo takes the net's cut back", "  parts.undoCut(town.net, lane.cut);\n", ""),
 ('K4a', T, 'end state: no junction where another way ends alone', JRET, "return [...count.values()].some((n) => n >= 2);"),
 ('K4b', T, 'end state: a line must PASS (two edges), not merely end', JRET,
  "return [...count.values()].some((n) => n >= 1) && ![...count].some(([k, n]) => n < 2 && k.startsWith('way:'));"),
 ('K4c', T, 'a closed run has no junction ends', "if (r.closed) return [false, false];", "if (r.closed) return [true, true];"),
 ('K4d', T, 'the state of a far end is read from the arena',
  "return { junction: junctionAmong(star, id), lines: through };", "return { junction: false, lines: through };"),
 ('K5a', T, 'of several seams the one whose far district stands at the vertex',
  "return { seam: mine.length === 1 ? mine[0] : (mine.find((s) => farSides(town.seams[s], town.district).some((d) => beyond.includes(d))) ?? mine[0]), line };",
  "return { seam: mine[0], line };"),
 ('K5b', T, 'the planned spine is asked first',
  "for (const line of spine < 0 ? others : [spine, ...others]) {", "for (const line of spine < 0 ? others : [...others, spine]) {"),
 ('K5c', T, 'the far district at a vertex a lane made',
  "const beyond = vertex < net.readVertices ? (town.across.get(vertex) ?? []) : net.out[vertex].flatMap((h) => town.ownerOf.get(net.far[h]) ?? []);",
  "const beyond = town.across.get(vertex) ?? [];"),
 ('K5d', T, "only a seam of the district's own takes a portal",
  "const mine = town.lines[line].seams.filter((s) => town.seams[s].sides.includes(town.district));", "const mine = town.lines[line].seams;"),
 ('K6a', T, 'a closed way starts at its lowest point after a lane put a lower one in',
  "if (!r.closed || before(q, points[0]) > 0) return { ...r, points };", "if (!r.closed || before(q, points[0]) > -Infinity) return { ...r, points };"),
 ('K6b', T, "the runs stay in the arena's order (by their first two points)",
  "return out.sort((a, b) => before(a.points[0], b.points[0]) || before(a.points[1], b.points[1]));", "return out;"),
 ('K6c', T, 'two splits of one edge: the ends each stood between as it was made',
  "const t = endOf(added);", "const t = net.origin[2 * added + 1];"),
 ('K6d', T, "a lane's line runs from its lower end", "  if (before(own[0], own[own.length - 1]) > 0) own.reverse();\n", ""),
 ('K7a', T, "a new junction's arms: the planned spine, then the lane",
  "arms: spine < 0 ? [line] : [spine, line] };", "arms: [line] };"),
 ('K7b', T, "a later lane is an arm of the plan's junction", "    else if (junction.given === null) junction.arms.push(line);\n", ""),
 ('K7c', T, "the arena's junction row is left as it is",
  "else if (junction.given === null) junction.arms.push(line);", "else junction.arms.push(line);"),
 ('K8a', T, 'half-width of a read line', "lines.push({ id, halfWidthCm: (widths.get(id) ?? 0) / 2,", "lines.push({ id, halfWidthCm: (widths.get(id) ?? 0),"),
 ('K8b', T, "half-width of a lane's line", "town.lines.push({ id: lane.id, halfWidthCm: lane.widthCm / 2,", "town.lines.push({ id: lane.id, halfWidthCm: lane.widthCm,"),
 ('K8d', T, 'a line read only for a far end does not touch', "const touches = li < touching.length;", "const touches = li >= 0;"),
 ('K8e', T, "the junction rows of the outline's vertices are read",
  "    if (row !== undefined) junctions.set(n, { given: row.entity, arms: [] });\n", ""),
 ('K8f', T, 'only the seams that hold a line', "return on.size === 0 ? [] : [{", "return on.size < 0 ? [] : [{"),
 ('K8h', T, 'the far district stands at a vertex by ANY of its faces',
  "new Set(facesOf(other).flatMap((f) => faceWalk(plat, 1, f).flat())", "new Set(facesOf(other).slice(0, 1).flatMap((f) => faceWalk(plat, 1, f).flat())"),
 ('K8i', T, 'a portal stands on the line (its vertex on a run), not merely in a seam of it',
  ".filter((q) => l.runs.some((r) => r.points.some((z) => same(z, q.at))));", ";"),
 # the pin's own guard against an empty pass (P4): harness faults that must turn the town test red
 ('H1', Y, 'EMPTY PASS: the recorder sees no cut', "if (seen.now === null || lane === undefined) return ask();", "if (seen.now !== undefined) return ask();"),
 ('H2', S, 'EMPTY PASS: no batch is a district turn',
  "(spec.batch.kind === 'district' ? turn(ctx.kernel, spec, () => ctx.kernel.tx(spec, fn as never)) : ctx.kernel.tx(spec, fn as never))",
  "(spec.batch.kind === ('never' as string) ? turn(ctx.kernel, spec, () => ctx.kernel.tx(spec, fn as never)) : ctx.kernel.tx(spec, fn as never))"),
]
def restore():
    ok = True
    for f in FILES:
        shutil.copyfile(TREE + f, MIRROR + f)
        ok = ok and filecmp.cmp(TREE + f, MIRROR + f, shallow=False)
    return ok
def main():
    a = sys.argv[1:]
    if a[0] == 'ids': print(' '.join(m[0] for m in M)); return 0
    if a[0] == 'list':
        for m in M: print(f'{m[0]}\t{m[1].split("/")[-1]}\t{m[2]}')
        return 0
    if a[0] == 'check':
        bad = 0
        for i, f, why, old, new in M:
            n = open(TREE + f).read().count(old)
            if n != 1 or old == new: print(f'{i}: old occurs {n} times'); bad += 1
        print(f'{len(M)} mutants, {bad} bad'); return 1 if bad else 0
    if a[0] == 'restore': print('restored, mirror == tree' if restore() else 'RESTORE FAILED'); return 0
    if a[0] == 'apply':
        if not restore(): return 2
        m = [x for x in M if x[0] == a[1]][0]
        src = open(MIRROR + m[1]).read()
        if src.count(m[3]) != 1: print('NOAPPLY'); return 3
        open(MIRROR + m[1], 'w').write(src.replace(m[3], m[4])); print(f'applied {m[0]}: {m[2]}'); return 0
sys.exit(main())
