// S5d's top-up of a stage with loose clusters (M0-c-04 hardening round S15, line 4, on loan from M0-c-05: growth/capacity.ts,
// proposals.ts and prune.ts): their land is the stage's and in no node, so it is off the stage's quota and off the land the wider edge
// is asked for; the rim grows no street in them; and one the wider edge runs into is joined to it.
import { describe, expect, it } from 'vitest';
import { flatFixture, growthArea, runS5, type GrowthState } from '../../../src/index.js';
import { HA_CM2, type StageBoundary } from '../../../src/growth/boundary.js';
import { capacityCheck, capacityStep } from '../../../src/growth/capacity.js';
import { growthRecord, growthStreams } from '../../../src/growth/proposals.js';
import { area, baseRun, insideRing, P, ringDist } from './support.js';

/** A small flat town with clusters, through S5: no stage of it is short. */
function town(): { state: GrowthState; k: number; b: StageBoundary } {
  const site = flatFixture(1, { frameAreaHa: 1_600, walledHa: 60, rings: { walls: 1, outside: 0.5 } });
  const base = baseRun(site);
  const r = runS5({ slice: base.slice, commit: base.commit, s4: base.s4, kernel: base.k });
  if (!r.ok) throw new Error(r.detail);
  const k = r.value.state.stages.length;
  expect(r.value.capacity[k - 1].topUp).toBe('none');
  return { state: r.value.state, k, b: r.value.state.stages[k - 1].boundary as StageBoundary };
}
const inside = (rings: readonly (readonly { x: number; y: number }[])[], q: { x: number; y: number }): boolean => rings.some((r) => insideRing(r, q));

describe('a stage with loose clusters', () => {
  it('is not short for their land: the demand that stands in is its quota less theirs', { timeout: 120_000 }, () => {
    const { state, k, b } = town();
    expect(b.loose?.length).toBeGreaterThan(0);
    expect(b.looseCm2).toBeGreaterThan(0.4 * HA_CM2);
    const c = capacityCheck({ state, k });
    expect(c.short).toBe(false);
    // The stage's land is what was asked less the clusters', so the shortfall is under a cell's share of the demand.
    expect(c.demandCm2 / c.builtCm2).toBeCloseTo((state.slice.site.land.stagesHa[k - 1] * HA_CM2 - (b.looseCm2 ?? 0)) / c.landCm2, 9);
    expect(c.shortfallCm2 / c.demandCm2).toBeLessThan(0.02);
  });

  it('a top-up asks for their land less, keeps them, their lanes and their mark, and grows no street in them again', { timeout: 120_000 }, () => {
    const { state, k, b } = town();
    const before = new Set(state.ways.map((w) => w.id));
    const need = capacityCheck({ state, k }).landByBand.map((l) => l * 1.3);
    const r = capacityStep(state, k, growthStreams(state.slice), { demand: { bandsCm2: need } });
    if (!r.ok) throw new Error(r.detail);
    expect(r.value.topUp).toBe('grown');
    const now = state.stages[k - 1].boundary as StageBoundary;
    expect([now.ribbon, now.looseCm2, now.lanes]).toEqual([true, b.looseCm2, b.lanes]);
    expect(Math.abs(now.addedCm2 + (b.looseCm2 ?? 0) - state.slice.site.land.stagesHa[k - 1] * HA_CM2 - r.value.extraCm2)).toBeLessThanOrEqual(2 * state.slice.lattice.cellAreaCm2);
    expect(r.value.rim?.given).toBeUndefined();
    const rings = b.loose ?? [];
    const rim = r.value.rim?.streets ?? [];
    expect(rim.length).toBeGreaterThan(0);
    for (const s of rim) expect(inside(rings, s.points[0]), s.way.id).toBe(false);
    expect(state.ways.filter((w) => !before.has(w.id)).length).toBe(rim.length);
    // Each ring stands as it was, or lies in the edge now.
    for (const ring of rings) expect(now.loose?.includes(ring) === true || insideRing(now.set.outline, { x: ring.reduce((s, p) => s + p.x, 0) / ring.length, y: ring.reduce((s, p) => s + p.y, 0) / ring.length })).toBe(true);
  });
});

