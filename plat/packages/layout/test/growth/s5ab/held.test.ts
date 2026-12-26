// The held enclosure (C-0475 (2), M0-c-04 hardening round S9; §4.4 S5a *Boundary*: "the union keeps the stages nested even
// where a moat raised T just outside the previous wall"). Stage 1's wall stands up to its 40 m band beyond the edge it was
// laid about, so stage 2's edge taken over stage 1's selection alone can cross that wall, or run a few metres from it, and
// the stage-2 trace is then handed a boundary through its core. A walled stage's edge is rounded ALWAYS over the enclosure
// held with the wall standing before it, that wall's clearance and the water inside both. What each case shows was read on
// the tree of round S9 (2026-12-25); all are towns of the base registration, S1, S3 and S4 whole, then S5's stage 2.
// * The selection alone crosses the wall: relief-60 default at the test size (900 ha frame, 30 ha walled) seed 12 (Q88's
//   class), the small river frame (30 ha, 6 ha walled) seed 9, whose wall the base's second trace crossed.
// * The dry nodes alone leave the edge 19 m from the wall beside the river, where the course is then 'over water': relief-60
//   default 156 at CITY (12.6 m on river CITY 239); with the water it keeps its clearance.
// * The enclosure is held where the selection alone already holds the wall, 11 m inside: RIVER at the test size, seed 2.
//   The boundary was the plain one there until this round (the repair ran only where the plain one crossed the wall).
// * Four seeds that S5 refused before round S5 of the item (relief-60 default 13, 84, 156, 162 at CITY) commit whole.
// * An unwalled stage holds the selection alone: relief-60 default 13's stage 3, its last wall's points outside or not.
// The coarse configuration's seeds are held-coarse.test.ts's.
import type { Cm } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import { defectOf, landOf, mainRoadsStep, mainRoadStream, RIVER_BLUEPRINT, stageBoundary, wallClearance, type BaseBlueprint, type Field, type GrowthState } from '../../../src/index.js';
import { traceStep } from '../../../src/growth/mainRoads.js';
import { deriveThroughS5, deriveToS5, insideOf, RELIEF_60, roundBreaks, testSized } from './sitefix.js';
import { ringDist } from './support.js';

/** walls.json's `trace.edgeReachM`, in cm. */
const REACH_CM = 15_000;

type Pts = readonly { x: Cm; y: Cm }[];

/** Stage 2's S5a / S5b over the base registration's S1, S3 and S4 at `seed`: stage 1's wall, stage 1's selection, stage 2's record. */
function stage2(bp: BaseBlueprint, seed: number): { line: Pts; selection: Uint8Array; state: GrowthState; field: Field; m: ReturnType<typeof mainRoadsStep> } {
  const state = deriveToS5(bp, seed, 'default');
  const wall = state.stages[0].wall;
  expect(wall).not.toBeNull();
  const selection = state.enclosure;
  const field = state.field;
  const m = mainRoadsStep(state, 2, mainRoadStream(state.slice));
  return { line: wall as Pts, selection, state, field, m };
}

/**
 * The held enclosure, written here: `sel` and every interior node not clear of the last wall that is water (`wet`) or that T
 * reaches.
 */
function heldSet(growth: GrowthState, field: Field, sel: Uint8Array, wet: boolean): Uint8Array {
  const { points, interior, water } = field.lattice;
  const clearOf = wallClearance(growth);
  return sel.map((s, u) => (s === 1 || (interior[u] === 1 && (water[u] === 1 ? wet : field.T[u] < Infinity) && !clearOf(points[u])) ? 1 : 0));
}

/** How near a line comes to an edge at its own points (cm), and how many of them stand outside it. */
function against(line: Pts, edge: Pts): { near: number; outside: number } {
  return { near: Math.min(...line.map((p) => ringDist(p, edge))), outside: line.filter((p) => !insideOf(edge, p)).length };
}

/** The nodes two selections differ at. */
function differing(a: Uint8Array, b: Uint8Array): number {
  let n = a.length === b.length ? 0 : Infinity;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) n += 1;
  return n;
}

