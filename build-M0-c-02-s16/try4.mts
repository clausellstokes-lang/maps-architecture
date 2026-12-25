const PLAT = process.argv[2]; const D = '/home/user/maps-architecture/plat/packages/layout/test/enceinte/';
const H: any = await import(`${D}courses.ts`); const C: any = await import(`${PLAT}/packages/layout/src/enceinte/course.ts`);
const { P } : any = await import(`${D}support.ts`); const Pl: any = await import(`${PLAT}/packages/layout/src/enceinte/plane.ts`);
const { input, RING, ringOf, street, stored, gap, same } = H;
const lay = (i: any) => { const c = C.layCourse(i); if ('why' in c) return console.log('  none', c.why), null; return c; };
// (a)
const base = lay(input(RING, [0, 3]));
console.log('a gate', base.gates[0]);
const g = base.gates[0];
for (const off of [60, 50, -50]) for (const dy of [10000, 7000]) {
  const J = P(g.x + off, 0); const way = [J, P(g.x - 10000, dy)];
  const i = input(RING, [0, 3]); const c = lay({ ...i, ways: [...i.ways, way] });
  if (c) { const k = c.line.findIndex((p: any) => same(p, c.gates[0])); console.log('a', off, dy, c.gates[0], c.line[k - 1], c.line[k + 1], JSON.stringify(c.held)); }
}
// (b)
const b = lay(stored('relief-3000-8-wall1')); console.log('b', JSON.stringify(b.gates));
(globalThis as any).b = b; const { writeFileSync } = await import('node:fs'); writeFileSync(process.argv[3], JSON.stringify(b.line));
// (c)
for (const d of [4, 6, 9]) for (const sp of [3000, 7000]) { const core = ringOf(60000 - d * 100, 180); const c = lay(input(RING, [], { core: [core], pointSpacingCm: sp, height: (p: any) => (60000 - Math.hypot(p.x, p.y)) / 100 * 0.3 }));
  if (c) console.log('c', d, sp, Math.min(...c.line.map((p: any) => Pl.distToRing(p, core))).toFixed(1), c.line.filter((p: any) => Pl.distToRing(p, RING) > 5).length, c.line.length); }
// pond with a gate in it
const pond = ringOf(6000, 75).map((p: any) => P(p.x + 62200, p.y));
for (const from of [66300, 68500, 70000]) console.log('pond', JSON.stringify(C.layCourse(input(RING, [], { waters: [{ body: 'w', ring: pond }], streets: [{ at: P(60000, 0), line: [P(from, 0), P(from + 15000, 0)] }] }))).slice(0, 200));
