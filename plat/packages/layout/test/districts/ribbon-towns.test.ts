// S6 on real towns whose last stage is a ribbon outside a wall (M0-e-04 hardening round S8): the base pipeline through S6 on
// the flat CITY blueprint with the rings a seed draws. The land outside the last wall is the ribbon's and no more, no strip
// of town runs along the wall between two ribbons, no scrap is a district, and the law's number stands inside the wall. A
// boundary that S5d's top-up made anew is still the perimeter, with the land inside the last wall (M0-c-04 S20).
import { faceRings, isFaceLive, stageText, type LatticePoint, type Plat } from '@plat/kernel';
import type { Id, Seed } from '@plat/model';
import { describe, expect, it } from 'vitest';
import { baseArena, countLaw, createRegistry, FLAT_BLUEPRINT, registerBase, run, type BaseBlueprint, type GrowthState, type PipelineStage, type S6Output, type StageBoundary } from '../../src/index.js';
import { capacityCheck, capacityStep } from '../../src/growth/capacity.js';
import { growthStreams } from '../../src/growth/proposals.js';
import { area2Of, bySeed, edgesL1, HA, insidePoly, outlineFaults, ownerOfL1, ringDist } from './support.js';

interface Derived {
  readonly p: Plat;
  readonly s6: S6Output;
  readonly growth: GrowthState;
}
/** The base pipeline through S6 (S8 left out), S5 followed by `after` where it is given. */
function derive(bp: BaseBlueprint, seed: number, after?: (state: GrowthState) => void): Derived {
  const registry = createRegistry();
  registerBase(registry);
  const stages = registry.products.get('base')?.stages ?? [];
  stages.splice(stages.findIndex((s) => stageText(s.id) === 'S8'), 1);
  const i5 = stages.findIndex((s) => stageText(s.id) === 'S5');
  const s5 = stages[i5];
  if (after !== undefined) {
    stages[i5] = Object.freeze({
      ...s5,
      run(input: unknown, ctx: never) {
        const r = s5.run(input as never, ctx);
        if (r.ok) after((r.value as unknown as Record<string, GrowthState>)['s5.growth']);
        return r;
      },
    }) as PipelineStage;
  }
  const out = run(registry, { ...bp, seed: seed as Seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
  expect(out.report.bugs).toEqual([]);
  expect(out.report.stages.find((s) => s.name === 'S6')?.warnings).toEqual({});
  return { p: out.model.plats.get('ground/0') as Plat, s6: out.model.data.get('s6') as S6Output, growth: out.model.data.get('s5.growth') as GrowthState };
}
const city = bySeed((seed) => derive({ ...FLAT_BLUEPRINT, rings: 'drawn' }, seed));

const lastBoundary = (t: Derived): StageBoundary => t.growth.stages[t.growth.lastWithLand - 1].boundary as StageBoundary;
const lastWall = (t: Derived): readonly LatticePoint[] => t.growth.stages.filter((s) => s.wall !== null).at(-1)?.wall as readonly LatticePoint[];

/** Is an L1 face inside `ring`, read at the point of its outline farthest from it? */
function faceInside(p: Plat, f: number, ring: readonly { x: number; y: number }[]): boolean {
  const pts = faceRings(p, 1, f).flatMap((r) => r.flatMap((a, i) => [a, { x: (a.x + r[(i + 1) % r.length].x) / 2, y: (a.y + r[(i + 1) % r.length].y) / 2 }]));
  return insidePoly(ring, pts.reduce((m, q) => (ringDist(ring, q) > ringDist(ring, m) ? q : m)));
}
/** Per owner the area (cm²) of its L1 faces inside the last wall and outside it. */
function areas(t: Derived): Map<Id, [number, number]> {
  const wall = lastWall(t);
  const out = new Map<Id, [number, number]>();
  for (let f = 0; f < t.p.slots.face[1].top; f += 1) {
    if (!isFaceLive(t.p, 1, f)) continue;
    const o = ownerOfL1(t.p, f);
    if (o === null || o === t.s6.hinterland) continue;
    const a = out.get(o) ?? [0, 0];
    a[faceInside(t.p, f, wall) ? 0 : 1] += faceRings(t.p, 1, f).reduce((s, r) => s + area2Of(r) / 2, 0);
    out.set(o, a);
  }
  return out;
}

describe('flat CITY with the rings a seed draws, S1 to S6', () => {
  it('seed 1: the last stage’s districts hold its land, less what of the strips lies on it, and no more', { timeout: 300_000 }, () => {
    const t = city(1);
    expect(lastBoundary(t).ribbon).toBe(true);
    expect(outlineFaults(t.s6.perimeter, lastBoundary(t).set.outline, lastWall(t))).toEqual([]);
    const a = areas(t);
    const outside = t.s6.districts.map((d) => (a.get(d.id) as [number, number])[1]).filter((x) => x > 0);
    // the ring's own land outside the wall: the boundary's less the wall's (their few points across each other cancel), less
    // the strips' faces under it; this fixture has no water and no reservation out there
    const strips = [...a].filter(([id]) => id.startsWith('wall_strip:')).reduce((s, [, x]) => s + x[1], 0);
    // Its loose clusters stand beside that ring, each in one of its own (M0-c-04 S15).
    const loose = (lastBoundary(t).loose ?? []).reduce((s, r) => s + area2Of(r) / 2, 0);
    expect(loose / HA).toBeGreaterThan(2);
    const land = (area2Of(lastBoundary(t).set.outline) - area2Of(lastWall(t))) / 2 + loose;
    const held = outside.reduce((s, x) => s + x, 0);
    expect(land / HA).toBeGreaterThan(50);
    expect(held).toBeLessThan(1.05 * land);
    expect(held).toBeGreaterThan(0.95 * (land - strips));
    // no scrap is a district
    expect(Math.min(...outside)).toBeGreaterThanOrEqual(1000 * 10_000);
    expect(t.s6.report.unowned).toBe(0);
  });

  it('seed 1: no district touches the wall’s outer strip between two ribbons: a great part of it lies against open ground', { timeout: 300_000 }, () => {
    const t = city(1);
    const ids = new Set(t.s6.districts.map((d) => d.id));
    const wall = lastWall(t);
    const ring = lastBoundary(t).set.outline;
    let all = 0;
    let open = 0;
    for (const e of edgesL1(t.p)) {
      const own = [ownerOfL1(t.p, e.left), ownerOfL1(t.p, e.right)];
      const k = own.findIndex((o) => /^wall_strip:.*-outer/.test(o ?? ''));
      const mid = { x: (e.a.x + e.b.x) / 2, y: (e.a.y + e.b.y) / 2 };
      if (k < 0 || own[0] === own[1] || insidePoly(wall, mid) || ringDist(wall, mid) < 100) continue;
      const len = Math.hypot(e.b.x - e.a.x, e.b.y - e.a.y);
      all += len;
      if (!ids.has(own[1 - k] ?? '')) open += len;
      // what a district touches of it is the ribbon's own: a suburb's at its gate, or a row of plots before the wall
      else expect(insidePoly(ring, mid) || ringDist(ring, mid) <= 100).toBe(true);
    }
    // seed 1 has one such row
    expect((lastBoundary(t).lanes ?? []).filter((l) => l.kind === 'row').length).toBe(1);
    expect(all / 100).toBeGreaterThan(3000);
    expect(open / all).toBeGreaterThan(0.25);
  });

  it('seeds 1 and 3: the law’s number of districts inside the last wall, give or take one; those outside named apart; none on two sides', { timeout: 300_000 }, () => {
    for (const seed of [1, 3]) {
      const t = city(seed);
      const a = areas(t);
      const own = t.s6.districts.map((d) => a.get(d.id) as [number, number]);
      for (const x of own) expect(Math.min(...x)).toBe(0);
      const inside = own.filter((x) => x[0] > 0);
      const landHa = inside.reduce((s, x) => s + x[0], 0) / HA;
      expect(t.s6.report.landHa).toBeCloseTo(landHa, 6);
      expect(t.s6.report.nd).toBe(countLaw(landHa).n);
      expect(t.s6.report.nd).toBe(16);
      expect(Math.abs(inside.length - 16), `seed ${String(seed)}`).toBeLessThanOrEqual(1);
      expect(t.s6.report.apart.length).toBe(own.length - inside.length);
      expect(t.s6.report.apart.length).toBeGreaterThanOrEqual(8);
      // the wards at the gates are below the walled town's middle
      const alive = t.s6.grow.grown.filter((d) => d.mergedInto < 0);
      const mid = (xs: number[]): number => xs.sort((x, y) => x - y)[Math.floor(xs.length / 2)];
      expect(mid(alive.filter((d) => d.seed.kind === 'gate').map((d) => d.areaCm2))).toBeLessThan(mid(inside.map((x) => x[0])));
    }
  });
});

describe('a ribbon S5d’s top-up grew', () => {
  it('is still the perimeter, with the land inside the last wall: the boundary made anew keeps its mark, and S6 is told', { timeout: 300_000 }, () => {
    const small: BaseBlueprint = { ...FLAT_BLUEPRINT, size: { ...FLAT_BLUEPRINT.size, areaHa: 900 }, walledHa: 30, rings: { walls: 2, growth: 1.6 } };
    let before: readonly LatticePoint[] = [];
    const t = derive(small, 1, (state) => {
      const k = state.lastWithLand;
      before = lastOf(state).set.outline;
      const need = capacityCheck({ state, k }).landByBand.map((l) => l * 1.3);
      const r = capacityStep(state, k, growthStreams(state.slice), { demand: { bandsCm2: need } });
      if (!r.ok) throw new Error(r.detail);
      expect(r.value.topUp).toBe('grown');
    });
    const b = lastBoundary(t);
    expect(b.set.outline).not.toEqual(before);
    expect(outlineFaults(t.s6.perimeter, b.set.outline, lastWall(t))).toEqual([]);
    expect(t.s6.report.apart.length).toBeGreaterThan(0);
  });
});
const lastOf = (state: GrowthState): StageBoundary => state.stages[state.lastWithLand - 1].boundary as StageBoundary;
