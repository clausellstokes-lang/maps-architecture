// The held enclosure on hand states (M0-c-04 hardening rounds S6 and S9; C-0475 (2); checks/M0-c-04-notes.md N-49, N-60):
// the enclosure of stage k − 1 that a walled stage's boundary holds takes the previous selection and every interior node
// inside the wall standing before the stage, or within its clearance, that is water or that T reaches. A dry node T cannot
// reach (cut off by water or a reservation) is not held, so it never enters the union at T = 0 and the boundary's land is
// never counted on a node no route reaches. A water node is held whatever its T, infinite off a deck: until round S9 it was
// not, and where the wall ran along a river the next edge cut it in mid-river. On the small flat site (400 ha, 30 ha walled),
// S3 and S4 as support.ts runs them, S5's growth start, then stage 1's standing wall replaced by a hand ring 3 % beyond
// stage 2's edge over the selection alone. What is held is read where the boundary carries it, `StageBoundary.held`, and in
// its union field (T at 0 there).
import { describe, expect, it } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import { flatFixture, growthStart, landOf, mainRoadsStep, mainRoadStream, stageBoundary, wallClearance, type GrowthState, type StageBoundary } from '../../../src/index.js';
import { insideOf } from './sitefix.js';
import { baseRun, ringDist } from './support.js';

const REACH_CM = 15_000;

/** The state as stage 2 begins, stage 1's wall replaced by the hand ring; stage 2's edge over the selection alone. */
function handWall(): { state: GrowthState; ring: LatticePoint[]; plain: StageBoundary; step: () => StageBoundary } {
  const b = baseRun(flatFixture(1, { frameAreaHa: 400, walledHa: 30, rings: { walls: 2, growth: 1.6 } }));
  const state = growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
  const plain = stageBoundary(state.field, 2, b.slice.site.land, { enclosure: state.enclosure, roundReachCm: REACH_CM });
  const c = b.slice.site.centre;
  const ring = plain.set.outline.map((p) => ({ x: Math.round(c.x + (p.x - c.x) * 1.03), y: Math.round(c.y + (p.y - c.y) * 1.03) }) as LatticePoint);
  state.stages[0].wall = ring;
  expect(insideOf(plain.set.outline, ring[0])).toBe(false);
  const step = (): StageBoundary => {
    const m = mainRoadsStep(state, 2, mainRoadStream(b.slice));
    expect(m.ok ? 'ok' : `${m.code} ${m.detail}`).toBe('ok');
    if (!m.ok || m.value.boundary === null) throw new Error('held-unit.test: stage 2 has no boundary');
    return m.value.boundary;
  };
  return { state, ring, plain, step };
}

describe('what the held enclosure takes (N-49, N-60; C-0475 (2))', () => {
  it('every dry node inside the standing wall or its clearance that T reaches, and no dry node it does not', { timeout: 300_000 }, () => {
    const { state, ring, plain, step } = handWall();
    const lattice = state.field.lattice;
    const clearOf = wallClearance(state);
    const candidates: number[] = [];
    for (let u = 0; u < lattice.points.length; u += 1) {
      if (state.enclosure[u] === 1 || plain.set.selected[u] === 1 || lattice.interior[u] !== 1 || lattice.water[u] !== 0) continue;
      if (!(state.field.T[u] < Infinity) || clearOf(lattice.points[u]) || !insideOf(ring, lattice.points[u])) continue;
      candidates.push(u);
    }
    expect(candidates.length).toBeGreaterThan(10);
    // One of them cut off from T (as water or a reservation would cut it off).
    const cut = candidates[Math.floor(candidates.length / 2)];
    const T = Float64Array.from(state.field.T);
    T[cut] = Infinity;
    state.field = { ...state.field, T };
    const enclosure = state.enclosure;
    const b = step();
    expect(candidates.filter((u) => u !== cut && b.held?.[u] !== 1)).toEqual([]);
    expect(b.held?.[cut]).toBe(0);
    expect(b.field.T[cut]).toBe(Infinity);
    // The held set as a whole: the enclosure and those nodes, no other; the union field at 0 there and T elsewhere.
    for (let u = 0; u < T.length; u += 1) {
      const held = enclosure[u] === 1 || (lattice.interior[u] === 1 && T[u] < Infinity && !clearOf(lattice.points[u]));
      expect(b.held?.[u] === 1, String(u)).toBe(held);
      expect(b.field.T[u], String(u)).toBe(held ? 0 : T[u]);
    }
    expect(ring.filter((p) => !insideOf(b.set.outline, p))).toEqual([]);
  });

  it('the water along which the wall runs: the next edge holds the wall in the river, not its dry bank alone', { timeout: 300_000 }, () => {
    const { state, ring, step } = handWall();
    const lattice = state.field.lattice;
    const c = state.slice.site.centre;
    // A river 100 m wide along a third of the wall, the wall in its middle, T infinite in it. The lattice's own array.
    expect(state.slice.lattice).toBe(lattice);
    const T = Float64Array.from(state.field.T);
    const river: number[] = [];
    lattice.points.forEach((p, u) => {
      if (state.enclosure[u] === 1 || lattice.interior[u] !== 1 || ringDist(p, ring) > 5_000 || p.y - c.y < 0.5 * Math.hypot(p.x - c.x, p.y - c.y)) return;
      river.push(u);
      lattice.water[u] = 1;
      T[u] = Infinity;
    });
    expect(river.length).toBeGreaterThan(40);
    state.field = { ...state.field, T };
    const clearOf = wallClearance(state);
    // Over the dry nodes alone the edge leaves the wall in the river.
    const dry = state.enclosure.map((s, u) => (s === 1 || (lattice.interior[u] === 1 && lattice.water[u] === 0 && T[u] < Infinity && !clearOf(lattice.points[u])) ? 1 : 0));
    const bank = stageBoundary(state.field, 2, state.slice.site.land, { enclosure: dry, roundReachCm: REACH_CM });
    expect(ring.filter((p) => !insideOf(bank.set.outline, p)).length).toBeGreaterThan(5);
    const b = step();
    expect(ring.filter((p) => !insideOf(b.set.outline, p))).toEqual([]);
    for (const u of river) expect(b.held?.[u]).toBe(clearOf(lattice.points[u]) ? 0 : 1);
    expect(river.filter((u) => b.held?.[u] === 1).length).toBeGreaterThan(20);
    // The hand ring is wide: its dry nodes alone are more than stages 1 and 2 ask, so the land is theirs, t is 0, and the set
    // is what is held. Water is no land and is not counted.
    expect(landOf(state.slice.field, dry)).toBeGreaterThan(b.askedCm2);
    expect([b.threshold.t, b.landCm2, b.capped]).toEqual([0, landOf(state.slice.field, dry), false]);
    expect(Math.abs(landOf(state.slice.field, b.set.selected) - b.landCm2)).toBeLessThanOrEqual(lattice.cellAreaCm2);
  });
});
