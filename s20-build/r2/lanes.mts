const [PLAT, ...seeds] = process.argv.slice(2);
const T = await import(`${PLAT}/packages/layout/test/growth/s5ab/towns.ts`);
const F = await import(`${PLAT}/packages/layout/test/growth/s5ab/sitefix.ts`);
const S = await import(`${PLAT}/packages/layout/test/growth/s5ab/support.ts`);
const W = await import(`${PLAT}/packages/layout/src/growth/wallside.ts`);
for (const sd of seeds) {
  const state = T.throughS5({ ...F.RELIEF_60, rings: 'drawn' }, Number(sd), {});
  const b = T.lastEdge(state), wall = T.lastWall(state), out = T.shared(state);
  console.log('relief-60', sd, 'roads', JSON.stringify(out.roads.map((r: any) => [r.place, +r.weight.toFixed(3)])), 'stages', JSON.stringify(state.stages.map((s: any) => s.wall?.length ?? null)));
  console.log(' stretches', JSON.stringify(out.rows.stretches.map((r: any) => [r.from, r.to, Math.round(r.lengthCm)])));
  for (const r of out.rows.rows) console.log(' row', JSON.stringify(r));
  const face = W.faceLine(wall, 1660);
  for (const l of b.lanes ?? []) {
    const e = l.line[l.line.length - 1];
    console.log(' lane', l.kind, l.way, 'n', l.line.length, 'ends', e.x, e.y, 'to wall', S.ringDist(e, wall).toFixed(2), 'all', l.line.map((p: any) => S.ringDist(p, wall).toFixed(1)).join(' '));
    const near = wall.map((p: any, i: number) => ({ i, p, f: face[i], d: Math.hypot(p.x - e.x, p.y - e.y) })).sort((a: any, c: any) => a.d - c.d).slice(0, 6).sort((a: any, c: any) => a.i - c.i);
    if (Math.abs(S.ringDist(e, wall) - 1660) > 3) for (const n of near) { const q = wall[(n.i + 1) % wall.length]; console.log('   wall', n.i, n.p.x, n.p.y, 'side', Math.round(Math.hypot(q.x - n.p.x, q.y - n.p.y)), 'face', n.f.x.toFixed(1), n.f.y.toFixed(1), 'face to wall', S.ringDist(n.f, wall).toFixed(2)); }
  }
}
