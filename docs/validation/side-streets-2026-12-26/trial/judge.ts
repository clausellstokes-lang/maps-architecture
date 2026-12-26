// N-s10c-6 and the rules behind a crossing, asked of `legal` alone on random features: <from> <to>. Reads the end against the
// joined segment's line from where the leg begins, the side of the crossed way, the angle at the step's start.
import { FeatureIndex, legal } from '../src/growth/legality.js';
import { growthRules } from '../src/growth/proposals.js';
import { draws } from './areas.js';
import { P, tables } from '../test/growth/s5cd/support.js';
const walled = growthRules(tables, 'dense_core', 'CITY').legality;
const [from, to] = process.argv.slice(2).map(Number);
const g = globalThis as any;
const tally: Record<string, number> = {};
const show: Record<string, string[]> = {};
const add = (k: string, s: string): void => { tally[k] = (tally[k] ?? 0) + 1; if ((show[k] ??= []).length < 6) show[k].push(s); };
for (let n = from; n < to; n += 1) {
  const u = draws(n * 6_151 + 7);
  const real = (a: number, b: number): number => a + u() * (b - a);
  const L = real(1_500, 4_000), index = new FeatureIndex(), text: string[] = [];
  const way = (id: string, cls: string, l: number[][]): void => { const q = l.map(([x, y]) => P(Math.round(x), Math.round(y))); for (let i = 1; i < q.length; i += 1) index.add({ a: q[i - 1], b: q[i], kind: 'way', way: id, cls: cls as never }); text.push(`${id} ${cls} ${q.map((p) => `${String(p.x)},${String(p.y)}`).join(' ')}`); };
  const ray = (p: number[], a: number, l: number): number[] => [p[0] + l * Math.cos(a), p[1] + l * Math.sin(a)];
  const x = real(100, L), a = real(0.5, 2.64);
  const c = [x, 0];
  if (u() < 0.5) way('way:3', 'lane', [ray(c, a, real(100, 6_000)), ray(c, a + Math.PI, real(100, 6_000))]);
  else { const v = ray(c, a, real(0, 400)); way('way:3', 'lane', [ray(v, a + real(-2.2, 2.2), real(100, 6_000)), v, ray(c, a + Math.PI, real(100, 6_000))]); }
  const e = [real(x, L * 1.3), real(-900, 900)], b = real(0, Math.PI);
  if (u() < 0.4) way('way:4', 'primary', [ray(e, b, real(100, 6_000)), ray(e, b + Math.PI, real(100, 6_000))]);
  else way('way:4', 'primary', [ray(e, b, real(100, 6_000)), e, ray(e, b + real(0.5, 5.8), real(100, 6_000))]);
  if (u() < 0.3) way('way:5', 'secondary', [[real(0, L), real(-600, 600)], [real(0, L * 1.3), real(-2_000, 2_000)]]);
  if (u() < 0.3) way('way:0', 'primary', [ray([0, 0], real(0, 6.28), 3_000), [0, 0], ray([0, 0], real(0, 6.28), 3_000)]);
  g.s11seen = {};
  const step = { street: 1, class: 'secondary' as const, at: P(0, 0), heading: 0, stepCm: Math.round(L), turn: 0, steps: 3 };
  const v = legal(step, { index, junctions: [], rules: { ...walled, bias: false, clearanceCm: () => (n % 3 === 0 ? walled.clearanceCm('secondary') : 100) } });
  for (const k of Object.keys(g.s11seen)) add(k, `${String(n)} L ${String(Math.round(L))}; ${text.join('; ')} -> ${JSON.stringify(v)} ${JSON.stringify(g.s11note ?? '')}`);
  tally[v.verdict] = (tally[v.verdict] ?? 0) + 1;
  if (v.verdict === 'accept' && v.crossings.length > 0) tally['crossed'] = (tally['crossed'] ?? 0) + 1;
}
console.log(JSON.stringify(tally));
for (const [k, l] of Object.entries(show)) for (const s of l) console.log(k, s);
