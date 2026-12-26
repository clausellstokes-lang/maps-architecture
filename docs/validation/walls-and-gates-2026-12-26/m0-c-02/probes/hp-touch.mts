import { layCourse } from '../../packages/layout/src/enceinte/course.ts'; import { made, point } from '../../packages/layout/test/enceinte/courses.ts';
// a road that passes through the west side at one of its own vertices, comes back in 60 m farther north and goes out again
const L: any = { gateAngleCdeg: 10000, wallsApartCm: 15000 };
const lay = (v: number[][]): any => layCourse(made(400, 150, [{ at: point(-40000, 0), line: [[-20000, 0], ...v, [-45000, 500], [-45000, 6000], [-35000, 6000], [-35000, 9000], [-60000, 9000]].map(([x, y]) => point(x, y)) } as any], L));
for (const x of [-40465]) { const c = lay([[x, 0]]); if (c.why) { console.log(x, c.why); continue; } const [g] = c.gates; console.log(x, JSON.stringify([g, c.held])); }
