// S8's fabric in three forms, for the comparisons of the plan-first ladder (M0-b-03, hardening rounds S11 to S13), each a
// `FabricStrategy` without `partitionAll` that a test puts in the place of `PlannedFabric`, so that S8 asks it district by district:
//   `arenaFabric`    today's ladder on the arena, its kerb read by the exact edge (`FabricFaults.kerbRead`): the oracle;
//   `planFabric`     a district read once, planned on the copy, proved and written at its turn in lineage order;
//   `groupedFabric`  every district of the town planned in groups (plan/groups.ts) at the first call, and handed out.
// The last two write with the source's loader (plan/write.ts) or with `CHAINS`, the ORACLE OF THE WRITE: the arena's own doors, a chain a
// lane, a row a junction or portal, one transaction; it refuses a plan whose points land anywhere but where the plan has them.
// `watched` keeps what each call returned. `derived` runs a town with a fabric, through the exported map `BASE_FABRICS`: the
// derivation composes S8's input itself.
import { err, insertChain, ok, outgoing, splitThrough, STAGES, type KernelResult, type LatticePoint, type Overlay, type StageId } from '@plat/kernel';
import { BASE_FABRICS, BENT_CUT, BentCutFabric, PlannedFabric, type DistrictContext, type FabricStrategy, type PartitionResult, type S8Output } from '@plat/layout';
import type { Id, LiveEntry, Seam } from '@plat/model';
import { exactRegionOfFace } from '../../../packages/kernel/src/arr/kerb.js';
import type { KerbRead } from '../../../packages/layout/src/infill/bentCutFabric.js';
import { planInGroups, type Planned, type WrittenPlan } from '../../../packages/layout/src/infill/plan/groups.js';
import { AS_THE_ARENA, planDistrict, type DistrictPlan, type PlanHow, type PlanInput } from '../../../packages/layout/src/infill/plan/ladder.js';
import { PARTS } from '../../../packages/layout/src/infill/plan/parts.js';
import { provePlan, recordOfPlan } from '../../../packages/layout/src/infill/plan/prove.js';
import { readDistrict } from '../../../packages/layout/src/infill/plan/town.js';
import { handOn, loaderOf, resultOf, townStage, type AskedDistrict, type Writer } from '../../../packages/layout/src/infill/plan/write.js';
import { vertexAt } from '../../../packages/layout/src/infill/portals.js';
import { derive, type Derivation, type DeriveOptions, type RunKind } from '../../src/fusion/runs.js';

type Partition = FabricStrategy['partition'];

/** The exact region as a face's kerb, a refusal handed on as `kerb` hands on its own. */
export const exactEdge: KerbRead = (o, face, widths) => {
  const r = exactRegionOfFace(o.plat, face, widths);
  return r.ok ? ok(r.value.region) : err(r.code, r.detail);
};

const withPartition = (partition: Partition): FabricStrategy => Object.freeze({ ...BentCutFabric, partition });

export const arenaFabric: FabricStrategy = withPartition((d, seam, ctx, sc, k) => BentCutFabric.partition(d, seam, { ...ctx, faults: { ...ctx.faults, kerbRead: exactEdge } }, sc, k));

// ---- the writers --------------------------------------------------------------------------------------------------------------

/** The source's writer. */
export const LOADER: Writer = loaderOf(PARTS);

/** Writes plans' lanes and rows to the arena in one transaction (the module comment). */
export const CHAINS: Writer = (items, { k, key }) => {
  const S8 = STAGES.S8 as StageId;
  return k.tx({ key, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: S8 }, stage: S8, rederivesFrom: S8, workLimit: Number.MAX_SAFE_INTEGER }, (o: Overlay): KernelResult<null> => {
    for (const { plan } of items) {
      const r = writePlan(o, plan, key);
      if (!r.ok) return r;
    }
    return ok(null);
  });
};

function writePlan(o: Overlay, plan: DistrictPlan, key: DistrictContext['key']): KernelResult<null> {
  const { net } = plan.town;
  const p = o.plat;
  const point = (v: number): LatticePoint => PARTS.pointAt(net, v);
  for (const [i, lane] of plan.lanes.entries()) {
    const points = lane.on.cut.vertices.map(point);
    const c = insertChain(o, points, [{ role: 'way', entity: lane.id }], 'mandatory');
    if (!c.ok) return err(c.code, `lane ${String(i)}: ${c.detail}`);
    const placed = c.value.placed;
    if (placed.length !== points.length || placed.some((v, q) => p.vertices.x[v] !== points[q].x || p.vertices.y[v] !== points[q].y)) return err('E_INVARIANT', `lane ${String(i)}: a point landed beside its place in the plan`);
    for (const [e, end] of lane.on.ends.entries()) {
      const at = point(end.vertex);
      const rows = [...(end.fresh ? [{ role: 'junction' as const, entity: lane.junctions[e] }] : []), ...(lane.portals[e] === null ? [] : [{ role: 'portal' as const, entity: lane.portals[e] }])];
      for (const row of rows) {
        const v = vertexAt(p, key, at);
        if (v === null) return err('E_INVARIANT', `lane ${String(i)}: no vertex at its end`);
        const s = splitThrough(o, outgoing(p, v)[0], at, row);
        if (!s.ok || s.value !== v) return err('E_INVARIANT', `lane ${String(i)}: the row ${row.role} was not written`);
      }
    }
  }
  return ok(null);
}

// ---- the plan in the fabric's place ------------------------------------------------------------------------------------------------

