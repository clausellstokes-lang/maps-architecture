const plat = '/home/user/maps-scratch/waves/build-M0-c-01-s15/snap2';
const S: any = await import(`${plat}/packages/layout/test/siting/support.ts`);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
for (const [seed, e, n] of [[11, .2, .05], [13, .2, .05], [16, .2, .05], [17, .2, .05], [9, .3, .1], [6, .3, .1], [10, .3, .1], [19, .3, .1], [22, .25, .1], [2, .2, .05]]) {
  const mk = () => S.tilted(L.flatFixture(seed, { tables: S.EVEN }), e, n);
  const free = L.s3Slice(mk()); const picks = free.picks.map((p: any) => ({ ...p, requestedBearingCdeg: free.solvedRoutes.find((r: any) => r.ordinal === p.ordinal).bearingCdeg }));
  const tree = L.plazaTree(free.lattice); const ch = new Map(L.gateRoutes(tree, picks).routes.map((r: any) => [r.ordinal, r.charged]));
  const cheap = picks.filter((p: any) => (ch.get(p.ordinal) as number) < 4000); if (cheap.length < 1) continue;
  const s = L.s3Slice(mk(), { picks: cheap }); const re = s.report.gateRungs.filter((r: any) => r.rung === 'reroute');
  console.log(seed, e, [...ch].join(' '), 'cheap', cheap.map((p: any) => p.ordinal).join(), 'rungs', re.map((r: any) => { const t = s.solvedRoutes.find((q: any) => q.ordinal === r.ordinal); return `${r.ordinal}:${t.charged - (ch.get(r.ordinal) as number)}`; }).join(' '), s.report.gateRungs.length);
}
