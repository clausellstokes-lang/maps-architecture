// gaps.mts <list> <cap dir> <out.jsonl>: the rivers of Q281's list (M0-e-03 S7's 39): the fast ring against the kernel's own
// buffer of the same course, with the width as it is and with the width eased (patch.py's law); the judge is the S7 build seat's judge.mts
import { readFileSync, appendFileSync } from 'node:fs';
import * as F from 'TREE/packages/site/src/water/polygons.ts';
import { area2, outerRing } from 'TREE/packages/site/src/water/geometry.ts';
import { buffer, booleans } from 'TREE/packages/kernel/src/index.ts';
const [list, dir, out] = process.argv.slice(2); const reach = { x: 400000, y: 400000 };
type P = { x: number; y: number };
function grid(R: P[][]) { const C = 2000; const G = new Map<number, [P, P][]>(); for (const r of R) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; for (let X = Math.floor(Math.min(a.x, b.x) / C) - 1; X <= Math.floor(Math.max(a.x, b.x) / C) + 1; X++) for (let Y = Math.floor(Math.min(a.y, b.y) / C) - 1; Y <= Math.floor(Math.max(a.y, b.y) / C) + 1; Y++) { const q = (X + 500) * 2000 + Y + 500; (G.get(q) ?? G.set(q, []).get(q)!).push([a, b]); } } const d1 = (p: P, S: [P, P][]) => { let d = Infinity; for (const [a, b] of S) { const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy; const t = L ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)) : 0; d = Math.min(d, Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y)); } return d; }; const all = R.flatMap((r) => r.map((a, i) => [a, r[(i + 1) % r.length]] as [P, P]));
  return (p: P) => { const s = G.get((Math.floor(p.x / C) + 500) * 2000 + Math.floor(p.y / C) + 500); const d = s ? d1(p, s) : Infinity; return d <= 2000 ? d : d1(p, all); }; }
const samples = (A: P[][]) => { const o: P[] = []; for (const r of A) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 200)); for (let t = 0; t < n; t++) o.push({ x: a.x + (b.x - a.x) * t / n, y: a.y + (b.y - a.y) * t / n }); } return o; };
const st = (A: P[][], J: P[][], far?: (from: string, p: P, d: number) => void) => { const gj = grid(J), ga = grid(A); const o: number[] = []; for (const p of samples(A)) { const d = gj(p); o.push(d); if (d > 500 && far) far('fast', p, d); } for (const p of samples(J)) { const d = ga(p); o.push(d); if (d > 500 && far) far('judge', p, d); } o.sort((x, y) => x - y); const r = (v: number) => +v.toFixed(1); return { med: r(o[o.length >> 1]), p95: r(o[Math.floor(o.length * 0.95)]), max: r(o[o.length - 1]) }; };
const A = (R: readonly (readonly P[])[]) => R.reduce((q, r) => q + area2(r), 0) / 2e4;
for (const id of readFileSync(list, 'utf8').trim().split('\n')) { const [f, c, s] = id.split(' ');
  const line = readFileSync(`${dir}/${f}-${c}-${Number(s) % 3}.jsonl`, 'utf8').split('\n').find((l) => l.startsWith(`{"f":"${f}","c":"${c}","s":${s},`))!;
  const rec: any = { id };
  for (const how of ['asis', 'eased']) { const b = JSON.parse(line).bodies[0]; const w: number[] = b.widthProfile;
    if (how === 'eased') for (let v = w.length - 2; v >= 0; v--) w[v] = Math.max(w[v], Math.round(w[v + 1] - Math.hypot(b.course[v + 1].x - b.course[v].x, b.course[v + 1].y - b.course[v].y) / 4));
    b.widthProfile = Int32Array.from(w); const chain = F.chainOf(b, reach, [])!; const p = F.simplifyChain(chain.pts, chain.half); const ring = F.fastRings(b, p, chain, [b], reach, []);
    const buf: any = buffer([p.pts], p.half, 'round', 'round'); const J = (booleans('intersection', buf.value, [outerRing(reach)], 'nonzero') as any).value as P[][]; const big = J.filter((r) => area2(r) > 0);
    const far: any[] = []; if (typeof ring === 'string') { rec[how] = ring; continue; }
    const t = st(ring as any, big, (from, q, d) => { const e = far.find((z) => z.from === from && Math.hypot(z.x - q.x, z.y - q.y) < 5000); if (!e) far.push({ from, x: q.x, y: q.y, d }); else if (d > e.d) Object.assign(e, { x: q.x, y: q.y, d }); });
    rec[how] = { maxM: +(t.max / 100).toFixed(1), places: far.map((z) => [z.from, Math.round(z.x), Math.round(z.y), +(z.d / 100).toFixed(1)]) }; }
  appendFileSync(out, JSON.stringify(rec) + '\n'); }
