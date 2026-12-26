const R = '/home/user/maps-architecture/plat/packages/layout/'; const L: any = await import(R + 'src/index.ts'); const S: any = await import(R + 'test/backbone/support.ts'); const { P } = S;
const U = [P(46_000, 20_000), P(36_000, 20_000), P(36_000, 4000), P(44_000, 4000), P(44_000, -4000), P(36_000, -4000), P(36_000, -20_000), P(46_000, -20_000)];
const POND = [P(40_000, 24_000), P(44_000, 24_000), P(44_000, 28_000), P(40_000, 28_000)];
const SITE = { id: 'bridge:0', a: P(44_000, 0), b: P(46_000, 0) }; const FAR = { id: 'bridge:1', a: P(40_000, 26_000), b: P(44_000, 26_000) };
for (const ha of [30, 26, 24, 22, 20, 18]) { const site = S.smallSite(2, { faces: [U, POND], decks: [SITE, FAR] }, S.waysWith('through', 'minRadiusM', 100_000, S.LEVEL)); site.land.stagesHa[0] = ha;
 try { const run = S.runSite(site, { prepare: (k: any) => { const a = S.handBuildRiver(k, U, [SITE], 'river:1'); const b = S.handBuildRiver(k, POND, [FAR], 'river:2'); return { bodies: [...a.bodies, ...b.bodies], bridges: [...a.bridges, ...b.bridges] }; }, slice: { requestedBearingsCdeg: [9000] } });
 console.log(ha, JSON.stringify(run.slice.site.land.stagesHa), JSON.stringify(run.slice.report.river.rivers), JSON.stringify(run.s4.report.rungs), run.slice.gates.map((g: any) => [g.at.x, g.at.y])); } catch (e) { console.log(ha, String(e)); } }
