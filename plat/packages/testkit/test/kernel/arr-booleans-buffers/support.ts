// Support for M0-a-08's oracle-agreement tests (§3.7 "Oracles, not fallbacks", §13.1's differential agreement; the
// placement of C-0122): the cases — M0-k-01's arbitraries and the booleans, buffer, offsetFace and inset cases of
// M0-k-02's constructive set — and the judge that runs our operation (reached only through @plat/kernel's export, the
// arr/index.ts lines of M0-a-08), each oracle (M0-k-03), the region judge and the report. Every case records its verdict
// against each oracle in an `OracleReport`. Our output is also held to the hard ring checks on EVERY case (§3.7 (i): "0
// invalid outputs"), no oracle asked: simple rings, no two edges crossing or overlapping, every hole inside an outer ring;
// an edge under `minEdge` is lawful (§3.7), and a warning is a fault, for nothing is attracted.
//
// HOW A CASE IS JUDGED (hardening round S7): by testkit/src/invariants/regionJudge.ts, the one home of the rules — the area
// within the perimeter × 1 cm, every face larger than a shard within its own perimeter × √2 cm, and the face count in the
// order that file states —, on §3.7's strict side at every seed: our engine attracts nothing, so every draw is an
// unattracted one, and §13.1's vacuity guard counts them all. A count no step settles is a NECK, counted and printed with
// its input: at most `neckCap` a run, per operation and oracle, at every seed.
//
// OUR ENGINE'S REFUSALS. A refusal is judged like a result: `empty` and `collapsed` as no rings, E_NON_CONVEX on a face the
// exact check calls so, E_OUT_OF_RANGE where an outward inset leaves the lattice; any other — E_INVARIANT, the engine's own
// check, among them — is a failure with its case. The face services' setup refusals (`arenaFaceOr`: the test's own
// insertion of a face) are no result of ours: counted and reported apart.
//
// WHAT BINDS WHERE (Q212). Asserted at every seed and size: no failure, no invalid output, every case accounted for, the
// necks' cap, the vacuity guard. Asserted on the FAMILY'S OWN DRAW only (`ownDraw`), and reported at any other seed
// with the words 'not asserted: a replay seed': the two counts that were measured on one draw and hold on no other by
// right — the oracles' counted refusals (`agreementRefusalCap`) and N-40's 1 % condition.
import { appendFileSync } from 'node:fs';
import fc from 'fast-check';
import { expect } from 'vitest';
import {
  attachIndex,
  booleans,
  buffer,
  createPlat,
  faceEdges,
  faceHoles,
  faceRings,
  insertChain,
  insertTx,
  insetRing,
  isFaceLive,
  LATTICE,
  offsetFace,
  snap,
  type Cm,
  type FaceId,
  type InsertTx,
  type KernelResult,
  type LatticePoint,
  type PlatKey,
  type Warning,
} from '@plat/kernel';
import { arb, fuzzParams, fuzzRuns, seedFamily } from '../../../src/fuzz/index.js';
import { constructiveCase } from '../../../src/constructive/index.js';
import type { ConstructiveInput } from '../../../src/constructive/types.js';
import {
  isOracleRefusal,
  oracleBoolean,
  oracleBuffer,
  OracleReport,
  UNATTRACTED_DRAW_MIN,
  symDiffArea,
  type OracleResult,
  type Verdict,
} from '../../../src/oracles/index.js';
import { dedupe, perimeterOf } from '../../../src/oracles/rings.js';
import { judgeRegion, neckCap, regionProblems } from '../../../src/invariants/regionJudge.js';
import { ORACLE_ENGINES, type BooleanOp, type EndKind, type FillRule, type JoinKind, type OracleEngine, type Ring } from '../../../src/oracles/types.js';

/** Every generated coordinate lies in ±2¹⁶ cm (M0-k-01's smallest range), so two operands meet often. */
export const LIMIT_CM = 65_536;

/**
 * At every size the unattracted cases must make at least this share of an operation's draws (C-0196 (7)): with
 * `min(10⁵, ⌈share × runs⌉)` asserted, the nightly 10⁶ run asserts §13.1's 10⁵ guard exactly and the PR's 10⁴ a floor
 * of 1 000. Since hardening round S7 every judged draw is an unattracted one, so the guard holds the draw count alone.
 */
export const MIN_UNATTRACTED_SHARE = 0.1;

/** One operand: its rings (outer counter-clockwise, holes clockwise; a self-touching or crossing ring as drawn). */
export type Operand = LatticePoint[][];

const sized = { limitCm: LIMIT_CM, sizeCm: [300, 30_000] as const };

/** The operand families of M0-k-01 (§13.1 (1)): simple, holed, thin, near-collinear, self-touching, snapped regular. */
export const operandArb: fc.Arbitrary<Operand> = fc.oneof(
  { weight: 4, arbitrary: arb.polygon({ ...sized, vertices: [3, 16] }).map((r) => [r]) },
  { weight: 2, arbitrary: arb.holedPolygon({ ...sized, holes: [1, 2] }).map((h) => h.polygon.map((r) => r.slice())) },
  { weight: 1, arbitrary: arb.thin({ limitCm: LIMIT_CM }).map((r) => [r]) },
  { weight: 1, arbitrary: arb.nearCollinear({ limitCm: LIMIT_CM }).map((r) => [r]) },
  { weight: 1, arbitrary: arb.selfTouching({ limitCm: LIMIT_CM }).map((r) => [r]) },
  { weight: 2, arbitrary: arb.regularSnapped({ limitCm: LIMIT_CM, sizeCm: [300, 30_000] }).map((r) => [r]) },
);

function translated(o: Operand, dx: number, dy: number): Operand {
  return o.map((r) => r.map((p) => ({ x: (p.x + dx) as Cm, y: (p.y + dy) as Cm })));
}

function inRange(o: Operand): boolean {
  return o.every((r) => r.every((p) => Math.abs(p.x) < 1 << 22 && Math.abs(p.y) < 1 << 22));
}

/** The constructive case's draw (an M0 case: an input), by id and fast-check's seed. */
function drawCase(id: string, seed: number): ConstructiveInput {
  const c = constructiveCase(id);
  if (c === undefined) throw new Error(`support: no constructive case ${id}`);
  const d = c.generate(seed);
  if (d.kind !== 'input') throw new Error(`support: ${id} is deferred`);
  return d;
}

const seedArb = fc.integer({ min: 0, max: 0x7fff_ffff });

/** A boolean case: the operation, the fill rule, the two operands and where they came from. */
export interface BooleanCase {
  op: BooleanOp;
  fill: FillRule;
  a: Operand;
  b: Operand;
  source: string;
}

