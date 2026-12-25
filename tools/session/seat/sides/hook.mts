// Counts, for every committed insertion, the standing vertices that end on the other side of the course than of the asked line (winding number of the closed walk asked, back along the course).
import { appendFileSync } from 'node:fs'; import { query } from '/home/user/wt-join/plat/packages/kernel/src/index/index.ts'; import { rowsOn } from '/home/user/wt-join/plat/packages/kernel/src/arena/index.ts';
const g: any = globalThis; type P = { x: number; y: number };
const S: any = { ins: 0, ok: 0, by: {}, att: {}, wrong: [], broken: 0, relaxed: 0, why: { length: 0, walk: 0 }, unread: [] as any[] }; g.__SIDES = S;
const o2 = (a: P, b: P, c: P) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const segd = (a: P, b: P, q: P) => { const ux = b.x - a.x, uy = b.y - a.y, l = ux * ux + uy * uy; let t = l ? ((q.x - a.x) * ux + (q.y - a.y) * uy) / l : 0; t = Math.max(0, Math.min(1, t)); return { d: Math.hypot(q.x - a.x - t * ux, q.y - a.y - t * uy), t }; };
const near = (L: P[], q: P) => { let best = Infinity, at = 0, t = 0; for (let i = 0; i + 1 < L.length; i++) { const r = segd(L[i], L[i + 1], q); if (r.d < best) { best = r.d; at = i; t = r.t; } } return { d: best, end: (at === 0 && t === 0) || (at === L.length - 2 && t === 1) }; };
const wind = (W: P[], q: P): number | null => { let w = 0; for (let i = 0; i < W.length; i++) { const a = W[i], b = W[(i + 1) % W.length], o = o2(a, b, q); if (o === 0 && Math.min(a.x, b.x) <= q.x && q.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= q.y && q.y <= Math.max(a.y, b.y)) return null; if (a.y <= q.y && b.y > q.y && o > 0) w++; else if (b.y <= q.y && a.y > q.y && o < 0) w--; } return w; };
g.__ins = (x: any) => {
  const att = g.__att ?? 0; g.__att = 0; S.ins++; if (!x.result.ok) return; S.ok++;
  const { ctx, start } = x, p = ctx.p, n = ctx.n, X = p.vertices.x, Y = p.vertices.y, O = p.halfEdges.origin; const role = String(ctx.rows[0]?.role); const b = (S.by[role] ??= { n: 0, wrong: 0 }); b.n++; S.att[att] = (S.att[att] ?? 0) + 1;
  const pl: number[] = x.landed.filter((v: number) => v >= 0); const pts: P[] = x.points; if (pl.length !== pts.length) { S.broken++; S.why.length++; S.unread.push([role, att, 'landed', pl.length, pts.length]); return; }
  const mine = new Set<number>(ctx.tx.journal.vertices.slice(start.vertices)); const all = new Set<number>([...ctx.journal.newPairs.slice(ctx.pairsFrom), ...ctx.journal.sharedPairs.slice(start.shared)]);
  const adj = new Map<number, number[]>(); for (const e of all) { const a = O[2 * e], c = O[2 * e + 1]; (adj.get(a) ?? adj.set(a, []).get(a)!).push(c); (adj.get(c) ?? adj.set(c, []).get(c)!).push(a); }
  const legs = x.closed ? pl.length : pl.length - 1; const loops: { W: P[]; x0: number; x1: number; y0: number; y1: number }[] = []; const path = new Set<number>(pl); const C: P[] = [{ x: X[pl[0]], y: Y[pl[0]] }]; const others = new Set(pl);
  for (let i = 0; i < legs; i++) {
    const a = pl[i], c = pl[(i + 1) % pl.length]; let s: number[] = [a];
    if (a !== c) { const via = new Map([[a, -1]]), q = [a]; for (const v of q) { if (v === c) break; if (v !== a && others.has(v)) continue; for (const w of adj.get(v) ?? []) if (!via.has(w)) { via.set(w, v); q.push(w); } } if (!via.has(c)) { via.clear(); via.set(a, -1); q.length = 0; q.push(a); for (const v of q) { if (v === c) break; for (const w of adj.get(v) ?? []) if (!via.has(w)) { via.set(w, v); q.push(w); } } if (via.has(c)) S.relaxed++; } if (!via.has(c)) { S.broken++; S.why.walk++; S.unread.push([role, att, 'walk', i, legs, pts[i], pts[(i + 1) % pts.length], { x: X[a], y: Y[a] }, { x: X[c], y: Y[c] }, adj.has(a), adj.has(c)]); return; } s = []; for (let v: number = c; v !== -1; v = via.get(v)!) s.unshift(v); }
    const L = s.map((v) => ({ x: X[v], y: Y[v] })); for (const v of s) path.add(v); C.push(...L.slice(1)); const W = [pts[i], pts[(i + 1) % pts.length], ...L.slice().reverse()];
    const xs = W.map((q) => q.x), ys = W.map((q) => q.y); loops.push({ W, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
  }
  const cand = new Map<number, number>(); for (const l of loops) for (const v of query(p, ctx.tx.key, 4 as never, { minX: l.x0, minY: l.y0, maxX: l.x1, maxY: l.y1 } as never, { vertices: true } as never).vertices as number[]) if (!cand.has(v)) cand.set(v, 0);
  let asked: P[] | null = null;
  for (const v of cand.keys()) {
    if (p.vertices.level[v] > n || path.has(v) || mine.has(v)) continue; const q = { x: X[v], y: Y[v] }; let w = 0, on = false;
    for (const l of loops) { if (q.x < l.x0 || q.x > l.x1 || q.y < l.y0 || q.y > l.y1) continue; const k = wind(l.W, q); if (k === null) { on = true; break; } w += k; }
    if (on || w === 0) continue; asked ??= x.closed ? [...pts, pts[0]] : pts; const a = near(asked, q), c = near(C, q); if (!x.closed && (a.end || c.end)) continue;
    b.wrong++; S.wrong.push({ role, entity: ctx.rows[0]?.entity, level: n, att, v: q, lv: p.vertices.level[v], roles: [...rowsOn(p, 'vertex', v)].length, asked: +a.d.toFixed(1), got: +c.d.toFixed(1) });
  }
};
process.on('exit', () => { appendFileSync(process.env.SIDES_OUT!, JSON.stringify({ town: process.argv.slice(2, 4).join(' '), ...S }) + '\n'); });
