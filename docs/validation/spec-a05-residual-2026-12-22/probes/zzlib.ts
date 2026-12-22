// PROBE (spec child's worktree only): the census families' generators copied verbatim from bfuzz.test.ts / fidelity.test.ts,
// the arena dump and the case replay.
import fc from 'fast-check';
import { edgeLevel, faceWalk, isFaceLive, isHalfEdgeLive, isVertexLive, LEVELS, type Plat } from '../../../src/arena/index.js';
import type { Level } from '../../../src/types/index.js';
import { genChain } from './gen.js';
import { framed, generator, intIn } from './support.js';

export const SIDE = 4000;
export interface Case {
  readonly level: Level;
  readonly cls: 'mandatory' | 'optional';
  readonly closed: boolean;
  readonly points: readonly (readonly [number, number])[];
  readonly pinned?: readonly number[];
}
export interface Step extends Case { readonly entity: string; readonly role: string }

const coord = fc.tuple(
  fc.oneof({ arbitrary: fc.integer({ min: 40, max: SIDE - 40 }), weight: 12 }, { arbitrary: fc.integer({ min: -80, max: SIDE + 80 }), weight: 1 }),
  fc.constantFrom(0, 0, 0, 0, 0.5, -0.5, 0.25, 0.499999),
).map(([v, f]) => v + f);
const point = fc.tuple(coord, coord);
const clamp = (v: number): number => Math.max(-80, Math.min(SIDE + 80, v));
const shapes = (walks: number): fc.Arbitrary<{ points: [number, number][]; closed: boolean }> => fc.oneof(
  { arbitrary: fc.record({ points: fc.array(point, { minLength: 1, maxLength: 10 }), closed: fc.boolean() }), weight: 6 },
  {
    arbitrary: fc.record({ a: point, b: point, k: fc.integer({ min: 3, max: 9 }), j: fc.array(fc.integer({ min: -3, max: 3 }), { minLength: 18, maxLength: 18 }), closed: fc.boolean() })
      .map(({ a, b, k, j, closed }) => ({
        points: Array.from({ length: k }, (_, i) => [Math.round(a[0] + ((b[0] - a[0]) * i) / (k - 1)) + j[2 * i], Math.round(a[1] + ((b[1] - a[1]) * i) / (k - 1)) + j[2 * i + 1]] as [number, number]),
        closed,
      })),
    weight: 2,
  },
  {
    arbitrary: fc.record({ pts: fc.array(fc.tuple(point, fc.integer({ min: 0, max: 2 }), fc.integer({ min: -24, max: 24 })), { minLength: 2, maxLength: 6 }), closed: fc.boolean() })
      .map(({ pts, closed }) => ({
        points: pts.flatMap(([q, dup, d]) => (dup === 0 ? [q] : dup === 1 ? [q, q] : [q, [clamp(q[0] + d), clamp(q[1] - d)] as [number, number]])),
        closed,
      })),
    weight: 2,
  },
  {
    arbitrary: fc.record({ a: point, dx: fc.integer({ min: -300, max: 300 }), dy: fc.integer({ min: -300, max: 300 }), w: fc.integer({ min: 0, max: 40 }), k: fc.integer({ min: 3, max: 6 }) })
      .map(({ a, dx, dy, w, k }) => {
        if (w === 0) return { points: Array.from({ length: k }, (_, i) => [clamp(Math.round(a[0]) + ((i * 3) % k) * dx / 3), clamp(Math.round(a[1]) + ((i * 3) % k) * dy / 3)] as [number, number]), closed: true };
        const len = Math.hypot(dx, dy) || 1;
        const nx = Math.round((-dy / len) * w);
        const ny = Math.round((dx / len) * w);
        const [x, y] = [Math.round(a[0]), Math.round(a[1])];
        return { points: [[x, y], [clamp(x + 4 * dx), clamp(y + 4 * dy)], [clamp(x + 4 * dx + nx), clamp(y + 4 * dy + ny)], [clamp(x + nx), clamp(y + ny)]] as [number, number][], closed: true };
      }),
    weight: 2,
  },
  {
    arbitrary: fc.record({ pts: fc.array(point, { minLength: 3, maxLength: 7 }), back: fc.nat(), closed: fc.boolean() })
      .map(({ pts, back, closed }) => ({ points: [...pts, pts[back % (pts.length - 1)], pts[pts.length - 1].map((v) => clamp(v + 333)) as [number, number]], closed })),
    weight: 2,
  },
  {
    arbitrary: fc.record({ start: point, steps: fc.array(fc.tuple(fc.integer({ min: -60, max: 60 }), fc.integer({ min: -60, max: 60 })), { minLength: 300, maxLength: 330 }) })
      .map(({ start, steps }) => {
        const out: [number, number][] = [[Math.round(start[0]), Math.round(start[1])]];
        for (const [sx, sy] of steps) {
          const [x, y] = out[out.length - 1];
          out.push([Math.max(30, Math.min(SIDE - 30, x + sx)), Math.max(30, Math.min(SIDE - 30, y + sy))]);
        }
        return { points: out, closed: false };
      }),
    weight: walks,
  },
  {
    arbitrary: fc.record({ pts: fc.array(point, { minLength: 1, maxLength: 4 }), bad: fc.constantFrom(8_388_608, -8_388_608, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY), at: fc.nat() })
      .map(({ pts, bad, at }) => {
        const out = pts.map((q) => [q[0], q[1]] as [number, number]);
        out.splice(at % (out.length + 1), 0, [bad, 1000]);
        return { points: out, closed: false };
      }),
    weight: 1,
  },
);
const chainCase = (levels: fc.Arbitrary<Level>, walks = 1): fc.Arbitrary<Case> =>
  fc.record({ level: levels, cls: fc.constantFrom('mandatory' as const, 'optional' as const), s: shapes(walks) })
    .map(({ level, cls, s }) => ({ level, cls, points: s.points, closed: s.closed && s.points.length >= 3 }));
