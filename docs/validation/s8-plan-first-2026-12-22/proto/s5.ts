// Two prototypes for the stages before S8. (1) `unionFlat`: a buffer's union (S3's and S5a's wall strips) as one exact arrangement on flat
// arrays (region2.ts) in place of the tree of scratch arenas. (2) `locator`: S5d's cell -> face reading from one list of the level-1 faces' edges in
// rows, in place of an index query per cell; the same answers (checked by --s5check).
import { faceWalk, isFaceLive, type Plat } from '@plat/kernel';
import { orient } from './fastkerb.js';
import { compareBoundaries } from '../fusion/hausdorff.js';
import { region2, seg, segReset } from './region2.js';
const G = globalThis as any; export const s5Stats = { unions: 0, segments: 0, unionMs: 0, locators: 0, asked: 0, off: 0, /** the largest distance (cm) between the exact union's boundary and the tree's */ far: 0 };
export function unionFlat(parts: readonly (readonly { x: number; y: number }[])[]): unknown { const t = performance.now(); segReset(); for (const r of parts) for (let i = 0; i < r.length; i += 1) { const a = r[i]; const b = r[i + 1 === r.length ? 0 : i + 1]; seg(a.x, a.y, b.x, b.y, 0); s5Stats.segments += 1; } const out = region2(); s5Stats.unions += 1; s5Stats.unionMs += performance.now() - t; return out; }
export function locator(p: Plat, check: boolean): (x: number, y: number, slow: () => number | null) => number | null {
  s5Stats.locators += 1; const ax: number[] = []; const ay: number[] = []; const bx: number[] = []; const by: number[] = []; const right: number[] = []; const at = new Map<number, number>(); let y0 = Infinity; let y1 = -Infinity;
  for (let f = 0; f < p.slots.face[1].top; f += 1) if (isFaceLive(p, 1, f)) for (const r of faceWalk(p, 1, f)) for (const h of r) {
    const a = p.halfEdges.origin[h]; const b = p.halfEdges.origin[h ^ 1]; let e = at.get(h >> 1); if (e === undefined) { e = ax.length; at.set(h >> 1, e); const up = p.vertices.y[a] <= p.vertices.y[b]; const lo = up ? a : b; const hi = up ? b : a; ax.push(p.vertices.x[lo]); ay.push(p.vertices.y[lo]); bx.push(p.vertices.x[hi]); by.push(p.vertices.y[hi]); right.push(-1); y0 = Math.min(y0, p.vertices.y[lo]); y1 = Math.max(y1, p.vertices.y[hi]); }
    if (p.vertices.y[b] < p.vertices.y[a]) right[e] = f; // the half-edge runs down: its left, this face, is the side of growing x
  }
  const R = 512; const step = Math.max(1, Math.ceil((y1 - y0 + 1) / R)); const rows: number[][] = Array.from({ length: R }, () => []); for (let e = 0; e < ax.length; e += 1) for (let r = Math.floor((ay[e] - y0) / step); r <= Math.floor((by[e] - y0) / step); r += 1) rows[r].push(e);
  const find = (x: number, y: number): number | null => { if (y < y0 || y > y1) return null; let best = -1; let bxs = -Infinity; for (const e of rows[Math.floor((y - y0) / step)]) { if (ay[e] > y || by[e] < y) continue; if (ay[e] === by[e]) { if ((ax[e] <= x && x <= bx[e]) || (bx[e] <= x && x <= ax[e])) return null; continue; } const o = orient(ax[e], ay[e], bx[e], by[e], x, y); if (o === 0) return null; if (by[e] === y || o > 0) continue; const xs = ax[e] + ((bx[e] - ax[e]) * (y - ay[e])) / (by[e] - ay[e]); if (xs > bxs || (xs === bxs && best >= 0 && (bx[e] - ax[e]) * (by[best] - ay[best]) > (bx[best] - ax[best]) * (by[e] - ay[e]))) { bxs = xs; best = e; } } return best < 0 || right[best] < 0 ? null : right[best]; };
  return (x, y, slow) => { const f = find(x, y); if (check) { s5Stats.asked += 1; const z = slow(); if (z !== f) { s5Stats.off += 1; if (s5Stats.off < 9) console.log('OFF', x, y, z, f, z === null ? '' : JSON.stringify(faceWalk(p, 1, z as never).map((r) => r.length))); } } return f; };
}
export function plantS5(union: boolean, locate: boolean, check: boolean): void { if (union) G.__eyUnion = check ? (parts: never, tree: () => { ok: boolean; value: never }) => { const a = unionFlat(parts); const b = tree(); s5Stats.far = Math.max(s5Stats.far, b.ok ? compareBoundaries(a as never, b.value, 1).cm : Infinity); return a; } : unionFlat; if (locate) G.__eyLocate = (p: Plat) => locator(p, check); }