const fillArb = fc.constantFrom<FillRule>('nonzero', 'evenodd');

/** Boolean operands for one operation: two independent draws, a draw and its small translate, or M0-k-02's empty case. */
export function booleanCaseArb(op: BooleanOp): fc.Arbitrary<BooleanCase> {
  const independent = fc.record({ a: operandArb, b: operandArb, fill: fillArb }).map(({ a, b, fill }) => ({ op, fill, a, b, source: 'arb' }));
  const shifted = fc
    .record({ a: operandArb, dx: fc.integer({ min: -3_000, max: 3_000 }), dy: fc.integer({ min: -3_000, max: 3_000 }), fill: fillArb })
    .map(({ a, dx, dy, fill }) => ({ op, fill, a, b: translated(a, dx, dy), source: 'arb-shifted' }));
  const constructive = seedArb.map((seed) => {
    const d = drawCase('limit/no-input-booleans-empty', seed);
    return { op, fill: 'nonzero' as FillRule, a: [d.rings.a.slice()], b: [d.rings.b.slice()], source: 'limit/no-input-booleans-empty' };
  });
  return fc
    .oneof({ weight: 6, arbitrary: independent }, { weight: 3, arbitrary: shifted }, { weight: 1, arbitrary: constructive })
    .filter((c) => inRange(c.a) && inRange(c.b));
}

/** A buffer case. */
export interface BufferCase {
  chains: LatticePoint[][];
  w: number | number[];
  joins: JoinKind;
  ends: EndKind;
  source: string;
}

const joinArb = fc.constantFrom<JoinKind>('round', 'square', 'miter');
const endArb = fc.constantFrom<EndKind>('round', 'square', 'flat');

/** M0-k-01's chain families for buffers, each drawn whole for one case (its source names it). */
const chainFamilies: readonly { name: string; weight: number; arb: fc.Arbitrary<LatticePoint[]> }[] = [
  { name: 'chain', weight: 4, arb: arb.chain({ limitCm: LIMIT_CM, vertices: [2, 12], sizeCm: [50, 5_000] }) },
  { name: 'stroke', weight: 2, arb: arb.stroke({ limitCm: LIMIT_CM, sizeCm: [200, 16_000] }) },
  { name: 'thin', weight: 1, arb: arb.thin({ limitCm: LIMIT_CM, shape: 'chain' }) },
  { name: 'near-collinear', weight: 1, arb: arb.nearCollinear({ limitCm: LIMIT_CM, shape: 'chain' }) },
];

/**
 * Buffer cases: 1–3 chains of one family, one half-width or one per point, every join and end; open chains of long
 * steps under half-widths from 1 m to a quarter of the shortest step (`arb-chain-sparse`: the strips meet only near
 * their joins and every round chord is longer than `minEdge`, the cases §3.7's strict comparison reads); and M0-k-02's
 * buffer cases.
 */
export const bufferCaseArb: fc.Arbitrary<BufferCase> = fc.oneof(
  {
    weight: 12,
    arbitrary: fc
      .record({
        chains: fc.array(arb.chain({ limitCm: LIMIT_CM, vertices: [2, 4], sizeCm: [1_000, 8_192] }), { minLength: 1, maxLength: 2 }),
        tenths: fc.integer({ min: 1, max: 1_000 }),
        joins: joinArb,
        ends: endArb,
      })
      .map(({ chains, tenths, joins, ends }) => {
        let shortest = Infinity;
        for (const c of chains) for (let i = 1; i < c.length; i += 1) shortest = Math.min(shortest, Math.hypot(c[i].x - c[i - 1].x, c[i].y - c[i - 1].y));
        const w = 100 + Math.floor(((Math.max(400, Math.min(shortest, 8_192)) / 4 - 100) * tenths) / 1_000);
        return { chains, w, joins, ends, source: 'arb-chain-sparse' };
      }),
  },
  ...chainFamilies.map((f) => ({
    weight: f.weight * 2,
    arbitrary: fc
      .record({
        chains: fc.array(f.arb, { minLength: 1, maxLength: 3 }),
        uniform: fc.boolean(),
        w: fc.integer({ min: 1, max: 2_000 }),
        ws: fc.array(fc.integer({ min: 1, max: 2_000 }), { minLength: 128, maxLength: 128 }),
        joins: joinArb,
        ends: endArb,
      })
      .map(({ chains, uniform, w, ws, joins, ends }) => {
        const n = chains.reduce((s, c) => s + c.length, 0);
        const per = Array.from({ length: n }, (_, i) => ws[i % ws.length]);
        return { chains, w: uniform ? w : per, joins, ends, source: `arb-${f.name}` };
      }),
  })),
  {
    weight: 4,
    arbitrary: fc
      .record({ id: fc.constantFrom('further/buffer-miter-joins', 'further/buffer-square-joins', 'further/buffer-flat-ends', 'limit/no-input-buffer-empty'), seed: seedArb })
      .map(({ id, seed }) => {
        const d = drawCase(id, seed);
        const p = d.params;
        return {
          chains: Object.values(d.chains).map((c) => c.slice()),
          w: Number(p.halfWidthCm),
          joins: p.joins as JoinKind,
          ends: p.ends as EndKind,
          source: id,
        };
      }),
  },
).filter((c) => c.chains.every((ch) => ch.every((p) => Math.abs(p.x) < 1 << 22 && Math.abs(p.y) < 1 << 22)));

/** A face case: the rings entered into an arena, the distance(s) and where they came from. */
export interface FaceCase {
  rings: LatticePoint[][];
  /** offsetFace: one distance, or a list cycled over the face's edges. insetRing: dists[0]. */
  dists: number[];
  source: string;
}

/** Faces for offsetFace: simple and holed polygons, snapped regular rings; and M0-k-02's empty-offset case. */
export const offsetCaseArb: fc.Arbitrary<FaceCase> = fc.oneof(
  {
    weight: 9,
    arbitrary: fc
      .record({
        rings: fc.oneof(
          arb.polygon({ ...sized, vertices: [3, 14] }).map((r) => [r]),
          arb.holedPolygon({ ...sized, holes: [1, 2] }).map((h) => h.polygon.map((r) => r.slice())),
          arb.regularSnapped({ limitCm: LIMIT_CM, sizeCm: [300, 30_000] }).map((r) => [r]),
        ),
        dists: fc.array(fc.integer({ min: 0, max: 3_000 }), { minLength: 1, maxLength: 6 }),
      })
      .map(({ rings, dists }) => ({ rings, dists, source: 'arb' })),
  },
  {
    weight: 1,
    arbitrary: seedArb.map((seed) => {
      const d = drawCase('limit/no-input-offsetface-empty', seed);
      return { rings: [d.rings.face.slice()], dists: (d.params.perEdgeCm as readonly number[]).slice(), source: 'limit/no-input-offsetface-empty' };
    }),
  },
);

