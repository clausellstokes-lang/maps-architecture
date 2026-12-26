import { layCourse } from '../../packages/layout/src/enceinte/course.ts'; import { input, point, ringOf } from '../../packages/layout/test/enceinte/courses.ts';
const L: any = { gateAngleCdeg: 10000, wallsApartCm: 15000 }; const P = (x: number, y: number) => point(100 * x, 100 * y); let n = 0;
for (const R of [80, 100, 140]) for (const d of [1, 2, 3, 5, 8]) for (const arc of [60, 100, 150]) { const e = ringOf(R * 100, 72); const at = P(R, 0); const run = Array.from({ length: Math.round(arc / 5) + 1 }, (_, i) => (i * 5 + 2) * Math.PI / 180).map((t) => P((R - d) * Math.cos(t), (R - d) * Math.sin(t))); const line = [P(2.5 * R, 0), at, ...run, P(0, 0)];
  const c: any = layCourse(input(e, [], { streets: [{ at, line }] as any, ...L })); n++; if (c.why) { console.log(R, d, arc, c.why); continue; } if (c.held.some((h: any) => h.why === 'cut' || h.why === 'near')) console.log(R, d, arc, JSON.stringify(c.held), JSON.stringify(c.gates), c.line.length); }
console.log(n);
