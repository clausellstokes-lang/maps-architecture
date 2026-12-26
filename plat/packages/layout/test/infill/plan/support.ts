// The plan-first tests' support (M0-b-03, hardening round S11): the kernel's functions by path, a district of a fixture as S8
// hands it to its fabric, and the arena's ladder on the exact edge beside the plan.
import { err, ok } from '@plat/kernel';
import { loadTable, type Table } from '@plat/tables';
import { exactRegionOfRecord } from '../../../../kernel/src/arr/exactPlain.js';
import { exactRegionOfFace } from '../../../../kernel/src/arr/kerb.js';
import { closeNecks } from '../../../../kernel/src/arr/necks.js';
import { loadSubdivision, proveSubdivision } from '../../../../kernel/src/faces/loadSubdivision.js';
import * as net from '../../../../kernel/src/faces/net.js';
import { judge } from '../../../../kernel/src/faces/netLand.js';
import type { GranularityBands } from '../../../src/index.js';
import type { KerbRead } from '../../../src/infill/bentCutFabric.js';
import type { Planned, PlanJob, WrittenPlan } from '../../../src/infill/plan/groups.js';
import { AS_THE_ARENA, planDistrict, type DistrictPlan, type PlanHow, type PlanInput } from '../../../src/infill/plan/ladder.js';
import type { PlanParts } from '../../../src/infill/plan/parts.js';
import { readDistrict, type Town } from '../../../src/infill/plan/town.js';
import { GROUND, type Fixture } from '../fabric/support.js';

export const PARTS: PlanParts = { ...net, judge, proveSubdivision, loadSubdivision, exactRegionOfRecord, closeNecks };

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
