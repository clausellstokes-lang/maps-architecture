// The corpus of round S22's pins (M0-a-09; lay.test.ts, ladder.test.ts, exactread.test.ts, noshift.ts): line 8's fixtures and the
// S8-style cuts of derived.test.ts / shadow.test.ts, B-FUZZ's chord and widened arbitraries (bfuzz.test.ts) — the forms of those
// files, gathered in one module so that every new file draws the same cases. Test-side; it writes arenas by `tx` alone.
import fc from 'fast-check';
import type { FaceId, Plat } from '../../../src/arena/index.js';
import type { SpineWidths } from '../../../src/arr/kerb.js';
import { connectHole, splitFace } from '../../../src/faces/index.js';
import { insertChain } from '../../../src/insert/index.js';
import { err, LATTICE, ok } from '../../../src/num/index.js';
import { setOwner, tx, type Committed } from '../../../src/tx/index.js';
import type { LatticePoint } from '../../../src/types/index.js';
import { commit, framed, network, P, ringsOf, spec, widthsOf, type Chord, type WideWay } from './support.js';

const RUNS = fc.readConfigureGlobal().numRuns ?? 10_000;
/** The corpus slice's size: max(10, RUNS ÷ 100) networks. */
export const NETS = Math.max(10, Math.floor(RUNS / 100));
/** The hard timeout of a corpus test. */
export const HARD = 3_600_000;

/** The live L1 faces (by slot). */
export function liveL1(p: Plat): FaceId[] {
  const out: FaceId[] = [];
  for (let f = 0; f < p.slots.face[1].top; f += 1) if (p.faces[1].kind[f] !== 0xffff) out.push(f);
  return out;
}

/** Is q strictly inside the rings (non-zero)? */
function insideF(rs: readonly (readonly LatticePoint[])[], q: { x: number; y: number }): boolean {
  let w = 0;
  for (const r of rs) {
    for (let i = 0; i < r.length; i += 1) {
      const a = r[i];
      const b = r[(i + 1) % r.length];
      const s = (b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x);
      if (a.y <= q.y) {
        if (b.y > q.y && s > 0) w += 1;
      } else if (b.y <= q.y && s < 0) w -= 1;
    }
  }
  return w !== 0;
}

/** The live L1 face holding the point. */
export function faceAtXY(p: Plat, q: readonly [number, number]): FaceId {
  const f = liveL1(p).find((g) => insideF(ringsOf(p, 1, g), { x: q[0], y: q[1] }));
  if (f === undefined) throw new Error(`test: no L1 face holds (${String(q[0])}, ${String(q[1])})`);
  return f;
}

/** An L1 way in its own batch. */
export function wayIn(p: Plat, entity: string, pts: readonly (readonly [number, number])[], closed = false): void {
  commit(p, 1, (o) => insertChain(o, pts.map(([x, y]) => P(x, y)), [{ role: 'way', entity }], 'mandatory', closed ? { closed: true } : {}));
}

/** A lane cut by splitFace (connectHole where `slit`) on the face at `inside`, S8's rows. */
export function laneIn(p: Plat, inside: readonly [number, number], entity: string, pts: readonly (readonly [number, number])[], slit = false): void {
  commit(p, 1, (o) => {
    const f = faceAtXY(p, inside);
    const rows = [{ role: 'way', entity }];
    const r = slit ? connectHole(o, f, pts.map(([x, y]) => P(x, y)), { rows }) : splitFace(o, f, pts.map(([x, y]) => P(x, y)), { rows });
    return r.ok ? ok(null) : err<null>(r.code, r.detail);
  });
}

/** Every live L1 face owned (S8's district), as derived.test.ts's fixtures set it. */
export function ownAll(p: Plat): void {
  const faces = liveL1(p);
  commit(p, 1, (o) => setOwner(o, faces, 'district:1'));
}

/** Widths from a table: every `way` chain by its entity, null where the table has none. */
export const tableWidths = (t: Record<string, { halfWidthCm: number; ends: 'round' | 'square' }>): SpineWidths => (c) => (c.role === 'way' ? (t[c.entity] ?? null) : null);

/** A built case: its arena and widths (built twice, equal, for the off / on reads). */
export interface Built {
  readonly p: Plat;
  readonly ws: SpineWidths;
}

