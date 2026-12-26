// M0-a-09 hardening round S23: LINES 1, 2 and 4 on the cases that made them (s23-cases.json: B-FUZZ networks by family, seed
// and index, and the two curved faces of queue row Q282).
//
// LINE 1 (bandUnion.ts `routeVertex`, `slidContact`, the retry of a tip left across F's boundary; Q329): 'ends on a dangling
// tip' was said of a tip that is F's own route vertex — a dead-end way's own end, its kerb 1 cm off it folded onto its edge —
// and of a contact no vertex can stand at, the street there 10 cm wide. The first is closed; the second is pinned first and,
// where nothing within attractCm holds it, slid along the kerb's own run to the first place that does. Both on the
// construction's reading and on the exact one.
// LINE 2 (`insideKerb`): a face in which nothing was written is whole or band by its AREA inside the kerb, never by one point.
// LINE 7 (kerb.ts `straightAt`): the line test straightRun and the exact kerb's ring rule each held a copy of.
// LINE 4: Q90's three networks and Q282's two faces, refused by the construction, commit on the ladder's first rung.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isFaceLive, type FaceId, type Plat } from '../../../src/arena/index.js';
import { bandClosings, bandCore, pinContact, routeVertex, slidContact, type BandResult, type Closing } from '../../../src/arr/bandUnion.js';
import { corridorUnion } from '../../../src/arr/corridorUnion.js';
import { exactRead, KEPT_DEEP, ladderLog, readKerb, setServedMode, straightAt, UNLAID_DEEP, type SpineWidths } from '../../../src/arr/kerb.js';
import type { Ring } from '../../../src/arr/winding.js';
import { insertChain } from '../../../src/insert/index.js';
import { LATTICE, type KernelResult } from '../../../src/num/index.js';
import { setOwner, tx, type Committed } from '../../../src/tx/index.js';
import type { OpenTx } from '../../../src/tx/state.js';
import type { LatticePoint } from '../../../src/types/index.js';
import { ins, tx as shell, wideArena } from '../../insert/step3-5/support.js';
import { clean, judge, truthOfFace, type TruthChain } from './definition.js';
import { BOUND_CM, hausdorffFast, runOp, type OpName } from './population.js';
import { area2Of, AT_S9, closingsBeyond, commit, edgesWithRole, faceArea2, firstBand, framed, healthy, network, onFrame, own, P, readIn, ringsOf, spec, spursOf, tilesExactly, way, wideNetwork, widthsOf, type Chord, type WideWay } from './support.js';
import { thinDifference } from './thin.js';

type Net = ReturnType<typeof network>;
const CASES = JSON.parse(readFileSync(new URL('./s23-cases.json', import.meta.url), 'utf8')) as {
  readonly networks: readonly { readonly key: string; readonly family: 'main' | 'widened'; readonly seed: number; readonly index: number; readonly op: OpName; readonly input: readonly Chord[] | readonly WideWay[] }[];
  readonly faces: readonly { readonly key: string; readonly ring: LatticePoint[]; readonly chord: LatticePoint[]; readonly hw: number }[];
};
const caseOf = (key: string): (typeof CASES.networks)[number] => CASES.networks.find((c) => c.key === key) as (typeof CASES.networks)[number];
const built = (key: string): Net => {
  const c = caseOf(key);
  return c.family === 'main' ? network(c.input as Chord[]) : wideNetwork(c.input as WideWay[]);
};
const HARD = 600_000;

/** A committed operation of a case, every oracle on it: healthy, tiled exactly, no spur, its closings within their bounds. */
interface Out {
  readonly p: Plat;
  readonly faces: readonly FaceId[];
  readonly table: Net['table'];
  readonly value: BandResult;
  readonly closings: readonly Closing[];
  readonly rung: number | null;
  readonly level: 2 | 3;
}
function run(key: string, mode: 'ladder' | null, op: OpName = caseOf(key).op): Out {
  const { p, faces, table } = built(key);
  if (mode !== null) setServedMode(p, mode);
  let r = runOp(p, faces, table, 'corridorUnion');
  if (op === 'bandUnion') {
    expect(r.ok, `${key}: the corridor union before the band`).toBe(true);
    r = runOp(p, faces, table, 'bandUnion');
  }
  if (!r.ok) throw new Error(`${key}: refused ${r.code} ${r.detail}`);
  const level = op === 'corridorUnion' ? 2 : 3;
  healthy(p);
  expect(tilesExactly(p, level, faces), key).toEqual([]);
  expect(spursOf(p, level, faces), key).toEqual([]);
  return { p, faces, table, value: r.value.value, closings: bandClosings(p), rung: ladderLog(p)?.lastOp?.rung ?? null, level };
}
const slids = (o: Out): { end: string; dropped: number }[] => o.closings.filter((c) => c.kind === 'slid').map((c) => ({ end: `${String(c.pin.x)},${String(c.pin.y)}`, dropped: c.dropped.length }));