/** Convex faces and distances for insetRing: snapped regular rings, rotated rectangles; and M0-k-02's inset cases. */
export const insetCaseArb: fc.Arbitrary<FaceCase> = fc.oneof(
  {
    weight: 8,
    arbitrary: fc
      .record({
        ring: fc.oneof(arb.regularSnapped({ limitCm: LIMIT_CM, sizeCm: [300, 30_000] }), arb.polygon({ ...sized, vertices: [3, 3] })),
        d: fc.oneof(fc.integer({ min: -3_000, max: 3_000 }), fc.integer({ min: 0, max: 30_000 })),
      })
      .map(({ ring, d }) => ({ rings: [ring], dists: [d], source: 'arb' })),
  },
  {
    weight: 2,
    arbitrary: fc
      .record({ id: fc.constantFrom('further/inset-zero', 'further/inset-negative', 'further/inset-non-convex', 'limit/no-input-insetring-empty'), seed: seedArb })
      .map(({ id, seed }) => {
        const d = drawCase(id, seed);
        return { rings: [d.rings.face.slice()], dists: [Number(d.params.dCm)], source: id };
      }),
  },
);

// ── the arena a face service reads ──

const KEY: PlatKey = { layer: 'ground', part: 0 };

/** The rings entered as closed chains into a fresh arena and the bounded face holding every hole; null when the arena refused them. */
export function arenaFace(rings: readonly (readonly LatticePoint[])[]): { tx: InsertTx; face: FaceId } | null {
  const r = arenaFaceOr(rings);
  return r === null || 'refusal' in r ? null : r;
}

/**
 * `arenaFace`, or the refusal `insertChain` met entering a ring (the case's setup: insertChain alone on a fresh arena,
 * so such a refusal is insertChain's by construction); null when no bounded face holds the rings.
 */
export function arenaFaceOr(rings: readonly (readonly LatticePoint[])[]): { tx: InsertTx; face: FaceId } | { refusal: { code: string; detail: string } } | null {
  const plat = createPlat(KEY, { widthCm: (1 << 24) as Cm, heightCm: (1 << 24) as Cm, aspect: 1, marginShare: 0 });
  attachIndex(plat, { gridCellCm: 1_024 });
  const tx = insertTx(plat, 0);
  for (let i = 0; i < rings.length; i += 1) {
    const r = insertChain(tx, rings[i].slice(), [{ role: 'way', entity: `way:${String(i)}` }], 'mandatory', { closed: true });
    if (!r.ok) return { refusal: { code: r.code, detail: r.detail } };
  }
  // The face the rings bound: its outer ring runs through the first ring's lowest-leftmost point (the arena's own frame
  // face holds that ring as a hole, never as its outer ring); among such faces the one holding the most holes, then the
  // one with the smallest outer area.
  let low = rings[0][0];
  for (const p of rings[0]) if (p.y < low.y || (p.y === low.y && p.x < low.x)) low = p;
  let face = -1;
  let bestHoles = -1;
  let bestArea = Infinity;
  for (let f = 0; f < plat.slots.face[0].top; f += 1) {
    if (!isFaceLive(plat, 0, f)) continue;
    const outer = faceRings(plat, 0, f)[0];
    if (!outer.some((p) => p.x === low.x && p.y === low.y)) continue;
    let a = 0;
    for (let i = 0; i < outer.length; i += 1) {
      const q = outer[(i + 1) % outer.length];
      a += outer[i].x * q.y - q.x * outer[i].y;
    }
    if (!(a > 0)) continue;
    const h = faceHoles(plat, 0, f).length;
    if (h > bestHoles || (h === bestHoles && a < bestArea)) {
      bestHoles = h;
      bestArea = a;
      face = f;
    }
  }
  return face < 0 ? null : { tx, face };
}

/** The face's rings, read back from `faceEdges` (the order the distances follow). */
export function ringsOfEdges(edges: readonly { a: LatticePoint; b: LatticePoint }[]): Ring[] {
  const out: Ring[] = [];
  let cur: LatticePoint[] = [];
  for (let i = 0; i < edges.length; i += 1) {
    const e = edges[i];
    cur.push(e.a);
    const next = edges[i + 1];
    if (next === undefined || next.a.x !== e.b.x || next.a.y !== e.b.y || (cur[0].x === e.b.x && cur[0].y === e.b.y)) {
      out.push(cur);
      cur = [];
    }
  }
  return out;
}

/** Is the ring convex — every turn a left turn or straight (exact, BigInt), and counter-clockwise? */
export function convexCcw(ring: readonly LatticePoint[]): boolean {
  const n = ring.length;
  if (n < 3) return false;
  let left = 0;
  for (let i = 0; i < n; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % n];
    const c = ring[(i + 2) % n];
    const o = (BigInt(b.x) - BigInt(a.x)) * (BigInt(c.y) - BigInt(a.y)) - (BigInt(b.y) - BigInt(a.y)) * (BigInt(c.x) - BigInt(a.x));
    if (o < 0n) return false;
    if (o > 0n) left += 1;
  }
  return left > 0;
}

// ── the oracle side of the face services ──

function snapped(x: number, y: number): LatticePoint {
  const s = snap(x, y);
  if (!s.ok) throw new Error(`support: oracle point out of range ${String(x)}, ${String(y)}`);
  return s.value;
}

