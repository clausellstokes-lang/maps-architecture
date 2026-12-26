// The count and the gate wards on real towns (M0-e-04 hardening round S7; Q217): S6 itself holds the districts to N_d ± 1
// and the gates' and bridgeheads' wards below the town's median. Four parts, each pinned on the smallest arena that shows
// it — the floor's merge across a street and its stop at N_d − 1; the scraps beside a wall, which go to a wall strip and
// are no district; the wards' seats and their limit; the count step to N_d + 1 — then the two bars on M0-c-04's
// three-stage CITY towns, and a scrap at the stage: its strip owns it, no seam names it, S8 cuts nothing in it.
import { createRng, entityKey, CONCERNS, seedKey, STAGES } from '@plat/kernel';
import { lineageHash, type Id } from '@plat/model';
import { describe, expect, it } from 'vitest';
import { boundaryLoops, countLaw, grow, placeSeeds, runS6, runS8, s6DistrictCells, textLineage, type FaceGraph, type GrowOptions, type GrowResult, type GrowSeed, type S6Output, type SeedFeature, type SeedKind, type TurnStream, type XY } from '../../src/index.js';
import { stripOwnerOf } from '../../src/districts/faces.js';
import { STRIP_TOOK } from '../../src/districts/grow.js';
import { wardLimit } from '../../src/districts/law.js';
import { mergeCells } from '../../src/districts/table.js';
import { cell, claimableOf, edgesL1, graphOf, GROUND, gridArena, growthRun, HA, insidePoly, layChain, liveL1, median, ownerAt, ownerOfL1, P, rectArena, s6Run, tableWith, type GridArena } from './support.js';

const rate = s6DistrictCells().rate;
const S6 = STAGES.S6;

const seed = (order: number, face: number, kind: SeedKind = 'remainder', r = 1, feature?: Id): GrowSeed => ({ order, kind, face, lineage: textLineage(`seed:${String(order)}`), rate: r, ...(feature === undefined ? {} : { feature }) });

/** The real turn streams: `district.seed` keyed by (lineage, turn). */
const stream: TurnStream = (lineage, turn) => createRng().stream(entityKey([1, 2, 3, 4], lineageHash({ arena: GROUND, unit: lineage, stage: S6, epoch: 0, index: turn, reroll: 0 }), GROUND), S6, CONCERNS['district.seed'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });

const OPEN: GrowOptions = { bandCm2: [0, 1e15], compactnessMin: 0, turnLimit: 100_000, leftoverRate: 1 };

/** The grower from one seed at each cell of `at`, on S6's own rules at N_d = `count` (scraps under 20 m, strips by owner). */
function run(a: GridArena, at: readonly (readonly [number, number] | GrowSeed)[], count: number, over: Partial<GrowOptions> = {}): { g: FaceGraph; r: GrowResult } {
  const g = graphOf(a);
  const seeds = at.map((s, k) => ('order' in s ? s : seed(k, cell(a, g, s[0], s[1]))));
  const r = grow(seeds, { graph: g, claimable: claimableOf(g) }, stream, { ...OPEN, scrapWidthCm: mergeCells().scrapWidthCm, stripOf: (i) => stripOwnerOf(g.faces[i]), count, ...over });
  return { g, r };
}
const standing = (r: GrowResult): number => r.grown.filter((d) => d.mergedInto < 0).length;
const pairs = (r: GrowResult): [number, number][] => r.merges.map((m) => [m.from, m.into]);
const strip = (i: number, j: number, owner: Id = 'wall_strip:1-inner'): { i: number; j: number; owner: Id } => ({ i, j, owner });
const plaza = (i: number, j: number): { i: number; j: number; owner: Id } => ({ i, j, owner: 'plaza:0' });

