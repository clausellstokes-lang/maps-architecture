const plat = '/home/user/maps-scratch/waves/build-M0-c-01-s15/snap2';
const S: any = await import(`${plat}/packages/layout/test/siting/support.ts`);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const SITE = S.smallSite(11); const P0 = L.s3Slice(SITE); const l = P0.lattice; const tree = L.plazaTree(l);
for (const y of [0, 5000, 10000, 15000, 20000]) for (const x of [29000, 36000, 45000]) for (const b of [25500, 27000, 28500]) { const e = l.points.map((_: any, i: number) => i).sort((a: number, c: number) => Math.hypot(l.points[a].x - x, l.points[a].y - y) - Math.hypot(l.points[c].x - x, l.points[c].y - y))[0]; const picks = [{ ordinal: 0, node: e, at: l.points[e], ranked: [e], forced: false, requestedBearingCdeg: b }]; const f = L.gateRoutes(tree, picks).routes[0]; const s = L.s3Slice(SITE, { requestedN: 1, picks }); console.log(x, y, b, f.charged, s.solvedRoutes[0].charged - f.charged, s.report.gateRungs.length); }