/** The distance from p to the segment a–b (doubles; the harness's own geometry). */
function distPointSegment(p: LatticePoint, a: LatticePoint, b: LatticePoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/**
 * The oracle's offsetFace: the face less the union of every edge's round-ended buffer at its own distance, both
 * through the engine's own boolean (§3.4's definition, "face − ⋃ buffer(edgeᵢ, dᵢ)"). The perimeter is the face's and
 * the result's boundary length (the two operands' perimeter of §3.7, the edges' buffers standing for the face's edges).
 */
export function oracleOffset(rings: readonly Ring[], edges: readonly { a: LatticePoint; b: LatticePoint }[], d: readonly number[], engine: OracleEngine): OracleResult {
  const chains: LatticePoint[][] = [];
  const ws: number[] = [];
  edges.forEach((e, i) => {
    if (d[i] > 0) {
      chains.push([e.a, e.b]);
      ws.push(d[i], d[i]);
    }
  });
  if (chains.length === 0) return { ok: true, engine, rings: rings.map((r) => r.slice()), perimeterCm: 2 * perimeterOf(rings) };
  // An edge set back by at least its farthest distance from the face covers the face — the distance to a segment is
  // convex, so over the face (inside its vertices' hull) it is largest at a vertex — and the exact result is empty:
  // read from the geometry, not from our engine (the oracles' buffers would reach far past the face there, where
  // polygon-clipping is fragile).
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const r of rings) {
    for (const p of r) {
      x0 = Math.min(x0, p.x);
      y0 = Math.min(y0, p.y);
      x1 = Math.max(x1, p.x);
      y1 = Math.max(y1, p.y);
    }
  }
  const covers = edges.some((e, i) => {
    let far = 0;
    for (const r of rings) for (const p of r) far = Math.max(far, distPointSegment(p, e.a, e.b));
    return d[i] > 0 && d[i] >= far;
  });
  if (covers || d.some((di) => di >= Math.hypot(x1 - x0, y1 - y0))) return { ok: true, engine, rings: [], perimeterCm: perimeterOf(rings) };
  // The construction runs about the face's box centre (an exact integer translation; the offset commutes with it), so
  // a face near the lattice's edge keeps the edges' buffers inside the range.
  const cx = Math.round((x0 + x1) / 2);
  const cy = Math.round((y0 + y1) / 2);
  const move = (p: LatticePoint, sx: number, sy: number): LatticePoint => ({ x: (p.x + sx) as Cm, y: (p.y + sy) as Cm });
  const local = rings.map((r) => r.map((p) => move(p, -cx, -cy)));
  const buf = oracleBuffer(
    chains.map((c) => c.map((p) => move(p, -cx, -cy))),
    ws,
    'round',
    'round',
    engine,
  );
  if (!buf.ok) return buf;
  const res = oracleBoolean('difference', local, buf.rings, 'nonzero', engine);
  if (!res.ok) return res;
  const back = res.rings.map((r) => r.map((p) => move(p, cx, cy)));
  return { ...res, rings: back, perimeterCm: perimeterOf(rings) + perimeterOf(back) };
}

/** The limit on a strip's reach plus the ring's diagonal in the construction's frame (§3.2 (1)'s 2²³ with room to spare). */
export const INSET_FRAME_CM = 4_000_000;

/** A coordinate rounded to the nearest centimetre, a half away from zero (the kernel's `snap` rule), never refused. */
function roundHalfAwayCm(v: number): number {
  return v < 0 ? -Math.round(-v) : Math.round(v);
}

/**
 * The exponent k of the oracleInset construction's 2ᵏ-scaled frame: the largest k ≥ 0 with 2ᵏ · reachCm below
 * `INSET_FRAME_CM`, or −1 when even the unscaled frame does not fit (C-0196 (7) as amended by C-0261).
 */
export function insetFrameExponent(reachCm: number): number {
  if (!(Number.isFinite(reachCm) && reachCm >= 0 && reachCm < INSET_FRAME_CM)) return -1;
  let k = 0;
  while (k < 30 && 2 ** (k + 1) * reachCm < INSET_FRAME_CM) k += 1;
  return k;
}

/**
 * The oracle's insetRing of a convex counter-clockwise ring by dCm (inward when positive, outward when negative): a box
 * well beyond the result less, for every edge, the half-plane strip on the far side of the edge's line moved by dCm —
 * a long quadrilateral — through the engine's own boolean. No half-plane clipping of ours is used.
 *
 * The construction runs in a frame scaled by S = 2ᵏ about the ring's box centre, k the largest that keeps the strips'
 * reach inside `INSET_FRAME_CM` (`insetFrameExponent`): the strips' far corners lie ~L away from the ring, so snapping
 * them to the lattice tilts the moved edge line by up to ~0.7 cm where it meets the result; in the scaled frame that
 * error is ~0.7 / S cm, and the engine's own rounding of the crossings is ~0.7 / S too. The result is divided by S
 * (exact: a power of two) and rounded to the nearest centimetre once. At moderate angles the construction's error is
 * then about the one rounding our engine's answer also carries; it is not one rounding everywhere: at a very sharp
 * vertex the strips' residual tilt (≈ 0.7 ÷ S cm) is multiplied by 1 ÷ sin(θ ÷ 2) at the tip, and outward a long
 * spike leaves k small, so the oracle's vertices there can lie farther from the exact boundary (up to 28.6 cm measured
 * on thin triangles, with every agreement ratio still ≤ 0.50; C-0376). Unscaled (S = 1), the double rounding could put
 * an exact-mitred outward inset's vertices 0.6 cm off, all outward, past the unattracted bound on a correct answer of
 * ours (C-0261).
 */
export function oracleInset(ring: Ring, dCm: number, engine: OracleEngine): OracleResult {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of ring) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  // The construction runs about the ring's box centre (an exact integer translation; the inset commutes with it), so a
  // ring near the lattice's edge keeps its strips inside the range.
  const cx = Math.round((x0 + x1) / 2);
  const cy = Math.round((y0 + y1) / 2);
  const local = ring.map((p) => ({ x: p.x - cx, y: p.y - cy }));
  const diag = Math.hypot(x1 - x0, y1 - y0);
  // How far the result reaches beyond the ring: outward, a corner of interior angle θ moves |d| ÷ sin(θ/2).
  let spike = 0;
  const n = local.length;
  if (dCm < 0) {
    for (let i = 0; i < n; i += 1) {
      const a = local[(i + n - 1) % n];
      const v = local[i];
      const b = local[(i + 1) % n];
      const la = Math.hypot(a.x - v.x, a.y - v.y);
      const lb = Math.hypot(b.x - v.x, b.y - v.y);
      if (la === 0 || lb === 0) continue;
      const cos = ((a.x - v.x) * (b.x - v.x) + (a.y - v.y) * (b.y - v.y)) / (la * lb);
      const sinHalf = Math.sqrt(Math.max(0, (1 - cos) / 2));
      spike = Math.max(spike, sinHalf > 0 ? -dCm / sinHalf : Infinity);
    }
  }
  const E = Math.ceil(diag / 2 + spike + Math.abs(dCm) + 1_000);
  const L = 2 * (diag + 2 * E);
  const k = insetFrameExponent(L + diag);
  if (k < 0) return { ok: false, engine, error: 'inset oracle: the outward corner reaches past the lattice', refused: true };
  const S = 2 ** k;
  // the ring, the box and the distances in the scaled frame (exact: integers times a power of two)
  const sl = local.map((p) => ({ x: p.x * S, y: p.y * S }));
  const sd = dCm * S;
  const sE = E * S;
  const sL = L * S;
  const lx0 = (x0 - cx) * S;
  const ly0 = (y0 - cy) * S;
  const lx1 = (x1 - cx) * S;
  const ly1 = (y1 - cy) * S;
  // inward the result lies inside the ring; outward inside a box beyond the ring by the corners' reach
  const base: Ring =
    dCm > 0
      ? sl.map((p) => snapped(p.x, p.y))
      : [snapped(lx0 - sE, ly0 - sE), snapped(lx1 + sE, ly0 - sE), snapped(lx1 + sE, ly1 + sE), snapped(lx0 - sE, ly1 + sE)];
  const strips: Ring[] = [];
  for (let i = 0; i < n; i += 1) {
    const a = sl[i];
    const b = sl[(i + 1) % n];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len === 0) continue;
    const ux = (b.x - a.x) / len;
    const uy = (b.y - a.y) / len;
    // the inward (left) normal of a counter-clockwise ring
    const nx = -uy;
    const ny = ux;
    const p = (s: number, t: number): LatticePoint => snapped(a.x + s * ux + t * nx, a.y + s * uy + t * ny);
    strips.push([p(-sL, sd - sL), p(len + sL, sd - sL), p(len + sL, sd), p(-sL, sd)]);
  }
  const res = oracleBoolean('difference', [base], strips, 'nonzero', engine);
  if (!res.ok) return res;
  // back to centimetres: divided by S (exact) and moved back by the integer centre, then rounded once; a ring the
  // rounding leaves without area (a sliver under a centimetre) is dropped
  const back = res.rings
    .map((r) => dedupe(r.map((p) => ({ x: roundHalfAwayCm(p.x / S + cx) as Cm, y: roundHalfAwayCm(p.y / S + cy) as Cm }))))
    .filter((r) => r.length >= 3 && signedArea2(r) !== 0);
  return { ...res, rings: back, perimeterCm: perimeterOf([ring]) + perimeterOf(back) };
}