describe('LINE 1: a tip on F\'s own route is closed, a contact no vertex can stand at is slid (Q329)', () => {
  it('main 3 no 4319 and widened 7 nos 571, 796, 1265 commit on the construction\'s reading', () => {
    for (const key of ['4319', '571', '796', '1265']) expect(run(key, null).closings.map((c) => c.kind), key).toEqual(key === '4319' ? ['slid'] : []);
  });

  it('widened 20261112 no 362, widened 3 no 636, main 3 nos 379 and 4319 commit on rung 1, the first two with no closing', () => {
    for (const [key, kinds] of [['362', []], ['636', []], ['379', ['slid']], ['4319', ['slid']]] as const) {
      const o = run(key, 'ladder');
      expect([o.rung, o.closings.map((c) => c.kind)], key).toEqual([1, kinds]);
    }
  });

  it('4319\'s end stands at (259, 0) on either reading, 130 cm along the frame from its contact (129, 0); 379\'s at (594, 487): each on the outline\'s own edge, within its width', () => {
    for (const mode of [null, 'ladder'] as const) {
      const o = run('4319', mode);
      expect(slids(o)).toEqual([{ end: '259,0', dropped: 0 }]);
      expect(o.closings[0]).toMatchObject({ contact: { x: 129, y: 0 } });
      expect(edgesWithRole(o.p, 'kerb').some((e) => /(^|[^\d-])259,0([^\d]|$)/.test(e)), 'a kerb edge ends there').toBe(true);
      expect(closingsBeyond(o.closings, () => null)).toEqual([]);
    }
    const b = run('379', 'ladder');
    expect(slids(b)).toEqual([{ end: '594,487', dropped: 0 }]);
    expect(closingsBeyond(b.closings, () => null)).toEqual([]);
  });

  it('a sliver within attractCm of the boundary is folded, never slid: main 20261112 no 921, bandUnion on rung 1, its piece 7 cm wide', () => {
    const o = run('921', 'ladder');
    expect([o.rung, o.closings.map((c) => c.kind)]).toEqual([1, ['folded']]);
  });

  it('closingsBeyond reads a slid end by its width: a pin or a dropped vertex 27 cm off the line is beyond it, metres along it is not', () => {
    const c = { kind: 'slid', face: 0, piece: 0, end: 0, contact: P(0, 0), pin: P(900, 0), dropped: [P(400, 26)], next: P(2000, 0) } as const;
    expect(closingsBeyond([c], () => null)).toEqual([]);
    expect(closingsBeyond([{ ...c, dropped: [P(400, 27)] }], () => null).length).toBe(1);
    expect(closingsBeyond([{ ...c, pin: P(900, -27) }], () => null).length).toBe(1);
  });
});