describe('LINE 1: the floor’s merge crosses a street, and stops at N_d − 1 (§4.5; refines C-0245 (9))', () => {
  // three cells 100, 20 and 200 m wide; the middle one (0.2 ha) meets the left along 60 m and the right along 100 m
  const row = (cls: 'primary' | 'secondary'): GridArena => rectArena([0, 100, 120, 320], [0, 60, 100], (d) => (d === 'x' ? cls : 'secondary'), [plaza(0, 1)]);
  const three: readonly (readonly [number, number])[] = [[0, 0], [1, 0], [2, 0]];
  const FLOOR: Partial<GrowOptions> = { bandCm2: [0.5 * HA, 1e15] };

  it('a cell below the floor between two primaries merges into the neighbour across the longer street', () => {
    const a = row('primary');
    const { g, r } = run(a, three, 2, FLOOR);
    expect(r.merges).toEqual([{ from: 1, into: 2, sharedCm: 10_000, areaCm2: 0.2 * HA, by: 'street' }]);
    expect(r.belowFloor).toEqual([]);
    // the growers did not cross: each turn took the face above its own seed's, no other
    expect(r.log.filter((l) => l.what === 'absorb').map((l) => [l.seed, l.face])).toEqual([[1, cell(a, g, 1, 1)], [2, cell(a, g, 2, 1)]]);
  });

  it('a passing edge goes before a longer street', () => {
    // the left line secondary (40 m, passes), the right one primary (60 m to the upper right cell); the band's top
    // keeps the left cell from growing over the middle
    const a = rectArena([0, 100, 120, 320], [0, 40, 100], (d, i) => (d === 'x' && i === 2 ? 'primary' : 'secondary'), [plaza(0, 1)]);
    const { r } = run(a, three, 2, { bandCm2: [0.3 * HA, 0.45 * HA] });
    expect(pairs(r)).toEqual([[1, 0]]);
    expect(r.merges[0].by).toBeUndefined();
  });

  it('a bank, a wall, a reservation line or the perimeter is not crossed: the cell stays, reported below the floor', () => {
    for (const role of ['bank', 'wall', 'setback', 'reserved', 'border']) {
      const a = row('secondary');
      for (const x of [100, 120]) layChain(a.k, [P(x * 100, 0), P(x * 100, 10_000)], [{ role, entity: `line:${String(x)}` }]);
      // no scrap at 1 m: a scrap would cross the setback line
      const { r } = run(a, three, 2, { ...FLOOR, scrapWidthCm: 100 });
      expect(r.merges, role).toEqual([]);
      expect(r.belowFloor, role).toEqual([1]);
    }
  });

  it('a feature’s district is never merged across a street', () => {
    const a = row('primary');
    const g = graphOf(a);
    const { r } = run(a, [seed(0, cell(a, g, 0, 0)), seed(1, cell(a, g, 1, 0), 'market', 1, 'plaza:0'), seed(2, cell(a, g, 2, 0))], 2, FLOOR);
    expect(r.merges).toEqual([]);
    expect(r.belowFloor).toEqual([1]);
  });

  it('a union that would enclose a hole is passed over, across a street too', () => {
    // 3 × 3 primaries round a plaza: S the bottom middle, T the other seven (one run of the F-WORK rung: T's inner lines
    // are secondary), so S meets T on its left and on its right only
    const a = gridArena(3, 3, 100, (d, i, sg) => (d === 'x' && sg === 0 && (i === 1 || i === 2) ? 'primary' : 'secondary'), [plaza(1, 1)]);
    const { r } = run(a, [[1, 0]], 1, { turnLimit: 0, bandCm2: [2 * HA, 1e15] });
    expect(r.grown.map((d) => d.faces.length)).toEqual([1, 7]);
    expect(r.merges).toEqual([]);
  });

  it('three small cells at N_d 3 merge once and stop; without N_d the old rule stands: none crosses a street', () => {
    const a = rectArena([0, 100, 210, 330], [0, 100], () => 'primary');
    const small: Partial<GrowOptions> = { bandCm2: [5 * HA, 9 * HA] };
    expect(pairs(run(a, three, 3, small).r)).toEqual([[0, 1]]);
    expect(pairs(run(a, three, 2, small).r)).toEqual([[0, 1], [2, 1]]);
    const g = graphOf(a);
    const bare = grow([0, 1, 2].map((i) => seed(i, cell(a, g, i, 0))), { graph: g, claimable: claimableOf(g) }, stream, { ...OPEN, ...small, scrapWidthCm: 1e6, stripOf: () => 'wall_strip:1-inner' });
    expect(bare.merges).toEqual([]);
    expect(bare.scraps).toEqual([]);
    expect(bare.belowFloor).toEqual([0, 1, 2]);
  });

  it('the stop holds the merges across passing edges too, and does not count the scraps about to go', () => {
    const pass = rectArena([0, 100, 210, 330], [0, 100], () => 'secondary');
    expect(pairs(run(pass, three, 3, { bandCm2: [5 * HA, 9 * HA], compactnessMin: 1.01 }).r).length).toBe(1);
    // six cells of 0.2 ha between primaries (their upper halves a plaza's) and three 15 m ribbons of 0.45 ha, each larger
    // than a cell and beside its own strips, at N_d 6: counted, the ribbons would leave two districts
    const xs = [0, 45, 90, 135, 180, 225, 270, 370, 385, 485, 500, 600, 615, 715];
    const own = [0, 1, 2, 3, 4, 5].map((i) => plaza(i, 1)).concat([6, 8, 10, 12].flatMap((i) => [0, 1].map((j) => strip(i, j, `wall_strip:${String(i)}-inner`))));
    const a = rectArena(xs, [0, 45, 300], (d) => (d === 'x' ? 'primary' : 'secondary'), own);
    const { r } = run(a, [0, 1, 2, 3, 4, 5, 7, 9, 11].map((i) => [i, 0] as const), 6, { bandCm2: [5 * HA, 9 * HA], scrapWidthCm: 1600 });
    expect(r.scraps.length).toBe(3);
    expect(standing(r)).toBe(5);
  });
});

