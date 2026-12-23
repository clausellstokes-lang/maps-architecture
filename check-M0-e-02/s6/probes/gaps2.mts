// gaps2.mts <out.jsonl> <in.jsonl>… — check/M0-e-02-close-s6: Q281's places on the rivers a census file holds. For each
// town's river AS DERIVED (course and widthProfile from the census line: the base's bundle or the round's), the fast ring
// (M0-e-03's chainOf / simplifyChain / fastRings) against the kernel's own buffer of the same simplified chain clipped to
// the arena; a place = a cluster (5 000 cm) of samples farther than 500 cm from the other outline. The measure is the
// managing seat's gaps.mts (docs/validation/river-width-steps-2026-12-23/, handed by the brief), fed with real widths
// instead of its simulated easing.
import { readFileSync, appendFileSync } from 'node:fs';
import * as F from 'TREE/packages/site/src/water/polygons.ts';
import { area2, outerRing } from 'TREE/packages/site/src/water/geometry.ts';
import { buffer, booleans } from 'TREE/packages/kernel/src/index.ts';
const [out, ...ins] = process.argv.slice(2); const reach = { x: 400000, y: 400000 };
type P = { x: number; y: number };
function grid(R: P[][]) { const C = 2000; const G = new Map<number, [P, P][]>(); for (const r of R) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; for (let X = Math.floor(Math.min(a.x, b.x) / C) - 1; X <= Math.floor(Math.max(a.x, b.x) / C) + 1; X++) for (let Y = Math.floor(Math.min(a.y, b.y) / C) - 1; Y <= Math.floor(Math.max(a.y, b.y) / C) + 1; Y++) { const q = (X + 500) * 2000 + Y + 500; (G.get(q) ?? G.set(q, []).get(q)!).push([a, b]); } } const d1 = (p: P, S: [P, P][]) => { let d = Infinity; for (const [a, b] of S) { const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy; const t = L ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)) : 0; d = Math.min(d, Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y)); } return d; }; const all = R.flatMap((r) => r.map((a, i) => [a, r[(i + 1) % r.length]] as [P, P]));
  return (p: P) => { const s = G.get((Math.floor(p.x / C) + 500) * 2000 + Math.floor(p.y / C) + 500); const d = s ? d1(p, s) : Infinity; return d <= 2000 ? d : d1(p, all); }; }
const samples = (A: P[][]) => { const o: P[] = []; for (const r of A) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 200)); for (let t = 0; t < n; t++) o.push({ x: a.x + (b.x - a.x) * t / n, y: a.y + (b.y - a.y) * t / n }); } return o; };
for (const file of ins) for (const line of readFileSync(file, 'utf8').split('\n').filter((l) => l.length > 0)) {
  const t = JSON.parse(line); const rec: any = { id: t.id, file: file.split('/').pop() };
  try {
    const b0 = t.bodies[0];
    const b: any = { id: b0.id, kind: b0.kind, course: b0.course.map((q: number[]) => ({ x: q[0], y: q[1] })), widthProfile: Int32Array.from(b0.w) };
    const chain = F.chainOf(b, reach, [])!; const p = F.simplifyChain(chain.pts, chain.half); const ring = F.fastRings(b, p, chain, [b], reach, []);
    if (typeof ring === 'string') { rec.fast = ring; appendFileSync(out, JSON.stringify(rec) + '\n'); continue; }
    const buf: any = buffer([p.pts], p.half, 'round', 'round'); const J = (booleans('intersection', buf.value, [outerRing(reach)], 'nonzero') as any).value as P[][]; const big = J.filter((r) => area2(r) > 0);
    const far: any[] = []; let max = 0;
    const note = (from: string, q: P, d: number) => { if (d > max) max = d; if (d <= 500) return; const e = far.find((z) => z.from === from && Math.hypot(z.x - q.x, z.y - q.y) < 5000); if (!e) far.push({ from, x: q.x, y: q.y, d }); else if (d > e.d) Object.assign(e, { x: q.x, y: q.y, d }); };
    const gj = grid(big), ga = grid(ring as any);
    for (const q of samples(ring as any)) note('fast', q, gj(q));
    for (const q of samples(big)) note('judge', q, ga(q));
    rec.maxM = +(max / 100).toFixed(1); rec.judgeRings = J.length; rec.judgeOuter = big.length;
    rec.places = far.map((z) => [z.from, Math.round(z.x), Math.round(z.y), +(z.d / 100).toFixed(1)]);
  } catch (e) { rec.threw = String((e as Error).stack ?? e).slice(0, 300); }
  appendFileSync(out, JSON.stringify(rec) + '\n');
}
