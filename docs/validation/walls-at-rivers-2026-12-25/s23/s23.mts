import { town } from '/home/user/maps-scratch/waves/build-M0-c-04-fix-s16/probe/town.mts';
for (const a of process.argv.slice(2)) { const [fix, seed, area, walled] = a.split(':');
  (globalThis as any).J = []; const t0 = Date.now(); const t = town({ fix, seed: Number(seed), ...(area ? { area: Number(area), walled: Number(walled) } : {}), upTo: 'S5' }); const g = t.s4.get('s5.growth');
  console.log('==', a, Date.now() - t0, 'ms', JSON.stringify(t.bugs).slice(0, 300), 'stagesHa', g?.slice.site.land.stagesHa.map((x: number) => Math.round(x)));
  for (const x of g?.stages ?? []) if (x.k > 1 && x.walled) console.log('k', x.k, JSON.stringify(x.shared && { ...x.shared, land: { asked: Math.round(x.shared.land.askedCm2 / 1e8), added: Math.round(x.shared.land.addedCm2 / 1e8), held: Math.round(x.shared.land.heldCm2 / 1e8) } }), JSON.stringify(x.trace?.traced?.report?.course), 'boundaryLand', Math.round(x.boundary.landCm2 / 1e8));
  for (const j of (globalThis as any).J) console.log('  ', JSON.stringify(j));
}
