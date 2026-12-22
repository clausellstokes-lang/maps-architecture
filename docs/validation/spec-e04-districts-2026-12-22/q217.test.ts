// Q217 (spec child EX's tried pins): the five parts of the rule, each on the smallest arena, and the two bars on S5b's towns.
import { createRng, entityKey, CONCERNS, STAGES } from '@plat/kernel';
import { lineageHash } from '@plat/model';
import { describe, expect, it } from 'vitest';
import { grow, placeSeeds, s6DistrictCells, textLineage, type GrowOptions, type GrowSeed, type SeedKind, type TurnStream } from '../../src/index.js';
import { cell, claimableOf, graphOf, GROUND, growthRun, gridArena, layChain, median, P, rectArena, s6Run } from './support.js';
const rate = s6DistrictCells().rate;
const S6 = STAGES.S6;
const seed = (order: number, face: number, kind: SeedKind = 'remainder', r = 1, feature?: string): GrowSeed => ({ order, kind, face, lineage: textLineage(`seed:${String(order)}`), rate: r, ...(feature === undefined ? {} : { feature }) });
const stream: TurnStream = (lineage, turn) => createRng().stream(entityKey([1, 2, 3, 4], lineageHash({ arena: GROUND, unit: lineage, stage: S6, epoch: 0, index: turn, reroll: 0 }), GROUND), S6, CONCERNS['district.seed'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
const HA = 1e8;
const OPEN: GrowOptions = { bandCm2: [0, 1e15], compactnessMin: 0.5, turnLimit: 100_000, leftoverRate: 1 };
describe('Q217', () => {
  it('street: a remainder district below the floor with no neighbour across a passing edge merges across a primary, along the longest edge', () => {
    // widths 100, 20, 200 m by heights 100: the middle cell (0.2 ha) between two primaries
    const a = rectArena([0, 100, 120, 320], [0, 60, 100], (d) => (d === 'x' ? 'primary' : 'secondary'), [{ i: 0, j: 1, owner: 'plaza:0' }]);
    const g = graphOf(a);
    const s = [seed(0, cell(a, g, 0, 0)), seed(1, cell(a, g, 1, 0)), seed(2, cell(a, g, 2, 0))];
    const r = grow(s, { graph: g, claimable: claimableOf(g) }, stream, { ...OPEN, bandCm2: [0.5 * HA, 1e15], count: 2 });
    // 60 m of street on its left, 100 m on its right
    expect(r.merges.map((m) => [m.from, m.into])).toEqual([[1, 2]]);
    expect(r.belowFloor).toEqual([]);
    // no other barrier is crossed: a bank round the middle cell keeps it, reported
    const w = rectArena([0, 100, 120, 320], [0, 60, 100], (d) => (d === 'x' ? 'secondary' : 'secondary'));
    for (const x of [100, 120]) layChain(w.k, [P(x * 100, 0), P(x * 100, 10_000)], [{ role: 'bank', entity: 'water:river:0' }]);
    const gw = graphOf(w);
    const sw = [seed(0, cell(w, gw, 0, 0)), seed(1, cell(w, gw, 1, 0)), seed(2, cell(w, gw, 2, 0))];
    const rw = grow(sw, { graph: gw, claimable: claimableOf(gw) }, stream, { ...OPEN, bandCm2: [0.5 * HA, 1e15], count: 2 });
    expect(rw.merges).toEqual([]);
    expect(rw.belowFloor).toEqual([1]);
    // a feature's district is not taken across a street
    const f = grow([s[0], seed(1, cell(a, g, 1, 0), 'market', 1, 'plaza:0'), s[2]], { graph: g, claimable: claimableOf(g) }, stream, { ...OPEN, bandCm2: [0.5 * HA, 1e15], count: 2 });
    expect(f.merges).toEqual([]);
  });
  it('pocket: a thin face only a wall strip meets goes to the strip; a wide one stays a district', () => {
    for (const [w, want] of [[10, 1], [90, 0]] as const) {
      const a = rectArena([0, 100, 100 + w, 200 + w], [0, 100], () => 'secondary', [{ i: 0, j: 0, owner: 'wall_strip:1-inner' }, { i: 2, j: 0, owner: 'wall_strip:1-outer' }]);
      const g = graphOf(a);
      const i = cell(a, g, 1, 0);
      const r = grow([], { graph: g, claimable: claimableOf(g) }, stream, { ...OPEN, bandCm2: [5 * HA, 1e15], count: 3, pocketWidthCm: 2000, isStrip: (k) => (g.faces[k].owner ?? '').startsWith('wall_strip:') });
      expect((r.pockets ?? []).length, String(w)).toBe(want);
      expect(r.owner[i]).toBe(want === 1 ? -1 : 0);
    }
  });
  it('pocket: with no strip beside it, it joins the district across the setback line, never the one across the wall line', () => {
    // a 10 m face: 60 m of wall on its left, 60 m of setback on its right: the tie by seed order would take the left
    const a = rectArena([0, 100, 110, 210], [0, 60, 100], () => 'secondary', [{ i: 1, j: 1, owner: 'plaza:0' }, { i: 0, j: 1, owner: 'plaza:0' }]);
    layChain(a.k, [P(10_000, 0), P(10_000, 6000), P(11_000, 6000)], [{ role: 'wall', entity: 'enceinte:0' }]);
    layChain(a.k, [P(11_000, 0), P(11_000, 6000)], [{ role: 'setback', entity: 'enceinte:0' }]);
    const g = graphOf(a);
    const s = [seed(0, cell(a, g, 0, 0)), seed(1, cell(a, g, 1, 0)), seed(2, cell(a, g, 2, 0))];
    const r = grow(s, { graph: g, claimable: claimableOf(g) }, stream, { ...OPEN, bandCm2: [0.3 * HA, 1e15], count: 9, pocketWidthCm: 2000, isStrip: () => false });
    expect(r.merges.map((m) => [m.from, m.into])).toEqual([[1, 2]]);
  });
  it('pocket: one that meets its own side’s district across a street and a setback line both joins it', () => {
    const a = rectArena([0, 100, 110, 210], [0, 60, 100], (d, i) => (d === 'x' && i === 2 ? 'primary' : 'secondary'), [{ i: 0, j: 0, owner: 'plaza:0' }, { i: 0, j: 1, owner: 'plaza:0' }]);
    layChain(a.k, [P(11_000, 0), P(11_000, 6000)], [{ role: 'setback', entity: 'enceinte:0' }]);
    const g = graphOf(a);
    const r = grow([seed(0, cell(a, g, 1, 0)), seed(1, cell(a, g, 2, 0))], { graph: g, claimable: claimableOf(g) }, stream, { ...OPEN, compactnessMin: 0, bandCm2: [0.3 * HA, 1e15], count: 9, pocketWidthCm: 2000, isStrip: () => false });
    expect(r.merges.map((m) => [m.from, m.into])).toEqual([[0, 1]]);
  });
  it('pocket: a strip on its own side goes before a district across the setback line, and a strip across a street is one', () => {
    for (const street of [false, true]) {
      const a = rectArena([0, 100, 110, 210], [0, 100], (d, i) => (street && d === 'x' && i === 1 ? 'primary' : 'secondary'), [{ i: 0, j: 0, owner: 'wall_strip:1-inner' }]);
      layChain(a.k, [P(11_000, 0), P(11_000, 10_000)], [{ role: 'setback', entity: 'enceinte:0' }]);
      const g = graphOf(a);
      const r = grow([seed(0, cell(a, g, 1, 0)), seed(1, cell(a, g, 2, 0))], { graph: g, claimable: claimableOf(g) }, stream, { ...OPEN, bandCm2: [0.3 * HA, 1e15], count: 9, pocketWidthCm: 2000, isStrip: (k) => (g.faces[k].owner ?? '').startsWith('wall_strip:') });
      expect(r.pockets, String(street)).toEqual([0]);
      expect(r.merges).toEqual([]);
    }
  });
  it('seat: a gate touching a speck seats its ward in the land behind it, the smallest face that will do', () => {
    // the gate at (0, 5): cell 0 is a 10 × 10 m speck cut off by primaries; right of it the land, two faces of 1 and 2 ha
    const a = rectArena([0, 10, 110, 310], [0, 100], (d, i) => (d === 'x' && i === 1 ? 'primary' : 'secondary'));
    const g = graphOf(a);
    const r = placeSeeds(g, claimableOf(g), [{ id: 'gate:0', kind: 'gate', anchor: { kind: 'point', at: { x: 0, y: 5000 }, touching: true } }], 3, rate, 0.5 * HA, true);
    expect(r.dropped).toEqual([]);
    expect(r.seeds[0]).toMatchObject({ kind: 'gate', face: cell(a, g, 1, 0) });
    // the gate on the line between two touching faces of 1 and 2 ha: the smaller, though the larger comes first in face order
    const b = rectArena([0, 200, 300], [0, 100], () => 'secondary');
    const h = graphOf(b);
    const q = placeSeeds(h, claimableOf(h), [{ id: 'gate:0', kind: 'gate', anchor: { kind: 'point', at: { x: 20_000, y: 5000 }, touching: true } }], 3, rate, 0.5 * HA, true);
    expect(cell(b, h, 0, 0)).toBeLessThan(cell(b, h, 1, 0));
    expect(q.seeds[0].face).toBe(cell(b, h, 1, 0));
  });
  it('cap: at most a third of the N_d seeds are wards, the smallest seats first, the rest dropped and reported', () => {
    const a = rectArena([0, 100, 250, 450, 700], [0, 100], () => 'secondary');
    const g = graphOf(a);
    const gate = (id: string, x: number) => ({ id, kind: 'gate' as const, anchor: { kind: 'point' as const, at: { x, y: 0 } } });
    const r = placeSeeds(g, claimableOf(g), [gate('gate:0', 60_000), gate('gate:1', 30_000), gate('gate:2', 5000)], 6, rate, 0, true);
    expect(r.seeds.filter((s) => s.kind === 'gate').map((s) => s.feature)).toEqual(['gate:1', 'gate:2']);
    expect(r.dropped).toEqual(['gate:0']);
  });
  it('count: beyond N_d + 1 the pair with the smallest union merges; at N_d + 1 nothing does', () => {
    const a = gridArena(4, 1, 100, () => 'primary');
    const g = graphOf(a);
    const s = [0, 1, 2, 3].map((i) => seed(i, cell(a, g, i, 0)));
    const at = (n: number) => grow(s, { graph: g, claimable: claimableOf(g) }, stream, { ...OPEN, bandCm2: [0, 3 * HA], count: n }).grown.filter((d) => d.mergedInto < 0).length;
    expect([at(3), at(2), at(1)]).toEqual([4, 3, 2]);
    /** The merges of a row of cells (widths in m, 100 m high) between primaries; 'w' a gate's ward. */
    const row = (cells: readonly (readonly [number, 'w' | 'r'])[], o: Partial<GrowOptions>) => {
      const xs = cells.reduce<number[]>((x, [w]) => [...x, (x[x.length - 1] as number) + w], [0]);
      const b = rectArena(xs, [0, 100], () => 'primary');
      const h = graphOf(b);
      const sd = cells.map(([, k], i) => (k === 'w' ? seed(i, cell(b, h, i, 0), 'gate', 0.1, `gate:${String(i)}`) : seed(i, cell(b, h, i, 0))));
      return grow(sd, { graph: h, claimable: claimableOf(h) }, stream, { ...OPEN, ...o }).merges.map((m) => [m.from, m.into]);
    };
    // the smallest union, not the first pair
    expect(row([[300, 'r'], [100, 'r'], [110, 'r'], [200, 'r']], { bandCm2: [0, 9 * HA], count: 2 })).toEqual([[1, 2]]);
    // a union with a ward only when the other would pass the band's top
    expect(row([[50, 'w'], [100, 'r'], [120, 'r']], { bandCm2: [0, 9 * HA], count: 1 })).toEqual([[1, 2]]);
    expect(row([[50, 'w'], [100, 'r'], [300, 'r']], { bandCm2: [0, 2 * HA], count: 1 })).toEqual([[1, 0]]);
    // the smaller goes into the larger, whichever was seeded first
    expect(row([[300, 'r'], [10, 'r'], [390, 'r'], [500, 'r']], { bandCm2: [0, 9 * HA], count: 2 })).toEqual([[1, 0]]);
    // the floor's merge stops at N_d - 1 districts
    expect(row([[100, 'r'], [110, 'r'], [120, 'r']], { bandCm2: [5 * HA, 9 * HA], count: 3 }).length).toBe(1);
  });
  it('scrap: a thin face about to go to its strip is not counted when the stop is read', () => {
    // six cells of 0.2 ha between primaries (their upper halves a plaza's); three 15 m ribbons of 0.45 ha, larger than a
    // cell, each beside its own strips
    const xs = [0, 45, 90, 135, 180, 225, 270, 370, 385, 485, 500, 600, 615, 715];
    const own = [0, 1, 2, 3, 4, 5].map((i) => ({ i, j: 1, owner: 'plaza:0' })).concat([6, 8, 10, 12].flatMap((i) => [0, 1].map((j) => ({ i, j, owner: `wall_strip:${String(i)}-inner` }))));
    const a = rectArena(xs, [0, 45, 300], (d) => (d === 'x' ? 'primary' : 'secondary'), own);
    const g = graphOf(a);
    const s = [0, 1, 2, 3, 4, 5, 7, 9, 11].map((i, k) => seed(k, cell(a, g, i, 0)));
    const r = grow(s, { graph: g, claimable: claimableOf(g) }, stream, { ...OPEN, compactnessMin: 0, bandCm2: [5 * HA, 9 * HA], count: 6, pocketWidthCm: 1600, isStrip: (k) => (g.faces[k].owner ?? '').startsWith('wall_strip:') });
    expect((r.pockets ?? []).length).toBe(3);
    expect(r.grown.filter((d) => d.mergedInto < 0).length).toBe(5);
  });
  it('pocket: a strip met only across the wall line is the last resort, after a district on the pocket’s own side', () => {
    for (const right of ['district', 'none'] as const) {
      const a = rectArena([0, 100, 110, 210], [0, 100], () => 'secondary', [{ i: 0, j: 0, owner: 'wall_strip:1-outer' }, ...(right === 'none' ? [{ i: 2, j: 0, owner: 'plaza:0' }] : [])]);
      layChain(a.k, [P(10_000, 0), P(10_000, 10_000)], [{ role: 'wall', entity: 'enceinte:0' }]);
      layChain(a.k, [P(11_000, 0), P(11_000, 10_000)], [{ role: 'setback', entity: 'enceinte:0' }]);
      const g = graphOf(a);
      const s = [seed(0, cell(a, g, 1, 0)), ...(right === 'district' ? [seed(1, cell(a, g, 2, 0))] : [])];
      const r = grow(s, { graph: g, claimable: claimableOf(g) }, stream, { ...OPEN, bandCm2: [0.3 * HA, 1e15], count: 9, pocketWidthCm: 2000, isStrip: (k) => (g.faces[k].owner ?? '').startsWith('wall_strip:') });
      expect(r.merges.length, right).toBe(right === 'district' ? 1 : 0);
      expect(r.pocketsAcross, right).toBe(right === 'district' ? 0 : 1);
    }
  });
  it('count: no pair across a bank, and none whose union makes a hole', () => {
    const a = gridArena(4, 1, 100, () => 'secondary');
    for (const i of [1, 2, 3]) layChain(a.k, [P(i * 10_000, 0), P(i * 10_000, 10_000)], [{ role: 'bank', entity: 'water:river:0' }]);
    const g = graphOf(a);
    const r = grow([0, 1, 2, 3].map((i) => seed(i, cell(a, g, i, 0))), { graph: g, claimable: claimableOf(g) }, stream, { ...OPEN, count: 1 });
    expect(r.merges).toEqual([]);
    // a 3 x 3 grid of primaries round a plaza: the two districts that would close the ring do not merge
    const b = gridArena(3, 3, 100, () => 'primary', [{ i: 1, j: 1, owner: 'plaza:0' }]);
    const h = graphOf(b);
    const ring = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]].map(([i, j], k) => seed(k, cell(b, h, i as number, j as number)));
    const q = grow(ring, { graph: h, claimable: claimableOf(h) }, stream, { ...OPEN, count: 0 });
    expect(q.grown.filter((d) => d.mergedInto < 0).length).toBe(2);
  });
  it('seat: within 100 m of the gate, not across the wall, never the market’s face, one ward a seat', () => {
    // a chain of scraps between primaries: the land behind them begins 60 m, then 160 m, from the gate
    for (const [d, n] of [[60, 1], [160, 0]] as const) {
      const a = rectArena([0, d / 2, d, d + 300], [0, 20], () => 'primary');
      const g = graphOf(a);
      const r = placeSeeds(g, claimableOf(g), [{ id: 'gate:0', kind: 'gate', anchor: { kind: 'point', at: { x: 0, y: 1000 }, touching: true } }], 3, rate, 0.5 * HA, true);
      expect(r.seeds.filter((s) => s.kind === 'gate').length, String(d)).toBe(n);
      expect(r.dropped, String(d)).toEqual(n === 1 ? [] : ['gate:0']);
    }
    const w = rectArena([0, 10, 310], [0, 100], () => 'secondary');
    layChain(w.k, [P(1000, 0), P(1000, 10_000)], [{ role: 'wall', entity: 'enceinte:0' }]);
    const gw = graphOf(w);
    const at = (x: number, id = 'gate:0') => ({ id, kind: 'gate' as const, anchor: { kind: 'point' as const, at: { x, y: 5000 }, touching: true } });
    expect(placeSeeds(gw, claimableOf(gw), [at(0)], 3, rate, 0.5 * HA, true).dropped).toEqual(['gate:0']);
    // nor across water; nor off the anchor's side
    const v = rectArena([0, 10, 310], [0, 100], () => 'secondary');
    layChain(v.k, [P(1000, 0), P(1000, 10_000)], [{ role: 'bank', entity: 'water:river:0' }]);
    const gv = graphOf(v);
    expect(placeSeeds(gv, claimableOf(gv), [at(0)], 3, rate, 0.5 * HA, true).dropped).toEqual(['gate:0']);
    const u = rectArena([0, 10, 310], [0, 100], (d) => (d === 'x' ? 'primary' : 'secondary'));
    const gu = graphOf(u);
    const inside = [P(-100, -100), P(1000, -100), P(1000, 10_100), P(-100, 10_100)];
    const g0 = at(0);
    expect(placeSeeds(gu, claimableOf(gu), [{ ...g0, anchor: { ...g0.anchor, within: inside } }], 3, rate, 0.5 * HA, true).dropped).toEqual(['gate:0']);
    // N_d 1 or 2 still gives one ward; two gates at two free faces take one each
    for (const n of [1, 2]) expect(placeSeeds(gu, claimableOf(gu), [at(0)], n, rate, 0.5 * HA, true).dropped).toEqual([]);
    const t = rectArena([0, 200, 400], [0, 100], () => 'secondary');
    const gt = graphOf(t);
    const two = placeSeeds(gt, claimableOf(gt), [at(20_000), at(20_000, 'gate:1')], 6, rate, 0.5 * HA, true);
    expect(two.dropped).toEqual([]);
    const m = rectArena([0, 100, 300, 500], [0, 100], () => 'secondary', [{ i: 0, j: 0, owner: 'plaza:0' }]);
    const gm = graphOf(m);
    const r = placeSeeds(gm, claimableOf(gm), [{ id: 'plaza:0', kind: 'market', anchor: { kind: 'owner', owner: 'plaza:0' } }, at(30_000), at(30_000, 'gate:1')], 6, rate, 0.5 * HA, true);
    expect(r.seeds.slice(0, 2).map((s) => [s.feature, s.face])).toEqual([['plaza:0', cell(m, gm, 1, 0)], ['gate:0', cell(m, gm, 2, 0)]]);
    expect(r.dropped).toEqual(['gate:1']);
  });
  it('the bars on S5b’s towns (three stages, two enceintes): the count within ± 1, the wards below the town', { timeout: 300_000 }, () => {
    for (const s of [1, 2, 3]) {
      const o = s6Run(growthRun(s).input);
      expect(Math.abs(o.districts.length - o.report.nd), `seed ${String(s)}: ${String(o.districts.length)}`).toBeLessThanOrEqual(1);
      const al = o.grow.grown.filter((d) => d.mergedInto < 0);
      expect(median(al.filter((d) => d.seed.kind === 'gate').map((d) => d.areaCm2)), `seed ${String(s)}`).toBeLessThan(median(al.map((d) => d.areaCm2)));
      expect(o.report.unowned).toBe(0);
    }
  });
});