describe('LINE 1: routeVertex and slidContact by hand', () => {
  const F = [[P(0, 0), P(4000, 0), P(4000, 4000), P(0, 4000)]];

  it('routeVertex: a vertex of F\'s route, and nothing beside it: a tip 1 cm from it, or on the boundary between two of them, still dangles', () => {
    expect(routeVertex(F, P(4000, 4000))).toBe(true);
    for (const q of [P(3999, 4000), P(4000, 3999), P(2000, 0), P(2000, 1), P(2000, 2000)]) expect(routeVertex(F, q), `(${String(q.x)}, ${String(q.y)})`).toBe(false);
  });

  /**
   * The face between the frame's lower side and a street of no width from (0, 0) to (4000, 200), a vertex of the open batch at
   * (100, 0): beside it no further vertex stands on the frame where the street is nearer than minEdge — at the contact (129, 0)
   * it is 6 cm over it (`pinContact` null with either reach). slidContact on that face, in that L2 batch; `outline` the
   * kerb's ring, `rest` the piece's vertices from the contact on, ending at (4000, 190): a kerb tip of 2.8 degrees.
   */
  const slide = (outline: readonly (readonly [number, number])[], rest: readonly (readonly [number, number])[]): { at: LatticePoint; from: number } | null => {
    const p = framed();
    way(p, 'way:1', [[0, 0], [4000, 200]]);
    const [f] = own(p, 'district:1', [[3900, 100]]);
    const rings = ringsOf(p, 1, f);
    return readIn(p, 2, (o) => {
      const t = o as OpenTx;
      expect(pinContact(t, rings, P(100, 0), 1).ok).toBe(true);
      expect(pinContact(t, rings, P(129, 0), LATTICE.attractCm ** 2)).toMatchObject({ ok: true, value: null });
      const r = slidContact(t, rings, [outline.map(([x, y]) => P(x, y))], P(129, 0), rest.map(([x, y]) => P(x, y)));
      if (!r.ok) throw new Error(`refused ${r.code} ${r.detail}`);
      return r.value;
    });
  };
  const TIP = [[129, 0], [4000, 0], [4000, 190]] as const;

  it('the contact goes along the frame, attractCm a step, to the first place that holds a vertex: 390 cm off, for the tip cut off is centimetres wide', () => {
    expect(slide(TIP, [[4000, 190]])).toEqual({ at: P(519, 0), from: 0 });
  });

  it('the piece\'s vertices nearer the contact than the new end are dropped, never the last of them', () => {
    expect(slide(TIP, [[160, 1], [300, 10], [4000, 190]])).toEqual({ at: P(519, 0), from: 2 });
    // the last one nearer than any place that holds: nothing is left to end there
    expect(slide(TIP, [[160, 1], [300, 10]])).toBe(null);
  });

  it('only while what is cut off lies within attractCm of the line from the contact to the vertex kept', () => {
    expect(slide(TIP, [[200, 29], [4000, 190]])).toEqual({ at: P(519, 0), from: 1 });
    expect(slide(TIP, [[200, 31], [4000, 190]])).toBe(null);
    // the new end itself is held to it: a piece that leaves the frame steeply has no tip to cut
    expect(slide(TIP, [[900, 3000]])).toBe(null);
  });

  it('only along the kerb\'s own run: where the outline leaves F\'s boundary before a vertex holds, nothing is slid', () => {
    // the run ends at (300, 0): past it F's boundary bounds a band, and an end there would cut it off
    expect(slide([[129, 0], [300, 0], [4000, 190]], [[4000, 190]])).toBe(null);
  });
});

describe('LINE 1: the fold comes before the slide', () => {
  // the same tip through the engine (bandCore's `pieces` and `pinFirst` seams), the vertex at (100, 0) of an earlier batch: the
  // piece leaves the contact (129, 0), where the street's band of 6.4 cm meets the frame, for its far side, at (4000, y)
  it('a piece within attractCm of F\'s boundary folds though its contact could slide; one that leaves it slides', () => {
    for (const [y, want] of [[20, 'folded'], [60, 'slid']] as const) {
      const p = framed();
      way(p, 'way:1', [[0, 0], [4000, 200]]);
      const [f] = own(p, 'district:1', [[3900, 100]]);
      readIn(p, 2, (o) => expect(pinContact(o as OpenTx, ringsOf(p, 1, f), P(100, 0), 1).ok).toBe(true));
      const r = tx(p, spec(2, AT_S9), (o) =>
        bandCore(o as OpenTx, [f], { widths: widthsOf({ 'way:1': { halfWidthCm: 6.4, ends: 'round' } }), edgeRole: 'kerb', entityOf: () => 'district:1', owner: null, vertexContacts: true, pieces: () => [{ points: [P(129, 0), P(4000, y)], closed: false }], pinFirst: [[f, 0, 0]] }),
      );
      expect(r.ok ? '' : r.detail).toBe('');
      expect(bandClosings(p).map((c) => c.kind), String(y)).toEqual([want]);
      if (want === 'slid') expect(bandClosings(p)[0]).toMatchObject({ contact: { x: 129, y: 0 }, pin: { x: 519, y: 0 }, dropped: [], next: { x: 4000, y } });
    }
  });
});

