const plat = '/home/user/maps-scratch/waves/build-M0-c-01-s15/snap2';
const S: any = await import(`${plat}/packages/layout/test/siting/support.ts`);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const least = (g: any[]) => Math.round(Math.min(Infinity, ...g.flatMap((a, i) => g.slice(0, i).map((b) => Math.hypot(a.at.x - b.at.x, a.at.y - b.at.y)))));
for (let seed = 1; seed <= 20; seed++) { const { slice } = S.derived(L.RIVER_BLUEPRINT, seed); const site = slice.site; const a = L.s3Slice({ ...site, tables: S.tablesWith({ 'walls/gateLaw/apartM': 0 }, site.tables) }); const b = L.s3Slice(site); const d = S.digestOf(a) === S.digestOf(b); console.log(seed, d, least(a.gates), least(b.gates), a.gates.length, b.gates.length, JSON.stringify(a.report.gateRungs), JSON.stringify(b.report.gateRungs), a.n); }