describe('the enclosure of stage k − 1 is held with the standing wall (C-0475 (2))', () => {
  const RIVER_SMALL: BaseBlueprint = { ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, areaHa: 30 }, walledHa: 6 };
  const cases: readonly [string, BaseBlueprint, number, 'crosses' | 'near', 'wet' | 'dry'][] = [
    ['relief-60 default at the test size, seed 12', testSized(RELIEF_60), 12, 'crosses', 'dry'],
    ['the small river frame, seed 9', RIVER_SMALL, 9, 'crosses', 'dry'],
    ['relief-60 default at CITY, seed 156', RELIEF_60, 156, 'near', 'wet'],
    ['RIVER at the test size, seed 2', testSized(RIVER_BLUEPRINT), 2, 'near', 'dry'],
  ];
  for (const [name, bp, seed, alone, by] of cases) {
    it(`${name}: stage 2's edge holds stage 1's wall and keeps off it, and its wall stands on its course (the selection alone ${alone === 'crosses' ? 'crosses that wall' : 'comes nearer to it'})`, { timeout: 600_000 }, () => {
      const { line, selection, state, field, m } = stage2(bp, seed);
      const land = state.slice.site.land;
      const over = (enclosure: Uint8Array): Pts => stageBoundary(field, 2, land, { enclosure, roundReachCm: REACH_CM }).set.outline;
      expect(m.ok).toBe(true);
      if (!m.ok || m.value.boundary === null) throw new Error('held.test: stage 2 has no boundary');
      const b = m.value.boundary;
      // The boundary is rounded, over the held set as stated here: the same nodes, whatever the selection alone gives.
      expect(b.roundReachCm).toBe(REACH_CM);
      expect(differing(b.held ?? new Uint8Array(0), heldSet(state, field, selection, true))).toBe(0);
      const now = against(line, b.set.outline);
      expect(now.outside).toBe(0);
      // Neither stage 1's wall nor its own line crossed (`defectOf`, the trace's own detection, stage 1's line the core).
      expect(defectOf(b.set.outline, [line])).toBeNull();
      const without = against(line, over(by === 'wet' ? heldSet(state, field, selection, false) : selection));
      if (alone === 'crosses') expect(without.outside).toBeGreaterThan(0);
      else expect(now.near - without.near).toBeGreaterThan(800);
      // The land is exact as before: the enclosure's land is stage 1's selection's, the held nodes land the stage adds.
      expect(b.enclosureCm2).toBe(landOf(state.field, selection));
      expect(b.addedCm2).toBe(b.landCm2 - b.enclosureCm2);
      expect(b.folded).toBe(false);
      const t = traceStep(state, 2);
      expect(t.ok ? t.value.trace?.traced.report.course?.why : `${t.code} ${t.detail}`).toBeNull();
    });
  }

  for (const seed of [13, 84, 156, 162]) {
    it(`relief-60 default seed ${String(seed)} at CITY: S5 commits (was E_SELF_INTERSECT, F-WALL), every walled stage's boundary holding the wall before it`, { timeout: 900_000 }, () => {
      const d = deriveThroughS5(RELIEF_60, seed, 'default');
      expect(d.bugs).toEqual([]);
      expect(d.growth).toBeDefined();
      if (d.growth === undefined) return;
      expect(d.growth.stages.length).toBe(3);
      expect(d.growth.stages[1].walled).toBe(true);
      expect(roundBreaks(d.growth)).toEqual([]);
      if (seed === 13) {
        // Stage 3 (the ribbon, unwalled) takes the level set over stage 2's selection, not rounded, its water between two
        // banks. The state as stage 3 begins, rebuilt from the record at no cost: T as it stood is the boundary's
        // `source`, the enclosure stage 2's selection (`traceStep`; a walled stage's is never topped up, C-0254 (11)), the
        // standing wall stage 2's (`wallClearance` on the final state: stage 3 lays none).
        const s3 = d.growth.stages[2];
        const b2 = d.growth.stages[1].boundary;
        expect(s3.walled).toBe(false);
        expect(s3.wall).toBeNull();
        if (s3.boundary === null || b2 === null) throw new Error('held.test: stage 2 or stage 3 has no boundary');
        const land = d.growth.slice.site.land;
        const T = s3.boundary.source;
        // The loose clusters laid are off the land asked of the level set (S15), one a later road took away among them.
        const lessCm2 = s3.outside?.clusters.clusters.reduce((s, c) => s + c.landCm2, 0) ?? 0;
        const plain = stageBoundary(T, 3, land, { enclosure: b2.set.selected, spanReachCm: REACH_CM, lessCm2 });
        expect(s3.boundary.askedCm2).toBe(plain.askedCm2); // S5d topped nothing up: the boundary is S5a's own
        expect(s3.boundary.threshold.t).toBe(plain.threshold.t);
        expect(differing(s3.boundary.set.selected, plain.set.selected)).toBe(0);
        expect(s3.boundary.enclosureCm2).toBe(plain.enclosureCm2);
        // Not vacuous on this seed: over the held enclosure the boundary is another one, by its nodes.
        const held = stageBoundary(T, 3, land, { enclosure: heldSet(d.growth, T, b2.set.selected, true), spanReachCm: REACH_CM, lessCm2 });
        expect(differing(held.set.selected, plain.set.selected)).toBeGreaterThan(0);
      }
    });
  }
});