describe('LINE 7 (notes row 182): one line test for straightRun and the ring rule', () => {
  it('straightAt: the place along the line of a point within the hot pixel of it, strictly between its ends; else null', () => {
    const [A, B] = [P(0, 0), P(1000, 0)];
    expect([P(250, 0), P(500, 0), P(1, 0), P(999, 0)].map((q) => straightAt(A, q, B))).toEqual([0.25, 0.5, 0.001, 0.999]);
    // at an end, or past it, it is no crossing on the way
    for (const q of [A, B, P(-1, 0), P(1001, 0)]) expect(straightAt(A, q, B), `(${String(q.x)}, ${String(q.y)})`).toBe(null);
    // a pixel off is off: 1 cm beside an axis line, and 0.71 cm (a half diagonal) beside a slanting one is still on it
    expect(straightAt(A, P(500, 1), B)).toBe(null);
    expect(straightAt(A, P(500, 501), P(1000, 1000))).toBeCloseTo(0.5005, 6);
    expect(straightAt(A, P(500, 502), P(1000, 1000))).toBe(null);
    // no line
    expect(straightAt(A, A, A)).toBe(null);
  });
});

/** The share of an L1 face that is kerb, from the read's own rings (kerb(F) lies in F): their areas' quotient, exact until it. */
function kerbShare(p: Plat, f: FaceId, kerb: readonly Ring[]): number {
  return Number((area2Of(kerb) * 1_000_000n) / faceArea2(p, 1, f)) / 1_000_000;
}

describe('LINE 2: a face in which nothing was written is whole or band by its area inside the kerb', () => {
  it('four networks whose thin kerb folds, on the exact read: the face is all road, `wholeBand`, not one built block', () => {
    for (const [key, face, share] of [['190', 0, 0.0148], ['332', 0, 0.0234], ['551', 2, 0.0289], ['577', 4, 0.0043]] as const) {
      const o = run(key, 'ladder');
      const kerb = readIn(o.p, 1, (t) => exactRead(t, face, widthsOf(o.table)));
      expect(o.rung, key).toBe(1);
      expect([o.value.whole.includes(face), o.value.wholeBand.includes(face)], key).toEqual([false, true]);
      expect(kerb.ok && kerb.value.kerb.length > 0, `${key}: a kerb was read`).toBe(true);
      if (kerb.ok) expect(kerbShare(o.p, face, kerb.value.kerb), key).toBeCloseTo(share, 4);
    }
  });

  it('bandUnion, a face of each direction on the construction\'s reading: main 3 no 67 face 0, 40 % kerb, is band (called whole before), no 135 face 0, 89 %, is whole (called band)', () => {
    for (const [key, face, share, whole] of [['67', 0, 0.4006, false], ['135', 0, 0.8879, true]] as const) {
      const { p, faces, table } = built(key);
      expect(runOp(p, faces, table, 'corridorUnion').ok).toBe(true);
      const c = firstBand(table)[0];
      const kerb = readIn(p, 3, (t) => readKerb(t, face, widthsOf({ [c.ref.entity]: { halfWidthCm: c.halfWidthCm, ends: c.ends } }), undefined, false));
      const o = run(key, null);
      expect([o.value.whole.includes(face), o.value.wholeBand.includes(face)], key).toEqual([whole, !whole]);
      if (!kerb.ok) throw new Error('refused');
      expect(kerbShare(p, face, kerb.value.kerb), key).toBeCloseTo(share, 4);
    }
  });

  it('S-2 (lay.test.ts\'s): a face whose every outline piece collapses to one point is whole, its kerb all of it but a triangle whose sides are under attractCm', () => {
    // a narrow lane ending on a width-less line from below at 60 degrees: its flat end's corner stands 5 cm inside the face above
    const p = framed();
    way(p, 'way:z', [[0, 2000], [4000, 2000]]);
    way(p, 'way:l', [[845, 0], [2000, 2000]]);
    const f = own(p, 'district:1', [[2000, 3000]])[0];
    const ws = widthsOf({ 'way:l': { halfWidthCm: 10, ends: 'round' } });
    for (const mode of [null, 'ladder'] as const) {
      setServedMode(p, mode);
      const x = readIn(p, 1, (o) => exactRead(o, f, ws));
      if (!x.ok) throw new Error('test: refused');
      expect([x.value.spines.size, kerbShare(p, f, x.value.kerb) < 1]).toEqual([1, true]);
      let v: BandResult | null = null;
      // put back: the second reading starts from the same arena
      tx(p, spec(2, AT_S9), (o) => {
        const r = corridorUnion(o, [f], ws);
        if (r.ok) v = r.value;
        return { ok: false, code: 'E_INVARIANT', detail: 'test: put back' };
      });
      expect(v, String(mode)).toMatchObject({ whole: [f], wholeBand: [], blocks: [], band: [] });
    }
  });

  it('every face of these networks in which nothing was written, on both readings and both operations: whole exactly where more than half of it is kerb', { timeout: HARD }, () => {
    let seen = 0;
    for (const { key } of CASES.networks) {
      for (const mode of [null, 'ladder'] as const) {
        const { p, faces, table } = built(key);
        if (mode !== null) setServedMode(p, mode);
        const c = firstBand(table)[0];
        const bw = widthsOf({ [c.ref.entity]: { halfWidthCm: c.halfWidthCm, ends: c.ends } });
        for (const op of ['corridorUnion', 'bandUnion'] as const) {
          // read as the operation reads: in a batch of its level, before it
          const shares = new Map<number, [number | null, number | null]>();
          readIn(p, op === 'corridorUnion' ? 2 : 3, (t) => {
            for (const f of faces) shares.set(f, [readKerb, exactRead].map((by) => {
              const k = by(t, f, op === 'corridorUnion' ? widthsOf(table) : bw, undefined, op === 'corridorUnion');
              return k.ok ? kerbShare(p, f, k.value.kerb) : null;
            }) as [number | null, number | null]);
          });
          const r = runOp(p, faces, table, op);
          if (!r.ok) break;
          const by = mode !== null && ladderLog(p)?.lastOp?.rung === 1 ? 1 : 0;
          for (const f of [...r.value.value.whole, ...r.value.value.wholeBand]) {
            const s = shares.get(f)?.[by] as number;
            expect(r.value.value.whole.includes(f), `${key} ${String(mode)} ${op} face ${String(f)}: kerb share ${String(s)}`).toBe(s > 0.5);
            seen += 1;
          }
        }
      }
    }
    expect(seen).toBeGreaterThan(100);
  });
});

