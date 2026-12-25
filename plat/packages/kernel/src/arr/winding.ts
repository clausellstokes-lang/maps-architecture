// The rings of a region: what the region operations and the bands share (§3.4, §3.7). M0-a-08.
//
// A region is a set of lattice rings, outer rings counter-clockwise and holes clockwise. Here stand the ring type, its
// canonical form — each ring started at its lowest-leftmost vertex, the rings in that vertex's order —, the two steps every
// trace ends with (a walk cut into simple loops, a loop without its straight-through vertices) and §3.11's empty result.
// The regions themselves are cut by onePass.ts, the one engine: the scratch overlay that stood here went with hardening
// round S7.
import { degenerate, orient2d, type KernelResult, type Warning } from '../num/index.js';
import type { LatticePoint, Polygon } from '../types/index.js';

/** One ring (§2.8's `Polygon`): lattice points, the closing vertex not repeated; outer rings counter-clockwise, holes clockwise. */
export type Ring = Polygon;

/** Is the lattice point a lower-left of b (y, then x: the kernel's vertex order, §3.3)? */
function before(a: LatticePoint, b: LatticePoint): boolean {
  return a.y < b.y || (a.y === b.y && a.x < b.x);
}

/** The ring started at its lowest-leftmost vertex. */
export function canonicalRing(ring: readonly LatticePoint[]): Ring {
  let s = 0;
  for (let i = 1; i < ring.length; i += 1) if (before(ring[i], ring[s])) s = i;
  return [...ring.slice(s), ...ring.slice(0, s)];
}

/** Rings in their start vertices' order, then their following vertices' (outer before hole at a shared start). */
export function compareRings(a: Ring, b: Ring): number {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i += 1) {
    if (a[i].y !== b[i].y) return a[i].y - b[i].y;
    if (a[i].x !== b[i].x) return a[i].x - b[i].x;
  }
  return a.length - b.length;
}

/**
 * The loop without its straight-through vertices (exactly collinear and going on), cyclically, until none is left —
 * but never a vertex `keep` names: a vertex where the kept boundary meets itself (a hole touching its outline, two
 * faces touching) is a vertex of every ring through it, even where one ring runs straight on there (C-0206 (1)).
 * The engine's other rule names the vertices where a third edge of the cut meets (`tileRings`, C-0212).
 */
export function dropStraight(loop: LatticePoint[], keep: (p: LatticePoint) => boolean): LatticePoint[] {
  let pts = loop;
  let changed = true;
  while (changed && pts.length >= 3) {
    changed = false;
    const out: LatticePoint[] = [];
    const n = pts.length;
    for (let i = 0; i < n; i += 1) {
      const a = out.length > 0 ? out[out.length - 1] : pts[n - 1];
      const v = pts[i];
      const b = pts[i + 1 === n ? 0 : i + 1];
      const straight = !keep(v) && orient2d(a.x, a.y, v.x, v.y, b.x, b.y) === 0 && (v.x - a.x) * (b.x - v.x) + (v.y - a.y) * (b.y - v.y) > 0;
      if (straight) changed = true;
      else out.push(v);
    }
    pts = out;
  }
  return pts;
}

/** A closed vertex walk cut into simple loops at every vertex it visits twice (each loop in walk order). */
export function simpleLoops(cycle: readonly number[]): number[][] {
  const loops: number[][] = [];
  const stack: number[] = [];
  const at = new Map<number, number>();
  for (const v of cycle) {
    const i = at.get(v);
    if (i !== undefined) {
      const loop = stack.splice(i);
      for (const u of loop) at.delete(u);
      loops.push(loop);
    }
    at.set(v, stack.length);
    stack.push(v);
  }
  if (stack.length > 0) loops.push(stack);
  return loops;
}

/**
 * §3.11's empty result, `E_DEGENERATE` (`empty`). Its `warnings` are always []: a region is cut exactly, so nothing is
 * attracted; the field stays, for the callers fold it as they fold a result's.
 */
export type EmptyResult = Extract<KernelResult<Ring[]>, { ok: false }> & { readonly warnings: Warning[] };

/** The empty result. */
export function emptyResult(): EmptyResult {
  return { ...degenerate<Ring[]>('empty'), warnings: [] };
}
