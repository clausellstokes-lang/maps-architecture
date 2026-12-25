const [plat, ...seeds] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const C: any = await import(`${plat}/packages/layout/src/siting/course.ts`);
for (const s of seeds.map(Number)) {
  const site = L.flatFixture(s);
  const t = performance.now(); const q = L.s3Slice(site); const ms = Math.round(performance.now() - t);
  const l = q.lattice;
  const inw = q.routes.map((r: any) => ({ nodes: r.nodes.slice(0, q.gates.find((g: any) => g.ordinal === r.ordinal).routeIndex + 1) }));
  console.log(s, ms, 'gates', q.gates.length, 'work', q.report.work['route.nodes'], 'near', q.report.nearCm.join(), 'meet', q.report.meetAgain, C.meetAgain(inw), 'mid', q.routes.map((r: any) => r.middles?.length).join(), 'rungs', JSON.stringify(q.report.gateRungs.map((r: any) => r.rung)), 'relaid', q.routes.filter((r: any, i: number) => r.nodes.join() !== q.solvedRoutes[i].nodes.join()).length, l.minCostPerCm, l.long?.minCostPerCm);
}