/** Line 8's fixtures (derived.test.ts's FIX, the arena and widths only). */
export const FIXTURES: Record<string, () => Built> = {
  half: () => {
    const p = framed();
    wayIn(p, 'way:p', [[0, 101], [3899, 4000]]);
    wayIn(p, 'way:q', [[4000, 100], [100, 4000]]);
    ownAll(p);
    return { p, ws: tableWidths({ 'way:p': { halfWidthCm: 100, ends: 'round' }, 'way:q': { halfWidthCm: 100, ends: 'round' } }) };
  },
  oblique: () => {
    const p = framed();
    wayIn(p, 'way:z', [[0, 2000], [4000, 2000]]);
    ownAll(p);
    laneIn(p, [2000, 1000], 'lane:1', [[845, 0], [2000, 2000]]);
    return { p, ws: tableWidths({ 'lane:1': { halfWidthCm: 100, ends: 'round' } }) };
  },
  flip: () => {
    const f = FIXTURES.oblique();
    laneIn(f.p, [2000, 3000], 'lane:2', [[3155, 4000], [2000, 2000]]);
    return { p: f.p, ws: tableWidths({ 'lane:1': { halfWidthCm: 100, ends: 'round' }, 'lane:2': { halfWidthCm: 100, ends: 'round' } }) };
  },
  ring: () => {
    const p = framed();
    wayIn(p, 'way:r', [[1000, 1000], [3000, 1000], [3000, 3000], [1000, 3000]], true);
    ownAll(p);
    return { p, ws: tableWidths({ 'way:r': { halfWidthCm: 50, ends: 'square' } }) };
  },
  holeSlit: () => {
    const p = framed();
    wayIn(p, 'way:h', [[1000, 1000], [3000, 1000], [3000, 3000], [1000, 3000]], true);
    ownAll(p);
    laneIn(p, [500, 500], 'lane:s', [[2000, 0], [2000, 1000]], true);
    return { p, ws: tableWidths({ 'way:h': { halfWidthCm: 40, ends: 'round' }, 'lane:s': { halfWidthCm: 30, ends: 'round' } }) };
  },
  empty: () => {
    const p = framed();
    wayIn(p, 'way:1', [[0, 2000], [4000, 2000]]);
    wayIn(p, 'way:2', [[0, 2100], [4000, 2100]]);
    ownAll(p);
    return { p, ws: tableWidths({ 'way:1': { halfWidthCm: 100, ends: 'round' }, 'way:2': { halfWidthCm: 100, ends: 'round' } }) };
  },
  partless: () => {
    const p = framed();
    wayIn(p, 'way:a', [[2000, 0], [2000, 4000]]);
    wayIn(p, 'way:b', [[2000, 2000], [4000, 2000]]);
    ownAll(p);
    return { p, ws: tableWidths({}) };
  },
  dangling: () => {
    const p = framed();
    wayIn(p, 'way:0', [[2000, 0], [2000, 800], [2600, 1500]]);
    ownAll(p);
    return { p, ws: tableWidths({}) };
  },
  reach: () => {
    const p = framed();
    wayIn(p, 'way:s', [[0, 2000], [4000, 2000]]);
    ownAll(p);
    laneIn(p, [2000, 1000], 'lane:1', [[845, 0], [2000, 2000]]);
    return { p, ws: tableWidths({ 'way:s': { halfWidthCm: 20, ends: 'round' }, 'lane:1': { halfWidthCm: 100, ends: 'round' } }) };
  },
  noReach: () => {
    const p = framed();
    wayIn(p, 'way:w', [[0, 2000], [4000, 2000]]);
    ownAll(p);
    laneIn(p, [2000, 1000], 'lane:1', [[2000, 0], [2000, 2000]]);
    return { p, ws: tableWidths({ 'way:w': { halfWidthCm: 40, ends: 'round' }, 'lane:1': { halfWidthCm: 15, ends: 'square' } }) };
  },
  kink: () => {
    const p = framed();
    wayIn(p, 'way:k', [[0, 1000], [4000, 3333]]);
    ownAll(p);
    laneIn(p, [3000, 500], 'lane:1', [[1995, 0], [1995, 2164]]);
    return { p, ws: tableWidths({ 'way:k': { halfWidthCm: 0.9, ends: 'round' } }) };
  },
  narrow: () => {
    const p = framed();
    wayIn(p, 'way:n', [[0, 1000], [4000, 3000]]);
    ownAll(p);
    return { p, ws: tableWidths({ 'way:n': { halfWidthCm: 3, ends: 'round' } }) };
  },
};

/** B-FUZZ's chord arbitrary (bfuzz.test.ts's). */
export const chordArb: fc.Arbitrary<Chord> = fc.record({
  a: fc.integer({ min: 0, max: 15_999 }),
  b: fc.oneof(fc.integer({ min: 0, max: 15_999 }), fc.integer({ min: 0, max: 60 }), fc.integer({ min: 7_960, max: 8_040 })),
  hw: fc.oneof(fc.integer({ min: 1, max: 30 }), fc.integer({ min: 30, max: 600 })),
  knots: fc.option(fc.tuple(fc.integer({ min: 5, max: 600 }), fc.integer({ min: 5, max: 600 })), { freq: 3 }),
  ends: fc.constantFrom<'round' | 'square'>('round', 'square'),
});

