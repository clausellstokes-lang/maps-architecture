// M0-b-03, hardening round S11, lines 2, 3, 5 and 7 on twelve towns with every switch on, planned in groups and written: no
// district refused; no lineage used twice and no name the mint had to change; the town the same whatever order its
// districts are handed over in; and the edge recorded for each piece of land that of the finished map, read from the arena, within
// the contract's bound. The census over 120 CITY towns is a run's (the item's notes), not this test's.
import { area2, pointLocate, type FaceId, type LatticePoint } from '@plat/kernel';
import { spineWidthsOf, wayWidthCm, type GrowthState } from '@plat/layout';
import type { Way } from '@plat/model';
import { describe, expect, it } from 'vitest';
import { exactRegionOfFace } from '../../../packages/kernel/src/arr/kerb.js';
import type { Planned } from '../../../packages/layout/src/infill/plan/groups.js';
import { AT_THE_SWITCH } from '../../../packages/layout/src/infill/plan/ladder.js';
import { blockDrift } from '../../src/fusion/measure.js';
import { GROUND, sideOfRing, type Derivation } from '../../src/fusion/runs.js';
import { TEST_SIZE } from '../fusion/support.js';
import { askedFabric, derived, groupedFabric, type Asked } from './fabric.js';
import { PARTS } from './support.js';

/** The finished road edge round a point of a derived town, its necks closed as the plan closes them. */
function finishedEdges(d: Derivation): (q: LatticePoint) => readonly LatticePoint[] {
  const p = d.model.kernel.plat(GROUND);
  const ways = [...((d.model.data.get('s5.growth') as GrowthState).ways), ...((d.model.data.get('lanes') as readonly Way[]))];
  const widths = spineWidthsOf(new Map(ways.map((w) => [w.id, wayWidthCm(w)])));
  const read = new Map<FaceId, readonly (readonly LatticePoint[])[]>();
  return (q) => {
    const at = pointLocate(p, GROUND, 1, q);
    if (at.on !== 'face') return [];
    let rings = read.get(at.face);
    if (rings === undefined) {
      const r = exactRegionOfFace(p, at.face, widths);
      rings = r.ok ? PARTS.closeNecks(r.value.region).rings : [];
      read.set(at.face, rings);
    }
    return rings.find((r) => area2(r) > 0 && sideOfRing(q, r) === 'in') ?? [];
  };
}

describe('twelve towns with every switch on, in groups', () => {
  const met = { towns: 0, groups: 0, late: 0, pieces: 0, halves: 0, spines: 0 };
  const towns = (['fusion', 'integrated'] as const).flatMap((kind) => [1, 2, 3, 4, 5, 6].map((seed) => ({ kind, seed })));
  it.each(towns)('$kind $seed', { timeout: 1_800_000 }, ({ kind, seed }) => {
    const size = { ...TEST_SIZE, river: seed % 3 === 0 };
    const asked: Asked[] = [];
    try {
      derived(kind, seed, size, askedFabric(asked));
    } catch (e) {
      // The stages after S8 may not stand a town without a block; the districts are asked for by then.
      if (asked.length === 0) throw e;
    }
    const run = (order: readonly Asked[]): { root: string; d: Derivation; planned: Planned<Asked>[] } => {
      let planned: Planned<Asked>[] = [];
      const r = derived(kind, seed, size, groupedFabric(order, AT_THE_SWITCH, (x) => (planned = x), { laneFallsToAlley: seed % 2 === 1 }));
      return { root: r.root, d: r.run, planned };
    };
    const town = run(asked);
    expect(town.planned.map((x) => x.refused)).toEqual(asked.map(() => null));
    const minted = town.planned.flatMap((x) => x.plan.minted);
    expect(town.planned.map((x) => x.plan.counts.renamed)).toEqual(asked.map(() => 0));
    expect(new Set(minted.map((m) => String(m.lineage))).size).toBe(minted.length);
    expect(new Set(minted.map((m) => m.id)).size).toBe(minted.length);
    expect(Math.max(...town.planned.flatMap((x) => x.plan.report.faces.map((f) => f.kernelCalls)))).toBe(1);

    const edge = finishedEdges(town.d);
    const beyond: string[] = [];
    for (const { plan } of town.planned) {
      for (const b of plan.blockFaces) {
        const own = b.land.some((x) => x.kind === 'half') ? [] : b.seeds.map((seedOf) => ({ kind: 'block', seed: seedOf, kerb: b.kerb }));
        for (const x of [...own, ...b.land]) {
          met.pieces += 1;
          if (x.kind === 'half') met.halves += 1;
          const now = edge(x.seed);
          if (now.length < 3 || !blockDrift(x.kerb, [now], [], [x.seed]).rows[0].within) beyond.push(`${b.block} ${x.kind} at (${String(x.seed.x)}, ${String(x.seed.y)})`);
        }
      }
      met.spines += plan.report.rungs.filter((r) => r.rung === 'deep' && r.outcome === 'cut').length;
    }
    expect(beyond).toEqual([]);
    if (seed <= 2) {
      const shuffled = asked.map((_, i) => asked[(i * 7 + 3) % asked.length]);
      const orders = [asked.slice().reverse(), ...(new Set(shuffled).size === asked.length ? [shuffled] : [])];
      for (const order of orders) expect(run(order).root).toBe(town.root);
    }
    met.towns += 1;
    met.groups = Math.max(met.groups, ...town.planned.map((x) => x.group + 1));
    met.late += town.planned.filter((x) => x.group > 0).length;
  });
  it('none of it empty', () => {
    console.log(`plan-first, switched: ${JSON.stringify(met)}`);
    expect(met.towns).toBe(12);
    expect(met.groups).toBeGreaterThan(2);
    for (const k of ['late', 'halves', 'spines'] as const) expect(met[k], k).toBeGreaterThan(20);
  });
});