/** Twice the signed area of a ring. */
function signedArea2(r: readonly LatticePoint[]): number {
  let a = 0;
  for (let i = 0; i < r.length; i += 1) {
    const q = r[(i + 1) % r.length];
    a += r[i].x * q.y - q.x * r[i].y;
  }
  return a;
}

// ── the judge ──

/** The holes (clockwise rings) inside no outer ring: none in a valid set, whose edges meet at vertices only. */
export function strayHoles(rings: readonly Ring[]): number {
  const outer = rings.filter((r) => signedArea2(r) > 0);
  // a hole's edge meets the outer ring at vertices at most, so its middle is off every ring: the crossings of a ray to +x
  const inside = (r: Ring, x2: number, y2: number): boolean =>
    r.reduce((odd, a, i) => {
      const b = r[(i + 1) % r.length];
      if (2 * a.y > y2 === 2 * b.y > y2) return odd;
      return (b.x - a.x) * (y2 - 2 * a.y) - (b.y - a.y) * (x2 - 2 * a.x) > 0 === b.y > a.y ? !odd : odd;
    }, false);
  return rings.filter((h) => signedArea2(h) < 0 && !outer.some((r) => inside(r, h[0].x + h[1].x, h[0].y + h[1].y))).length;
}

/** Faults of ours no oracle is needed to see: an invalid ring set, a hole in no outer ring, a warning. */
export function ownProblems(ours: KernelResult<Ring[]> | readonly Ring[]): string[] {
  const r = Array.isArray(ours) ? { ok: true as const, value: ours as Ring[], warnings: [] } : (ours as KernelResult<Ring[]>);
  const out = r.ok ? regionProblems(r.value).map((p) => `invalid: ${p}`) : [];
  if (r.ok && out.length === 0 && strayHoles(r.value) > 0) out.push('invalid: a hole in no outer ring');
  if (warningsOf(r).length > 0) out.push('a warning where nothing is attracted');
  return out;
}

/** The warnings of our result (an empty result's refusal carries them, C-0196 (4)). */
export function warningsOf(ours: KernelResult<Ring[]>): Warning[] {
  if (ours.ok) return ours.warnings;
  const w = (ours as { warnings?: Warning[] }).warnings;
  return w ?? [];
}

/**
 * The step that refused (the spec note N-39): the oracle's own answer on the case's operands (`own`), the area of
 * |ours Δ oracle| through the oracle's own xor (`measure`), or the same area through the other oracle (`cross-check`).
 */
export type RefusalStep = 'own' | 'measure' | 'cross-check';

/** A harness run's tallies besides the report: invalid outputs, crashes, and the cases a typed refusal settled. */
export interface Harness {
  report: OracleReport;
  invalid: string[];
  failures: string[];
  /** Cases settled without an oracle (E_NON_CONVEX on a face the exact check calls non-convex; an arena refusal of the setup). */
  settled: Record<string, number>;
  sources: Record<string, number>;
  /** Per `<engine>/<step>`, the cases whose face counts were found equal past the plain step (regionJudge.ts). */
  counted: Record<string, number>;
  /** Per oracle, the necks: counts no step settles, all of them, and the first few with their inputs. */
  necks: Record<OracleEngine, { cases: number; kept: string[] }>;
  /** Refused verdicts by `<engine>/<step>` (N-39). */
  refusalSteps: Record<string, number>;
  /** Refused verdicts that count against C-0150's 0.1 % allowance: every measurement and cross-check refusal, and an own-operand refusal the three conditions of N-40 do not exclude. */
  refusalsCounted: number;
  /** Own-operand refusals excluded from the allowance (N-39 as amended by N-40). */
  refusalsExcluded: number;
  /** Per source (family), the cases every oracle refused on its own operands — N-40's third condition caps them at 1 %. */
  allOwnRefused: Record<string, number>;
  /** The face services' setup refusals (the face's rings entered through insertChain, `arenaFaceOr`), by code: no result of ours. */
  setup: Record<string, number>;
  /**
   * The run's replay seed (L18; Q97): the seed handed to `fc.assert` (`agreementParams`), printed in the verdict's line
   * and its every assertion message and carried by every refused case logged (`PLAT_REFUSALS_OUT`); null for a harness
   * no seeded run drives (a register case, a planted meta-test).
   */
  seed: number | null;
}

export function newHarness(seed: number | null = null): Harness {
  return {
    seed,
    report: new OracleReport(),
    invalid: [],
    failures: [],
    settled: {},
    sources: {},
    counted: {},
    necks: { clipper2: { cases: 0, kept: [] }, 'polygon-clipping': { cases: 0, kept: [] } },
    refusalSteps: {},
    refusalsCounted: 0,
    refusalsExcluded: 0,
    allOwnRefused: {},
    setup: {},
  };
}

const MAX_KEPT = 20;

function keep(list: string[], s: string): void {
  if (list.length < MAX_KEPT) list.push(s);
}

