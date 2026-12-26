// The town beyond the river that bounds its walls (§4.4 S5a *Boundary*; M0-c-04 S20, LINES 1, 2 and 4; Q314, Q339, Q367, J897 (1)): what
// S14 made of the last stage's ground by a river (its own lattice: no land on the quay, none beyond a long bridge) and what S15 lays
// on it (the roads' shares, the rows along the wall, the loose clusters) together, on made rivers east of a town of 220 ha. The
// bridge's road is the first in the list of standing roads here.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HA_CM2, type GrowthState, type StageBoundary } from '../../../src/index.js';
import { suburbReach } from '../../../src/growth/boundary.js';
import { capacityCheck, capacityStep } from '../../../src/growth/capacity.js';
import { growthStep, growthStreams } from '../../../src/growth/proposals.js';
import type { RowsInput } from '../../../src/growth/wallside.js';
import { bankOfTown, drawn, haOf, partsOf, roadsOver, stage, town, withCells, type Made } from './bank-town.js';
import { insideRing, ringDist } from './support.js';

/** What the rows of a last stage were read from. */
const asked: RowsInput[] = [];
afterEach(() => void asked.splice(0));
vi.mock('../../../src/growth/wallside.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/growth/wallside.js')>();
  return {
    ...real,
    wallRows: (input: RowsInput) => {
      asked.push(input);
      return real.wallRows(input);
    },
  };
});

const T = { timeout: 120_000 };
const NEAR_BANK_CM = 26_000;
const dist = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The own dry nodes outside the last wall's stage nearer the river and that wall than 60 m, but those of the bridge's road. */
function quayOf(g: GrowthState, k: number): number[] {
  const { points, water } = g.slice.lattice;
  const { wall, boundary } = g.stages[k - 2];
  const road = new Set(roadsOver(g, k).flatMap((r) => r.way));
  return points.flatMap((p, i) => (!road.has(i) && water[i] === 0 && bankOfTown(g).own[i] === 1 && boundary?.set.selected[i] === 0 && NEAR_BANK_CM - p.x < 6_000 && ringDist(p, wall ?? []) < 6_000 ? [i] : []));
}

/** Last stage `k` grown on by S5d: 60 ha more asked of it. */
function grownOn(g: GrowthState, k: number): StageBoundary {
  const streams = growthStreams(g.slice);
  expect(growthStep(g, k, streams).ok).toBe(true);
  const bands = capacityCheck({ state: g, k }).demandByBand.length;
  const c = capacityStep(g, k, streams, { demand: { bandsCm2: Array.from({ length: bands }, () => 60 * HA_CM2) } });
  if (!c.ok) throw new Error(`far-bank.test: S5d: ${c.code} ${c.detail}`);
  expect(c.value.topUp).toBe('grown');
  return c.value.boundary as StageBoundary;
}

/**
 * The far bank's land, but what the level set filled in (no cost leads there at the reach): how much there is (ha), and by how much the
 * farthest of it lies beyond the reach of the bridge's road from the first node by which that road leaves the enclosure (cm).
 */
function farBank(g: GrowthState, k: number, b: StageBoundary): { ha: number; overCm: number } {
  const { points, water } = g.slice.lattice;
  const { own } = bankOfTown(g);
  const report = g.stages[k - 1].outside?.roads.find((r) => r.place === 0);
  const cells = g.slice.site.tables.table('walls').pair('gateLaw', 'suburbReachM');
  const reach = suburbReach(report?.weight ?? 0, [cells[0] * 100, cells[1] * 100]);
  const from = points[roadsOver(g, k)[0].way[0]];
  const far = points.flatMap((p, i) => (b.set.selected[i] === 1 && water[i] === 0 && own[i] === 0 ? [i] : []));
  const led = far.filter((i) => b.source.T[i] < Infinity);
  // What is filled in lies in the midst of the rest.
  expect(far.length - led.length).toBeLessThanOrEqual(0.05 * far.length);
  return { ha: haOf(g, b.set.selected, (i) => own[i] === 0), overCm: Math.max(0, ...led.map((i) => dist(points[i], from) - reach)) };
}

