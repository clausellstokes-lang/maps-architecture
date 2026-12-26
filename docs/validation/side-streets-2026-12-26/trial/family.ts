// two ways 5 to 50 cm apart across a street's first step, near-parallel: how often its `to` stands inside its line (S10-1). args: <from> <to>
import type { Feature } from '../src/growth/legality.js';
import { growStreets, streetLine } from '../src/growth/proposals.js';
import { GROUND, handCase, lay, P, scripted, segs } from '../test/growth/s5cd/support.js';
import { draws } from './areas.js';
let hits = 0, laid = 0, ends = 0;
const [from, to] = process.argv.slice(2).map(Number);
for (let n = from; n < to; n += 1) {
  const u = draws(n * 31 + 5), real = (a: number, b: number): number => a + u() * (b - a), r100 = (v: number): number => Math.round(v / 5) * 5;
  const y = r100(real(500, 3000)), g = real(5, 50), a = real(-1, 1), b = a + real(-0.12, 0.12);
  const L = 3000;
  const w3 = [[-L, y - a * L], [L, y + a * L]].map((q) => q.map(r100)), w4 = [[-r100(real(20, L)), 0], [L, 0]].map(([x]) => [x, r100(y + g + b * x)]);
  const { k, area } = handCase('dense_core', { seeds: [0] });
  const features: Feature[] = area.features.slice();
  const order = u() < 0.5 ? [['way:3', 'secondary', w3], ['way:4', 'primary', w4]] : [['way:4', 'primary', w4], ['way:3', 'secondary', w3]];
  try { for (const [id, cls, l] of order as any) { const p = l.map(([x, z]: number[]) => P(x, z)); lay(k, p, 'way', id); for (const [c, d] of segs(p)) features.push({ a: c, b: d, kind: 'way', way: id, cls }); } } catch { continue; }
  const still = scripted([0], [0.5]);
  const rules = { ...area.rules, legality: { ...area.rules.legality, bias: false, clearanceCm: () => 100 } };
  const r = growStreets(k, { ...area, rules, features, maxSegments: 1, firstWay: 20, firstJunction: 0 }, { heading: still, retry: still, curvature: still, branch: scripted([0], [0.99]) });
  if (!r.ok || r.value.streets.length === 0) continue;
  const s = r.value.streets[0], line = streetLine(k, GROUND, s.way), q = k.resolve({ role: 'junction', entity: (s.way.to as any).id, ordinal: 0 }, GROUND);
  laid += 1;
  if (s.ends === 'T') ends += 1;
  if (line === null || q.view !== 'vertices' || q.vertices[0] === line.vertices.at(-1)) continue;
  hits += 1;
  if (hits < 4) console.log(n, JSON.stringify(order), line.points.map((c) => `${c.x},${c.y}`).join(' '), JSON.stringify(r.value.junctions.map((j) => [j.kind, j.arms])), s.points.map((c) => `${c.x},${c.y}`).join(' '));
}
console.log(`${String(hits)} of ${String(laid)} streets, ${String(ends)} of them ending in a T`);
