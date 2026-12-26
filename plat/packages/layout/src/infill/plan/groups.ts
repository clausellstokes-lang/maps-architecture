// The districts of a town planned side by side (§4.6; M0-b-03, hardening rounds S11 to S13). A plan reads what a neighbour's lanes
// left on a street the two share: a portal within the gap, a vertex. So districts that share a vertex of their outlines
// are never planned from the same state:
//   * districts in lineage order, each into the first group that holds no district it shares an outline vertex with;
//   * the groups in order; every district of a group is planned from the one state the arena is in as the group begins, and
//     the plans are written in lineage order;
//   * L_ref and the three work limits are read of every district as the stage begins;
//   * at the end, land recorded at whose corner a later group's lane has ended is read once more on the finished map
//     (`PlanHow.settled`); a piece the finished map no longer shows is told to the stage (`PlanStage.lost`).
// All of it hangs on the town alone: not on the order the districts are handed over in, a worker, a clock or a slot.
//
// THE COMMIT RUNG (§5.2 F-CUT). A plan is proved before it is written (prove.ts), on the one record made of it, and that
// record is loaded. The proved plans of a group are written in one batch; where the arena refuses the batch, each in a
// batch of its own. A plan refused, by the proof or by the arena (its door, or its commit), has left nothing in the arena:
//   * the lane the refusal belongs to is barred, and the district is planned again whole on a fresh copy, with what was
//     read of it as the stage began, and without every lane barred so far; `Planned.commit` counts the plans made again,
//     `MOST_COMMITS` at most;
//   * where no lane can be named, or the last of those plans is refused too, today's form cuts the district whole
//     (`PlanStage.today`), and `Planned.today` says after what refusal. `Planned.refusals` holds them all, in order.
// This comes after the other plans of the group are written, district by district in lineage order.
import { compareKeys, outgoing, pointLocate, type KernelResult, type LatticePoint, type LineageHash, type Plat, type PlatKey } from '@plat/kernel';
import { compareLineage, type Id } from '@plat/model';
import { edgeReader } from './edge.js';
import { faceWith, planDistrict, readEntry, record, type DistrictPlan, type PlanEntry, type PlanHow, type PlanInput, type Stopped } from './ladder.js';
import type { PlanParts, SubdivisionRecord } from './parts.js';
import { laneOf, provePlan, recordOfPlan, type PlanRefusal } from './prove.js';
import type { Town } from './town.js';

/** A district to plan. */
export interface PlanJob {
  readonly district: Id;
  readonly lineage: Readonly<LineageHash>;
}

/** What the town's planning asks of the stage: each answer as the arena and the records stand when it is asked. */
export interface PlanStage<J extends PlanJob> {
  readonly key: PlatKey;
  plat(): Plat;
  /** The district's copy (`readDistrict`), with the widths and the seams as they stand. */
  read(job: J): Town;
  /** S8's context of the district as it stands. */
  input(job: J): PlanInput;
  /** Writes proved plans to the arena in one batch, in the order given, and then to the stage's records; refused, both stand as they did. */
  write(items: readonly Proved<J>[]): KernelResult<unknown>;
  /** Cuts the district by today's form whole: its own batch, its widths and its live list entered by itself. */
  today(job: J): KernelResult<unknown>;
  /** The stage's end: so many pieces of the district's recorded land, read again on the finished map, were not found there. */
  lost(job: J, pieces: number): void;
}

/** A plan that holds its proof, with the record that was proved: null for a plan without a lane. */
export interface Proved<J extends PlanJob> {
  readonly job: J;
  readonly plan: DistrictPlan;
  readonly record: SubdivisionRecord | null;
}