/** Our result as rings (E_DEGENERATE `empty` and any other refusal read as none), as `compareSplit` reads them. */
function oursRings(ours: KernelResult<Ring[]> | readonly Ring[]): Ring[] {
  if (Array.isArray(ours)) return (ours as readonly Ring[]).map(dedupe);
  const r = ours as KernelResult<Ring[]>;
  return r.ok ? r.value.map(dedupe) : [];
}

/** Does the oracle's own xor refuse to measure |ours Δ its rings|? (Re-run on a refused verdict only, to name the step.) */
function measureRefuses(mine: readonly Ring[], rings: readonly Ring[], e: OracleEngine): boolean {
  try {
    symDiffArea(mine, rings, e);
    return false;
  } catch (err) {
    return isOracleRefusal(err);
  }
}

/**
 * Records one case: our result against each oracle by the region judge (the module comment), and our output's own faults. A
 * refused verdict is classified by the step that refused (N-39; a face's part that the oracle's engine would not measure is
 * its measurement's) and counted against C-0150's allowance unless it is an own-operand refusal that N-40's conditions
 * exclude: every oracle that answered still judges the case, and our result passes the hard ring checks (C-0150 (4)); the
 * third condition — cases every oracle refused on its own operands stay ≤ 1 % per family — is the caller's assertion on
 * `allOwnRefused`.
 */
export function judge(h: Harness, op: string, source: string, ours: KernelResult<Ring[]> | Ring[], oracle: (e: OracleEngine) => OracleResult, what: () => string): void {
  h.sources[source] = (h.sources[source] ?? 0) + 1;
  const own = ownProblems(ours);
  if (own.length > 0) keep(h.invalid, `${op} [${source}]: ${own.join(', ')} — ${what()}`);
  const results = ORACLE_ENGINES.map((e) => {
    const or = oracle(e);
    const j = judgeRegion(ours, or);
    if (j.count === 'neck') {
      h.necks[e].cases += 1;
      keep(h.necks[e].kept, `${op} [${source}] vs ${e}: ${String(j.verdict.faces.ours)} faces against ${String(j.verdict.faces.oracle)} — ${what()}`);
    } else if (j.count !== null && j.count !== 'plain') h.counted[`${e}/${j.count}`] = (h.counted[`${e}/${j.count}`] ?? 0) + 1;
    return { e, or, j, v: j.verdict };
  });
  const verdicts: Verdict[] = results.map((r) => r.v);
  h.report.record(op, verdicts);
  // N-39 / N-40: each refusal's step, and whether it counts against the allowance
  const mine = oursRings(ours);
  const answeredJudge = results.filter((r) => r.or.ok).every((r) => !r.v.refused);
  const excludable = answeredJudge && own.length === 0;
  let ownRefusals = 0;
  for (const r of results) {
    if (!r.v.refused) continue;
    const step: RefusalStep = !r.or.ok ? 'own' : r.j.partRefused || measureRefuses(mine, r.or.rings, r.e) ? 'measure' : 'cross-check';
    h.refusalSteps[`${r.e}/${step}`] = (h.refusalSteps[`${r.e}/${step}`] ?? 0) + 1;
    if (step === 'own') ownRefusals += 1;
    if (step === 'own' && excludable) h.refusalsExcluded += 1;
    else h.refusalsCounted += 1;
  }
  if (ownRefusals === results.length) h.allOwnRefused[source] = (h.allOwnRefused[source] ?? 0) + 1;
  const bad = results.find((r) => !r.v.pass && !r.v.refused);
  if (bad !== undefined) {
    const { v, j } = bad;
    const part = j.part === null ? '' : `, a face of ${j.part.side === 'ours' ? 'ours' : 'the oracle’s'} ${j.part.outsideCm2.toFixed(1)} ≤ ${j.part.boundCm2.toFixed(1)}?`;
    keep(h.failures, `${op} [${source}] vs ${v.engine}: ${v.failures.join(', ')} (faces ${String(v.faces.ours)}/${String(v.faces.oracle)}, |Δ| ${v.symDiffCm2.toFixed(1)} ≤ ${v.boundCm2.toFixed(1)}?${part}) — ${what()}`);
  }
}

// ── the setup's refusals ──

/** The refusal codes of insertChain's own on a lawful ring: counted apart where the test's insertion of a face meets one. */
const SETUP_CODES: ReadonlySet<string> = new Set(['E_INVARIANT', 'E_BELOW_MIN_EDGE']);

/** One setup refusal, as logged (`PLAT_REFUSALS_OUT`, one JSON line each). */
export interface SetupRefusal {
  op: string;
  source: string;
  code: string;
  detail: string;
  seed: string | null;
  input: unknown;
}

/** Tallies a setup refusal — the arena would not lay the case's face —, and logs it. */
function tallyRefusal(h: Harness, op: string, source: string, r: { code: string; detail: string }, input: unknown): void {
  h.setup[r.code] = (h.setup[r.code] ?? 0) + 1;
  const file = process.env.PLAT_REFUSALS_OUT;
  if (file === undefined || file === '') return;
  const entry: SetupRefusal = { op, source, code: r.code, detail: r.detail, seed: h.seed === null ? (process.env.PLAT_FUZZ_SEED ?? null) : String(h.seed), input };
  appendFileSync(file, `${JSON.stringify(entry)}\n`);
}

/** One boolean case judged; our result. */
export function judgeBoolean(h: Harness, c: BooleanCase): KernelResult<Ring[]> {
  const ours = booleans(c.op, c.a, c.b, c.fill);
  judge(h, c.op, c.source, ours, (e) => oracleBoolean(c.op, c.a, c.b, c.fill, e), () => JSON.stringify({ op: c.op, fill: c.fill, a: c.a, b: c.b }));
  return ours;
}

/** One buffer case judged; our result. */
export function judgeBuffer(h: Harness, c: BufferCase): KernelResult<Ring[]> {
  const ours = buffer(c.chains, c.w, c.joins, c.ends);
  judge(h, 'buffer', c.source, ours, (e) => oracleBuffer(c.chains, c.w, c.joins, c.ends, e), () => JSON.stringify(c));
  return ours;
}

function settle(h: Harness, why: string): void {
  h.settled[why] = (h.settled[why] ?? 0) + 1;
}

/**
 * The face of a face-service case, or false when the case is settled or counted without one: the arena refused the
 * rings — counted apart as the setup's when the code is one of SETUP_CODES (insertChain alone on a fresh arena: no
 * result of ours), settled otherwise — or no bounded face holds them (settled).
 */
function faceOf(h: Harness, op: string, c: FaceCase): { tx: InsertTx; face: FaceId } | false {
  const af = arenaFaceOr(c.rings);
  if (af !== null && !('refusal' in af)) return af;
  if (af !== null && SETUP_CODES.has(af.refusal.code)) tallyRefusal(h, op, c.source, af.refusal, c);
  else settle(h, 'arena refused the face');
  return false;
}

