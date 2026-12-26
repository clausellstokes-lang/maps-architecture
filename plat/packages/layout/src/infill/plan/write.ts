// The write of the plan-first form of S8 (§4.6 step 8; §3.3; M0-b-03, hardening round S12): planned districts into the arena in
// one batch, by the kernel's `loadSubdivision` on the records they were proved by (prove.ts), and the records S8 hands on made
// of the plan.
//
// THE BATCH is `partition`'s (bentCutFabric.ts `districtBatch`): level 1, S8's stage, the block-floor row, the kernel counters'
// laws over each district's land as its limit, through the runner's door where the stage's context has one. Of one district it
// is that district's; of several it is the stage's, its limit the sum of theirs.
//
// THE RECORDS (`resultOf`) are those of `partition`: the ways, the junctions with every arm, the seams with the district's new
// portals, the blocks with their faces, seeds and stop records, the report, what was minted. Every id is the plan's own;
// nothing is minted here. A block's faces have one field more than today's, the list `land` (ladder.ts).
//
// WHAT IS HANDED ON (`handOn`) once the batch stands, as `partition` hands it on: the lanes' widths, the live list, the
// report sink's warnings. What the stage's end still finds of a district, a piece of land it cannot find again, goes to the
// sink then, once, and into the district's report with the rest (`result`).
//
// THE COMMIT RUNG'S LINES (groups.ts) stand at the end of a district's rungs, one for each refusal of a plan, in order: outcome
// 'cut' where a new plan followed, 'none' where the arena's ladder did. None is a lane.
import { err, ok, sortedKeys, STAGES, type Kernel, type KernelResult, type KernelTx, type Overlay, type PlatKey } from '@plat/kernel';
import { generatedLifecycle, type District, type Id, type LiveEntry, type Portal, type Seam, type Way } from '@plat/model';
import { loadWorkLimits } from '@plat/tables';
import { bearingCdeg } from '../../siting/geom.js';
import { BentCutFabric, BLOCK_FLOOR_ROW, districtCells, districtCounts, districtTxLimit, S8_COUNTERS, type AskedDistrict, type DistrictContext, type FabricStageContext, type PartitionResult, type RungUse, type SharedRecords } from '../bentCutFabric.js';
import { laneFallsToAlley } from '../deepInterior.js';
import { blockDepthRange } from '../granularityBands.js';
import { M_TO_CM } from '../planner.js';
import type { PlanJob, PlanStage, Planned, Proved } from './groups.js';
import type { DistrictPlan, PlanInput } from './ladder.js';
import type { PlanParts } from './parts.js';
import { readDistrict } from './town.js';

export type { AskedDistrict, SharedRecords };

const { S8 } = STAGES;
/** A piece of land read again and not found (ladder.ts `record`). */
const LOST = 'W_BLOCK_SEED_LOST';

/** Where plans are written: the façade, the arena, the stage's context. */
export interface WriteTo {
  readonly k: Kernel;
  readonly key: PlatKey;
  readonly sc: FabricStageContext;
}

/** A district's plan to write, with what its batch's limit is read from. */
export type Writing = Pick<Proved<PlanJob>, 'plan' | 'record'> & { readonly input: Pick<PlanInput, 'bands' | 'regime' | 'tables'> };

/** Writes plans in one batch, all or none; a plan without a lane has nothing to write. */
export type Writer = (items: readonly Writing[], to: WriteTo) => KernelResult<unknown>;

/** The kernel counters' laws over a district's land as it stands, summed (§3.3; `districtBatch`'s limit). */
function limitOf(item: Writing, to: WriteTo): number {
  const { district } = item.plan.town;
  const { bands, regime, tables } = item.input;
  const p = to.k.plat(to.key);
  return districtTxLimit(districtCounts(p, districtCells(p, district), blockDepthRange(bands, regime)[0] * M_TO_CM), district, tables?.workLimits ?? loadWorkLimits());
}

/** The writer: every record loaded in one batch (the module comment). */
export function loaderOf(parts: Pick<PlanParts, 'loadSubdivision'>): Writer {
  return (items, to) => {
    const laid = items.filter((x) => x.record !== null);
    if (laid.length === 0) return ok(null);
    const batch: KernelTx['batch'] = laid.length === 1 ? { kind: 'district', id: laid[0].plan.town.district } : { kind: 'stage', stage: S8 };
    const workLimit = laid.reduce((sum, x) => sum + limitOf(x, to), 0);
    const fn = (o: Overlay): KernelResult<null> => {
      for (const { record } of laid) {
        if (record === null) continue;
        const r = parts.loadSubdivision(o, record);
        if (!r.ok) return err(r.code, r.detail);
      }
      return ok(null);
    };
    const { key } = to;
    const door = to.sc.batch;
    if (door !== undefined) return door({ key, level: 1, counter: S8_COUNTERS[0], counts: {}, onFail: 'reject', batch, workLimit }, fn as never);
    return to.k.tx({ key, level: 1, ops: [], expect: [BLOCK_FLOOR_ROW], onFail: 'reject', batch, stage: S8, rederivesFrom: S8, workLimit }, fn);
  };
}

