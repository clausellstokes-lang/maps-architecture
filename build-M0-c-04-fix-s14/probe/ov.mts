for (const R of ['/home/user/maps-architecture/plat', '/home/user/maps-scratch/waves/build-M0-c-04-fix-s14/base/plat']) {
const F: any = await import(`${R}/packages/layout/test/growth/s5ab/sitefix.ts`); const L: any = await import(`${R}/packages/layout/src/index.ts`);
const cross = (bp: any) => ({ ...bp, rings: { ...bp.rings, riverLimitM: 1000 } });
const T16 = { ...L.RIVER_BLUEPRINT, rings: { walls: 2, growth: 1.6 } };
for (const [n, bp, seed] of [['t12', F.testSized(F.RELIEF_60), 12], ['t12x', cross(F.testSized(F.RELIEF_60)), 12], ['r16', T16, 16], ['r16x', cross(T16), 16]] as any) { const g = F.deriveToS5(bp, seed, 'default'); L.mainRoadsStep(g, 2, L.mainRoadStream(g.slice)); const t = L.traceStep(g, 2); const s = g.stages[1]; console.log(n, JSON.stringify(g.slice.report.river?.rivers), 'later', g.slice.bankLater !== null, 'n', s.count.n, 'mains', s.gates.filter((q: any) => q.kind === 'main').length, 'water', s.trace?.waterGates.length, s.unserved, t.ok); } }