/** A curved face crossed by a street (testkit's corridor case, built the same way): framed 200 m off, the ring a closed way. */
function curved(c: (typeof CASES.faces)[number]): { p: Plat; faces: FaceId[]; ws: SpineWidths } {
  const xs = c.ring.map((q) => q.x);
  const ys = c.ring.map((q) => q.y);
  const M = 20_000;
  const [x0, y0, x1, y1] = [Math.min(...xs) - M, Math.min(...ys) - M, Math.max(...xs) + M, Math.max(...ys) + M];
  const p = wideArena(1024);
  if (!ins(shell(p, 0), [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], [{ role: 'margin', entity: 'terrain:1' }], 'mandatory', { closed: true }).ok) throw new Error('test: the frame was refused');
  commit(p, 1, (o) => insertChain(o, c.ring, [{ role: 'way', entity: 'way:0' }], 'mandatory', { closed: true }));
  commit(p, 1, (o) => insertChain(o, c.chord, [{ role: 'way', entity: 'way:1' }], 'mandatory'));
  const faces: FaceId[] = [];
  for (let f = 0; f < p.slots.face[1].top; f += 1) if (isFaceLive(p, 1, f) && !ringsOf(p, 1, f)[0].some((q) => q.x === x0 && q.y === y0)) faces.push(f);
  commit(p, 1, (o) => setOwner(o, faces, 'district:1'));
  return { p, faces, ws: widthsOf({ 'way:0': { halfWidthCm: c.hw, ends: 'round' }, 'way:1': { halfWidthCm: c.hw, ends: 'round' } }) };
}

