// M0-c-02 hardening round S8, line 3 (C-0567) — a corner cut a hand's breadth from its tip: a side shorter than twice the
// attraction distance (26 cm) joins two sides that touch each other. `mergedNear` compares neighbouring POINTS and does
// not see it, and relief-60 `default` seed 42's stage 2 was refused for it at S5 as a later rung's class. Where every line
// before it has failed, the trace runs once more on the merged ring with such corners parted (`partedCorners`): the side's
// later end dropped, else its earlier end, else a free end stepped back along its own side. Hand cases on the pass and on
// the baseline it makes, then the town's own input, frozen before the round (test/enceinte/fixtures/).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import type { GateSite } from '@plat/model';
import { commitOuterRing, selfTouches, siteContext, traceBase, wetSides } from '../../src/index.js';
import { baseOn, partedCorners, type TraceBaseline } from '../../src/enceinte/trace.js';
import { area2, closedChain, GROUND, handBuildWater, kernelFor, P, siteSeeds, smallSite, verticesWith } from './support.js';

const k = (q: { x: number; y: number }): string => `${String(q.x)},${String(q.y)}`;
const dry = wetSides([], 0);

// The corner: the side FAR → A along y = 0 and the side B → Q rising 0.6, A and B 31 cm apart, B 24 cm off A's side.
const FAR = P(10000, 0);
const A = P(0, 0);
const B = P(20, 24);
const Q = P(10000, 6000);
const RING = [FAR, A, B, Q, P(15000, 3000)];
/** A pond in the corner: the side FAR → B, which would replace the corner's two sides were A dropped, lies 7 cm deep in it. */
const POND = [P(4000, 5), P(6000, 5), P(6000, 60), P(4000, 60)];
/** A sliver of water beside the tip that every side from A's own side (y = 0) to B crosses, from x = 27 cm on. */
const SLIVER = [P(21, 8), P(200, 8), P(200, 14), P(21, 14)];

/** The pass on the ring in order, reversed, and with the corner across the wrap: what stands on the ring afterwards. */
const passes = (fixed: readonly LatticePoint[], wet = dry): (Set<string> | null)[] =>
  [RING, [...RING].reverse(), [...RING.slice(2), ...RING.slice(0, 2)]].map((r) => {
    const p = partedCorners(r, new Set(fixed.map(k)), wet);
    return p === null ? null : new Set(p.kept.map((i) => k(p.at.get(i) ?? r[i])));
  });
const without = (gone: LatticePoint, now?: LatticePoint): Set<string> => new Set([...RING.filter((q) => q !== gone), ...(now === undefined ? [] : [now])].map(k));

describe('the corners parted, by hand (C-0567)', () => {
  it('(1) the later end is dropped', () => {
    expect(passes([])).toEqual([without(B), without(A), without(B)]);
  });

  it('(2) else the earlier: the later end a pin', () => {
    expect(passes([B])).toEqual([without(A), without(A), without(A)]);
    expect(passes([A])).toEqual([without(B), without(B), without(B)]);
  });

  it('(3) else the free end is stepped back along its own side to the first centimetre more than 27 cm clear', () => {
    // B stands 24 cm above A's side: 27 cm is passed where the side starts 12.4 cm beyond B's foot, at x = 33.
    const wet = wetSides([POND], 0);
    expect(passes([B], wet)).toEqual([without(A, P(33, 0)), without(A, P(33, 0)), without(A, P(33, 0))]);
  });

  it('neither end may move: nothing changes', () => {
    expect(passes([A, B])).toEqual([null, null, null]);
  });

  it('every place the end may step to lays a changed side over the water: nothing is stepped', () => {
    expect(passes([B], wetSides([POND, SLIVER], 0))).toEqual([null, null, null]);
  });

  it('a corner whose sides stand clear, and a short side whose sides run on, are left', () => {
    expect(partedCorners([FAR, A, P(0, 40), P(10000, 6000), P(15000, 3000)], new Set(), dry)).toBeNull();
    expect(partedCorners([P(-10000, 0), A, P(30, 0), P(10000, 0), P(0, 9000)], new Set(), dry)).toBeNull();
  });

  it('a stepped shore pin stays pinned at its new place — in the mask, the pins and the pin points alike — and takes offset 0', () => {
    const gate = Q;
    const b: TraceBaseline = {
      ring: RING,
      mask: Uint8Array.from([0, 1, 1, 1, 0]),
      pins: new Set([A, B, gate].map(k)),
      pinPoints: [A, B, gate],
      pulled: { line: RING.map((q, i) => (i === 0 ? { x: q.x, y: q.y - 500 } : i === 1 ? { x: q.x - 40, y: q.y } : q)), offsetsCm: [500, 40, 0, 0, 0], moved: 2, maxOffsetCm: 500 },
      floors: Float64Array.from([NaN, NaN, NaN, 0.5, NaN]),
    };
    const p = partedCorners(RING, new Set([k(B), k(gate)]), wetSides([POND], 0));
    expect(p).not.toBeNull();
    if (p === null) return;
    const r = baseOn(b, p.kept, p.at, new Set([k(gate)]), 10000);
    const at = P(33, 0);
    expect(r.ring[1]).toEqual(at);
    expect([...r.mask]).toEqual([0, 1, 1, 1, 0]);
    expect([...r.pins].sort()).toEqual([at, B, gate].map(k).sort());
    expect(r.pinPoints).toEqual([at, B, gate]);
    expect(r.pulled.line[1]).toEqual(at);
    expect([...r.pulled.offsetsCm]).toEqual([500, 0, 0, 0, 0]);
    expect(r.pulled).toMatchObject({ moved: 1, maxOffsetCm: 500 });
    expect([...r.floors].map((f) => Number.isNaN(f))).toEqual([true, true, true, false, true]);
  });
});