/** What became of a district. */
export interface Planned<J extends PlanJob> {
  readonly job: J;
  readonly group: number;
  /** The plan that was written; null where today's form cut the district, whose blocks have no list of land and are not read again. */
  readonly plan: DistrictPlan | null;
  /** The commit rung: how many plans were made again after a refusal. */
  readonly commit: number;
  /** Every refusal of a plan of the district, in order: the first `commit` were each followed by a new plan; one more is `today`. */
  readonly refusals: readonly PlanRefusal[];
  /** The pieces of its land the stage's end read again and did not find (ladder.ts `record`); the plan's own count is in its `counts`. */
  readonly lost: number;
  /** The refusal after which today's form cut the district; null where a plan was written. */
  readonly today: PlanRefusal | null;
  /** Today's form refused it too: the district stays uncut. */
  readonly refused: { readonly code: string; readonly detail: string } | null;
}

/** A district whose plan was written. */
export type WrittenPlan<J extends PlanJob> = Planned<J> & { readonly plan: DistrictPlan };

/** How often a district is planned again at most (the module comment). */
export const MOST_COMMITS = 8;

/** The arena's vertices on the rings of a copy's faces. */
export function outlineOf(town: Town): Set<number> {
  const { side, origin, vertexRef } = town.net;
  const out = new Set<number>();
  side.forEach((f, h) => {
    if (f >= 0) out.add(vertexRef[origin[h]]);
  });
  return out;
}

/** The groups of some outlines, given in lineage order: each into the first group no member of which it shares a vertex with. */
export function groupsOf(outlines: readonly ReadonlySet<number>[]): number[][] {
  const groups: { readonly members: number[]; readonly held: Set<number> }[] = [];
  outlines.forEach((vertices, i) => {
    let g = groups.find(({ held }) => ![...vertices].some((v) => held.has(v)));
    if (g === undefined) {
      g = { members: [], held: new Set() };
      groups.push(g);
    }
    g.members.push(i);
    for (const v of vertices) g.held.add(v);
  });
  return groups.map((g) => g.members);
}

/** Plans and writes a town's districts, in groups (the module comment); the results in lineage order. */
export function planInGroups<J extends PlanJob>(jobs: readonly J[], stage: PlanStage<J>, parts: PlanParts, how: PlanHow): Planned<J>[] {
  const order = jobs.slice().sort((a, b) => compareLineage(a.lineage, b.lineage) || compareKeys(a.district, b.district));
  const atEntry = order.map((job) => stage.read(job));
  const entries = order.map((job, i) => readEntry(atEntry[i], parts, stage.input(job)));
  const planned = new Array<Planned<J>>(order.length);
  groupsOf(atEntry.map(outlineOf)).forEach((group, g) => {
    // The whole group first, then the writes: no plan of it reads another's.
    const items = group.map((i) => prepare(order[i], planDistrict(g === 0 ? atEntry[i] : stage.read(order[i]), stage.input(order[i]), parts, how, entries[i]), parts));
    const refused = writeGroup(items, stage);
    items.forEach((item, k) => {
      const why = refused.get(item);
      planned[group[k]] = { group: g, ...(why === undefined ? { job: item.job, plan: item.plan, commit: 0, refusals: [], lost: 0, today: null, refused: null } : again(item, why, entries[group[k]], stage, parts, how)) };
    });
  });
  if (!how.settled) return planned;
  return planned.map((x) => {
    if (x.plan === null) return x;
    const { lost } = settleOnMap(x.plan, stage.plat(), stage.key, () => stage.read(x.job), parts, how);
    if (lost > 0) stage.lost(x.job, lost);
    return { ...x, lost };
  });
}

/** A plan with the one record made of it, and what its proof says. */
interface Prepared<J extends PlanJob> extends Proved<J> {
  readonly fault: PlanRefusal | null;
}

function prepare<J extends PlanJob>(job: J, plan: DistrictPlan, parts: PlanParts): Prepared<J> {
  const made = recordOfPlan(plan, parts);
  return { job, plan, record: made, fault: provePlan(plan, made, parts) };
}

