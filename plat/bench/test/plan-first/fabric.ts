// S8's fabric in three forms, for the comparisons of the plan-first ladder (M0-b-03, hardening round S11), each a
// `FabricStrategy` a test puts in the place of `BentCutFabric`:
//   `arenaFabric`    today's ladder on the arena, its kerb read by the exact edge (`FabricFaults.kerbRead`): the oracle;
//   `planFabric`     a district read once, planned on the copy and written by `insertChain`, at its turn in lineage order;
//   `groupedFabric`  every district of the town planned in groups (plan/groups.ts) at the first call, and handed out.
// `watched` keeps what each call returned. `derived` runs a town with a fabric, through the exported map `BASE_FABRICS`: the
// derivation composes S8's input itself. The writer here is a test's: one transaction a district, a chain a lane, a row a
// junction or portal; it refuses a plan whose points land anywhere but where the plan has them.
import { err, insertChain, ok, outgoing, splitThrough, STAGES, type Kernel, type KernelResult, type LatticePoint, type Overlay, type StageId } from '@plat/kernel';
import { BASE_FABRICS, BENT_CUT, BentCutFabric, type DistrictContext, type FabricStrategy, type PartitionResult } from '@plat/layout';
import type { Id, Portal, Seam, Way } from '@plat/model';
import { exactRegionOfFace } from '../../../packages/kernel/src/arr/kerb.js';
import type { KerbRead } from '../../../packages/layout/src/infill/bentCutFabric.js';
import { planInGroups } from '../../../packages/layout/src/infill/plan/groups.js';
import { AS_THE_ARENA, planDistrict, type DistrictPlan, type PlanHow, type PlanInput } from '../../../packages/layout/src/infill/plan/ladder.js';
import { readDistrict } from '../../../packages/layout/src/infill/plan/town.js';
import { vertexAt } from '../../../packages/layout/src/infill/portals.js';
import { bearingCdeg } from '../../../packages/layout/src/siting/geom.js';
import { derive, type Derivation, type DeriveOptions, type RunKind } from '../../src/fusion/runs.js';
import { PARTS } from './support.js';

type Partition = FabricStrategy['partition'];

/** The exact region as a face's kerb, a refusal handed on as `kerb` hands on its own. */
export const exactEdge: KerbRead = (o, face, widths) => {
  const r = exactRegionOfFace(o.plat, face, widths);
  return r.ok ? ok(r.value.region) : err(r.code, r.detail);
};

const withPartition = (partition: Partition): FabricStrategy => Object.freeze({ ...BentCutFabric, partition });

export const arenaFabric: FabricStrategy = withPartition((d, seam, ctx, sc, k) => BentCutFabric.partition(d, seam, { ...ctx, faults: { ...ctx.faults, kerbRead: exactEdge } }, sc, k));

// ---- the writer ---------------------------------------------------------------------------------------------------------------

/** Writes a plan's lanes and rows to the arena in one transaction. */
export function writePlan(k: Kernel, plan: DistrictPlan, key: DistrictContext['key']): KernelResult<unknown> {
  const { net } = plan.town;
  const S8 = STAGES.S8 as StageId;
  return k.tx({ key, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'district', id: plan.town.district }, stage: S8, rederivesFrom: S8, workLimit: Number.MAX_SAFE_INTEGER }, (o: Overlay): KernelResult<null> => {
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
  });
}

/** A plan's records as S8's result has them; `seams` as the plan was handed them. */
export function resultOf(plan: DistrictPlan, seams: readonly Seam[], epoch: number): PartitionResult {
  const { town } = plan;
  const out = seams.map((s) => ({ ...s, portals: s.portals.slice() }));
  const portals: Portal[] = [];
  const lifecycle = (): Way['lifecycle'] => ({ ...plan.blocks[0].lifecycle });
  const ways = plan.lanes.map((l): Way => {
    l.on.ends.forEach((end, e) => {
      const id = l.portals[e];
      if (id === null || end.portal === null) return;
      const inner = l.chain[e === 0 ? 1 : l.chain.length - 2];
      const { at } = end.portal.portal;
      const portal: Portal = { id, wayId: l.id, class: l.cls, widthCm: l.widthCm as Portal['widthCm'], at: { role: 'portal', entity: id }, bearing: bearingCdeg(inner.x - at.x, inner.y - at.y) as Portal['bearing'], from: 'baseLane', by: town.district };
      const seam = town.seams[end.portal.seam].id;
      out.find((s) => s.id === seam)?.portals.push(portal);
      portals.push(portal);
    });
    return { id: l.id, class: l.cls, spine: { role: 'way', entity: l.id }, width: l.widthCm as Way['width'], from: { kind: 'junction', id: l.junctions[0] }, to: { kind: 'junction', id: l.junctions[1] }, growthStage: 0, epoch, provisional: false, lifecycle: lifecycle() };
  });
  return {
    blocks: [...plan.blocks],
    ways,
    junctions: [...plan.junctions],
    seams: out,
    portals,
    blockFaces: [...plan.blockFaces],
    minted: [...plan.minted],
    report: plan.report,
    warningList: Object.entries(plan.report.warnings).sort(([a], [b]) => (a < b ? -1 : 1)),
  };
}