/** A plan's records as `partition` returns them (the module comment); `seams` as the plan was handed them, not changed. */
export function resultOf(plan: DistrictPlan, seams: readonly Seam[], epoch: number): PartitionResult {
  const { town } = plan;
  const { warnings } = plan.report;
  const held = seams.map((s): Seam => ({ ...s, portals: s.portals.slice() }));
  const seamOf = new Map(held.map((s) => [s.id, s]));
  const portals: Portal[] = [];
  const ways = plan.lanes.map((lane): Way => {
    lane.on.ends.forEach((end, e) => {
      const id = lane.portals[e];
      if (id === null || end.portal === null) return;
      const { at } = end.portal.portal;
      const inner = lane.chain[e === 0 ? 1 : lane.chain.length - 2];
      const portal: Portal = {
        id,
        wayId: lane.id,
        class: lane.cls,
        widthCm: lane.widthCm as Portal['widthCm'],
        at: { role: 'portal', entity: id },
        bearing: bearingCdeg(inner.x - at.x, inner.y - at.y) as Portal['bearing'],
        from: 'baseLane',
        by: town.district,
      };
      const seam = seamOf.get(town.seams[end.portal.seam].id);
      if (seam === undefined) throw new RangeError(`plan/write: the seam of the portal ${id} is none of those the plan was handed`);
      seam.portals.push(portal);
      portals.push(portal);
    });
    const [from, to] = lane.junctions;
    return {
      id: lane.id,
      class: lane.cls,
      spine: { role: 'way', entity: lane.id },
      width: lane.widthCm as Way['width'],
      from: { kind: 'junction', id: from },
      to: { kind: 'junction', id: to },
      growthStage: 0,
      epoch,
      provisional: false,
      lifecycle: generatedLifecycle(epoch),
    };
  });
  return {
    blocks: [...plan.blocks],
    ways,
    junctions: [...plan.junctions],
    seams: held,
    portals,
    blockFaces: [...plan.blockFaces],
    minted: [...plan.minted],
    report: plan.report,
    warningList: sortedKeys(warnings).map((code) => [code, warnings[code]] as const),
  };
}

/** The warning counter of a context's report sink, or null for a context without one. */
function warningSink(sc: FabricStageContext): ((code: string, n: number) => void) | null {
  const sink = sc.report as { warning?: (code: string, count?: number) => void } | undefined;
  return typeof sink?.warning === 'function' ? (code, n) => sink.warning?.(code, n) : null;
}

/** What a written district leaves in S8's shared context, as `partition` leaves it once its batch stands. */
export function handOn(result: PartitionResult, ctx: Pick<DistrictContext, 'widths' | 'live'>, sc: FabricStageContext): void {
  for (const w of result.ways) ctx.widths.set(w.id, w.width as number);
  ctx.live.push(...result.minted);
  const tell = warningSink(sc);
  if (tell !== null) for (const [code, n] of result.warningList) tell(code, n);
}

// ---- the stage of a grouped run ----------------------------------------------------------------------------------------------

/** A grouped run's stage (groups.ts), and each district's result once the run is through. */
export interface TownStage extends PlanStage<AskedDistrict> {
  /**
   * A district's result: of a planned one its faces and warnings as the stage's end left them; the seams as the whole town left
   * them; the commit rung's lines.
   */
  result(x: Planned<AskedDistrict>): KernelResult<PartitionResult>;
}

/**
 * The stage of a grouped run over the shared records; `write` the batch's writer, `extra` what S8's own context does not hold
 * beside the band's flag for a refused back lane, which is read here.
 */
export function townStage(to: WriteTo, shared: SharedRecords, parts: PlanParts, extra: Partial<PlanInput> = {}, write: Writer = loaderOf(parts)): TownStage {
  const { k, key, sc } = to;
  const { ways, widths, live } = shared;
  const results = new Map<Id, KernelResult<PartitionResult>>();
  /** The district's context over what is shared, without a test's faults: today's form cuts with the count keys and the served kerb. */
  const contextOf = (job: AskedDistrict): DistrictContext => {
    const ctx: { -readonly [K in keyof DistrictContext]: DistrictContext[K] } = { ...job.ctx, ways, widths, live };
    delete ctx.faults;
    return ctx;
  };
  const input = (job: AskedDistrict): PlanInput => ({ ...contextOf(job), laneFallsToAlley: laneFallsToAlley(job.ctx.prosperity, job.ctx.tables?.interior), ...extra });
  const enter = (job: AskedDistrict, r: PartitionResult): void => {
    shared.seams = r.seams;
    for (const w of r.ways) ways.set(w.id, w);
    results.set(job.district, ok(r));
  };
  return {
    key,
    plat: () => k.plat(key),
    read: (job) => readDistrict(k.plat(key), key, job.district, widths, shared.seams, parts),
    input,
    write(items) {
      const w = write(items.map(({ job, plan, record }) => ({ plan, record, input: input(job) })), to);
      if (!w.ok) return w;
      for (const { job, plan } of items) {
        const r = resultOf(plan, shared.seams, job.ctx.epoch);
        handOn(r, { widths, live }, sc);
        enter(job, r);
      }
      return w;
    },
    today(job) {
      const r = BentCutFabric.partition(job.record, shared.seams, contextOf(job), sc, k);
      if (r.ok) enter(job, r.value);
      else results.set(job.district, r);
      return r;
    },
    lost: (_job, pieces) => warningSink(sc)?.(LOST, pieces),
    result(x) {
      const r = results.get(x.job.district);
      if (r === undefined) throw new RangeError(`plan/write: the district ${x.job.district} is none of this stage's run`);
      if (!r.ok) return r;
      const { report } = r.value;
      const rungs = x.refusals.map(({ code, detail }, i): RungUse => ({ face: '', rung: 'commit', attempt: i + 1, outcome: i < x.commit ? 'cut' : 'none', why: `${code} ${detail}` }));
      let { warnings } = report;
      if (x.lost > 0) warnings = { ...warnings, [LOST]: (warnings[LOST] ?? 0) + x.lost };
      return ok({
        ...r.value,
        seams: shared.seams,
        ...(x.plan === null ? {} : { blockFaces: [...x.plan.blockFaces] }),
        report: { ...report, rungs: [...report.rungs, ...rungs], warnings },
        warningList: sortedKeys(warnings).map((code) => [code, warnings[code]] as const),
      });
    },
  };
}