describe("the land outside is read on the stage's own lattice (LINE 1)", T, () => {
  for (const [w, land] of [[6_000, true], [29_000, true], [31_000, false]] as const) {
    it(`a river of ${String(w / 100)} m: ${land ? "land beyond it, no farther than the bridge's road reaches" : 'none beyond it, and the stage names the bridge'}, none on the quay; the same after S5d has let the stage grow on`, () => {
      const g = town({ w, one: true });
      const s = stage(g, 2);
      const quay = quayOf(g, 2);
      expect(quay.length).toBeGreaterThan(40);
      for (const b of [s.boundary, grownOn(g, 2)]) {
        const { ha, overCm } = farBank(g, 2, b);
        expect(overCm).toBe(0);
        if (land) expect(ha).toBeGreaterThan(1);
        else expect(ha).toBe(0);
        expect(quay.filter((i) => b.set.selected[i] === 1)).toEqual([]);
      }
      expect(s.longBridges?.map((x) => [x.bridge, x.widthM])).toEqual(land ? undefined : [['bridge:0', 310]]);
    });
  }

  it('a row on every stretch of the wall: none takes ground of the quay, where the whole lattice would give it some', () => {
    let taken = 0;
    for (const seed of [1, 2, 3, 4]) {
      const g = withCells(town({ seed, one: true, between: false }), { lotsChance: [1, 1], lotsShare: 1, lotsLengthM: [2_000, 2_000], looseCount: [0, 0] });
      const s = stage(g, 2);
      const quay = quayOf(g, 2);
      expect(s.outside?.rows.rows.length).toBeGreaterThan(1);
      expect(quay.filter((i) => s.boundary.set.selected[i] === 1 || s.boundary.source.T[i] === 0)).toEqual([]);
      const [input] = asked.splice(0);
      const { wallRows } = REAL;
      const plain = new Set(wallRows({ ...input, lattice: g.slice.lattice }).nodes);
      taken += quay.filter((i) => plain.has(i)).length;
    }
    expect(taken).toBeGreaterThan(0);
  });

  it('no loose cluster on the quay: as many as the wall allows, on six towns', () => {
    let laid = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const g = withCells(town({ seed, one: true }), { looseEveryHa: 2, looseCount: [8, 8], looseShare: 1 });
      const s = stage(g, 2);
      const rings = s.boundary.loose ?? [];
      laid += rings.length;
      const { points } = g.slice.lattice;
      expect(quayOf(g, 2).filter((i) => rings.some((r) => insideRing(r, points[i])))).toEqual([]);
    }
    expect(laid).toBeGreaterThanOrEqual(8);
  });
});

/** A town of five roads in one wall, the bridge's the first in the list, whose numbers are `numbers`; the places in the order the roads take the land in, and their weights. */
function shared(numbers: readonly number[], o: Made = {}): { order: number[]; weights: number[]; farHa: number } {
  const made = town({ one: true, ...o });
  const g = { ...made, outward: made.outward.slice(0, 5) };
  const s = stage(g, 2, drawn(numbers));
  const roads = s.outside?.roads ?? [];
  const bank = g.slice.bankLater;
  return { order: roads.map((r) => r.place), weights: roads.map((r) => r.weight), farHa: bank === null ? 0 : haOf(g, s.boundary.set.selected, (i) => bank.own[i] === 0) };
}

