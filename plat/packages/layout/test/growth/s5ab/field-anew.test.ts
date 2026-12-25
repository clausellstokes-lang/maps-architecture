// The field S5 begins with (M0-c-04 hardening round S10, line 1; §4.4 S5a *Boundary*): T made once anew from the gates' roads as
// they stand — S3's streets up to their gates and the courses beyond them that S4 recorded — and not S3's own, whose roads S3 and S4
// may have laid again since. On a flat town whose one road beyond a gate is laid elsewhere by hand; where none is, the field is
// S3's to the last bit.
import { describe, expect, it } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import { fieldT, flatFixture, growthStart, mainRoadsStep, mainRoadStream, type GrowthInput, type GrowthState, type WaterPull } from '../../../src/index.js';
import { EVEN } from '../../siting/support.js';
import { baseRun, insideRing, type Base } from './support.js';

const TOWN = { tables: EVEN, rings: { walls: 2, growth: 3 } } as const;

/** The state S5 begins with where S4's courses are `outward`. */
function begins(b: Base, outward: Base['s4']['outward'], pull?: WaterPull): GrowthState {
  const input: GrowthInput = { slice: b.slice, commit: b.commit, s4: { ...b.s4, outward }, kernel: b.k, ...(pull === undefined ? {} : { pull }) };
  return growthStart(input);
}

/** The town with every road as S3 first solved it: its routes, split at the edge, and S4's courses the same beyond it. */
function asSolved(b: Base): Base {
  const { solvedRoutes, levelSet } = b.slice;
  const gates = b.slice.gates.map((g) => {
    const nodes = solvedRoutes.find((r) => r.ordinal === g.ordinal)?.nodes ?? [];
    return { ...g, routeIndex: nodes.findIndex((_v, i) => levelSet.selected[nodes[i + 1]] === 0) };
  });
  const outward = gates.map((g) => ({ ordinal: g.ordinal, nodes: (solvedRoutes.find((r) => r.ordinal === g.ordinal)?.nodes ?? []).slice(g.routeIndex) }));
  return { ...b, slice: { ...b.slice, routes: solvedRoutes, gates }, s4: { ...b.s4, outward } };
}

/** How far the second stage's edge reaches from the centre at the bearing of `p` (cm). */
function reachAt(state: GrowthState, p: LatticePoint): number {
  const m = mainRoadsStep(state, 2, mainRoadStream(state.slice));
  if (!m.ok) throw new Error(m.detail);
  const edge = m.value.boundary?.set.outline ?? [];
  const l = Math.hypot(p.x, p.y);
  let d = 0;
  while (insideRing(edge, { x: (p.x / l) * d, y: (p.y / l) * d })) d += 100;
  return d;
}

describe('the field T as S5 begins', () => {
  it('a road beyond its gate laid elsewhere: the second stage\'s edge bulges along the new course, and not along the old', { timeout: 120_000 }, () => {
    const site = flatFixture(4, TOWN);
    const old = baseRun(site);
    const L = old.slice.lattice;
    const { ordinal, nodes } = old.s4.outward[0];
    // From its fourth node beyond the gate the road goes 60 degrees aside of where it went.
    const at = nodes.slice(0, 5);
    const [a, z] = [L.points[nodes[4]], L.points[nodes[24]]];
    const went = [0, 1, 2, 3, 4, 5].reduce((m, d) => {
      const dot = (q: number): number => (L.points[L.adjacency[6 * nodes[4] + q]].x - a.x) * (z.x - a.x) + (L.points[L.adjacency[6 * nodes[4] + q]].y - a.y) * (z.y - a.y);
      return dot(d) > dot(m) ? d : m;
    }, 0);
    const aside = [(went + 1) % 6, (went + 5) % 6].map((d) => {
      const out = [...at];
      for (let v = L.adjacency[6 * out[4] + d]; v !== -1 && !out.includes(v); v = L.adjacency[6 * v + d]) out.push(v);
      return out;
    });
    // The side away from the other gates' roads.
    const far = (way: number[]): number => Math.min(...old.s4.outward.slice(1).flatMap((o) => o.nodes.slice(0, 40).map((v) => Math.hypot(L.points[v].x - L.points[way[30]].x, L.points[v].y - L.points[way[30]].y))));
    const [near, other] = aside;
    const bent = far(near) > far(other) ? near : other;
    const laid = [{ ordinal, nodes: bent }, ...old.s4.outward.slice(1)];

    const here = begins(old, old.s4.outward);
    const anew = begins(baseRun(site), laid);
    expect(anew.outward).toBe(laid);
    const onOld = L.points[nodes[24]];
    const onNew = L.points[bent[24]];
    const [oldBefore, newBefore] = [reachAt(here, onOld), reachAt(begins(baseRun(site), old.s4.outward), onNew)];
    const [oldAfter, newAfter] = [reachAt(begins(baseRun(site), laid), onOld), reachAt(anew, onNew)];
    expect(newAfter - newBefore).toBeGreaterThan(2_000);
    expect(oldBefore - oldAfter).toBeGreaterThan(2_000);
    // Stage 1 keeps S3's field, edge, gates and wall.
    expect(anew.stages[0].boundary?.source).toBe(anew.slice.field);
    expect(anew.stages[0].boundary?.set).toBe(anew.slice.levelSet);
    expect(anew.stages[0].gates).toEqual(here.stages[0].gates);
  });

  it('no course laid again: S3\'s own field to the last bit, with a pull and without', { timeout: 120_000 }, () => {
    const b = asSolved(baseRun(flatFixture(4, TOWN)));
    const state = begins(b, b.s4.outward);
    expect([...state.field.T]).toEqual([...b.slice.field.T]);
    expect([...state.field.road]).toEqual([...b.slice.field.road]);
    expect([state.field.a, state.field.lattice === b.slice.lattice]).toEqual([b.slice.field.a, true]);
    const pull: WaterPull = { weight: 0.4, q: (p) => Math.max(0, 1 - Math.hypot(p.x - 60_000, p.y) / 50_000) };
    expect([...begins(b, b.s4.outward, pull).field.T]).toEqual([...fieldT(b.slice.lattice, b.slice.solvedRoutes, b.slice.field.a, { pull }).T]);
  });
});
