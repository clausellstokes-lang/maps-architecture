// wit3v.mts <plat dir>: a square whose first stop is a gate, a core close inside a corner arc far from every gate.
import { createHash } from 'node:crypto';
const [, , PLAT] = process.argv;
const C: any = await import(`${PLAT}/packages/layout/src/enceinte/course.ts`);
const P = (x: number, y: number) => ({ x: Math.round(x), y: Math.round(y) });
const DEG = Math.PI / 180;
const square = (h: number, r: number) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x, y], q) => Array.from({ length: 13 }, (_, i) => { const a = ((q + i / 12) * Math.PI) / 2; return P(100 * (x * (h - r) + r * Math.cos(a)), 100 * (y * (h - r) + r * Math.sin(a))); }));
const key = (p: any) => `${p.x},${p.y}`;
for (const deg of [8, 14]) for (const turn of [205, 215, 225, 235, 245]) for (const rad of [0, 108, 111]) {
  const at = (m: number) => P(100 * (310 + (120 + m) * Math.cos(deg * DEG)), 100 * (310 + (120 + m) * Math.sin(deg * DEG)));
  const streets = [{ at: at(0), line: [at(-150), at(150)] }, { at: P(-43000, 0), line: [P(-28000, 0), P(-58000, 0)] }];
  const cx = 100 * (-310 + rad * Math.cos(turn * DEG)), cy = 100 * (-310 + rad * Math.sin(turn * DEG));
  const core = rad === 0 ? [] : [[P(cx - 600, cy - 600), P(cx + 600, cy - 600), P(cx + 600, cy + 600), P(cx - 600, cy + 600)]];
  const input = { edge: square(430, 120), streets, ways: streets.map((s) => s.line), waters: [], core, height: () => 0, bandCm: 4000, near: () => [], pointSpacingCm: 7000, crossingSlideCm: 4000, turnWeight: 1, departureWeight: 1, heightCapM: 1 };
  const c = C.layCourse(input);
  if ('why' in c) { console.log(JSON.stringify({ deg, turn, rad, why: c.why })); continue; }
  console.log(JSON.stringify({ deg, turn, rad, points: c.line.length, first: c.line[0], firstIsGate: key(c.line[0]) === key(c.gates[0]), held: c.held.map((h: any) => h.why).join(','), bytes: createHash('sha256').update(JSON.stringify([c.line, c.gates, c.crossings, c.held])).digest('hex').slice(0, 12), ring: createHash('sha256').update([...c.line.map(key)].sort().join(' ')).digest('hex').slice(0, 12) }));
}