describe("the bridge's road among the first two that share the land outside (LINE 2)", T, () => {
  const FOURTH = [0.3, 0.9, 0.8, 0.7, 0.1];

  it('drawn fourth of five it changes places with the second, and no other road moves', () => {
    const { order, weights, farHa } = shared(FOURTH);
    expect(order).toEqual([1, 0, 3, 2, 4]);
    // The weights go by the places: the town's fall between any two that have one.
    expect(weights[0]).toBe(1);
    expect(weights[1]).toBeGreaterThan(0.4);
    expect(weights[2]).toBeCloseTo(weights[1] * weights[1], 9);
    expect(farHa).toBeGreaterThan(2);
  });

  it('drawn first or second it stays where it is', () => {
    expect(shared([0.95, 0.9, 0.8, 0.7, 0.1]).order).toEqual([0, 1, 2, 3, 4]);
    expect(shared([0.85, 0.9, 0.8, 0.7, 0.1]).order).toEqual([1, 0, 2, 3, 4]);
  });

  it('drawn last, where the last falls out for want of land, its gate does not stand bare: the exchange comes before', () => {
    const last = shared([0.05, 0.9, 0.8, 0.7, 0.1]);
    expect(last.order).toEqual([1, 0, 3, 4, 2]);
    expect(last.weights[4]).toBe(0);
    expect(last.weights[1]).toBeGreaterThan(0.4);
    expect(last.farHa).toBeGreaterThan(2);
  });

  it('over a bridge of 310 m no road leads to land of the stage: none moves', () => {
    expect(shared(FOURTH, { w: 31_000 })).toMatchObject({ order: [1, 2, 3, 0, 4], farHa: 0 });
    expect(shared(FOURTH, { w: 29_000 }).order).toEqual([1, 0, 3, 2, 4]);
  });

  it('where the river bounds no wall the order is the drawn one', () => {
    expect(shared(FOURTH, { limit: 100 }).order).toEqual([1, 2, 3, 0, 4]);
  });
});

describe('the far bank hangs on the town by its bridge (LINE 4)', T, () => {
  it('rivers of 60, 150 and 250 m: the stage is one part, all of it in its outline, and of the quay the road\'s own nodes alone are open', () => {
    for (const w of [6_000, 15_000, 25_000]) {
      const g = town({ w, one: true });
      const { boundary: b } = stage(g, 2);
      const { points, rim, water } = g.slice.lattice;
      const { lattice } = b.source;
      const { own, wet } = bankOfTown(g);
      const over = roadsOver(g, 2);
      expect(over).toHaveLength(1);
      const road = new Set(over[0].way);
      expect([...road].filter((i) => water[i] === 0 && own[i] === 1).length).toBeGreaterThan(0);
      expect([...road].filter((i) => water[i] === 1).length).toBeGreaterThan(0);
      for (const i of road) expect([lattice.room?.[i], lattice.water[i], lattice.rim[i]]).toEqual([Infinity, water[i], rim[i]]);
      for (const i of quayOf(g, 2)) expect([lattice.room?.[i], lattice.water[i], lattice.rim[i]]).toEqual([0, 1, 1]);
      expect(points.flatMap((_, i) => (wet[i] === 1 && !road.has(i) && lattice.rim[i] !== 1 ? [i] : []))).toEqual([]);
      expect(haOf(g, b.set.selected, (i) => own[i] === 0)).toBeGreaterThan(1);
      expect(partsOf(g, b.set.selected)).toHaveLength(1);
      expect(points.filter((p, i) => b.set.selected[i] === 1 && water[i] === 0 && !insideRing(b.set.outline, p))).toEqual([]);
    }
  });

  it("a road over a bridge of more than 300 m alone keeps none of the quay open", () => {
    const g = town({ w: 31_000, one: true });
    const { boundary: b } = stage(g, 2);
    const [{ way }] = roadsOver(g, 2);
    const near = way.filter((i) => quayLike(g, i));
    expect(near.length).toBeGreaterThan(0);
    for (const i of near) expect([b.source.lattice.room?.[i], b.source.lattice.rim[i]]).toEqual([0, 1]);
  });
});

/** Does a node stand on dry ground nearer both the river and the one wall than 60 m? */
function quayLike(g: GrowthState, i: number): boolean {
  const { points, water } = g.slice.lattice;
  return water[i] === 0 && NEAR_BANK_CM - points[i].x < 6_000 && ringDist(points[i], g.stages[0].wall ?? []) < 6_000;
}

const REAL = await vi.importActual<typeof import('../../../src/growth/wallside.js')>('../../../src/growth/wallside.js');