describe('LINE 2: a scrap beside a wall goes to a strip or across a setback line, and is no district', () => {
  const FLOOR: Partial<GrowOptions> = { bandCm2: [0.3 * HA, 1e15] };

  it('a 10 m face between two strips goes to the strip; a 90 m one stays a district, reported', () => {
    for (const w of [10, 90]) {
      const a = rectArena([0, 100, 100 + w, 200 + w], [0, 100], () => 'secondary', [strip(0, 0), strip(2, 0, 'wall_strip:1-outer')]);
      const { g, r } = run(a, [], 3, { bandCm2: [5 * HA, 1e15] });
      const i = cell(a, g, 1, 0);
      // the tie of the two strips by id
      expect(r.scraps, String(w)).toEqual(w === 10 ? [{ from: 0, strip: 'wall_strip:1-inner', sharedCm: 10_000, acrossWall: false }] : []);
      expect(r.owner[i]).toBe(w === 10 ? -1 : 0);
      expect(r.grown[0].mergedInto).toBe(w === 10 ? STRIP_TOOK : -1);
      expect(r.belowFloor).toEqual(w === 10 ? [] : [0]);
    }
  });

  it('the strip of the longest boundary takes it, whatever the number of links and the ids', () => {
    // left: two faces of one strip, 30 m each; right: one face of 100 m
    const a = rectArena([0, 100, 110, 210], [0, 30, 60, 100], () => 'secondary', [strip(0, 0), strip(0, 1), plaza(0, 2), strip(2, 0, 'wall_strip:2-inner'), strip(2, 1, 'wall_strip:2-inner'), strip(2, 2, 'wall_strip:2-inner')]);
    const { r } = run(a, [[1, 0]], 9, FLOOR);
    expect(r.scraps).toEqual([{ from: 0, strip: 'wall_strip:2-inner', sharedCm: 10_000, acrossWall: false }]);
  });

  it('between a wall line and a setback line it joins the district across the setback line, never the one across the wall', () => {
    // 60 m of wall on its left, 60 m of setback on its right: the tie by seed order would take the left
    const a = rectArena([0, 100, 110, 210], [0, 60, 100], () => 'secondary', [plaza(1, 1), plaza(0, 1)]);
    layChain(a.k, [P(10_000, 0), P(10_000, 6000), P(11_000, 6000)], [{ role: 'wall', entity: 'enceinte:0' }]);
    layChain(a.k, [P(11_000, 0), P(11_000, 6000)], [{ role: 'setback', entity: 'enceinte:0' }]);
    const { r } = run(a, [[0, 0], [1, 0], [2, 0]], 9, FLOOR);
    expect(r.merges).toEqual([{ from: 1, into: 2, sharedCm: 6000, areaCm2: 0.06 * HA, by: 'scrap' }]);
  });

  it('one that meets its own side’s district across a street and a setback line both joins it', () => {
    const a = rectArena([0, 100, 110, 210], [0, 60, 100], (d, i) => (d === 'x' && i === 2 ? 'primary' : 'secondary'), [plaza(0, 0), plaza(0, 1)]);
    layChain(a.k, [P(11_000, 0), P(11_000, 6000)], [{ role: 'setback', entity: 'enceinte:0' }]);
    const { r } = run(a, [[1, 0], [2, 0]], 9, FLOOR);
    expect(pairs(r)).toEqual([[0, 1]]);
    expect(standing(r)).toBe(1);
  });

  it('with a strip across the wall and a district on its own side it joins the district; with no district, the strip, counted apart', () => {
    for (const right of ['district', 'none'] as const) {
      const a = rectArena([0, 100, 110, 210], [0, 100], () => 'secondary', [strip(0, 0, 'wall_strip:1-outer'), ...(right === 'none' ? [plaza(2, 0)] : [])]);
      layChain(a.k, [P(10_000, 0), P(10_000, 10_000)], [{ role: 'wall', entity: 'enceinte:0' }]);
      layChain(a.k, [P(11_000, 0), P(11_000, 10_000)], [{ role: 'setback', entity: 'enceinte:0' }]);
      const { r } = run(a, right === 'district' ? [[1, 0], [2, 0]] : [[1, 0]], 9, FLOOR);
      expect(pairs(r), right).toEqual(right === 'district' ? [[0, 1]] : []);
      expect(r.scraps, right).toEqual(right === 'district' ? [] : [{ from: 0, strip: 'wall_strip:1-outer', sharedCm: 10_000, acrossWall: true }]);
    }
  });

  it('a strip on its own side goes before a district across a setback line, met across a plain edge or a street', () => {
    for (const street of [false, true]) {
      const a = rectArena([0, 100, 110, 210], [0, 100], (d, i) => (street && d === 'x' && i === 1 ? 'primary' : 'secondary'), [strip(0, 0)]);
      layChain(a.k, [P(11_000, 0), P(11_000, 10_000)], [{ role: 'setback', entity: 'enceinte:0' }]);
      const { r } = run(a, [[1, 0], [2, 0]], 9, FLOOR);
      expect(r.scraps.map((s) => [s.from, s.acrossWall]), String(street)).toEqual([[0, false]]);
      expect(r.merges).toEqual([]);
    }
  });

  it('nothing joins it across water; with no partner at all it stays a district, reported', () => {
    const a = rectArena([0, 100, 110, 210], [0, 100], () => 'secondary', [plaza(2, 0)]);
    layChain(a.k, [P(10_000, 0), P(10_000, 10_000)], [{ role: 'bank', entity: 'water:river:0' }]);
    const { r } = run(a, [[0, 0], [1, 0]], 9, FLOOR);
    expect([r.merges, r.scraps, r.belowFloor]).toEqual([[], [], [1]]);
  });

  it('a union without a hole first; with none such the longest, although it makes one', () => {
    // 4 × 3 cells: T the C of seven round the plaza at (1, 1), the scrap (2, 1), 10 m by 15 m, closing it to a ring; X to
    // its right (or another plaza). T shares 20 m with it (above and below), X 15 m, all setback lines
    for (const x of [true, false]) {
      const a = rectArena([0, 100, 200, 210, 310], [0, 40, 55, 95], () => 'secondary', [plaza(1, 1), plaza(3, 0), plaza(3, 2), ...(x ? [] : [plaza(3, 1)])]);
      layChain(a.k, [P(20_000, 4000), P(21_000, 4000), P(21_000, 5500), P(20_000, 5500)], [{ role: 'setback', entity: 'enceinte:0' }]);
      const { g, r } = run(a, [[0, 0], [2, 1], ...(x ? [[3, 1] as const] : [])], 9, { bandCm2: [0.05 * HA, 1e15] });
      expect(r.grown[0].faces.length).toBe(x ? 7 : 8);
      expect(r.merges.map((m) => [m.from, m.into, m.sharedCm, m.by]), String(x)).toEqual([[1, x ? 2 : 0, x ? 1500 : 2000, 'scrap']]);
      if (!x) expect(boundaryLoops(g, r.grown[0].faces, (i) => r.owner[i] === 0)).toBe(2);
    }
  });

  it('one walk: the smallest goes first and the rest is read again — a scrap that lifts its district over the floor keeps it standing', () => {
    // the scrap (0.1 ha) meets D (1 ha) across a setback line, D meets E (2 ha) across a street; the floor 1.05 ha
    const a = rectArena([0, 10, 110, 310], [0, 100], (d, i) => (d === 'x' && i === 2 ? 'primary' : 'secondary'));
    layChain(a.k, [P(1000, 0), P(1000, 10_000)], [{ role: 'setback', entity: 'enceinte:0' }]);
    const { r } = run(a, [[0, 0], [1, 0], [2, 0]], 2, { bandCm2: [1.05 * HA, 1e15] });
    expect(pairs(r)).toEqual([[0, 1]]);
    expect(r.belowFloor).toEqual([]);
  });

  it('a feature’s small thin district is no scrap', () => {
    const a = rectArena([0, 100, 110, 210], [0, 100], () => 'secondary', [strip(0, 0), plaza(2, 0)]);
    const g = graphOf(a);
    for (const s of [seed(0, cell(a, g, 1, 0), 'market', 1, 'plaza:0'), seed(0, cell(a, g, 1, 0), 'gate', 0.1, 'gate:0')]) {
      expect(run(a, [s], 9, FLOOR).r.scraps).toEqual([]);
    }
  });
});