/** An S8-style cut draw: two landings on two long edges of the face, a half-width and ends. */
export const cutArb = fc.record({ e0: fc.nat(1000), e1: fc.nat(1000), t0: fc.integer({ min: 5, max: 95 }), t1: fc.integer({ min: 5, max: 95 }), hw: fc.integer({ min: 1, max: 300 }), ends: fc.constantFrom<'round' | 'square'>('round', 'square'), pick: fc.nat(1000) });
export type CutDraw = typeof cutArb extends fc.Arbitrary<infer T> ? T : never;

/** A landing on the ring edge i at t percent of its free length (more than attractCm from its ends), or null. */
function landing(r: readonly LatticePoint[], i: number, t: number): LatticePoint | null {
  const a = r[i % r.length];
  const b = r[(i + 1) % r.length];
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const free = len - 2 * (LATTICE.attractCm + 2);
  if (!(free > 0)) return null;
  const s = (LATTICE.attractCm + 2 + (free * t) / 100) / len;
  return P(Math.round(a.x + (b.x - a.x) * s), Math.round(a.y + (b.y - a.y) * s));
}

/**
 * A corpus network: B-FUZZ's chords, then three S8-style cuts (splitFace with S8's `way` rows; the face cut by `pick`
 * among the live faces), each in its own batch; refused cuts skipped. Deterministic: built twice, the arenas are equal.
 */
export function corpusNet(chords: readonly Chord[], cuts: readonly CutDraw[]): Built & { children: FaceId[] } {
  const n = network(chords);
  const table: Record<string, { halfWidthCm: number; ends: 'round' | 'square' } | (typeof n.table)[string]> = { ...n.table };
  const children: FaceId[] = [];
  for (const [k, d] of cuts.entries()) {
    const faces = liveL1(n.p);
    if (faces.length === 0) break;
    const f = faces[d.pick % faces.length];
    const r0 = ringsOf(n.p, 1, f)[0];
    const long = r0.map((_, i) => i).filter((i) => Math.hypot(r0[(i + 1) % r0.length].x - r0[i].x, r0[(i + 1) % r0.length].y - r0[i].y) > 2 * LATTICE.attractCm + 4);
    if (long.length < 2) continue;
    const i0 = long[d.e0 % long.length];
    let i1 = long[d.e1 % long.length];
    if (i1 === i0) i1 = long[(long.indexOf(i0) + 1) % long.length];
    const a = landing(r0, i0, d.t0);
    const b = landing(r0, i1, d.t1);
    if (a === null || b === null || Math.hypot(b.x - a.x, b.y - a.y) < 4 * LATTICE.attractCm) continue;
    const entity = `lane:${String(k)}`;
    const res = tx(n.p, spec(1), (o) => {
      const h = splitFace(o, f, [a, b], { rows: [{ role: 'way', entity }] });
      return h.ok ? ok([...h.value]) : err<FaceId[]>(h.code, h.detail);
    });
    if (!res.ok) continue;
    const kids = (res.value as Committed<FaceId[]>).value;
    table[entity] = { halfWidthCm: d.hw, ends: d.ends };
    children.push(...kids);
  }
  return { p: n.p, ws: widthsOf(table), children };
}

/** B-FUZZ's widened family (bfuzz.test.ts's): bent chords, dead ends, ring ways. */
export const wayArb: fc.Arbitrary<WideWay> = fc.record({
  kind: fc.constantFrom<'bent' | 'dead' | 'ring'>('bent', 'dead', 'ring'),
  a: fc.integer({ min: 0, max: 15_999 }),
  b: fc.integer({ min: 0, max: 15_999 }),
  x: fc.integer({ min: 400, max: 3600 }),
  y: fc.integer({ min: 400, max: 3600 }),
  w: fc.integer({ min: 300, max: 1600 }),
  h: fc.integer({ min: 300, max: 1600 }),
  hw: fc.oneof(fc.integer({ min: 1, max: 30 }), fc.integer({ min: 30, max: 300 })),
  knots: fc.option(fc.tuple(fc.integer({ min: 5, max: 300 }), fc.integer({ min: 5, max: 300 })), { freq: 3 }),
  ends: fc.constantFrom<'round' | 'square'>('round', 'square'),
}).map((c) => (c.kind === 'ring' ? { ...c, x: Math.min(c.x, 3700 - c.w), y: Math.min(c.y, 3700 - c.h) } : c));
