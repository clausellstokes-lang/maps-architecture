// M0-e-03's hardening round S7, LINE 4 (note N-s5c-4 of M0-e-02's closing check): a tributary is no longer left out
// because the kernel's overlay set its mouth's vertices beside the river's shore. The overlay leaves a subtracted ring's
// mouth up to some 37 cm off the shore it was cut on; the proofs read a vertex as lying on a shore within 2 cm, so both
// banks "crossed" it and the body was dropped, `meets an earlier body`. The rung after that refusal (polygons.ts
// `mendedRings`) draws those vertices onto the shore, drops the folds that makes, and proves the ring as before.
//
// The runs through `runS1` are M0-e-02's river fixtures (test/hydro, read here). Since the kernel's one engine (C-0660) cuts a
// mouth on its shore they stand without the mend (re-made in hardening round S6, LINE 6); the weld keeps its pins by hand
// here and one run through S1 in hardening-s6.test.ts (`basin`, river from 240°).
import { createHash } from 'node:crypto';
import type { LatticePoint } from '@plat/kernel';
import type { WaterBody } from '@plat/model';
import { describe, expect, it } from 'vitest';
import { runRivers } from '../../src/hydro/index.js';
import { dropFolds, mendStep, PART_DROPPED, provedRings, throughWater, weldRing } from '../../src/water/polygons.js';
import { runS1, waterPolygons } from '../../src/water/index.js';
import { basin, eastward, SMALL, valley } from '../hydro/fixtures.js';
import { terrainFrom } from '../hydro/support.js';
import { ground, pointSegGap, pt, siteContext, waterBody } from './support.js';
import { FRAME_800, held, pts, REACH_800, riverOn, runOn } from './s7.js';

/** The river from `bearing` (degrees) with a tributary 90° either side of it, traced on the ground `height`, through S1. */
function family(height: (x: number, y: number) => number, bearing: number, coarse: boolean, seed: number): { run: Parameters<typeof held>[0]; bodies: WaterBody[] } {
  const terrain = terrainFrom(SMALL, height);
  const ctx = siteContext(seed);
  const at = (d: number): { inflowBearingCdeg: number } => ({ inflowBearingCdeg: ((bearing + d + 360) % 360) * 100 });
  const traced = runRivers({ size: SMALL, site: { river: { inflowBearingCdeg: bearing * 100, tributaries: [at(90), at(-90)] } } }, terrain, { bodies: [], bridges: [] }, ctx, coarse ? { hydroCoarsen: true } : {});
  if (!traced.ok) throw new Error(traced.detail);
  const { plat, kernel } = ground(FRAME_800);
  return { run: { r: runS1({ terrain, water: traced.value.water, kernel }, ctx), plat }, bodies: traced.value.water.bodies };
}

/** The rings of one body among the polygons of `bodies`. */
function ringsOf(bodies: readonly WaterBody[], id: string): LatticePoint[][] {
  const p = waterPolygons(bodies, REACH_800);
  if (!p.ok) throw new Error(p.detail);
  return p.value.reaches.filter((r) => r.body.id === id).flatMap((r) => r.parts.flatMap((q) => q.rings));
}

/** The length (cm) of ring `a`'s segments that lie along `b`'s rings: both ends and the middle within 2 cm. */
function along(a: readonly LatticePoint[], b: readonly LatticePoint[][]): number {
  const near = (q: { x: number; y: number }): boolean => b.some((r) => r.some((p, i) => pointSegGap(q, p, r[(i + 1) % r.length]) <= 2));
  let sum = 0;
  a.forEach((p, i) => {
    const q = a[(i + 1) % a.length];
    if (near(p) && near(q) && near({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 })) sum += Math.hypot(q.x - p.x, q.y - p.y);
  });
  return sum;
}