/** `traceBase`'s input as the tree before the round handed it. */
interface Stored {
  readonly frame: Record<string, number>;
  readonly boundary: [number, number][];
  readonly gateSites: { ordinal: number; at: [number, number]; bearingCdeg: number }[];
  readonly core: [number, number][][];
  readonly water: { body: string; ring: [number, number][]; within: [number, number] };
  /** The raster cells the pull's cost surface reads: index, height (cm), alternating. */
  readonly terrain: { cellCm: number; cols: number; rows: number; originX: number; originY: number; cells: number[] };
}

// THE COST: every line before the last base is tried first, minutes of re-offsets, so the stored input runs where
// PLAT_SITE_SEEDS is `full` alone; the hand cases above run always.
describe('relief-60 `default`, CITY, seed 42, stage 2: the town\'s own input, frozen (C-0567)', () => {
  it.runIf(siteSeeds() === 'full')('commits, one simple closed wall with every gate on it, on the ring with its acute corner parted', () => {
    const f = JSON.parse(readFileSync(new URL('./fixtures/relief60-s42-stage2.json', import.meta.url), 'utf8')) as Stored;
    const pts = (l: readonly [number, number][]): LatticePoint[] => l.map(([x, y]) => P(x, y));
    const small = smallSite(1);
    const site = { ...small, frame: f.frame as unknown as typeof small.frame };
    const { plat, k: kernel } = kernelFor(site);
    expect(commitOuterRing(site, kernel).ok).toBe(true);
    const water = handBuildWater(kernel, pts(f.water.ring), f.water.body, P(f.water.within[0], f.water.within[1]));
    const t = f.terrain;
    const height = new Map<number, number>();
    for (let i = 0; i < t.cells.length; i += 2) height.set(t.cells[i], t.cells[i + 1]);
    const cell = (v: number, origin: number, n: number): number => Math.min(n - 1, Math.max(0, Math.floor((v - origin) / t.cellCm)));
    let missed = 0;
    const costField = (p: { x: number; y: number }): number => {
      const h = height.get(cell(p.y, t.originY, t.rows) * t.cols + cell(p.x, t.originX, t.cols));
      if (h === undefined) missed += 1;
      return -(h ?? 0) * 0.01;
    };
    const gates: GateSite[] = f.gateSites.map((g) => ({ ordinal: g.ordinal, at: P(g.at[0], g.at[1]), bearingCdeg: g.bearingCdeg as GateSite['bearingCdeg'], kind: 'main', forced: false }));
    const r = traceBase(pts(f.boundary), gates, [], site.terrain, water, { waterfront: 'open', placement: 'aroundAll' }, siteContext(site), kernel, { key: GROUND, stage: 2, enceinteId: 'enceinte:2', core: f.core.map(pts), costField });
    expect(missed).toBe(0);
    expect(r.ok ? 'ok' : r.detail).toBe('ok');
    const wall = closedChain(plat, { role: 'wall', entity: 'enceinte:2' });
    expect(selfTouches(wall)).toBe(false);
    expect(Math.abs(area2(wall))).toBeGreaterThan(0);
    for (const g of gates) expect(verticesWith(plat, 'gate', `gate:${String(g.ordinal)}`)).toEqual([g.at]);
  }, 1_800_000);
});