/** What a write leaves in S8's shared context, as `partition` leaves it. */
function take(ctx: Pick<DistrictContext, 'widths' | 'live'>, plan: DistrictPlan): void {
  for (const l of plan.lanes) ctx.widths.set(l.id, l.widthCm);
  ctx.live.push(...plan.minted);
}

// ---- the plan in the fabric's place ------------------------------------------------------------------------------------------------

/** Each district planned and written at its turn; `seen` gets every plan. */
export function planFabric(how: PlanHow = AS_THE_ARENA, seen: (plan: DistrictPlan, ctx: DistrictContext) => void = () => undefined, extra: Partial<PlanInput> = {}): FabricStrategy {
  return withPartition((d, seam, ctx, _sc, k) => {
    const town = readDistrict(k.plat(ctx.key), ctx.key, d.id, ctx.widths, seam, PARTS);
    const plan = planDistrict(town, { ...ctx, ...extra }, PARTS, how);
    seen(plan, ctx);
    const w = writePlan(k, plan, ctx.key);
    if (!w.ok) return err(w.code, `the plan of ${d.id}: ${w.detail}`);
    take(ctx, plan);
    return ok(resultOf(plan, seam, ctx.epoch));
  });
}

/** A district as S8 asks for it, kept from one derivation for the next. */
export interface Asked {
  readonly district: Id;
  readonly lineage: DistrictContext['lineage'];
  readonly ctx: DistrictContext;
}

/** Refuses every district and keeps how it was asked for: the first of a grouped run's two derivations. */
export function askedFabric(into: Asked[]): FabricStrategy {
  return withPartition((d, _seam, ctx) => {
    into.push({ district: d.id, lineage: ctx.lineage, ctx });
    return err('E_INVARIANT', 'only asked for');
  });
}

/** The groups' run: at the first call every district of `asked`, in the order given, is planned in groups and written. */
export function groupedFabric(asked: readonly Asked[], how: PlanHow, seen: (planned: ReturnType<typeof planInGroups<Asked>>) => void = () => undefined, extra: Partial<PlanInput> = {}): FabricStrategy {
  const results = new Map<Id, KernelResult<PartitionResult>>();
  return withPartition((d, seam, ctx, _sc, k) => {
    if (results.size === 0) {
      let seams: Seam[] = seam.map((s) => ({ ...s }));
      const ways = new Map(ctx.ways);
      const parts = new Map<Id, PartitionResult>();
      const planned = planInGroups(asked, {
        key: ctx.key,
        plat: () => k.plat(ctx.key),
        read: (j) => readDistrict(k.plat(ctx.key), ctx.key, j.district, ctx.widths, seams, PARTS),
        input: (j) => ({ ...j.ctx, ways, widths: ctx.widths, live: ctx.live.slice(), ...extra }),
        write: (j, plan) => {
          const w = writePlan(k, plan, ctx.key);
          if (!w.ok) return w;
          take(ctx, plan);
          const r = resultOf(plan, seams, ctx.epoch);
          seams = r.seams;
          for (const x of r.ways) ways.set(x.id, x);
          parts.set(j.district, r);
          return w;
        },
      }, PARTS, how);
      for (const x of planned) {
        const r = parts.get(x.job.district);
        // The settled records, and the seams as the whole town leaves them.
        results.set(x.job.district, r === undefined ? err('E_INVARIANT', x.refused?.detail ?? 'no result') : ok({ ...r, seams, blockFaces: [...x.plan.blockFaces] }));
      }
      seen(planned);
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
    map.set(BENT_CUT, BentCutFabric);
  }
}

/** A town derived with a fabric: the derivation, S8's root and what each district's call returned. */
export function derived(kind: RunKind, seed: number, size: DeriveOptions, fabric: FabricStrategy): { readonly run: Derivation; readonly root: string; readonly results: readonly KernelResult<PartitionResult>[] } {
  const results: KernelResult<PartitionResult>[] = [];
  const run = withFabric(watched(fabric, results), () => derive(kind, seed, size));
  return { run, root: String(run.model.stageRoots.get('S8')), results };
}
