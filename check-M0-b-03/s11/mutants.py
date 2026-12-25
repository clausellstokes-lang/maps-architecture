#!/usr/bin/env python3
"""The closing checker's targeted mutants of M0-b-03 S11 (lane check/M0-b-03-close-s11).
usage: mutants.py <mirror dir> list | check | apply <id> | restore | ids
Each mutant is one or two exact replacements in ONE file of a MIRROR (never the tree); `restore` copies the tree's files back
and compares. `check` verifies every `old` occurs exactly once in the tree's file."""
import sys, shutil, filecmp
TREE = '/home/user/maps-architecture/plat/'
P = 'packages/layout/src/infill/plan/'
L, J, R, G, T = P + 'ladder.ts', P + 'judge.ts', P + 'refused.ts', P + 'groups.ts', P + 'town.ts'
FILES = [L, J, R, G, T]
M = [
 # id, file, line, the promise it aims at, [(old, new), ...]
 ('M1a', L, 1, 'NAMED: a try counted as a kernel call with the argument ON',
  [("kernelCalls: this.how.ownCount ? this.face.stand : this.face.calls", "kernelCalls: this.how.ownCount ? this.face.laid : this.face.calls")]),
 ('M1b', L, 1, 'NAMED: a draw keyed by attempt + 1',
  [("{ reroll: this.input.reroll, attempt: 0, epoch: this.input.epoch, salt: 0 }", "{ reroll: this.input.reroll, attempt: 1, epoch: this.input.epoch, salt: 0 }")]),
 ('M1c', L, 1, 'NAMED: the needle refusal charged',
  [("if (tapers !== null) return this.unnamed(on, back(tapers));", "if (tapers !== null) { this.charge('kernelCalls'); return this.unnamed(on, back(tapers)); }")]),
 ('M1d', L, 1, 'NAMED: L_ref read once for all districts in the oracle\'s setting',
  [("    lRefCm: Math.max(1, box.ok ? box.value.majorCm : 0),", "    lRefCm: ((globalThis as { __once?: number }).__once ??= Math.max(1, box.ok ? box.value.majorCm : 0)),")]),
 ('M1e', L, 1, 'a lane taken out for the floor is charged twice',
  [("      this.charge('kernelCalls');\n      return back('floor');", "      return back('floor');")]),
 ('M1f', L, 1, 'THE TRAP: portalIndex is not taken back after a refused candidate',
  [("    const counter = this.counters[item.cell];\n", "    const counter = this.counters[item.cell];\n    const gate = this.portalIndex;\n"),
   ("      this.counters[item.cell] = counter;\n      return no(why);", "      this.counters[item.cell] = counter;\n      this.portalIndex = gate;\n      return no(why);")]),
 ('M1g', L, 1, 'S9: a child whose edge cannot be read refuses the cut as kerb-unread',
  [("if (!r.ok) return 'kerb-unread';", "if (!r.ok) return 'needle';")]),
 ('M1h', L, 1, "S9: after rung (c), rung (b)'s and then rung (a)'s refused cuts tried again square",
  [("planned.unshift(b);", "planned.push(b);")]),
 ('M1k', L, 1, "the classes of the ways come in beside their widths, for step 10's continuationVerdict",
  [("this.classOf.get(line) ?? this.input.ways.get(town.lines[line].id)?.class ?? 'secondary'", "this.classOf.get(line) ?? 'secondary'")]),
 ('M1n', T, 1, 'ARRAYS THE COPY KEEPS are frozen where they are built',
  [("return { points: Object.freeze(points), closed, far: [farEnd(vs[0]), closed ? null : farEnd(vs[vs.length - 1])] };", "return { points, closed, far: [farEnd(vs[0]), closed ? null : farEnd(vs[vs.length - 1])] };")]),
 ('K4b', T, 1, 'OWED FROM S10: end state: a line must PASS (two edges), not merely end',
  [("return [...count.values()].some((n) => n >= 2) && ![...count].some(([k, n]) => n < 2 && k.startsWith('way:'));", "return [...count.values()].some((n) => n >= 1) && ![...count].some(([k, n]) => n < 2 && k.startsWith('way:'));")]),
 ('K8i', T, 1, 'OWED FROM S10: a portal stands on the line (its vertex on a run), not merely in a seam of it',
  [(".filter((q) => l.runs.some((r) => r.points.some((z) => same(z, q.at))));", ";")]),
 ('M2a', G, 2, 'NAMED: L_ref read at the group',
  [("stage.input(order[i]), parts, how, entries[i]));", "stage.input(order[i]), parts, how));")]),
 ('M2b', G, 2, 'NAMED: sharing tested by edge only (two shared vertices asked)',
  [("let g = groups.find(({ held }) => ![...vertices].some((v) => held.has(v)));", "let g = groups.find(({ held }) => [...vertices].filter((v) => held.has(v)).length < 2);")]),
 ('M2d', G, 2, 'the town hangs not on the order the districts are handed over in',
  [("const order = jobs.slice().sort((a, b) => compareLineage(a.lineage, b.lineage) || compareKeys(a.district, b.district));", "const order = jobs.slice();")]),
 ('M2e', G, 2, 'a group is planned from the state the arena is in as the group begins',
  [("planDistrict(g === 0 ? atEntry[i] : stage.read(order[i]),", "planDistrict(atEntry[i],")]),
 ('M3a', G, 3, "NAMED: the second reading dropped (the stage's end)",
  [("if (how.settled) for (const x of planned)", "if (how.settled && planned.length < 0) for (const x of planned)")]),
 ('M3b', L, 3, "NAMED: the first reading dropped (the district's net complete)",
  [("if (how.settled) this.settle();", "if (how.settled && town.lanes.length < 0) this.settle();")]),
 ('M3c', L, 3, 'its recorded edge AND SEED are those of the finished map',
  [("const seed = poleOf(part.rings) ?? s.seed;", "const seed = s.seed;")]),
 ('M4a1', J, 4, "NAMED: one sum's order swapped (the box's short side: a/l - b/l as (a - b)/l)",
  [("const width = quotient(bDj, length, 0) - quotient(bDl, length, 0);", "const width = quotient(bDj - bDl, length, 0);")]),
 ('M4a2', J, 4, "NAMED: one sum's order swapped (the circle's distance: px - (ax + dx t) as px - ax - dx t)",
  [("const ex = px - (ax + dx * t);", "const ex = px - ax - dx * t;")]),
 ('M4b', J, 4, 'NAMED: the walk with the cut on its right',
  [("if (!(orient2d(a.x, a.y, b.x, b.y, q.x, q.y) < 0)) return at;", "if (!(orient2d(a.x, a.y, b.x, b.y, q.x, q.y) > 0)) return at;")]),
 ('M4c', J, 4, 'NAMED: the first visit of a doubled vertex',
  [("if (holds < 0 && cornerHolds(ring[(i + m - 1) % m], ring[i], ring[(i + 1) % m], q)) holds = i;", "if (holds < 0) holds = i;")]),
 ('M4d', J, 4, 'the circle asks a cell about every edge that can be nearest (the reach too tight)',
  [("const reach = Math.abs(d) + 4 * step + HAIR;", "const reach = Math.abs(d) + step;")]),
 ('M4h', J, 4, "Q290's reading is OFF where the argument is off",
  [("  if (onLeft) {\n    a = landingOnLeft(outer, a, c0, chain[1]);", "  if (onLeft || m > 0) {\n    a = landingOnLeft(outer, a, c0, chain[1]);")]),
 ('M5a', L, 5, 'NAMED: the place dropped from the key',
  [("const { unit, index } = this.next(item, PLACE.children + i);", "const { unit, index } = this.next(item, PLACE.children);")]),
 ('M5b', L, 5, 'NAMED: the count mixed in',
  [("if (this.how.byTree) return { unit: item.key, index: place };", "if (this.how.byTree) return { unit: item.key, index: place + 10 * (this.counters[item.cell] += 1) };")]),
 ('M5c', L, 5, "NAMED: the portal left on the district's count",
  [("this.how.byTree ? { unit: item.key, index: PLACE.portals + e } : { unit: this.input.lineage as LineageHash, index: this.portalIndex }", "{ unit: this.input.lineage as LineageHash, index: this.portalIndex }")]),
 ('M5d', L, 5, 'NAMED: a junction given index 1',
  [("id = this.mint('junction', this.next(item, PLACE.junctions + e)).id;", "id = this.mint('junction', this.next(item, 1 + e)).id;")]),
 ('M5f', L, 5, 'a junction two lanes share belongs to the cut that made it (the later lane names it again)',
  [("        if (id === undefined) {\n          id = this.mint('junction'", "        if (id === undefined || this.how.byTree) {\n          id = this.mint('junction'")]),
 ('M6a', L, 6, "NAMED: the second part's seed dropped",
  [("this.blockFaces[turn.block] = { ...b, land: [...b.land, { kind: 'further', seed, kerb: rings[0] }] };", "this.blockFaces[turn.block] = { ...b, land: b.land };")]),
 ('M6b', L, 6, 'NAMED: the block judged a second time in the child that holds it',
  [("const free = recorded.length === 0 ? all : all.filter((x) => !recorded.some((s) => insidePart(x, s.seed)));", "const free = all;")]),
 ('M6c', L, 6, 'NAMED: the bound taken from the largest part (a quarter of it)',
  [("      if (areaOf(part[0]) < this.eLo * this.eLo) {\n        this.further.under += 1;", "      if (areaOf(part[0]) < areaOf(view.kf.rings[0]) / 4) {\n        this.further.under += 1;")]),
 ('M6d', L, 6, 'a cut may cross no part that is recorded already',
  [("if (this.recordedIn(view.rings1).some((s) => crossesPart(cand.chain, s.rings))) return no('part');", "/* mutant */")]),
 ('M6g', L, 6, 'a further part has no interior of its own: no draw, no spine',
  [("if (turn === null || view === null) return this.makeBlock(view, item, how, stop);", "if (turn === null || view === null || how !== 'empty') return this.makeBlock(view, item, how, stop);")]),
 ('M7a', R, 7, 'alleys.md: the order of the two lines turned round',
  [("return [...today.map((l) => ({ ...l, origin: box.value.centre })), ...today];", "return [...today, ...today.map((l) => ({ ...l, origin: box.value.centre }))];")]),
 ('M7b', R, 7, 'alleys.md: the inside test dropped',
  [("if (!box.ok || !insideFace([block.rings[0]], box.value.centre)) return today;", "if (!box.ok) return today;")]),
 ('M7c', R, 7, 'alleys.md: the exchange for any cause',
  [("refused.left > 0 || refused.why !== 'width' || !block.laneFallsToAlley", "refused.left > 0 || !block.laneFallsToAlley")]),
 ('M7d', R, 7, 'alleys.md: the exchange tried twice',
  [("      exchanged = true;\n", "")]),
 ('M7e', R, 7, 'alleys.md: the flag ignored',
  [("refused.why !== 'width' || !block.laneFallsToAlley) return [];", "refused.why !== 'width') return [];")]),
 ('M7f', L, 7, 'alleys.md: the record left back_lane',
  [("d = { ...deep, interior: s.as };", "d = deep;")]),
 ('M7g', L, 7, "alleys.md: the width left a lane's (the class of the exchanged spine)",
  [("{ cls: line.as === 'back_lane' ? 'lane' : 'alley', lands:", "{ cls: drawn === 'back_lane' ? 'lane' : 'alley', lands:")]),
 ('M7h', R, 7, 'alleys.md: rule 4 dropped',
  [("lands: (face, cand, halfWidthCm) => !besideWiderEnd(face, cand, halfWidthCm),", "lands: () => true,")]),
 ('M7i', R, 7, "alleys.md: rule 4 reading the landed way's width in place of W's",
  [("const reach = s.halfWidthCm + halfWidthCm;", "const reach = on + halfWidthCm;")]),
 ('M7k', L, 7, 'NAMED (the arm): one seed a half',
  [("return r.ok ? partsWithin(r.value, rings).map((x) => ({ ...x, face })) : [];", "return r.ok ? partsWithin(r.value, rings).slice(0, 1).map((x) => ({ ...x, face })) : [];")]),
]
def restore(mirror):
    ok = True
    for f in FILES:
        shutil.copyfile(TREE + f, mirror + f)
        ok = ok and filecmp.cmp(TREE + f, mirror + f, shallow=False)
    return ok
