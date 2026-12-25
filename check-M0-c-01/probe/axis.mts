// axis.mts <plat dir> <from> <to>: flat CITY (two walls, growth 1.6, even ground): per town the bearings of the picks from the nucleus and of the courses
const [plat, from, to] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const SUP: any = await import(`${plat}/packages/layout/test/siting/support.ts`);
const on = (b: number) => { const a = b % 9000; return Math.min(a, 9000 - a) <= 500; };
let picksOn = 0; let routesOn = 0; let n = 0; const perTown: string[] = [];
for (let seed = Number(from); seed <= Number(to); seed++) {
  const s = L.s3Slice(L.flatFixture(seed, { tables: SUP.EVEN, rings: { walls: 2, growth: 1.6 } }));
  const pb = s.routes.map((r: any) => { const p = s.picks.find((q: any) => q.ordinal === r.ordinal); return L.bearingCdeg(p.at.x - s.site.centre.x, p.at.y - s.site.centre.y); });
  const rb = s.routes.map((r: any) => r.bearingCdeg);
  const rooms = s.routes.map((r: any) => { const p = s.picks.find((q: any) => q.ordinal === r.ordinal); const e = s.lattice.points[r.nodes.at(-1)]; return Math.round(Math.hypot(e.x - p.at.x, e.y - p.at.y) / 100); });
  n += rb.length; const a = pb.filter(on).length; const b = rb.filter(on).length; picksOn += a; routesOn += b;
  perTown.push(`${seed}: picks on axis ${a}, courses on axis ${b}; courses ${rb.map((x: number, i: number) => `${Math.round(x / 100)}${on(x) ? '*' : ''}(${Math.round(pb[i] / 100)},${rooms[i]}m)`).join(' ')}`);
}
console.log(perTown.join('\n'));
console.log(`seeds ${from}-${to}: ${n} courses; picks within 5 degrees of an axis ${picksOn}, courses ${routesOn}`);