/** Each district planned, proved and written at its turn, no `entry` handed in; `seen` gets every plan. */
export function planFabric(how: PlanHow = AS_THE_ARENA, seen: (plan: DistrictPlan, ctx: DistrictContext) => void = () => undefined, extra: Partial<PlanInput> = {}, write: Writer = LOADER): FabricStrategy {
  return withPartition((d, seam, ctx, sc, k) => {
    const town = readDistrict(k.plat(ctx.key), ctx.key, d.id, ctx.widths, seam, PARTS);
    const plan = planDistrict(town, { ...ctx, ...extra }, PARTS, how);
    seen(plan, ctx);
    const record = recordOfPlan(plan, PARTS);
    const fault = provePlan(plan, record, PARTS);
    if (fault !== null) return err('E_INVARIANT', `the plan of ${d.id} fails its proof: ${fault.detail}`);
    const w = write([{ plan, record, input: ctx }], { k, key: ctx.key, sc });
    if (!w.ok) return err(w.code, `the plan of ${d.id}: ${w.detail}`);
    const r = resultOf(plan, seam, ctx.epoch);
    handOn(r, ctx, sc);
    return ok(r);
  });
}

/** A district as S8 asks for it, kept from one derivation for the next. */
export type Asked = AskedDistrict;

/** Refuses every district and keeps how it was asked for: the first of a grouped run's two derivations. */
function askedFabric(into: Asked[]): FabricStrategy {
  return withPartition((d, _seam, ctx) => {
    into.push({ district: d.id, lineage: ctx.lineage, record: d, ctx });
    return err('E_INVARIANT', 'only asked for');
  });
}

/** The districts of a town as S8 asks its fabric for them. */
export function askedTown(kind: RunKind, seed: number, size: DeriveOptions): Asked[] {
  const asked: Asked[] = [];
  try {
    derived(kind, seed, size, askedFabric(asked));
  } catch (e) {
    // The stages after S8 may not stand a town without a block; the districts are asked for by then.
    if (asked.length === 0) throw e;
  }
  return asked;
}

/** The districts of a grouped run, each with its first plan written: none planned again, none cut by today's form. */
export function firstPlans(planned: readonly Planned<Asked>[]): WrittenPlan<Asked>[] {
  return planned.map((x) => {
    if (x.plan === null || x.commit !== 0) throw new Error(`${x.job.district}: ${String(x.commit)} plans made again, ${x.today?.detail ?? 'then written'}`);
    return { ...x, plan: x.plan };
  });
}

/** What S8 handed a grouped run at its first call, as it stood then; and what the run told the report's sink, added up by code. */
export interface Handed {
  readonly told: Readonly<Record<string, number>>;
  readonly live: readonly LiveEntry[];
  readonly seams: readonly Seam[];
}

/** The groups' run: at the first call every district of `asked`, in the order given, is planned in groups and written. */
export function groupedFabric(asked: readonly Asked[], how: PlanHow, seen: (planned: readonly Planned<Asked>[], handed: Handed) => void = () => undefined, extra: Partial<PlanInput> = {}, write: Writer = LOADER): FabricStrategy {
  const results = new Map<Id, KernelResult<PartitionResult>>();
  return withPartition((d, seam, ctx, sc, k) => {
    if (results.size === 0) {
      const told: Record<string, number> = {};
      const report = {
        warning: (code: string, n = 1): void => {
          told[code] = (told[code] ?? 0) + n;
          (sc.report as { warning?: (code: string, n: number) => void } | undefined)?.warning?.(code, n);
        },
      };
      const handed: Handed = { told, live: [...ctx.live], seams: seam.map((s) => ({ ...s, portals: [...s.portals] })) };
      const shared = { ways: new Map(ctx.ways), widths: ctx.widths, live: ctx.live, seams: [...seam] };
      const stage = townStage({ k, key: ctx.key, sc: { ...sc, report } as unknown as typeof sc }, shared, PARTS, extra, write);
      const planned = planInGroups(asked, stage, PARTS, how);
      for (const x of planned) results.set(x.job.district, stage.result(x));
      seen(planned, handed);
    }
    return results.get(d.id) ?? err('E_INVARIANT', `${d.id} was never asked for`);
  });
}

// ---- runs ---------------------------------------------------------------------------------------------------------------------------------

/** A fabric with each call's result kept. */
export function watched(fabric: FabricStrategy, into: KernelResult<PartitionResult>[]): FabricStrategy {
  return withPartition((...args) => {
    const r = fabric.partition(...args);
    into.push(r);
    return r;
  });
}

/** Runs `run` with the base's fabric replaced; the base's own is put back whatever happens. */
export function withFabric<T>(fabric: FabricStrategy, run: () => T): T {
  const map = BASE_FABRICS as Map<string, FabricStrategy>;
  map.set(BENT_CUT, fabric);
  try {
    return run();
  } finally {
    map.set(BENT_CUT, PlannedFabric);
  }
}

/** A town derived with a fabric: the derivation, S8's root, S8's output as the model holds it, and what each district's call returned. */
export function derived(kind: RunKind, seed: number, size: DeriveOptions, fabric: FabricStrategy): { readonly run: Derivation; readonly root: string; readonly out: S8Output; readonly results: readonly KernelResult<PartitionResult>[] } {
  const results: KernelResult<PartitionResult>[] = [];
  const run = withFabric(watched(fabric, results), () => derive(kind, seed, size));
  const { data } = run.model;
  const out = { lanes: data.get('lanes'), blocks: data.get('blocks'), infill: data.get('infill') } as S8Output;
  return { run, root: String(run.model.stageRoots.get('S8')), out, results };
}