def main():
    mirror = sys.argv[1].rstrip('/') + '/'
    a = sys.argv[2:]
    if a[0] == 'ids': print(' '.join(m[0] for m in M)); return 0
    if a[0] == 'list':
        for m in M: print(f'{m[0]}\t{m[1].split("/")[-1]}\tline {m[2]}\t{m[3]}')
        return 0
    if a[0] == 'check':
        bad = 0
        for i, f, line, why, pairs in M:
            src = open(TREE + f).read()
            for old, new in pairs:
                n = src.count(old)
                if n != 1 or old == new: print(f'{i}: old occurs {n} times: {old[:60]!r}'); bad += 1
        print(f'{len(M)} mutants, {bad} bad'); return 1 if bad else 0
    if a[0] == 'restore': print('restored, mirror == tree' if restore(mirror) else 'RESTORE FAILED'); return 0
    if a[0] == 'apply':
        if not restore(mirror): return 2
        m = [x for x in M if x[0] == a[1]][0]
        src = open(mirror + m[1]).read()
        for old, new in m[4]:
            if src.count(old) != 1: print('NOAPPLY'); return 3
            src = src.replace(old, new)
        open(mirror + m[1], 'w').write(src); print(f'applied {m[0]}: {m[3]}'); return 0
sys.exit(main())