describe('LINE 4: a mouth the overlay left beside its shore (N-s5c-4)', () => {
  it.each([
    ['valley', 200, 'default', 1, valley],
    ['basin', 0, 'default', 1, basin],
    ['basin', 0, 'default', 2, basin],
    ['eastward', 320, 'coarse', 3, eastward],
  ] as const)('%s, river from %i°, %s cells, seed %i: the tributary dropped `refused` before stands, its shore meeting the river\'s along a stretch; S1 ok, every hard row holding', (_name, bearing, cells, seed, height) => {
    const { run, bodies } = family(height, bearing, cells === 'coarse', seed);
    const { out, failed } = held(run);
    expect(failed).toEqual([]);
    expect(out.report.dropped).toEqual([]);
    expect(out.report.retried).toBe(false);
    expect(out.water.bodies.map((b) => b.id)).toEqual(['water:river:0', 'water:tributary:0', 'water:tributary:1']);
    const mended = out.report.fallbacks.filter((f) => f.id === 'water:tributary:0').map((f) => f.why);
    // the fast ring's cause, and then only parts under 1 m thick, dropped as on any ring: the kernel's one engine (C-0660)
    // cuts the mouth on the shore, so nothing is left to mend (round S6)
    expect(mended[0]).not.toContain('mended');
    expect(mended.slice(1).filter((w) => !w.startsWith(PART_DROPPED))).toEqual([]);
    const mouth = along(ringsOf(bodies, 'water:tributary:0')[0], ringsOf(bodies, 'water:river:0'));
    expect(mouth).toBeGreaterThan(100);
  });

  it('a tributary that already stood on the kernel\'s ring keeps every byte: `basin`, river from 0°, coarse cells, seed 3 — a vertex of it lies off the shore within the weld\'s reach, but the proofs pass and the rung is never entered', () => {
    const { run, bodies } = family(basin, 0, true, 3);
    const { out } = held(run);
    expect(out.report.fallbacks.filter((f) => f.id === 'water:tributary:0').map((f) => f.why)).toEqual(['meets an earlier body']);
    const [ring] = ringsOf(bodies, 'water:tributary:0');
    // some vertex off the shore but within the weld's reach: drawn onto it, the ring would move
    const river = ringsOf(bodies, 'water:river:0');
    expect(weldRing(ring, river, REACH_800)).not.toEqual(ring);
    // the ring's count and its bytes' digest, re-recorded in round S6: 48 vertices before the widths were eased (C-0608) and
    // the kernel's one engine (C-0660)
    expect(ring).toHaveLength(50);
    expect(createHash('sha256').update(JSON.stringify([ring])).digest('hex')).toMatch(/^47b0709eed20/);
  });

  /** A river's bank along y = 0 (its water south of it), and a tributary 10 m wide whose mouth lies `gap` cm off it. */
  const river = pts([[-20_000, -2000], [20_000, -2000], [20_000, 0], [-20_000, 0]]);
  const tributary = (gap: number): LatticePoint[] => pts([[-500, gap], [500, gap], [500, 9000], [-500, 9000]]);

  it('by hand: a tributary\'s two mouth vertices 23 cm inside the river\'s water are refused `meets an earlier body`, and mended on its shore', () => {
    const t = tributary(-23);
    expect(provedRings([t], REACH_800, [river])).toBe('not clear (meets an earlier body)');
    expect(mendStep([t], REACH_800, [river])).toEqual({ rings: [tributary(0)], how: ['its banks drawn onto the shore they lie beside'], left: null });
  });

  it('by hand: the weld reaches 37 cm on either side of the shore and no farther — a vertex 45 cm off it stays where it is — and leaves a vertex within 2 cm, and one on the arena\'s edge, alone', () => {
    for (const d of [37, -37, 3, -3]) expect(weldRing(tributary(d), [river], REACH_800)).toEqual(tributary(0));
    for (const d of [38, -38, 45, -45, 2, -2]) expect(weldRing(tributary(d), [river], REACH_800)).toEqual(tributary(d));
    const E = REACH_800.x;
    const edge = pts([[E, 20], [E, 9000], [E - 1000, 9000], [E - 1000, 20]]);
    const shore = [pts([[0, -2000], [E, -2000], [E, 0], [0, 0]])];
    expect(weldRing(edge, shore, REACH_800)).toEqual(pts([[E, 20], [E, 9000], [E - 1000, 9000], [E - 1000, 0]]));
  });

  it('by hand: a fold the weld leaves goes, a vertex on the shore included; one on the arena\'s edge stays', () => {
    // (3 000, 0) stands between two edges that run back along the shore
    const folded = pts([[-500, 0], [3000, 0], [500, 0], [500, 9000], [-500, 9000]]);
    expect(dropFolds(folded, REACH_800)).toEqual(tributary(0));
    const E = REACH_800.x;
    const atEdge = pts([[E, 0], [E - 9000, 100], [E - 9000, 1000], [E, 1000], [E, 9000], [E - 100, 1500], [E - 9500, 1500], [E - 9500, -500]]);
    expect(dropFolds(atEdge, REACH_800)).toContainEqual(pt(E, 9000));
  });

  it('by hand: a fold that lies along the shore as the overlay left it goes too, no vertex drawn', () => {
    // out along the shore to x = 3 000 and back 1 cm above it to x = 1 000, where the bank turns inland
    const ring = pts([[-500, 0], [1500, 0], [3000, 1], [1000, 1], [1000, 9000], [-500, 9000]]);
    expect(provedRings([ring], REACH_800, [river])).toBe('not clear (near-touch)');
    expect(mendStep([ring], REACH_800, [river])).toEqual({ rings: [pts([[-500, 0], [1000, 1], [1000, 9000], [-500, 9000]])], how: ['a fold along the shore dropped'], left: null });
  });

  it('a tributary running 40 cm beside the river\'s shore: river, tributary and estuary stand on the first attempt — the fold along the shore never reaches the kernel', () => {
    const course: [number, number][] = [[-15_383, 79_746], [-13_883, 6000], [-12_383, 1602], [-11_013, 1627], [-9430, 1672], [-8078, 1684], [-6805, 1724], [-5526, 1751], [-3810, 1787], [-2059, 1816], [-127, 1861], [1484, 1829], [3151, 1794], [4577, 1336]];
    const bodies = [riverOn([[-80_000, 0], [-30_000, 0], [0, 600], [30_000, 0], [80_000, 0]], 2000), waterBody('water:tributary:0', 'tributary', course.map(([x, y]) => pt(x, y)), 428, { flowTo: 'water:river:0' })];
    const { out, failed } = held(runOn(bodies, { mouth: 'estuary' }));
    expect(failed).toEqual([]);
    expect(out.report.retried).toBe(false);
    expect(out.report.dropped).toEqual([]);
    expect(out.water.bodies.map((b) => b.id)).toEqual(['water:river:0', 'water:estuary:0', 'water:tributary:0']);
  });

  it('by hand: a segment with both ends on an earlier body\'s shore that runs through its water refuses the mend; one along the shore, or a shortcut under 37 cm deep, does not', () => {
    // the river's bank dips 3 m between x = −400 and 400: the tributary's mouth is a chord across the dip's land, or, with
    // the bank bulging, through the water
    const bulge = pts([[-20_000, -2000], [20_000, -2000], [20_000, 0], [400, 0], [0, 300], [-400, 0], [-20_000, 0]]);
    const dip = pts([[-20_000, -2000], [20_000, -2000], [20_000, 0], [400, 0], [0, -300], [-400, 0], [-20_000, 0]]);
    const low = pts([[-20_000, -2000], [20_000, -2000], [20_000, 0], [400, 0], [0, 36], [-400, 0], [-20_000, 0]]);
    expect(throughWater([tributary(0)], [bulge])).toBe(true);
    expect(throughWater([tributary(0)], [river])).toBe(false);
    expect(throughWater([tributary(0)], [dip])).toBe(false);
    expect(throughWater([tributary(0)], [low])).toBe(false);
    expect(provedRings([tributary(0)], REACH_800, [bulge])).toEqual([tributary(0)]);
    expect(mendStep([tributary(0)], REACH_800, [bulge]).left).toBe('through an earlier body');
  });
});
