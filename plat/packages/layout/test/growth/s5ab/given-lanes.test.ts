// The lanes S5c lays before its queue (M0-c-04 hardening round S15, line 3, on loan from M0-c-05: growth/proposals.ts): each as given,
// a T on the way it leaves and an `end`, no street starting on one; and the rings of the loose clusters in the stage's land, in its
// boundary and in the trim. On a hand's arterial.
import { describe, expect, it } from 'vitest';
import type { GivenLane } from '../../../src/growth/boundary.js';
import { createRng, CONCERNS, seedKey, STAGES, type StageId } from '@plat/kernel';
import { growStreets, type GrowthArea, type GrowthStreams, type S5cRecord } from '../../../src/growth/proposals.js';
import { handCase, P } from '../s5cd/support.js';
import { roleEdges, verticesWith } from './support.js';

function streams(): GrowthStreams {
  const s = (c: 'growth.heading' | 'growth.curvature' | 'growth.branch', attempt = 0): ReturnType<ReturnType<typeof createRng>['stream']> => createRng().stream(seedKey(1), STAGES.S5 as StageId, CONCERNS[c], { reroll: 0, attempt, epoch: 0, salt: 0 });
  return { heading: s('growth.heading'), retry: s('growth.heading', 1), curvature: s('growth.curvature'), branch: s('growth.branch') };
}

const lane = (...pts: [number, number][]): GivenLane => ({ line: pts.map(([x, y]) => P(x, y)), way: 'way:0', kind: 'row' });

/** The arterial along y = 0 in a ribbon's stage, grown with the lanes. */
function grown(lanes: readonly GivenLane[] | undefined, seeds = true): { rec: S5cRecord; plat: ReturnType<typeof handCase>['plat']; area: GrowthArea } {
  const c = handCase('ribbon', { reachCm: 30_000 });
  const area: GrowthArea = { ...c.area, ...(seeds ? {} : { seeds: [] }), ...(lanes === undefined ? {} : { lanes }) };
  const r = growStreets(c.k, area, streams());
  if (!r.ok) throw new Error(r.detail);
  return { rec: r.value, plat: c.plat, area };
}

describe('the lanes given to a stage', () => {
  it('are laid as they are, in their order, before the first street: class lane, a T on the road, an end', { timeout: 60_000 }, () => {
    const { rec, plat, area } = grown([lane([5_000, 0], [5_500, 4_000], [9_000, 9_000]), lane([-9_000, 0], [-9_000, -6_000])]);
    const [a, b] = rec.streets;
    expect([a, b].map((s) => [s.way.id, s.way.class, s.index, s.proposal, s.parent, s.side, s.ends, s.meets, s.provisional])).toEqual([
      [`way:${String(area.firstWay)}`, 'lane', 0, -1, 'way:0', 1, 'dead', null, false],
      [`way:${String(area.firstWay + 1)}`, 'lane', 1, -2, 'way:0', -1, 'dead', null, false],
    ]);
    expect(a.points).toEqual([P(5_000, 0), P(5_500, 4_000), P(9_000, 9_000)]);
    const own = rec.junctions.filter((j) => j.arms.includes(a.way.id));
    expect(own.slice(0, 2).map((j) => [j.kind, j.arms])).toEqual([['T', ['way:0', a.way.id]], ['end', [a.way.id]]]);
    expect([a.way.from, a.way.to]).toEqual(own.slice(0, 2).map((j) => ({ kind: 'junction', id: j.id })));
    expect(verticesWith(plat, 'junction', own[0].id)).toEqual([P(5_000, 0)]);
    expect(verticesWith(plat, 'junction', own[1].id)).toEqual([P(9_000, 9_000)]);
    expect(rec.given).toEqual([{ kind: 'row', parent: 'way:0', way: a.way.id, code: null }, { kind: 'row', parent: 'way:0', way: b.way.id, code: null }]);
  });

  it('no street starts on one; a street that meets one ends on it or crosses it', { timeout: 60_000 }, () => {
    // A long lane beside the road, 60 m off it, across the way of every street of that side.
    const long = lane([-28_000, 0], [-27_000, 6_000], [27_000, 6_000]);
    const { rec, plat } = grown([long]);
    const given = rec.streets[0].way.id;
    expect(rec.streets.length).toBeGreaterThan(3);
    expect(rec.streets.slice(1).filter((s) => s.parent === given)).toEqual([]);
    const met = rec.junctions.filter((j) => j.arms.includes(given) && j.kind !== 'end').slice(1);
    expect(met.length).toBeGreaterThan(0);
    // Every place where a street touches it is one of those.
    const at = met.flatMap((j) => verticesWith(plat, 'junction', j.id)).map((p) => `${String(p.x)},${String(p.y)}`);
    const edges = roleEdges(plat, 'way');
    const on = new Set((edges.get(given) ?? []).flat().map((p) => `${String(p.x)},${String(p.y)}`));
    for (const s of rec.streets.slice(1)) for (const p of (edges.get(s.way.id) ?? []).flat()) if (on.has(`${String(p.x)},${String(p.y)}`)) expect(at).toContain(`${String(p.x)},${String(p.y)}`);
  });

  it('two that leave one point share its T, and one that runs across another way has an X there', { timeout: 60_000 }, () => {
    const { rec, plat } = grown([lane([5_000, 0], [5_000, 6_000]), lane([5_000, 0], [5_000, -6_000]), lane([2_000, 0], [2_000, 3_000], [9_000, 3_000])], false);
    const [l, r, across] = rec.streets.map((s) => s.way);
    expect(l.from).toEqual(r.from);
    const shared = rec.junctions.find((j) => l.from.kind === 'junction' && j.id === l.from.id);
    expect(shared?.arms).toEqual(['way:0', l.id, r.id]);
    expect(rec.junctions.length).toBe(6);
    const x = rec.junctions.find((j) => j.kind === 'X');
    expect(x?.arms).toEqual([l.id, across.id].sort());
    expect(verticesWith(plat, 'junction', x?.id ?? '')).toEqual([P(5_000, 3_000)]);
  });

  it('one that the arrangement refuses is told by its code and stops nothing', { timeout: 60_000 }, () => {
    // It turns back on itself; the two about it stand.
    const bad = lane([0, 0], [0, 4_000], [100, 0]);
    const { rec } = grown([lane([5_000, 0], [5_000, 6_000]), bad, lane([-9_000, 0], [-9_000, -6_000])], false);
    expect(rec.given?.map((g) => [g.way === null, g.code === null])).toEqual([[false, true], [true, false], [false, true]]);
    expect(rec.streets.map((s) => [s.index, s.points[0].x])).toEqual([[0, 5_000], [1, -9_000]]);
    expect(rec.junctions.length).toBe(4);
    expect(rec.batchRefused).toBeUndefined();
  });

  it('none given: the batch is the one it was, draw for draw', { timeout: 60_000 }, () => {
    const [none, empty] = [grown(undefined), grown([])];
    expect('given' in none.rec).toBe(false);
    const { given, ...rest } = empty.rec;
    expect(given).toEqual([]);
    expect(rest).toEqual(none.rec);
    // And the lanes draw no number: with one far from the first seed that seed's street is the same.
    const far = grown([lane([29_000, 0], [29_000, 1_000])]).rec;
    expect(far.streets[1].points).toEqual(none.rec.streets[0].points);
  });
});
