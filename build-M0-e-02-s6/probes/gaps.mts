// gaps.mts <towns jsonl (before)> <towns jsonl (after)> <out>: the distance of M0-e-03 S7's fast ring from the river's band (the kernel's own buffer
// of the same course, clipped to the arena), for the widths before and after; places over 5 m, 50 m apart
import { readFileSync, appendFileSync } from 'node:fs';
import * as F from 'TREE/packages/site/src/water/polygons.ts';
import { area2, outerRing } from 'TREE/packages/site/src/water/geometry.ts';
import { buffer, booleans } from 'TREE/packages/kernel/src/index.ts';
const [A, B, out] = process.argv.slice(2); const reach = { x: 400000, y: 400000 };
type P = { x: number; y: number }; const C = 2000;
const segsOf = (R: readonly (readonly P[])[]) => R.flatMap((r) => r.map((a, i) => [a, r[(i + 1) % r.length]] as const));
const near = (p: P, S: Iterable<readonly [P, P]>) => { let d = Infinity; for (const [a, b] of S) { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy; const t = l ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)) : 0; d = Math.min(d, Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y)); } return d; };
function dist(R: readonly (readonly P[])[]) { const S = segsOf(R); const G = new Map<string, (readonly [P, P])[]>(); for (const s of S) for (let X = Math.floor(Math.min(s[0].x, s[1].x) / C) - 1; X <= Math.floor(Math.max(s[0].x, s[1].x) / C) + 1; X++) for (let Y = Math.floor(Math.min(s[0].y, s[1].y) / C) - 1; Y <= Math.floor(Math.max(s[0].y, s[1].y) / C) + 1; Y++) { const k = `${X}/${Y}`; if (!G.has(k)) G.set(k, []); G.get(k)!.push(s); }
  return (p: P) => { const s = G.get(`${Math.floor(p.x / C)}/${Math.floor(p.y / C)}`); const d = s ? near(p, s) : Infinity; return d <= C ? d : near(p, S); }; }
const samples = (R: readonly (readonly P[])[]) => segsOf(R).flatMap(([a, b]) => { const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 200)); return Array.from({ length: n }, (_, t) => ({ x: a.x + (b.x - a.x) * t / n, y: a.y + (b.y - a.y) * t / n })); });
const load = (f: string) => new Map(readFileSync(f, 'utf8').trim().split('\n').map((l) => { const r = JSON.parse(l); return [r.id, r]; }));
const a = load(A), b = load(B);
for (const id of a.keys()) { const rec: any = { id };
  for (const [how, r] of [['before', a.get(id)], ['after', b.get(id)]] as any) {
    const q = r.bodies[0]; const body: any = { id: q.id, kind: 'river', course: q.course.map(([x, y]: any) => ({ x, y })), widthProfile: Int32Array.from(q.w) };
    const chain: any = F.chainOf(body, reach, []); const p: any = F.simplifyChain(chain.pts, chain.half); const ring: any = F.fastRings(body, p, chain, [body], reach, []);
    const buf: any = buffer([p.pts], p.half, 'round', 'round'); const judge = ((booleans('intersection', buf.value, [outerRing(reach)], 'nonzero') as any).value as P[][]).filter((z) => area2(z) > 0);
    if (typeof ring === 'string') { rec[how] = ring; continue; }
    const far: any[] = []; let max = 0; const go = (from: string, S: P[], d: (p: P) => number) => { for (const s of S) { const e = d(s); max = Math.max(max, e); if (e <= 500) continue; const z = far.find((y) => y.from === from && Math.hypot(y.x - s.x, y.y - s.y) < 5000); if (!z) far.push({ from, x: s.x, y: s.y, e }); else if (e > z.e) Object.assign(z, { x: s.x, y: s.y, e }); } };
    go('fast', samples(ring), dist(judge)); go('judge', samples(judge), dist(ring));
    rec[how] = { maxM: +(max / 100).toFixed(1), places: far.map((z) => [z.from, Math.round(z.x), Math.round(z.y), +(z.e / 100).toFixed(1)]) }; }
  appendFileSync(out, JSON.stringify(rec) + '\n'); }
