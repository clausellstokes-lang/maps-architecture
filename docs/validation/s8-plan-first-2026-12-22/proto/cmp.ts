// node cmp.mjs A.json B.json : A's blocks against B's (kerbs), lanes too.
import { readFileSync } from 'node:fs';
import { compareRings, sameRing, area2, type P } from '../fusion/hausdorff.js';
const BOUND2 = 8 * 26 * 26;
const R = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const ring = (a: number[]): P[] => { const o: P[] = []; for (let i = 0; i < a.length; i += 2) o.push({ x: a[i], y: a[i + 1] }); return o; };
const box = (r: P[]) => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const q of r) { a = Math.min(a, q.x); b = Math.min(b, q.y); c = Math.max(c, q.x); d = Math.max(d, q.y); } return [a, b, c, d]; };
const q = (v: number[], p: number) => { const s = v.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const [fa, fb] = process.argv.slice(2);
const A = R(fa), B = R(fb);
const prep = (D: any) => D.blocks.map((b: any) => { const r = ring(b.kerb); return { ...b, r, box: r.length ? box(r) : null, area: r.length >= 3 ? Math.abs(area2(r)) / 2e4 : 0 }; });
const a = prep(A), b = prep(B);
let same = 0, within = 0, diff = 0, empty = 0, sameId = 0; let within1 = 0; const D: number[] = []; let diffArea = 0, area = 0;
for (const x of a) {
  area += x.area;
  if (x.r.length < 3) { empty += 1; continue; }
  let best = Infinity, exact = false, bid = '';
  for (const y of b) {
    if (y.box === null || Math.abs(y.box[0] - x.box[0]) > 80 || Math.abs(y.box[1] - x.box[1]) > 80 || Math.abs(y.box[2] - x.box[2]) > 80 || Math.abs(y.box[3] - x.box[3]) > 80) continue;
    if (sameRing(x.r, y.r)) { exact = true; best = 0; bid = y.id; break; }
    const c = compareRings(x.r, y.r, BOUND2, 0.01) as any; const cm = c.cm ?? c.hausdorffCm; if (c.within === true && cm < best) { best = cm; bid = y.id; }
  }
  if (bid === x.id) sameId += 1;
  if (exact) same += 1; else if (best < Infinity) { within += 1; D.push(best); if (best <= 1.5) within1 += 1; } else { diff += 1; diffArea += x.area; }
}
const st = (z: any[]) => { const v = z.filter((k) => k.how !== 'empty').map((k) => k.area); return { n: v.length, medM2: +q(v, 0.5).toFixed(1), p10: +q(v, 0.1).toFixed(1), p90: +q(v, 0.9).toFixed(1), sum: +v.reduce((s, k) => s + k, 0).toFixed(0), court: z.filter((k) => k.how === 'court').length, unres: z.filter((k) => k.how === 'unresolved').length }; };
console.log(fa.split('/').pop(), 'vs', fb.split('/').pop(), { blocks: a.length, other: b.length, identical: same, within, within15mm: within1, different: diff, empty, sameId, diffAreaShare: +(diffArea / area).toFixed(3), withinP50: +q(D, .5).toFixed(2), withinMax: +Math.max(0, ...D).toFixed(1) });
console.log('  stats A', JSON.stringify(st(a)), '\n  stats B', JSON.stringify(st(b)));
const key = (l: any) => JSON.stringify(l.pts) + '|' + l.w; const sb = new Set(B.lanes.map(key)); console.log('  lanes', A.lanes.length, B.lanes.length, 'identical', A.lanes.filter((l: any) => sb.has(key(l))).length);