const anyLevel = fc.integer({ min: 0, max: 4 }) as fc.Arbitrary<Level>;
const coarseLevel = fc.integer({ min: 0, max: 2 }) as fc.Arbitrary<Level>;

/**
 * Replays case `n` of a census property at `seed`: calls `each(p, step)` per chain in order; `each` inserts (or not) and
 * returns nothing. Constructive and fidelity generate from the arena as it stands, so `each` must insert.
 */
export function replay(property: string, seed: number, n: number, each: (p: Plat, s: Step) => void): void {
  const opt = { seed, path: String(n), numRuns: 1, endOnFailure: true };
  if (property === 'random') {
    fc.assert(fc.property(fc.array(chainCase(coarseLevel), { maxLength: 3 }), chainCase(anyLevel), (base, c) => {
      const p = framed(SIDE);
      [...base].sort((a, b) => a.level - b.level).forEach((b, i) => each(p, { ...b, entity: `way:b${i}`, role: 'way' }));
      each(p, { ...c, entity: 'way:x', role: 'way' });
    }), opt);
  } else if (property === 'mandatory') {
    fc.assert(fc.property(fc.array(chainCase(coarseLevel, 0), { maxLength: 2 }), chainCase(anyLevel, 0), (base, c0) => {
      const p = framed(SIDE);
      [...base].sort((a, b) => a.level - b.level).forEach((b, i) => each(p, { ...b, entity: `way:b${i}`, role: 'way' }));
      each(p, { ...c0, cls: 'mandatory', entity: 'way:m', role: 'way' });
    }), opt);
  } else if (property === 'constructive') {
    fc.assert(fc.property(fc.integer({ min: 1, max: 0x7fffffff }), (s0) => {
      const rnd = generator(s0);
      const p = framed(SIDE);
      const steps = intIn(rnd, 1, 8);
      let level = intIn(rnd, 0, 2) as Level;
      for (let s = 0; s < steps; s++) {
        if (rnd() < 0.3 && level < 4) level = (level + 1) as Level;
        const lv = rnd() < 0.1 ? (intIn(rnd, 0, 4) as Level) : level;
        const g = genChain(p, rnd, SIDE, lv);
        each(p, { level: lv, cls: g.cls, closed: g.closed, points: g.points, ...(g.pinned === undefined ? {} : { pinned: g.pinned }), entity: `way:${s}`, role: 'way' });
      }
    }), opt);
  } else if (property === 'fidelity') {
    fc.assert(fc.property(fc.integer({ min: 1, max: 0x7fffffff }), (s0) => {
      const rnd = generator(s0);
      const p = framed(4000);
      const level = intIn(rnd, 0, 2) as Level;
      const at = (): [number, number] => [intIn(rnd, 1400, 2600), intIn(rnd, 1400, 2600)];
      const chains: [number, number][][] = [];
      const k = intIn(rnd, 2, 8);
      for (let i = 0; i < k; i++) chains.push([at(), at()]);
      const poly: [number, number][] = [at()];
      for (let i = intIn(rnd, 1, 4); i > 0; i--) poly.push(at());
      chains.push(poly);
      chains.forEach((c, i) => each(p, { level, cls: 'mandatory', closed: false, points: c, entity: `arr:s${i}`, role: 'invisible' }));
    }), opt);
  } else throw new Error(`no property ${property}`);
}

/** The arena as plain data: vertices [x, y, level, flags], edges [u, w, level], faces per level as rings of flat coordinates. */
/** Vertices and edges only (the face records are not walked: mid-construction they are stale). */
export function dumpVE(p: Plat): { verts: number[][]; edges: number[][] } {
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  const id = new Map<number, number>();
  const verts: number[][] = [];
  for (let v = 0; v < p.slots.vertex.top; v++) {
    if (!isVertexLive(p, v)) continue;
    id.set(v, verts.length);
    verts.push([X[v], Y[v], p.vertices.level[v], p.vertices.flags[v]]);
  }
  const edges: number[][] = [];
  for (let e = 0; e < p.slots.pair.top; e++) {
    if (!isHalfEdgeLive(p, 2 * e)) continue;
    edges.push([id.get(O[2 * e]) as number, id.get(O[2 * e + 1]) as number, edgeLevel(p, 2 * e)]);
  }
  return { verts, edges };
}

export function dumpArena(p: Plat): { verts: number[][]; edges: number[][]; faces: number[][][][] } {
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  const id = new Map<number, number>();
  const verts: number[][] = [];
  for (let v = 0; v < p.slots.vertex.top; v++) {
    if (!isVertexLive(p, v)) continue;
    id.set(v, verts.length);
    verts.push([X[v], Y[v], p.vertices.level[v], p.vertices.flags[v]]);
  }
  const edges: number[][] = [];
  for (let e = 0; e < p.slots.pair.top; e++) {
    if (!isHalfEdgeLive(p, 2 * e)) continue;
    edges.push([id.get(O[2 * e]) as number, id.get(O[2 * e + 1]) as number, edgeLevel(p, 2 * e)]);
  }
  const faces: number[][][][] = [];
  for (const level of LEVELS) {
    const at: number[][][] = [];
    for (let f = 0; f < p.slots.face[level].top; f++) {
      if (!isFaceLive(p, level, f)) continue;
      at.push(faceWalk(p, level, f).map((r) => r.flatMap((h) => [X[O[h]], Y[O[h]]])));
    }
    faces.push(at);
  }
  return { verts, edges, faces };
}