describe('the land S5c grows a stage with loose clusters in', () => {
  it('is the edge and the rings: seeds in both, the bounds of both, and both an edge that no street passes; a rim has the rings\' edge alone', { timeout: 120_000 }, () => {
    const { state, k, b } = town();
    // A ring planted by hand far out on a main road, 2 km from the middle.
    const road = state.ways.find((w) => w.class === 'through' && w.to.kind === 'bearing');
    const line = state.outward.find((o) => o.ordinal === 0)?.nodes.map((v) => state.slice.lattice.points[v]) ?? [];
    expect(road).toBeDefined();
    const at = line.find((p) => Math.hypot(p.x, p.y) > 150_000) ?? line[line.length - 1];
    const ring = [P(at.x - 9_000, at.y - 9_000), P(at.x + 9_000, at.y - 9_000), P(at.x + 9_000, at.y + 9_000), P(at.x - 9_000, at.y + 9_000)];
    const { loose: _l, looseCm2: _c, lanes: _n, ...plain } = b;
    const planted = { ...plain, loose: [ring] };
    const [without, withRing] = [plain, planted].map((boundary) => growthArea(state, k, { boundary }));
    const seeds = withRing.seeds.filter((s) => insideRing(ring, s.at));
    expect(seeds.length).toBeGreaterThan(0);
    expect(withRing.seeds.length).toBe(without.seeds.length + seeds.length);
    expect(withRing.maxSegments).toBeGreaterThan(without.maxSegments);
    const edges = (x: typeof withRing): number => x.features.filter((f) => f.kind === 'boundary').length;
    expect(edges(withRing)).toBe(edges(without) + 4);
    const rim = growthArea(state, k, { boundary: planted, inner: b.set.outline });
    expect([rim.seeds.filter((s) => insideRing(ring, s.at)), edges(rim)]).toEqual([[], edges(withRing)]);
    // A wider edge that takes the ring in: the rim is seeded all about it, and not in it, for the stage grew its streets.
    state.stages[k - 1].boundary = planted;
    const wide = { ...plain, set: { ...b.set, outline: [P(-245_000, -245_000), P(245_000, -245_000), P(245_000, 245_000), P(-245_000, 245_000)] } };
    const about = growthArea(state, k, { boundary: wide, inner: b.set.outline }).seeds;
    expect([about.filter((s) => insideRing(ring, s.at)), about.length > 20]).toEqual([[], true]);
  });

  it('a street that leaves its ring is cut at the ring', { timeout: 120_000 }, () => {
    const { state, k, b } = town();
    const p = state.kernel.plat(state.key);
    const rings = b.loose ?? [];
    const own = (growthRecord(state, k)?.streets ?? []).filter((s) => s.proposal >= 0 && inside(rings, s.points[0]));
    expect(own.length).toBeGreaterThan(0);
    for (const s of own) {
      const last = s.points[s.points.length - 1];
      expect(s.provisional).toBe(false);
      expect(inside(rings, last) ? 0 : Math.min(...rings.map((r) => ringDist(last, r))), s.way.id).toBeLessThan(60);
      const at = state.kernel.resolve({ role: 'junction', entity: s.way.to.kind === 'junction' ? s.way.to.id : '', ordinal: 0 }, state.key);
      expect(at.view === 'vertices' ? [p.vertices.x[at.vertices[0]], p.vertices.y[at.vertices[0]]] : null).toEqual([last.x, last.y]);
    }
    expect(rings.reduce((s, r) => s + area(r), 0)).toBeCloseTo(b.looseCm2 ?? 0, 0);
  });
});
