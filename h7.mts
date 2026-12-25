const plat = '/home/user/maps-scratch/waves/build-M0-c-01-s15/snap2';
const S: any = await import(`${plat}/packages/layout/test/siting/support.ts`);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const R: any = await import(`${plat}/packages/layout/src/siting/routes.ts`);
for (const [e, n] of [[.2, .05], [.15, .02], [.25, .1], [.3, .1], [.08, .03]]) for (let seed = 1; seed <= 25; seed++) {
  const free = L.s3Slice(S.tilted(L.flatFixture(seed, { tables: S.EVEN }), e, n)); if (!free.report.gateRungs.some((r: any) => r.rung === 'reroute')) continue;
  const picks = free.picks.map((p: any) => ({ ...p, requestedBearingCdeg: free.solvedRoutes.find((r: any) => r.ordinal === p.ordinal).bearingCdeg }));
  const s = L.s3Slice(S.tilted(L.flatFixture(seed, { tables: S.EVEN }), e, n), { picks }); const re = s.report.gateRungs; if (!re.length || re.some((r: any) => r.rung !== 'reroute')) continue;
  const first = L.gateRoutes(L.plazaTree(s.lattice), picks); const max = Math.max(...first.routes.map((r: any) => r.charged)); const o = re.map((r: any) => { const t = s.solvedRoutes.find((q: any) => q.ordinal === r.ordinal); return t.charged - first.routes.find((q: any) => q.ordinal === r.ordinal).charged; });
  console.log(seed, e, n, 'first max', max, 'reroute', o.join(), re.map((r: any) => `${r.ordinal}:${r.from}>${r.to}`).join(' '), o.some((x: number) => x > max + 50) ? '<<<' : '');
}
