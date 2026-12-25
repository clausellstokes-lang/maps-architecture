const [plat, sd] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const q = L.s3Slice(L.flatFixture(Number(sd), { rings: 'drawn' })); const l = q.lattice;
const b = (p: any) => Math.round((Math.atan2(p.x, p.y) * 180 / Math.PI + 360) % 360); const r = (p: any) => Math.round(Math.hypot(p.x, p.y) / 100);
for (const p of q.picks) { const g = q.gates.find((x: any) => x.ordinal === p.ordinal); const t = q.routes.find((x: any) => x.ordinal === p.ordinal), u = q.solvedRoutes.find((x: any) => x.ordinal === p.ordinal); console.log(p.ordinal, 'pick', b(p.at), r(p.at), 'gate', b(g.at), r(g.at), 'bear', Math.round(g.bearingCdeg / 100), 'attach', t.attachIndex, 'way', t.nodes.filter((_: any, i: number) => i % 8 === 0).map((v: number) => b(l.points[v]) + '@' + r(l.points[v])).join(' ')); }
console.log(JSON.stringify(q.report.gateRungs));