/** One offsetFace case judged (the face as the arena holds it; the distances cycled over its edges); our result, null where the setup gave no face. */
export function judgeOffset(h: Harness, c: FaceCase): KernelResult<Ring[]> | null {
  const af = faceOf(h, 'offsetFace', c);
  if (af === false) return null;
  const edges = faceEdges(af.tx, af.face);
  const rings = ringsOfEdges(edges);
  const d = edges.map((_, i) => c.dists[i % c.dists.length]);
  const ours = offsetFace(af.tx, af.face, d);
  judge(h, 'offsetFace', c.source, ours, (e) => oracleOffset(rings, edges, d, e), () => JSON.stringify({ rings, d }));
  return ours;
}

/** Does the exact inset of the convex ring by dCm (the oracle's construction) have a coordinate at or beyond 2²³? */
export function insetLeavesLattice(ring: Ring, dCm: number): boolean {
  const exact = oracleInset(ring, dCm, 'clipper2');
  return exact.ok && exact.rings.some((r) => r.some((p) => Math.abs(p.x) >= LATTICE.rangeCm || Math.abs(p.y) >= LATTICE.rangeCm));
}

/**
 * One insetRing case judged: on a face the exact check calls non-convex (or holed) our answer must be E_NON_CONVEX
 * and the case is settled without an oracle; on a convex face the collapsed refusal reads as the empty set (the
 * oracle's result must then be empty too, within the bound), its `lastCm` checked to be below dCm. `inset` is the
 * operation judged — `insetRing`, or an answer a meta-test plants in its place.
 */
export function judgeInset(h: Harness, c: FaceCase, inset: typeof insetRing = insetRing): KernelResult<Ring[]> | null {
  const af = faceOf(h, 'insetRing', c);
  if (af === false) return null;
  const rings = ringsOfEdges(faceEdges(af.tx, af.face));
  const dCm = c.dists[0];
  const ours = inset(af.tx, af.face, dCm);
  if (rings.length !== 1 || !convexCcw(rings[0])) {
    if (!ours.ok && ours.code === 'E_NON_CONVEX') settle(h, 'E_NON_CONVEX on a non-convex face');
    else keep(h.failures, `insetRing [${c.source}]: a non-convex face not refused E_NON_CONVEX — ${JSON.stringify({ rings, dCm })}`);
    return ours;
  }
  const ring = rings[0];
  let mine: KernelResult<Ring[]> | Ring[] = ours;
  if (!ours.ok && ours.code === 'E_OUT_OF_RANGE' && dCm < 0) {
    // an outward inset of a face near the lattice's edge leaves the lattice (§3.2 (1), (7)): settled when the exact
    // answer (the oracle's construction, built about the ring's centre) has a coordinate at or beyond 2²³ (C-0206 (9))
    if (insetLeavesLattice(ring, dCm)) {
      settle(h, 'E_OUT_OF_RANGE: the outward inset leaves the lattice');
      return ours;
    }
  }
  if (!ours.ok) {
    if (ours.code === 'E_DEGENERATE' && ours.detail === 'collapsed' && dCm > 0) {
      const last = (ours as { lastCm?: number }).lastCm;
      if (typeof last !== 'number' || !(last >= 0 && last < dCm)) keep(h.failures, `insetRing [${c.source}]: collapsed without a last distance below dCm — ${JSON.stringify({ rings, dCm, last })}`);
      mine = [];
      if (warningsOf(ours).length > 0) keep(h.invalid, `insetRing [${c.source}]: a warning where nothing is attracted — ${JSON.stringify({ rings, dCm })}`);
    } else {
      keep(h.failures, `insetRing [${c.source}]: ${ours.code} ${ours.detail} on a convex face — ${JSON.stringify({ rings, dCm })}`);
    }
  }
  judge(h, 'insetRing', c.source, mine, (e) => oracleInset(ring, dCm, e), () => JSON.stringify({ rings, dCm }));
  return ours;
}

/** The guard's draw count for a run of `runs` cases (C-0196 (7)): min(10⁵, ⌈share × runs⌉). */
export function guardFor(runs: number, min: number): number {
  return Math.min(min, Math.ceil(MIN_UNATTRACTED_SHARE * runs));
}

/** The size of an agreement run: PLAT_FUZZ_RUNS cases per operation (10⁴ on a PR, 10⁶ nightly; C-0057). */
export const RUNS = fuzzRuns();

/** One operation's run may take this long at the nightly size (the PR's 10⁴ takes minutes). */
export const TIMEOUT = 3_600_000;

/**
 * A run's fast-check parameters (L18's test half; Q97; M0-k-03's `agreementParams` the model): the run's size,
 * PLAT_FUZZ_RUNS (`RUNS`: the bar's 10⁴ on a PR, 10⁶ nightly, 10³ in a RELATED run — §3.7 (i)'s bar follows the tier,
 * unlike M0-k-03's fixed 10⁴), and its seed — PLAT_FUZZ_SEED's when set (the replay, C-0057), else the fixed H32 seed
 * of `arr/agreement/<op>` (M0-k-01's `fuzzParams`) — so a run at one size draws the same cases every time and every
 * line and message its verdict prints names the seed that replays it.
 */
export function agreementParams(op: string): { numRuns: number; seed: number } {
  return { numRuns: RUNS, seed: fuzzParams(`arr/agreement/${op}`).seed };
}

/**
 * One operation's agreement run (L18; Q97): `params` — the operation's `agreementParams` unless a pin plants others —
 * handed whole to `fc.assert` (the seed with the size), every drawn case judged on a harness carrying that seed, then
 * the verdict at the run's size. The agreement tests call it, so their seed, their size and their verdict's replay
 * line cannot part.
 */
export function runAgreement<C>(op: string, cases: fc.Arbitrary<C>, judgeCase: (h: Harness, c: C) => unknown, params: { numRuns: number; seed: number } = agreementParams(op)): Harness {
  const h = newHarness(params.seed);
  fc.assert(
    fc.property(cases, (c) => {
      judgeCase(h, c);
    }),
    params,
  );
  verdict(h, op, params.numRuns);
  return h;
}

/** The replay tag every verdict line and assertion message carries (L18): the seed, and how to replay it. */
export function replayTag(seed: number | null): string {
  return seed === null ? 'seed none (an unseeded harness)' : `seed ${String(seed)}; replay with PLAT_FUZZ_SEED=${String(seed)}`;
}

