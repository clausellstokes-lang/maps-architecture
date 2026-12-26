# check/M0-e-04-close-s8: the checker's own mutants. (id, file under plat/, old, new, promise, first test files)
S = 'packages/layout/src/districts/stage.ts'
G = 'packages/layout/src/districts/grow.ts'
PM = 'packages/layout/src/districts/perimeter.ts'
B = 'packages/layout/src/pipeline/base.ts'
J = 'packages/layout/src/districts/s6.json'
C = 'packages/layout/src/growth/capacity.ts'
T = 'packages/layout/test/districts/'
RIB = [T + 'ribbon.test.ts']
TOWNS = [T + 'ribbon-towns.test.ts', 'packages/layout/test/pipeline/base/run.test.ts']
ALLB = '''((): number[][] => { const seen = new Set<number>(); const out: number[][] = []; g.faces.forEach((_, i) => { if (!beyond[i] || seen.has(i)) return; const comp = [i]; seen.add(i); for (let q = 0; q < comp.length; q += 1) for (const j of g.links[comp[q]].keys()) if (beyond[j] && !seen.has(j)) { seen.add(j); comp.push(j); } out.push(comp); }); return out; })()'''
HULL = '''((): LatticePoint[] => { const pts = [...perimeter, ...loose.flat()].slice().sort((a, b) => a.x - b.x || a.y - b.y); const cr = (o: LatticePoint, a: LatticePoint, b: LatticePoint): number => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); const lo: LatticePoint[] = []; for (const q of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } const up: LatticePoint[] = []; for (const q of pts.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } return [...lo.slice(0, -1), ...up.slice(0, -1)]; })()'''
M = [
 ('M01', S, "...(input.ribbon === true ? { offsetCm: 0 } : {}), ", "", 'L1: the 50 m kept round a ribbon', RIB),
 ('M02', S, "...(input.ribbon === true ? { offsetCm: 0 } : {})", "...({ offsetCm: 0 })", 'L1: offset 0 for every town', RIB),
 ('M03', S, "for (const ring of loose) {", "for (const ring of [] as typeof loose) {", 'L1: the loose rings left out of the batch', RIB),
 ('M04', S, "...(loose.length === 0 ? {} : { alone: (i: number) => loose.some((ring) => faceInRing(g, i, ring)) }),", "", 'L1: a main road parts no loose ring (alone not told)', RIB),
 ('M04b', S, "const per = insertChain(o, perimeter, [{ role: 'district_bound', entity: hinterland }], 'mandatory', { closed: true });\n    if (!per.ok) return err(per.code, `S6: the perimeter: ${per.detail}`);\n    for (const ring of loose) {", "const per = insertChain(o, loose.length === 0 ? perimeter : " + HULL + ", [{ role: 'district_bound', entity: hinterland }], 'mandatory', { closed: true });\n    if (!per.ok) return err(per.code, `S6: the perimeter: ${per.detail}`);\n    for (const ring of [] as typeof loose) {", 'L1: the made rings read as part of the boundary (one hull)', RIB),
 ('M05', S, "if (areaCm2 >= small.openLeastCm2) continue;", "if (areaCm2 >= 0) continue;", 'L1: no part left open (scraps stay districts)', RIB),
 ('M06', S, "const outside = g.faces.filter((f, i) => open[i] || s6Takes(f, 'outside')).map((f) => f.face);", "const outside = g.faces.filter((f) => s6Takes(f, 'outside')).map((f) => f.face);", 'L1: the open parts do not take the hinterland id', RIB),
 ('M07', S, "return open[i] || s6Takes(g.faces[i], 'outside') ? hinterland : null;", "return s6Takes(g.faces[i], 'outside') ? hinterland : null;", 'L1: sideOf does not answer the hinterland for an open part', RIB),
 ('M08', S, "if (open[i] || (f.side === 'outside' && !f.water)) return;", "if (f.side === 'outside' && !f.water) return;", 'L1: the quarters tree meets across an open part', RIB),
 ('M09', B, "ribbon: last.ribbon === true, walls", "ribbon: false, walls", 'loan: baseS6Input never tells S6 of the ribbon', TOWNS),
 ('M09b', B, "...(o.ribbon ? { ribbon: true } : {}),", "", 'loan: the mark read but not handed on', TOWNS),
 ('M09c', C, "const grown: StageBoundary = ribbon ? { ...wider, ribbon } : wider;", "const grown: StageBoundary = wider;", 'L1: the mark read off a boundary whose top-up lost it', [T + 'ribbon-towns.test.ts']),
 ('M10', B, "[boundary, ...loose].some((ring) => insideRing(ring, q))", "[boundary].some((ring) => insideRing(ring, q))", 'L1: landLeftUnder passes a loose ring by', [T + 'loose-check.test.ts']),
 ('M11', PM, "if (offsetCm === 0 && !simpleCcw(b)) {", "if (offsetCm < 0 && !simpleCcw(b)) {", 'L1 (ruling 2): with no offset an unlawful ring is returned as it is', RIB),
 ('M12a', S, "for (const part of compartments(g, beyond)) {", "for (const part of beyond.flatMap((b, i) => (b ? [[i]] : []))) {", 'L1: an open part is read face by face, not by compartment', RIB),
 ('M12b', S, "for (const part of compartments(g, beyond)) {", "for (const part of " + ALLB + ") {", 'L1: the parts joined over every edge, a main road too', RIB),
 ('M13', S, "placeSeeds(g, counted, inside, law.n", "placeSeeds(g, claimable, inside, law.n", 'L2: the seeds placed over all land', RIB),
 ('M14', S, "if (counted[i]) landCm2 += f.areaCm2;", "if (claimable[i]) landCm2 += f.areaCm2;", 'L2: A read over all land', RIB),
 ('M15', G, "const solid = standing.filter((d) => !isApart(d) && !isScrap(d)).length;", "const solid = standing.filter((d) => !isScrap(d)).length;", 'L2: the strips counted in the floor stop', RIB),
 ('M16', G, "if (!small.some((d) => (!stopped || isApart(d) || isScrap(d)) && goes(d))) break;", "if (!small.some((d) => (!stopped || isScrap(d)) && goes(d))) break;", 'L2: the floor stop held for the districts outside', RIB),
 ('M17a', G, "while (opts.count !== undefined && counted().length > opts.count + 1) {", "while (opts.count !== undefined && alive().length > opts.count + 1) {", 'L2: the strips counted in the count step', RIB),
 ('M17b', G, "for (const d of counted()) {", "for (const d of alive()) {", 'L2: the count step proposes an apart district as the one that goes', RIB),
 ('M18', G, "if (isApart(t) || isAlone(t)) continue;", "if (isAlone(t)) continue;", 'L2: the count step lets an apart district take one', RIB),
 ('M19', G, "const least = meetsWall(d) ? width : (opts.apartScrapWidthCm ?? width);", "const least = width;", 'L2: the 20 m asked of a row of plots', RIB),
 ('M20', G, "const least = meetsWall(d) ? width : (opts.apartScrapWidthCm ?? width);", "const least = opts.apartScrapWidthCm ?? width;", 'L2: the 10 m given to ground at the wall line', RIB),
 ('M21', G, "return 2 * d.areaCm2 < least * d.faces.reduce((sum, i) => sum - spurCm(i), d.perimeterCm);", "return 2 * d.areaCm2 < least * d.perimeterCm;", 'L2: the lane inside a row counted in its edge', RIB),
 ('M21b', G, "if (g.halfFace.get(h ^ 1) === i) sum += edgeLength(g.plat, h);", "if (g.halfFace.get(h ^ 1) === i) sum += edgeLength(g.plat, h) / 2;", 'L2: the lane taken out once, not once for each side', RIB),
 ('M22', S, "limit: wardLimit(law.n, cells) });\n    const dropped", "limit: wardLimit(countLaw(g.faces.reduce((s, f, i) => s + (claimable[i] ? f.areaCm2 : 0), 0) / HA_CM2, cells).n, cells) });\n    const dropped", 'L2: the wards limit taken from the whole land', RIB),
 ('M23', S, "input.walls?.at(-1)?.line", "input.walls?.at(0)?.line", 'L2: the predicate read against the first wall', RIB),
 ('M24a', S, "const lastWall = input.ribbon === true ? input.walls?.at(-1)?.line : undefined;", "const lastWall = input.walls?.at(-1)?.line;", 'L2: apart given to a town whose last stage is no ribbon', RIB),
 ('M24b', S, "const lastWall = input.ribbon === true ? input.walls?.at(-1)?.line : undefined;", "const lastWall = input.ribbon === true ? (input.walls?.at(-1)?.line ?? input.stageBoundaries?.[0]) : undefined;", 'L2: apart given to a ribbon town without a wall line', RIB),
 ('M25a', S, "input.features.filter((f) => !standsOutside(f, lastWall));", "input.features;", 'L2: a feature outside the wall seeds a ward across it', RIB),
 ('M25b', S, "const dropped = lastWall === undefined ? placed.dropped : input.features.filter((f) => !inside.includes(f) || placed.dropped.includes(f.id)).map((f) => f.id);", "const dropped = placed.dropped;", 'L2: the feature outside not named in seedsDropped', RIB),
 ('M26', S, "apart: alive.filter((d) => beyond[d.seed.face]).map((d) => d.seed.order).sort((a, b) => a - b),", "apart: [],", 'L2: S6Report.apart empty', RIB),
 ('M27', G, "const street = isAlone(d) ? undefined : holeless(", "const street = holeless(", 'L1: the floor merge crosses a main road in a loose ring', RIB),
 ('M27b', G, "if (!plain(d) || isAlone(d)) continue;", "if (!plain(d)) continue;", 'L1: the count step moves a loose ring district', RIB),
 ('M29', S, "        open[i] = true;\n        claimable[i] = false;", "        open[i] = true;", 'L1: an open part stays claimable', RIB),
 ('M30', S, "ringDist2(wall, a.at) > SIDE_DECISIVE_CM * SIDE_DECISIVE_CM;", "ringDist2(wall, a.at) >= 0;", 'L2: a feature on the wall line is read outside', RIB),
 ('M34', G, "const meetsWall = (d: Grown): boolean => d.faces.some((i) => (g.ringBarriers[i] & BARRIER.WALL_LINE) !== 0);", "const meetsWall = (d: Grown): boolean => d.faces.some((i) => (g.ringBarriers[i] & BARRIER.WALL) !== 0);", 'L2: the strip setback read as the wall line', RIB),
 ('M35a', J, '"leastM2": {"value": 1000,', '"leastM2": {"value": 1250,', 'L1: the least part 1 250 m2', RIB),
 ('M35b', J, '"leastM2": {"value": 1000,', '"leastM2": {"value": 850,', 'L1: the least part 850 m2', RIB),
 ('M35c', J, '"apartWidthM": {"value": 10,', '"apartWidthM": {"value": 20,', 'L2: the apart width 20 m in the cell', RIB),
 ('M39', PM, "if (opts.frame !== undefined && !within(ring, opts.frame)) {", "if (offsetCm > 0 && opts.frame !== undefined && !within(ring, opts.frame)) {", 'L1: with no offset the ring is not clipped to the frame', RIB + [T + 'perimeter.test.ts']),
 ('M41', S, "const dropped = lastWall === undefined ? placed.dropped : input.features.filter((f) => !inside.includes(f) || placed.dropped.includes(f.id)).map((f) => f.id);", "const dropped = lastWall === undefined ? placed.dropped : [...input.features.filter((f) => !inside.includes(f)).map((f) => f.id), ...placed.dropped];", 'L2: the dropped named out of the features order', RIB + TOWNS),
 ('M44', S, "placeSeeds(g, counted, inside, law.n, cells.rate, law.bandHa[0] * HA_CM2,", "placeSeeds(g, counted, inside, law.n, cells.rate, countLaw(g.faces.reduce((s, f, i) => s + (claimable[i] ? f.areaCm2 : 0), 0) / HA_CM2, cells).bandHa[0] * HA_CM2,", 'L2: the floor of a seeded compartment from the whole land', RIB),
]
