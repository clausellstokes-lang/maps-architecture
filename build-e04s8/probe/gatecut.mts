const [root, seedT] = process.argv.slice(2);
const L = await import(`${root}/packages/layout/src/index.ts`);
const K = await import(`${root}/packages/kernel/src/index.ts`);
const T = await import(`${root}/packages/layout/test/districts/support.ts`);
const bp: any = { ...L.RIVER_BLUEPRINT, size: { ...L.RIVER_BLUEPRINT.size, areaHa: 900 }, walledHa: 30, rings: { walls: 2, growth: 1.6 } };
const r = L.runBase(bp, Number(seedT), { kind: 'all' });
console.log(r.report.bugs);
const p = r.model.plats.get('ground/0'); const s6 = r.model.data.get('s6'); const g5 = r.model.data.get('s5.growth');
const last = g5.stages[g5.lastWithLand - 1]; const wall = g5.stages.filter((s: any) => s.wall).at(-1).wall;
console.log('ribbon', last.boundary.ribbon, 'ringlen', s6.perimeter.length, 'boundary', last.boundary.ring?.length, Object.keys(last.boundary));
const E = T.edgesL1(p);
for (const e of E) { const g = e.rows.find((x: any) => x.role === 'wall_gate'); if (!g) continue; console.log(g.entity, e.a, e.b, e.rows.map((x: any) => `${x.role}:${x.entity}`).join(' ')); }
const w2 = E.filter((e: any) => e.rows.some((x: any) => x.role === 'wall_gate' && x.entity === 'gate:w2'));
for (const e of E) { if (!e.rows.some((x: any) => x.role === 'district_bound' || x.role === 'wall')) continue; if (w2.some((w: any) => [w.a, w.b].some((q: any) => [e.a, e.b].some((z: any) => Math.hypot(z.x - q.x, z.y - q.y) < 3000)))) console.log(' near', e.a, e.b, T.ownerOfL1(p, e.left), T.ownerOfL1(p, e.right), e.rows.map((x: any) => `${x.role}:${x.entity}`).join(' ')); }
const c = w2[0].a; console.log('perimeter near'); s6.perimeter.forEach((q: any, i: number) => { const d = Math.hypot(q.x - c.x, q.y - c.y) / 100; if (d < 80) console.log(i, q, Math.round(d), 'to wall m', Math.round(T.ringDist(wall, q)) / 100, T.insidePoly(wall, q)); });
process.exit(0);