/**
 * Refusals counted against C-0150's allowance: 0.1 % of the cases, as M0-k-03's own agreement test allows — the
 * share a check refusing correct answers wholesale exceeds at once, the oracles' own refusals (N-39 / N-40's counted
 * steps) staying far below it where measured (Q97: the notes' section 'Hardening round S5').
 */
export const MAX_REFUSAL_SHARE = 0.001;

/**
 * The cap on a run's counted oracle refusals at its size (L18; Q97), M0-k-03's `agreementRefusalCap` form:
 * max(1, ⌈0.001 × runs⌉) — 1 at the RELATED size 10³, 10 at the PR size 10⁴, 1 000 at the nightly 10⁶. The share is
 * the same at every size (C-0150), and it binds on the family seed's fixed draw alone (`ownDraw`): measured there, it is
 * met every time, while a fresh draw's noise may pass it at 10³ (N-s2-4's 2). At any other seed the count is reported.
 */
export function agreementRefusalCap(runs: number): number {
  return Math.max(1, Math.ceil(MAX_REFUSAL_SHARE * runs));
}

/** N-40's third condition: cases every oracle refused on its own operands, at most 1 % of a family's cases. */
export const MAX_ALL_OWN_REFUSED_SHARE = 0.01;

/**
 * Is a run on the family's own draw (Q212)? Its seed is `arr/agreement/<op>`'s fixed H32 seed, read without the
 * environment — so a PLAT_FUZZ_SEED that names another draw is no own draw, whatever `agreementParams` says —, or null: a
 * harness no seeded run drives (a register case, a planted meta-test). The counts taken on one draw bind on it alone.
 */
export function ownDraw(op: string, seed: number | null): boolean {
  return seed === null || seed === (seedFamily(`arr/agreement/${op}`, 0) | 0);
}

/** When PLAT_FUZZ_COUNTS names a file, one JSON line per verdict with the refusal counts (a re-measure reads them). */
function recordCounts(op: string, runs: number, h: Harness, drawn: number): void {
  const file = process.env.PLAT_FUZZ_COUNTS;
  if (file === undefined || file === '') return;
  const necks = { clipper2: h.necks.clipper2.cases, 'polygon-clipping': h.necks['polygon-clipping'].cases };
  appendFileSync(file, `${JSON.stringify({ op, seed: h.seed === null ? (process.env.PLAT_FUZZ_SEED ?? null) : String(h.seed), runs, drawn, counted: h.counted, necks, setup: h.setup, refusals: h.refusalSteps, failures: h.failures.length, invalid: h.invalid.length })}\n`);
}

/**
 * An operation's verdict after its run: the report line printed (the draws, the refusals by step, the face counts by the
 * step that settled them, the necks and the setup's refusals), then what binds. AT EVERY SEED AND SIZE: §3.7 (i)'s bar — 0
 * crashes (a throw fails the property before this), 0 invalid outputs, every judged case passing (a refusal of our engine
 * that is no lawful answer among the failures), every case accounted for —; at most `neckCap` necks against each oracle;
 * and §13.1's vacuity guard (C-0196 (7)). ON THE FAMILY'S OWN DRAW (`ownDraw`; Q212), reported elsewhere: the oracles'
 * counted refusals within C-0150's allowance (`agreementRefusalCap`) and N-40's 1 % per source. The line and every
 * assertion's message carry the run's seed and its replay command (L18; Q97: `replayTag`), so a red always says how to
 * replay it.
 */
export function verdict(h: Harness, op: string, runs: number = RUNS): void {
  const line = h.report.line(op);
  const tag = replayTag(h.seed);
  const said = (what: string): string => `arr/${op} (${tag}): ${what}`;
  const oracleCap = agreementRefusalCap(runs);
  const cap = neckCap(runs);
  const total = (r: Record<string, number>): number => Object.values(r).reduce((s, n) => s + n, 0);
  const guard = guardFor(runs, UNATTRACTED_DRAW_MIN);
  const own = ownDraw(op, h.seed);
  recordCounts(op, runs, h, line.draws);
  const necks = ORACLE_ENGINES.map((e) => `${e} ${String(h.necks[e].cases)}`).join(', ');
  const kept = ORACLE_ENGINES.flatMap((e) => h.necks[e].kept);
  console.info(
    `arr/${op}: ${h.seed === null ? 'seed none' : `seed ${String(h.seed)}`} — ${String(runs)} cases — drawn ${String(line.draws)}, passed ${String(line.unattractedPass)}; refusals ${JSON.stringify(line.refusals)} by step ${JSON.stringify(h.refusalSteps)} (counted ${String(h.refusalsCounted)} of cap ${String(oracleCap)}${own ? '' : ', not asserted: a replay seed'}, excluded ${String(h.refusalsExcluded)}, every oracle on its own operands ${JSON.stringify(h.allOwnRefused)}); unjudged ${String(line.unjudged)}; settled ${JSON.stringify(h.settled)}; face counts settled past the plain step ${JSON.stringify(h.counted)}; necks ${necks} (cap ${String(cap)} each); sources ${JSON.stringify(h.sources)}; guard ${String(guard)}; setup refusals ${JSON.stringify(h.setup)} (not asserted: the test's own insertion)${kept.length > 0 ? `; necks: ${kept.join(' | ')}` : ''} (${tag})`,
  );
  expect(h.failures, said('failures')).toEqual([]);
  expect(h.invalid, said('invalid outputs')).toEqual([]);
  expect(line.failures, said('the report’s failures')).toEqual({});
  expect(line.unattractedPass, said('every judged case passes')).toBe(line.draws);
  expect(line.draws + line.unjudged + total(h.settled) + total(h.setup), said('every case accounted for')).toBe(runs);
  for (const e of ORACLE_ENGINES) expect(h.necks[e].cases, said(`necks against ${e}: ${h.necks[e].kept.join(' | ')}`)).toBeLessThanOrEqual(cap);
  if (own) {
    expect(h.refusalsCounted, said(`counted oracle refusals against the cap ${String(oracleCap)} at ${String(runs)} cases`)).toBeLessThanOrEqual(oracleCap);
    for (const [source, n] of Object.entries(h.allOwnRefused)) {
      expect(n, said(`cases every oracle refused on its own operands in ${source}`)).toBeLessThanOrEqual(Math.ceil(MAX_ALL_OWN_REFUSED_SHARE * (h.sources[source] ?? 0)));
    }
  }
  // §13.1's vacuity guard (C-0196 (7)): every draw is an unattracted one, so it holds the draw count alone — 10⁵ at the
  // nightly size, a tenth of the cases below it
  expect(line.unattracted, said('the vacuity guard')).toBeGreaterThanOrEqual(guard);
  expect(h.report.meetsDrawCount(op, guard), said('the draw count')).toBe(true);
}
