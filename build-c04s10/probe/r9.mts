const [root] = process.argv.slice(2);
const F = await import(`${root}/packages/layout/test/growth/s5ab/sitefix.ts`);
const S = await import(`${root}/packages/layout/test/growth/s5ab/support.ts`);
const L = await import(`${root}/packages/layout/src/index.ts`);
const state = F.deriveToS5(L.RIVER_BLUEPRINT, 9, 'default'); const st = L.mainRoadStream(state.slice);
for (const k of [2, 3]) { L.mainRoadsStep(state, k, st); L.traceStep(state, k); }
const wall = state.stages[1].wall, edge = state.stages[2].boundary.set.outline, faces = state.slice.lattice.costs.water.faces;
const e = S.roleEdges(state.kernel.plat(state.key), 'way'); const before = new Set(state.stages[2].roads.map((r: any) => r.way.id));
const roads = state.ways.filter((w: any) => !before.has(w.id)).flatMap((w: any) => e.get(w.id) ?? []);
const rows = edge.map((p: any) => ({ out: F.insideOf(wall, p) ? 0 : S.ringDist(p, wall), bank: Math.min(...faces.map((f: any) => S.ringDist(p, f))), road: Math.min(...roads.map(([a, b]: any) => S.segDist(p, a, b))) }));
const far = rows.filter((r: any) => r.out > 20000);
console.log(edge.length, far.length, 'max out', Math.max(...rows.map((r: any) => r.out)) / 100, 'max road among far', Math.max(...far.map((r: any) => r.road)) / 100, 'bank<60 & far max road', Math.max(...far.filter((r: any) => r.bank < 6000).map((r: any) => r.road)) / 100, 'n', far.filter((r: any) => r.bank < 6000).length);