/** Writes one plan alone: null, or why it was refused. */
function writeOne<J extends PlanJob>(item: Prepared<J>, stage: PlanStage<J>): PlanRefusal | null {
  if (item.fault !== null) return item.fault;
  const r = stage.write([item]);
  return r.ok ? null : { code: r.code, detail: r.detail, lane: item.record === null ? -1 : laneOf(item.record, r.detail) };
}

/** Writes the plans of a group that hold their proof, in one batch or, where it is refused, each alone; the plans not written, with the reason. */
function writeGroup<J extends PlanJob>(items: readonly Prepared<J>[], stage: PlanStage<J>): Map<Prepared<J>, PlanRefusal> {
  const refused = new Map<Prepared<J>, PlanRefusal>();
  const proved = items.filter((item) => item.fault === null);
  const together = proved.length > 1 && stage.write(proved).ok;
  for (const item of items) {
    const why = item.fault === null && together ? null : writeOne(item, stage);
    if (why !== null) refused.set(item, why);
  }
  return refused;
}

/** The commit rung for one refused plan (the module comment). */
function again<J extends PlanJob>(first: Prepared<J>, why: PlanRefusal, entry: PlanEntry, stage: PlanStage<J>, parts: PlanParts, how: PlanHow): Omit<Planned<J>, 'group'> {
  const { job } = first;
  const barred: (readonly LatticePoint[])[] = [];
  let { plan } = first;
  let refusal = why;
  const refusals = [why];
  while (refusal.lane >= 0 && barred.length < MOST_COMMITS) {
    barred.push(plan.lanes[refusal.lane].chain);
    const item = prepare(job, planDistrict(stage.read(job), stage.input(job), parts, how, entry, barred), parts);
    const next = writeOne(item, stage);
    if (next === null) return { job, plan: item.plan, commit: barred.length, refusals, lost: 0, today: null, refused: null };
    plan = item.plan;
    refusal = next;
    refusals.push(next);
  }
  const r = stage.today(job);
  return { job, plan: null, commit: barred.length, refusals, lost: 0, today: refusal, refused: r.ok ? null : { code: r.code, detail: r.detail } };
}

/** The recorded land of a plan at one of whose corners the map has another number of streets than the plan left there. */
export function reachedLater(plan: DistrictPlan, plat: Plat, key: PlatKey): Stopped[] {
  const { net } = plan.town;
  const reached = new Map<number, boolean>();
  const isReached = (v: number, edges: number): boolean => {
    if (net.out[v].every((h) => net.side[h] >= 0 && net.side[h ^ 1] >= 0)) return false; // inside the district
    let is = reached.get(v);
    if (is === undefined) {
      const at = pointLocate(plat, key, 1, { x: net.x[v], y: net.y[v] } as Parameters<typeof pointLocate>[3]);
      is = at.on === 'vertex' && outgoing(plat, at.vertex).filter((h) => plat.halfEdges.level[h >> 1] <= 1).length !== edges;
      reached.set(v, is);
    }
    return is;
  };
  return plan.stopped.filter((s) => s.corners.some((c) => isReached(c.vertex, net.out[c.vertex].filter((h) => net.pairLevel[h >> 1] <= 1).length)));
}

/** Reads the land a later lane reached again, on a fresh copy of the district; how many pieces were read, had changed, were not found. */
export function settleOnMap(plan: DistrictPlan, plat: Plat, key: PlatKey, read: () => Town, parts: PlanParts, how: PlanHow): { read: number; moved: number; lost: number } {
  const done = { read: 0, moved: 0, lost: 0 };
  const late = reachedLater(plan, plat, key);
  if (late.length === 0) return done;
  const town = read();
  const edgeOf = edgeReader(parts, how.necks);
  for (const s of late) {
    const face = faceWith(town, parts, s.seed, -1);
    done.read += 1;
    const now = face < 0 ? null : edgeOf(town, face);
    const was = now?.ok === true ? record(plan.blockFaces, s, now.value) : 'lost';
    if (was !== 'same') done[was] += 1;
  }
  return done;
}