const gate = (id: Id, at: XY, more: { touching?: boolean; within?: readonly XY[]; outside?: readonly (readonly XY[])[] } = {}, kind: 'gate' | 'bridgehead' = 'gate'): SeedFeature => ({ id, kind, anchor: { kind: 'point', at, touching: true, ...more } });

/** The seeds under S6's own wards' rule at N_d = `nd`, the band's floor `floorHa`. */
function seats(a: GridArena, features: readonly SeedFeature[], nd: number, floorHa: number): { g: FaceGraph; wards: (readonly [Id | undefined, number])[]; dropped: readonly Id[]; seeds: readonly GrowSeed[] } {
  const g = graphOf(a);
  const r = placeSeeds(g, claimableOf(g), features, nd, rate, floorHa * HA, { reachCm: mergeCells().wardReachCm, limit: wardLimit(nd) });
  return { g, wards: r.seeds.filter((s) => s.kind === 'gate' || s.kind === 'bridgehead').map((s) => [s.feature, s.face] as const), dropped: r.dropped, seeds: r.seeds };
}

describe('LINE 3: the wards’ seats and their limit (refines C-0257 (1))', () => {
  it('a gate whose touching face is a 10 m speck seats in the land behind it; between two touching faces the smaller', () => {
    const a = rectArena([0, 10, 110, 310], [0, 100], (d, i) => (d === 'x' && i === 1 ? 'primary' : 'secondary'));
    const r = seats(a, [gate('gate:0', { x: 0, y: 5000 })], 3, 0.5);
    expect(r.dropped).toEqual([]);
    expect(r.wards).toEqual([['gate:0', cell(a, r.g, 1, 0)]]);
    // the smaller, though the larger comes first in face order
    const b = rectArena([0, 200, 300], [0, 100], () => 'secondary');
    const q = seats(b, [gate('gate:0', { x: 20_000, y: 5000 })], 3, 0.5);
    expect(cell(b, q.g, 0, 0)).toBeLessThan(cell(b, q.g, 1, 0));
    expect(q.wards).toEqual([['gate:0', cell(b, q.g, 1, 0)]]);
    // without the rule the old seat stands: the first touching face, the speck
    expect(placeSeeds(r.g, claimableOf(r.g), [gate('gate:0', { x: 0, y: 5000 })], 3, rate, 0.5 * HA).seeds[0].face).toBe(cell(a, r.g, 0, 0));
  });

  it('within 100 m of the gate: land 60 m off is taken, 160 m off not — dropped and reported', () => {
    for (const [d, n] of [[60, 1], [160, 0]] as const) {
      const a = rectArena([0, d / 2, d, d + 300], [0, 20], () => 'primary');
      const r = seats(a, [gate('gate:0', { x: 0, y: 1000 })], 3, 0.5);
      expect(r.wards, String(d)).toEqual(n === 1 ? [['gate:0', cell(a, r.g, 2, 0)]] : []);
      expect(r.dropped, String(d)).toEqual(n === 1 ? [] : ['gate:0']);
    }
  });

  it('the walk stops at a wall line and at water, crosses a setback line, and keeps to the anchor’s side', () => {
    const at = { x: 0, y: 5000 };
    for (const [role, dropped] of [['wall', true], ['wall_gate', true], ['bank', true], ['shore', true], ['setback', false]] as const) {
      const a = rectArena([0, 10, 310], [0, 100], () => 'secondary');
      layChain(a.k, [P(1000, 0), P(1000, 10_000)], [{ role, entity: 'enceinte:0' }]);
      expect(seats(a, [gate('gate:0', at)], 3, 0.5).dropped, role).toEqual(dropped ? ['gate:0'] : []);
      // a bridgehead has no side: its walk stops there too
      expect(seats(a, [gate('bridge:0/end:0', at, { touching: false }, 'bridgehead')], 3, 0.5).dropped, role).toEqual(dropped ? ['bridge:0/end:0'] : []);
    }
    const u = rectArena([0, 10, 310], [0, 100], (d) => (d === 'x' ? 'primary' : 'secondary'));
    const inside = [P(-100, -100), P(1000, -100), P(1000, 10_100), P(-100, 10_100)];
    const beyond = [P(1000, -100), P(31_100, -100), P(31_100, 10_100), P(1000, 10_100)];
    expect(seats(u, [gate('gate:0', at)], 3, 0.5).dropped).toEqual([]);
    expect(seats(u, [gate('gate:0', at, { within: inside })], 3, 0.5).dropped).toEqual(['gate:0']);
    expect(seats(u, [gate('gate:0', at, { outside: [beyond] })], 3, 0.5).dropped).toEqual(['gate:0']);
  });

  it('the other features’ faces are theirs first; two gates at two faces take one each, at one face the second is dropped; the seeds keep the features’ order', () => {
    const at = { x: 20_000, y: 5000 };
    const t = rectArena([0, 200, 390], [0, 100], () => 'secondary');
    const two = seats(t, [gate('gate:0', at), gate('gate:1', at)], 6, 0.5);
    // the first in the features' order takes the smaller
    expect(two.wards).toEqual([['gate:0', cell(t, two.g, 1, 0)], ['gate:1', cell(t, two.g, 0, 0)]]);
    const m = rectArena([0, 100, 300, 500], [0, 100], () => 'secondary', [plaza(0, 0)]);
    const market: SeedFeature = { id: 'plaza:0', kind: 'market', anchor: { kind: 'owner', owner: 'plaza:0' } };
    const p = { x: 30_000, y: 5000 };
    const r = seats(m, [gate('gate:0', p), market, gate('gate:1', p)], 6, 0.5);
    // the gate before the market in the order, yet the market's face is the market's
    expect(r.seeds.slice(0, 2).map((s) => [s.order, s.feature, s.face])).toEqual([[0, 'gate:0', cell(m, r.g, 2, 0)], [1, 'plaza:0', cell(m, r.g, 1, 0)]]);
    expect(r.dropped).toEqual(['gate:1']);
  });

  it('at most a third of N_d, the smallest seats first, the rest dropped, reported and their faces free for the remainder', () => {
    const a = rectArena([0, 100, 250, 450, 700], [0, 100], () => 'secondary');
    const near = (id: Id, x: number) => gate(id, { x, y: 0 }, { touching: false });
    const r = seats(a, [near('gate:0', 60_000), near('gate:1', 30_000), near('gate:2', 5000)], 6, 0);
    expect(r.wards.map((w) => w[0])).toEqual(['gate:1', 'gate:2']);
    expect(r.dropped).toEqual(['gate:0']);
    expect(r.seeds.map((s) => s.face).sort((x, y) => x - y)).toEqual([0, 1, 2, 3].map((i) => cell(a, r.g, i, 0)).sort((x, y) => x - y));
    // N_d 1 or 2: one ward still; a town whose compartments are all below the floor has none
    for (const nd of [1, 2]) expect(seats(a, [near('gate:0', 60_000), near('gate:1', 30_000)], nd, 0).wards.map((w) => w[0])).toEqual(['gate:1']);
    expect(seats(a, [near('gate:0', 60_000), near('gate:1', 30_000)], 1, 50).dropped).toEqual(['gate:0', 'gate:1']);
    // equal seats: the features' order
    const e = gridArena(3, 1, 100, () => 'secondary');
    expect(seats(e, [near('gate:0', 25_000), near('gate:1', 5000)], 3, 0).wards.map((w) => w[0])).toEqual(['gate:0']);
  });

  it('the limit is the band’s top’s: ⌊N_d × (t − 1) ÷ t⌋, at least one', () => {
    expect([1, 2, 3, 5, 6, 17, 18, 19, 21].map((n) => wardLimit(n))).toEqual([1, 1, 1, 1, 2, 5, 6, 6, 7]);
    for (let n = 3; n < 400; n += 1) expect(wardLimit(n)).toBe(Math.floor(n / 3));
    const wide = s6DistrictCells(tableWith('district', 'countLaw', 'band', [0.5, 2]));
    expect(wardLimit(18, wide)).toBe(9);
    // what the bound says: with W wards of no land the other districts can hold A inside the top
    const law = countLaw(260);
    expect((law.n - wardLimit(law.n)) * law.bandHa[1]).toBeGreaterThanOrEqual(260);
    expect((law.n - wardLimit(law.n) - 1) * law.bandHa[1]).toBeLessThan(260);
  });
});

