import { layCourse } from '../../packages/layout/src/enceinte/course.ts'; import { input, made, point, ringOf, west, RING, FOUR } from '../../packages/layout/test/enceinte/courses.ts'; import { streetCrossings } from '../../packages/layout/src/enceinte/plane.ts';
const L: any = { gateAngleCdeg: 10000, wallsApartCm: 15000 }; const P = (x: number, y: number) => point(100 * x, 100 * y); const hill = { height: (p: any) => Math.max(0, 1 - Math.abs(p.x / 100 - Number(process.env.RIDGE ?? 386)) / 14) * 6 };
const say = (n: string, i: any) => { const c: any = layCourse(i); if (c.why) { console.log(n, c.why); return; } const g = c.gates; const cut = i.streets.map((s: any, k: number) => streetCrossings(s.line, c.line).map((p: any) => Math.round(Math.hypot(p.x - g[k].x, p.y - g[k].y) / 100)).filter((d: number) => d > 0).join('/')); let m = 1e9; g.forEach((p: any, a: number) => g.slice(0, a).forEach((q: any) => { m = Math.min(m, Math.hypot(p.x - q.x, p.y - q.y) / 100); })); console.log(n, 'points', c.line.length, 'gates', g.map((p: any) => `${p.x},${p.y}`).join(' '), 'least', m.toFixed(1), 'other crossings of each street (m from its gate)', JSON.stringify(cut), 'held', c.held.map((h: any) => h.why + h.index).join(), 'layings', c.counts.layings.length); };
// two roads that meet 14 m inside the east side, 110 m apart on it; in either order
const A = (y: number) => ({ at: P(400, y), line: [P(260, 0), P(386, 0), P(400, y), P(550, y * 2.5)] });
for (const [a, b] of [[55, -55], [-55, 55]]) say(`two roads ${a} ${b}`, made(400, 150, [A(a) as any, A(b) as any, west(400)], { ...L, ...hill }));
for (const h of [20, 28, 32, 45]) say(`two roads ${2 * h} m apart`, made(400, 150, [A(h) as any, A(-h) as any, west(400)], { ...L, ...hill }));
// a street that runs 80 m along the east side, d m inside it, before it turns to its gate
for (const d of [4, 6, 8, 10, 12, 20]) say(`street ${d} m inside`, made(400, 150, [{ at: P(400, 0), line: [P(250, 80), P(400 - d, 80), P(400 - d, 5), P(400, 0), P(550, 0)] } as any, west(400)], { ...L, ...hill }));
// a street siting's own edge crosses twice more, 30 to 70 m from its gate: not asked
say('street out and in again', made(400, 150, [{ at: P(400, 0), line: [P(250, 90), P(380, 90), P(470, 80), P(470, 40), P(375, 30), P(375, 0), P(550, 0)] } as any, west(400)], { ...L, ...hill }));
say('ring 600', input(RING, FOUR, L)); void ringOf; void input;
