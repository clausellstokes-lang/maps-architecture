const plat = '/home/user/maps-scratch/waves/build-M0-c-01-s15/snap2';
const S: any = await import(`${plat}/packages/layout/test/siting/support.ts`);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
let k = 0, re0 = 0; const t0 = Date.now();
for (const [e, n] of [[.2, .05], [.3, .1], [.1, .03], [.4, .1], [.15, .1]]) for (let seed = 1; seed <= 200; seed++) {
  if (Date.now() - t0 > 210000) break;
  const mk = () => S.tilted(S.smallSite(seed, { tables: S.EVEN }), e, n);
  const free = L.s3Slice(mk()); if (!free.report.gateRungs.some((r: any) => r.rung === 'reroute')) continue; re0++;
  const picks = free.picks.map((p: any) => ({ ...p, requestedBearingCdeg: free.solvedRoutes.find((r: any) => r.ordinal === p.ordinal).bearingCdeg }));
  const s = L.s3Slice(mk(), { picks }); const re = s.report.gateRungs; if (!re.length || re.some((r: any) => r.rung !== 'reroute')) continue;
  const first = L.gateRoutes(L.plazaTree(s.lattice), picks); const max = Math.max(...first.routes.map((r: any) => r.charged));
  const o = re.map((r: any) => s.solvedRoutes.find((q: any) => q.ordinal === r.ordinal).charged - first.routes.find((q: any) => q.ordinal === r.ordinal).charged);
  if (Math.min(...o) > max) { k++; console.log(seed, e, n, 'max', max, 'reroute', o.join(), JSON.stringify(re)); if (k > 4) break; }
}
console.log(k, re0);