describe('LINE 4: beyond N_d + 1 districts one pair merges at a time', () => {
  /** A row of cells 100 m high between primaries (widths in m): 'w' a gate's ward, 'b' the riverbank's, 'r' the remainder's. */
  const row = (cells: readonly (readonly [number, 'w' | 'b' | 'r'])[], count: number, topHa: number): GrowResult => {
    const xs = cells.reduce<number[]>((x, [w]) => [...x, (x[x.length - 1] as number) + w], [0]);
    const a = rectArena(xs, [0, 100], () => 'primary');
    const g = graphOf(a);
    const seeds = cells.map(([, k], i) => (k === 'r' ? seed(i, cell(a, g, i, 0)) : seed(i, cell(a, g, i, 0), k === 'w' ? 'gate' : 'riverbank', k === 'w' ? 0.1 : 0.5, `feature:${String(i)}`)));
    return run(a, seeds, count, { bandCm2: [0, topHa * HA] }).r;
  };
  const r = 'r' as const;

  it('four equal cells between primaries end at 4, 3 and 2 districts for N_d 3, 2 and 1; ties by seed order, into the lower', () => {
    const four = [[100, r], [100, r], [100, r], [100, r]] as const;
    expect([3, 2, 1].map((n) => standing(row(four, n, 3)))).toEqual([4, 3, 2]);
    expect(row(four, 1, 3).merges.map((m) => [m.from, m.into, m.by])).toEqual([[1, 0, 'count'], [3, 2, 'count']]);
  });

  it('the smallest union, not the first pair; the smaller into the larger, whichever was seeded first', () => {
    expect(pairs(row([[300, r], [100, r], [110, r], [200, r]], 2, 9))).toEqual([[1, 2]]);
    expect(pairs(row([[300, r], [10, r], [390, r], [500, r]], 2, 9))).toEqual([[1, 0]]);
    expect(pairs(row([[10, r], [300, r], [390, r], [500, r]], 2, 9))).toEqual([[0, 1]]);
  });

  it('a union with a ward or the riverbank’s district only when the other would pass the band’s top; one past the top last; the feature’s survives', () => {
    for (const k of ['w', 'b'] as const) {
      expect(pairs(row([[50, k], [100, r], [120, r]], 1, 9)), k).toEqual([[1, 2]]);
      expect(pairs(row([[50, k], [100, r], [300, r]], 1, 2)), k).toEqual([[1, 0]]);
    }
    // every union past the top: the smallest of them, the ward's too
    expect(pairs(row([[100, 'w'], [300, r], [320, r]], 1, 2))).toEqual([[1, 0]]);
    // two wards never merge: the count stays
    expect(standing(row([[100, 'w'], [100, 'w'], [100, 'w']], 1, 9))).toBe(3);
  });

  it('no pair across a bank or a wall, and none whose union encloses a hole: the count stays, for the report to show', () => {
    for (const role of ['bank', 'wall', 'setback', 'reserved']) {
      const a = gridArena(4, 1, 100, () => 'secondary');
      for (const i of [1, 2, 3]) layChain(a.k, [P(i * 10_000, 0), P(i * 10_000, 10_000)], [{ role, entity: `line:${String(i)}` }]);
      expect(run(a, [[0, 0], [1, 0], [2, 0], [3, 0]], 1).r.merges, role).toEqual([]);
    }
    // a 3 × 3 grid of primaries round a plaza: the two districts that would close the ring do not merge
    const b = gridArena(3, 3, 100, () => 'primary', [plaza(1, 1)]);
    const ring = ([[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]] as const).slice();
    expect(standing(run(b, ring, 0).r)).toBe(2);
  });
});

