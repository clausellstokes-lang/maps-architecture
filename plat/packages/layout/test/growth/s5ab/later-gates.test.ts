// The strips of a later wall read the road that stands through its gate (M0-c-02 hardening round S8, line 8; C-0567;
// §4.8: "the strips stop at the corridor of every way they meet, along its whole length there"). The gate of a wall k ≥ 2 is
// a vertex of a road laid long before it, and that road may bend, run along the wall, cross it more than once, or end at
// it. Before the round every gate took a straight stub along the wall's normal, and the road itself was read by nobody. On
// a flat 400 ha site with a 30 ha first wall, by hand: roads on L1, a square second boundary, `traceStage` whole.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { isHalfEdgeLive, rowKey, rowsOn, STAGES, type HalfEdgeId, type Kernel, type KernelTx, type LatticePoint, type Plat, type StageId } from '@plat/kernel';
import { commitOuterRing, commitS3Slice, flatFixture, s3Slice } from '../../../src/index.js';
import { boundaryCrossings, traceStage, wayLines, type StageTraceResult } from '../../../src/growth/boundary.js';
import { GROUND, kernelFor, P } from './support.js';

type Pt = readonly [number, number];
type Roads = Readonly<Record<string, readonly Pt[]>>;

const L1_S4: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S4 as StageId }, stage: STAGES.S4 as StageId, rederivesFrom: STAGES.S4 as StageId, workLimit: 10_000_000 };

function densify(ring: readonly Pt[], step = 2500): LatticePoint[] {
  return ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    return Array.from({ length: n }, (_u, s) => P(Math.round(a[0] + ((b[0] - a[0]) * s) / n), Math.round(a[1] + ((b[1] - a[1]) * s) / n)));
  });
}

/** The second boundary: an 800 m square; and one that reaches to 10 m from the north frame (y = 100 000). */
const SQUARE: readonly Pt[] = [[-40000, -40000], [40000, -40000], [40000, 40000], [-40000, 40000]];
const NORTH: readonly Pt[] = [[-40000, -40000], [40000, -40000], [40000, 99000], [-40000, 99000]];
/** Mirrored in the x axis, still counter-clockwise: 10 m from the south frame. */
const south = (l: readonly Pt[]): Pt[] => l.map(([x, y]): Pt => [x, -y]);
const SOUTH: readonly Pt[] = south(NORTH).reverse();

/** Stage 2's trace and strips over the roads given (their ways laid in this order, 10 m wide), the gates every crossing. */
function lay(outline: readonly Pt[], roads: Roads): { plat: Plat; k: Kernel; r: ReturnType<typeof traceStage>; gates: number } {
  const site = flatFixture(1, { frameAreaHa: 400, walledHa: 30 });
  const slice = s3Slice(site);
  const { plat, k } = kernelFor(site);
  expect(commitOuterRing(site, k).ok).toBe(true);
  const c = commitS3Slice(slice, k, { outerRing: 'present' });
  if (!c.ok) throw new Error(`later-gates.test: S3's commits were refused: ${c.code} ${c.detail}`);
  for (const [id, pts] of Object.entries(roads)) {
    const w = k.tx(L1_S4, (o) => k.geom.insertChain(o, pts.map(([x, y]) => P(x, y)), [{ role: 'way', entity: `way:${id}` }], 'mandatory', {}));
    if (!w.ok) throw new Error(`later-gates.test: way:${id} was refused: ${w.code} ${w.detail}`);
  }
  const ids = Object.keys(roads).map((id) => `way:${id}`);
  const out = densify(outline);
  const xs = boundaryCrossings(out, wayLines(k, ids), site.centre);
  const r = traceStage(2, out, xs, slice, c.value.plaza, c.value.traced.line, k, { firstOrdinal: 100, ways: ids.map((id) => ({ id, width: 1000 as never })) });
  return { plat, k, r, gates: xs.length };
}

function laid(l: ReturnType<typeof lay>): StageTraceResult {
  if (!l.r.ok) throw new Error(`later-gates.test: refused: ${l.r.code} ${l.r.detail}`);
  return l.r.value;
}

/** Metres of road (sampled every metre, 30 cm to each side of its line) with a strip of the second wall beside it. */
function roadInStrip(plat: Plat, k: Kernel): number {
  const v = k.view(GROUND, 1);
  const strip = (x: number, y: number): boolean => {
    const at = k.geom.pointLocate(GROUND, 1, P(Math.round(x), Math.round(y)));
    return at.on === 'face' && (v.owner(at.face) ?? '').startsWith('wall_strip:2');
  };
  let m = 0;
  for (let h = 0; h < 2 * plat.slots.pair.top; h += 2) {
    if (!isHalfEdgeLive(plat, h as HalfEdgeId)) continue;
    if (!rowsOn(plat, 'edge', h as HalfEdgeId).some((r) => rowKey(plat, r).role === 'way')) continue;
    const [a, b] = [plat.halfEdges.origin[h], plat.halfEdges.origin[h ^ 1]].map((q) => ({ x: plat.vertices.x[q], y: plat.vertices.y[q] }));
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(1, Math.ceil(l / 100));
    for (let i = 0; i < n; i += 1) {
      const f = (i + 0.5) / n;
      const x = a.x + (b.x - a.x) * f;
      const y = a.y + (b.y - a.y) * f;
      const ux = (-(b.y - a.y) / l) * 30;
      const uy = ((b.x - a.x) / l) * 30;
      if (strip(x + ux, y + uy) || strip(x - ux, y - uy)) m += l / n / 100;
    }
  }
  return m;
}

