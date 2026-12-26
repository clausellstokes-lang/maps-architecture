// The plan-first tests' support (M0-b-03, hardening rounds S11 to S14): a district of a fixture as S8 hands it to its fabric, and S8
// with the arena's ladder on the exact edge beside the plan.
import { err, obb, ok, STAGES, type LatticePoint } from '@plat/kernel';
import { loadTable, type Table } from '@plat/tables';
import { exactRegionOfFace } from '../../../../kernel/src/arr/kerb.js';
import type { GranularityBands } from '../../../src/index.js';
import type { KerbRead } from '../../../src/infill/bentCutFabric.js';
import type { Planned, PlanJob, WrittenPlan } from '../../../src/infill/plan/groups.js';
import { AS_THE_ARENA, planDistrict, type DistrictPlan, type PlanHow, type PlanInput } from '../../../src/infill/plan/ladder.js';
import { PARTS, type PlanParts } from '../../../src/infill/plan/parts.js';
import { readDistrict, type Town } from '../../../src/infill/plan/town.js';
import { ARENA, fixture, GROUND, P, runFixture, type Fixture } from '../fabric/support.js';

/** The kerb's reader of the arena's ladder in every comparison: the exact region, a refusal handed on. */
export const exactEdge: KerbRead = (o, face, widths) => {
  const r = exactRegionOfFace(o.plat, face, widths);
  return r.ok ? ok(r.value.region) : err(r.code, r.detail);
};

/** Bands of a test's own (m): block depths 24 to 40, a floor of 12, a plot depth of 16. No table's depth is in them. */
export const BANDS: GranularityBands = { frontageM: [6, 10], depthM: [12, 20] };
/** The bound of a further part under `BANDS`: the square of the lower block depth (cm²). */
export const PART_CM2 = 2400 * 2400;

/** interior.json with every deep block drawn one treatment. */
export function drawing(treatment: 'court' | 'backLane' | 'throughAlley' | 'rearPlots'): Table {
  const shipped = loadTable('interior');
  const cell: Table['cell'] = (row, name) => {
    const c = shipped.cell(row, name);
    return name.startsWith('shares.') ? { ...c, value: name === `shares.${treatment}` ? 1 : 0 } : c;
  };
  return { id: 'interior', has: shipped.has.bind(shipped), cell } as unknown as Table;
}

/** District `i` of a fixture as S8's fabric is handed it, on the fixture's arena as it stands. */
export function inputOf(f: Fixture, i = 0, patch: Partial<PlanInput> = {}): PlanInput {
  const d = f.districts[i];
  return {
    key: GROUND, lineage: d.lineage, reroll: 0, seedKey: f.input.seedKey, epoch: 0, prosperity: d.prosperity, density: d.density, rung: 'CITY', bands: BANDS, walled: false,
    ways: new Map(f.ways.map((w) => [w.id, w])), widths: f.widths, live: [...(f.input.live ?? [])], ...patch,
  };
}

export function townOf(f: Fixture, i = 0): Town {
  return readDistrict(f.plat, GROUND, f.districts[i].district.id, f.widths, f.seams, PARTS);
}

/** District `i` of a fixture planned; `how` over the arena's way. */
export function planOf(f: Fixture, how: Partial<PlanHow> = {}, patch: Partial<PlanInput> = {}, i = 0, parts: PlanParts = PARTS): DistrictPlan {
  return planDistrict(townOf(f, i), inputOf(f, i, patch), parts, { ...AS_THE_ARENA, ...how });
}

/** The districts of a grouped run, each with its first plan written: none planned again, none cut by today's form. */
export function firstPlans<J extends PlanJob>(planned: readonly Planned<J>[]): WrittenPlan<J>[] {
  return planned.map((x) => {
    if (x.plan === null || x.commit !== 0) throw new Error(`${x.job.district}: ${String(x.commit)} plans made again, ${x.today?.detail ?? 'then written'}`);
    return { ...x, plan: x.plan };
  });
}

