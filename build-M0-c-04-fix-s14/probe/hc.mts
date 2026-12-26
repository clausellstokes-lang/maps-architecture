const R = '/home/user/maps-architecture/plat/packages/layout/test/growth/s5ab/sitefix.ts';
const F: any = await import(R);
for (const seed of [11, 44]) for (const lim of [undefined, 1000]) { const bp = lim ? { ...F.RELIEF_60, rings: { ...F.RELIEF_60.rings, riverLimitM: lim } } : F.RELIEF_60; const d = F.deriveThroughS5(bp, seed, 'default'); const g = d.growth; console.log(seed, lim, d.bugs, g?.slice.report.river?.rivers[0], g?.slice.site.land.riverLimitM, g?.slice.bankLater?.between, JSON.stringify(g?.stages[1].trace?.traced.report.course).slice(0, 300)); }
