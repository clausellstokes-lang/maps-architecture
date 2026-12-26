const [PLAT, fam, sd, idx] = process.argv.slice(2);
const L = await import(`${PLAT}/packages/layout/src/index.ts`);
const F = await import(`${PLAT}/packages/layout/test/growth/s5ab/sitefix.ts`);
const S = await import(`${PLAT}/packages/layout/test/growth/s5ab/support.ts`);
const bp: any = { flat: L.FLAT_BLUEPRINT, river: L.RIVER_BLUEPRINT, 'relief-60': F.RELIEF_60, 'relief-3000': F.RELIEF_3000 }[fam];
const { growth: g } = F.deriveThroughS5({ ...bp, rings: 'drawn' }, Number(sd), 'default');
const last = g.stages.at(-1); const wall = g.stages.filter((s: any) => s.wall !== null).at(-1).wall;
last.roads.forEach((r: any, i: number) => {
  const d = r.points.map((p: any) => Math.round(S.ringDist(p, wall) / 100));
  const len = r.points.slice(1).reduce((s: number, p: any, j: number) => s + Math.hypot(p.x - r.points[j].x, p.y - r.points[j].y), 0) / 100;
  const st = Math.hypot(r.points[0].x - r.points.at(-1).x, r.points[0].y - r.points.at(-1).y) / 100;
  console.log(i, 'forked', r.forked, 'outside', r.pick.outside, 'len', Math.round(len), 'straight', Math.round(st), 'from', r.from.way, 'd0', d[0], 'min', Math.min(...d), 'at', d.indexOf(Math.min(...d)), '/', d.length, JSON.stringify(r.points[0]), i === Number(idx) ? JSON.stringify(d) : '');
});