/** The lanes of a plan as the points they run through, from their first end. */
export function lanePoints(plan: DistrictPlan): string[] {
  return plan.lanes.map((l) => l.on.cut.vertices.map((v) => `${String(plan.town.net.x[v])},${String(plan.town.net.y[v])}`).join(' '));
}

/** A ring as a text, from its first point. */
export const ringText = (ring: readonly { readonly x: number; readonly y: number }[]): string => ring.map((q) => `${String(q.x)},${String(q.y)}`).join(' ');

/** A corner of a hand face, cm. */
export type Corner = readonly [number, number];

/**
 * One face on hand lines: a street of 6 m along each of `streets` (alone and with nothing `bare` it is a ring), an edge without a
 * street along each of `bare`; `inside` a point of the face.
 */
export function handFace(streets: readonly (readonly Corner[])[], bare: readonly (readonly Corner[])[], inside: Corner, seed = 7): Fixture {
  const ring = streets.length === 1 && bare.length === 0;
  const points = (line: readonly Corner[]): LatticePoint[] => line.map(([x, y]) => P(x, y));
  return fixture(60_000, streets.map((s, i) => ({ id: `way:s${String(i)}`, cls: 'secondary', widthCm: 600, points: points(s), closed: ring })), [{ seeds: [P(inside[0], inside[1])], prosperity: 0.3, density: 0.5 }], {
    seed,
    extraL1: (k) => {
      bare.forEach((line, i) => {
        const r = k.tx({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S5 }, stage: STAGES.S5, rederivesFrom: STAGES.S5, workLimit: 100_000_000 }, (o) => k.geom.insertChain(o, points(line), [{ role: 'district_bound', entity: `district_bound:b${String(i)}` }], 'mandatory', {}));
        if (!r.ok) throw new Error(`a bare edge: ${r.code} ${r.detail}`);
      });
    },
  });
}

/**
 * A strip of `a` x `b` between streets of 6 m, and joined to it by passages 5 m wide, which the streets leave nothing of, a field of
 * `c` x `d` on the right and, where `small` is given, a square field of that side on the left (cm): a face whose road edge stands in
 * two parts, or three.
 */
export function joined(a: number, b: number, c: number, d: number, small?: number, seed = 7): Fixture {
  const right: Corner[] = [[0, 0], [a, 0], [a, 900], [a + 800, 900], [a + 800, 0], [a + 800 + c, 0], [a + 800 + c, d], [a + 800, d], [a + 800, 1400], [a, 1400], [a, b], [0, b]];
  const left: Corner[] = small === undefined ? [] : [[0, 1400], [-800, 1400], [-800, small], [-800 - small, small], [-800 - small, 0], [-800, 0], [-800, 900], [0, 900]];
  return handFace([[...right, ...left]], [], [1000, 1000], seed);
}

/** The ladder on the arena over a fixture, under the test's bands and on the exact edge. */
export function onTheArena(f: Fixture, patch: Parameters<typeof runFixture>[1] = {}): ReturnType<typeof runFixture> {
  return runFixture(f, { ...ARENA, faults: { kerbRead: exactEdge }, seams: f.seams, ...patch, districts: f.input.districts.map((d) => ({ ...d, bands: BANDS })) });
}

/** The rung lines of a plan or a report, each as 'rung outcome', with its reason and its place in the sweep. */
export const rungsOf = (p: { readonly report: DistrictPlan['report'] }): string[] =>
  p.report.rungs.map((r) => [r.rung, r.outcome, ...(r.why === undefined ? [] : [r.why]), ...(r.place === undefined ? [] : [`@${String(r.place)}`])].join(' '));

/** The area of a ring by its corners (cm²). */
export const ringArea = (r: readonly LatticePoint[]): number => Math.abs(r.reduce((s, q, i) => s + q.x * r[(i + 1) % r.length].y - r[(i + 1) % r.length].x * q.y, 0)) / 2;

/** The long side of a ring's smallest box (cm). */
export function longSide(ring: readonly LatticePoint[]): number {
  const b = obb(ring);
  if (!b.ok) throw new Error(b.code);
  return b.value.majorCm;
}