describe('the bars on real towns (M0-c-04’s three stages, two enceintes; §16 M0 (e))', () => {
  for (const s of [1, 2, 3]) {
    it(`growthRun seed ${String(s)}: |L − N_d| ≤ 1 inside the last wall, the wards’ median below the town’s, no face unowned`, { timeout: 300_000 }, () => {
      const o = s6Run(growthRun(s).input);
      const apart = new Set(o.report.apart);
      const inside = o.districts.length - apart.size;
      expect(apart.size).toBeGreaterThan(0);
      expect(Math.abs(inside - o.report.nd), `${String(inside)} against ${String(o.report.nd)}`).toBeLessThanOrEqual(1);
      const alive = o.grow.grown.filter((d) => d.mergedInto < 0);
      const wards = alive.filter((d) => d.seed.kind === 'gate').map((d) => d.areaCm2);
      expect(wards.length).toBe(wardLimit(o.report.nd));
      expect(median(wards)).toBeLessThan(median(alive.filter((d) => !apart.has(d.seed.order)).map((d) => d.areaCm2)));
      expect(o.report.unowned).toBe(0);
    });
  }
});

describe('a scrap at the stage: its strip owns it, no seam names it, S8 cuts nothing in it', () => {
  // a 550 m square of land whose middle column holds a 15 m face of two parts (75 m each, a secondary between them)
  // against a wall line: on its left a strip's faces ('own') or a plaza's ('over'); beyond the wall, land or a strip
  const at = (side: 'own' | 'over'): { a: GridArena; out: S6Output; faces: number; run: ReturnType<typeof runS6> } => {
    const left: Id = side === 'own' ? 'wall_strip:0-inner' : 'plaza:0';
    const rows = [0, 1, 2, 3];
    const owned = [...rows.map((j) => ({ i: 1, j, owner: left })), { i: 2, j: 0, owner: left }, { i: 2, j: 3, owner: left }, ...(side === 'over' ? rows.map((j) => ({ i: 3, j, owner: 'wall_strip:0-outer' })) : [])];
    const a = rectArena([0, 250, 265, 280, 295, 550], [0, 200, 275, 350, 550], () => 'secondary', owned);
    layChain(a.k, [P(28_000, 0), P(28_000, 55_000)], [{ role: 'wall', entity: 'enceinte:0' }]);
    const before = liveL1(a.plat);
    const r = runS6({ kernel: a.k, key: GROUND, seedKey: seedKey(7), rung: 'CITY', boundary: [P(10_000, 10_000), P(45_000, 10_000), P(45_000, 45_000), P(10_000, 45_000)], frame: [P(0, 0), P(55_000, 0), P(55_000, 55_000), P(0, 55_000)], ways: a.ways, features: [] });
    if (!r.ok) throw new Error(`S6 refused: ${r.code} ${r.detail}`);
    return { a, out: r.value, faces: before, run: r };
  };
  const inScrap = (q: { x: number; y: number }): boolean => q.x > 26_500 && q.x < 28_000 && q.y > 20_000 && q.y < 35_000;

  it('the strip of its own side, else the one across the wall line; counted with its faces, those across the wall apart; `unowned` 0 and containment 100 %', () => {
    for (const side of ['own', 'over'] as const) {
      const { a, out } = at(side);
      const owner = side === 'own' ? 'wall_strip:0-inner' : 'wall_strip:0-outer';
      expect(out.report.scraps, side).toEqual(side === 'own' ? { toStrips: 1, faces: 2, acrossWall: 0, acrossWallFaces: 0 } : { toStrips: 0, faces: 0, acrossWall: 1, acrossWallFaces: 2 });
      expect(out.report.unowned).toBe(0);
      const ids = new Set(out.districts.map((d) => d.id));
      let scrap = 0;
      let land = 0;
      for (let x = 250; x < 55_000; x += 500) {
        for (let y = 250; y < 55_000; y += 500) {
          const q = P(x, y);
          const o = ownerAt({ k: a.k, plat: a.plat }, q);
          if (o === undefined || !insidePoly(out.perimeter, q)) continue;
          if (inScrap(q)) {
            expect(o).toBe(owner);
            scrap += 1;
          } else if (o === null || !(o.startsWith('wall_strip:') || o === 'plaza:0')) {
            expect(o !== null && ids.has(o)).toBe(true);
            land += 1;
          }
        }
      }
      expect(scrap).toBeGreaterThan(50);
      expect(land).toBeGreaterThan(5000);
    }
  });

  it('no seam names it as a side: a district beyond the wall line meets it one-sided', () => {
    const { a, out } = at('own');
    const seams = new Map(out.seams.map((s) => [s.id, s]));
    const ids = new Set(out.districts.map((d) => d.id));
    let met = 0;
    for (const e of edgesL1(a.plat)) {
      const mid = { x: (e.a.x + e.b.x) / 2, y: (e.a.y + e.b.y) / 2 };
      if (mid.x !== 28_000 || !(mid.y > 20_000 && mid.y < 35_000)) continue;
      const sides = [ownerOfL1(a.plat, e.left), ownerOfL1(a.plat, e.right)];
      expect(sides).toContain('wall_strip:0-inner');
      const d = sides.find((x) => x !== null && ids.has(x)) as Id;
      const bound = e.rows.filter((x) => x.role === 'district_bound');
      expect(bound.length).toBe(1);
      expect(seams.get(bound[0].entity)?.sides).toEqual([d, null]);
      met += 1;
    }
    expect(met).toBeGreaterThan(0);
  });

  it('S8 on every district: none refused, lanes and blocks laid, and neither in the scrap', { timeout: 120_000 }, () => {
    const { a, out } = at('own');
    const r = runS8({ kernel: a.k, key: GROUND, seedKey: seedKey(7), rung: 'CITY', districts: out.districts.map((d) => ({ district: d, lineage: out.lineages.get(d.id) as [number, number], prosperity: 0.5, density: 0.5 })), ways: a.ways, seams: out.seams, widths: new Map(a.ways.map((w) => [w.id, 600])) }, { report: undefined } as never);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.infill.report.refused).toEqual([]);
    expect(r.value.lanes.length).toBeGreaterThan(0);
    expect(r.value.blocks.length).toBeGreaterThan(out.districts.length);
    const ids = new Set(out.districts.map((d) => d.id));
    for (const b of r.value.blocks) expect(ids.has(b.district)).toBe(true);
    // the two faces stand as they were: no edge inside them but the secondary between them
    let inner = 0;
    for (const e of edgesL1(a.plat)) {
      const mid = { x: (e.a.x + e.b.x) / 2, y: (e.a.y + e.b.y) / 2 };
      if (!inScrap(mid)) continue;
      expect(mid.y).toBe(27_500);
      inner += 1;
    }
    expect(inner).toBe(1);
    for (const y of [23_000, 31_000]) expect(ownerAt({ k: a.k, plat: a.plat }, P(27_200, y))).toBe('wall_strip:0-inner');
  });
});