/** The faces' exact reads judged by the definition, and the committed blocks against them: each within S8 ≡ S9's bound, or off by thin pieces alone (a sliver folded, whole). */
function judged(p: Plat, faces: readonly FaceId[], ws: SpineWidths, v: BandResult, truth: (f: FaceId) => { F: ReturnType<typeof ringsOf>; chains: TruthChain[] }, at: string): void {
  let samples = 0;
  for (const f of faces) {
    const x = readIn(p, 1, (o) => exactRead(o, f, ws));
    if (!x.ok) throw new Error(`${at} face ${String(f)}: the exact read refused ${x.detail}`);
    const t = truth(f);
    const verdict = judge(t.F, t.chains, x.value.region);
    expect([clean(verdict), verdict.misses.slice(0, 3), verdict.vertexFaults.slice(0, 3)], `${at} face ${String(f)}`).toEqual([true, [], []]);
    samples += verdict.judged;
    const committed = v.whole.includes(f) ? ringsOf(p, 1, f) : v.blocks.filter((c) => p.faces[2].parent[c] === f).flatMap((c) => ringsOf(p, 2, c));
    if (hausdorffFast(x.value.kerb, committed) > BOUND_CM) expect(thinDifference(x.value.kerb, committed as Ring[]).thick, `${at} face ${String(f)}`).toEqual([]);
  }
  expect(samples, `${at}: samples judged`).toBeGreaterThan(1000);
}

describe('LINE 4: refused by the construction, committed on the first rung (Q90, Q282)', () => {
  it('Q90: main 20261112 no 1940, main 1012 nos 3340 and 6166', { timeout: HARD }, () => {
    for (const key of ['1940', '3340', '6166']) {
      const base = built(key);
      expect(runOp(base.p, base.faces, base.table, 'corridorUnion'), key).toMatchObject({ ok: false, detail: KEPT_DEEP });
      const o = run(key, 'ladder', 'corridorUnion');
      expect(o.rung, key).toBe(1);
      const ws = widthsOf(o.table);
      const chords = caseOf(key).input as Chord[];
      // the arena's chains, a profiled one given its two knots back (the arena form reads scalars alone)
      const truth = (f: FaceId): { F: ReturnType<typeof ringsOf>; chains: TruthChain[] } => {
        const t = truthOfFace(o.p, f, () => ({ halfWidthCm: 1, ends: 'round' }));
        if (!t.ok) throw new Error(`${key} face ${String(f)}: ${t.detail}`);
        const chains = t.value.chains.map((c): TruthChain => {
          const d = chords[Number(c.key.split(':').pop())];
          if (d.knots === null) return { ...c, hw: d.hw, ends: d.ends };
          const [ax, ay] = onFrame(d.a);
          const [bx, by] = onFrame(d.b);
          const q = c.points[0];
          const forth = Math.hypot(q.x - ax, q.y - ay) < Math.hypot(q.x - bx, q.y - by);
          return { ...c, hw: forth ? [d.knots[0], d.knots[1]] : [d.knots[1], d.knots[0]], ends: 'round' };
        });
        return { F: ringsOf(o.p, 1, f), chains };
      };
      judged(o.p, o.faces, ws, o.value, truth, key);
    }
  });

  it('Q282: the two curved faces, 2 blocks with 6 and with 8 band faces', { timeout: HARD }, () => {
    for (const [i, bands] of [[0, 6], [1, 8]] as const) {
      const c = CASES.faces[i];
      const base = curved(c);
      expect(tx(base.p, spec(2, AT_S9), (o) => corridorUnion(o, base.faces, base.ws)), c.key).toMatchObject({ ok: false, detail: UNLAID_DEEP });
      const { p, faces, ws } = curved(c);
      setServedMode(p, 'ladder');
      const r = tx(p, spec(2, AT_S9), (o) => corridorUnion(o, faces, ws)) as KernelResult<Committed<BandResult>>;
      if (!r.ok) throw new Error(`${c.key}: ${r.code} ${r.detail}`);
      healthy(p);
      expect(tilesExactly(p, 2, faces), c.key).toEqual([]);
      expect(spursOf(p, 2, faces), c.key).toEqual([]);
      const v = r.value.value;
      expect([ladderLog(p)?.lastOp, v.blocks.length, v.band.length], c.key).toEqual([{ rung: 1, why: null }, 2, bands]);
      const truth = (f: FaceId): { F: ReturnType<typeof ringsOf>; chains: TruthChain[] } => {
        const t = truthOfFace(p, f, ws as Parameters<typeof truthOfFace>[2]);
        if (!t.ok) throw new Error(`${c.key} face ${String(f)}: ${t.detail}`);
        return { F: ringsOf(p, 1, f), chains: t.value.chains };
      };
      judged(p, faces, ws, v, truth, c.key);
    }
  });
});