describe("a later wall's strips and the road that stands through its gate (C-0567)", () => {
  it('R1: a road that runs 150 m along the wall outside its gate: no metre of it in a strip', { timeout: 120_000 }, () => {
    const l = lay(SQUARE, { a: [[0, 34000], [0, 39500], [0, 40500], [3000, 41200], [15000, 41300], [20000, 50000]] });
    expect(laid(l).strips.loose).toEqual([]);
    expect(l.gates).toBe(1);
    expect(roadInStrip(l.plat, l.k)).toBe(0);
  });

  it('R2: one road through the wall three times is one corridor: three strips a side, no setback line loose', { timeout: 120_000 }, () => {
    // A notch in the wall's north side; the road goes out through its floor and through its east wall, back in between.
    const notch: readonly Pt[] = [[-40000, -40000], [40000, -40000], [40000, 40000], [12000, 40000], [12000, 33500], [-12000, 33500], [-12000, 40000], [-40000, 40000]];
    const l = lay(notch, { a: [[0, 31500], [0, 37000], [18000, 37000], [20000, 45000]] });
    expect(l.gates).toBe(3);
    const s = laid(l).strips;
    expect(s.faces).toEqual({ inner: 3, outer: 3 });
    expect(s.loose).toEqual([]);
    expect(roadInStrip(l.plat, l.k)).toBe(0);
  });

  // The frame 10 m outside the gate: the glacis line is cut by it and the outer strip is closed by a cap from the wall out
  // along the road to the border, whichever way the road runs.
  for (const [name, outline, road] of [
    ['the north frame, straight', NORTH, [[0, 34000], [0, 90000], [0, 100000]]],
    ['the south frame, straight', SOUTH, south([[0, 34000], [0, 90000], [0, 100000]])],
    ['the south frame, laid from the border in', SOUTH, south([[0, 100000], [0, 90000], [0, 34000]])],
    ['the south frame, along the wall', SOUTH, south([[0, 34000], [0, 98500], [0, 99200], [8000, 99400], [9000, 100000]])],
  ] as const) {
    it(`R3: a gate 10 m from ${name}: the strips commit, no road in them`, { timeout: 120_000 }, () => {
      const l = lay(outline, { a: road });
      const s = laid(l).strips;
      expect(s.faces.inner).toBeGreaterThan(0);
      expect(s.faces.outer).toBeGreaterThan(0);
      expect(roadInStrip(l.plat, l.k)).toBe(0);
    });
  }

  it('R4, R5: a road that ends at its gate, one that starts there, two that meet there: the stand-in along the normal, both sides of the wall, as before the round', { timeout: 240_000 }, () => {
    const cases: readonly Roads[] = [
      { a: [[0, 34000], [0, 37000], [0, 40000]] },
      { a: [[0, 40000], [0, 43000], [0, 60000]] },
      { a: [[0, 34000], [0, 40000]], b: [[0, 40000], [0, 60000]] },
    ];
    const lines = cases.map((roads) => {
      const l = lay(SQUARE, roads);
      const s = laid(l).strips;
      expect(l.gates).toBeGreaterThan(0);
      expect(s.faces).toEqual({ inner: 1, outer: 1 });
      expect(s.loose).toEqual([]);
      return s.lines;
    });
    // The stand-in's corridor, 7 m to each side of the gate, on the side the road does not run on too.
    for (const s of lines) {
      for (const [side, y] of [['inner', 39200], ['outer', 41500]] as const) {
        const ends = s[side].flatMap((c) => c.filter((q) => q.y === y && Math.abs(q.x) === 700).map((q) => q.x)).sort((a, b) => a - b);
        expect(ends).toEqual([-700, 700]);
      }
    }
    // Point for point the lines the tree before the round laid for the road that ends at its gate and for the one that starts
    // there; the two that meet there (two gates on one vertex) take the same ones, once.
    const digest = (v: unknown): string => createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 16);
    // (recorded anew by M0-c-04 S9 for the exact engine's setback lines of M0-c-02 S10, after the promises above were read).
    expect(lines.map(digest)).toEqual(['b18156ebde0cb1f6', 'b18156ebde0cb1f6', 'b18156ebde0cb1f6']);
  });

  it('R4: a T at the gate whose ending road stands first in the arena: the road that passes is read', { timeout: 120_000 }, () => {
    const l = lay(SQUARE, { b: [[6000, 60000], [0, 40000]], a: [[0, 34000], [0, 40000], [0, 60000]] });
    const s = laid(l).strips;
    expect(s.faces.inner).toBeGreaterThan(0);
    expect(s.faces.outer).toBeGreaterThan(0);
  });
});
