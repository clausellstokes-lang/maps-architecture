// The districts of a town planned side by side (§4.6; M0-b-03, hardening round S11). A plan reads what a neighbour's lanes
// left on a street the two share: a portal within the gap, a vertex. So districts that share a vertex of their outlines
// are never planned from the same state:
//   * districts in lineage order, each into the first group that holds no district it shares an outline vertex with;
//   * the groups in order; every district of a group is planned from the one state the arena is in as the group begins, and
//     the plans are written in lineage order;
//   * L_ref and the three work limits are read of every district as the stage begins;
//   * at the end, land recorded at whose corner a later group's lane has ended is read once more on the finished map
//     (`PlanHow.settled`).
// All of it hangs on the town alone: not on the order the districts are handed over in, a worker, a clock or a slot.
import { compareKeys, outgoing, pointLocate, type KernelResult, type LineageHash, type Plat, type PlatKey } from '@plat/kernel';
import { compareLineage, type Id } from '@plat/model';
import { edgeReader } from './edge.js';
import { faceWith, planDistrict, readEntry, record, type DistrictPlan, type PlanHow, type PlanInput, type Stopped } from './ladder.js';
import type { PlanParts } from './parts.js';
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
  /** Writes a plan to the arena and to the stage's records. */
  write(job: J, plan: DistrictPlan): KernelResult<unknown>;
}

/** A district planned and written, or planned and refused by the write. */
export interface Planned<J extends PlanJob> {
  readonly job: J;
  readonly group: number;
  readonly plan: DistrictPlan;
  readonly refused: { readonly code: string; readonly detail: string } | null;
}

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
    const plans = group.map((i) => planDistrict(g === 0 ? atEntry[i] : stage.read(order[i]), stage.input(order[i]), parts, how, entries[i]));
    group.forEach((i, k) => {
      const r = stage.write(order[i], plans[k]);
      planned[i] = { job: order[i], group: g, plan: plans[k], refused: r.ok ? null : { code: r.code, detail: r.detail } };
    });
  });
  if (how.settled) for (const x of planned) if (x.refused === null) settleOnMap(x.plan, stage.plat(), stage.key, () => stage.read(x.job), parts, how);
  return planned;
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

/** Reads the land a later lane reached again, on a fresh copy of the district; how many pieces were read and how many had changed. */
export function settleOnMap(plan: DistrictPlan, plat: Plat, key: PlatKey, read: () => Town, parts: PlanParts, how: PlanHow): { read: number; moved: number } {
  const done = { read: 0, moved: 0 };
  const late = reachedLater(plan, plat, key);
  if (late.length === 0) return done;
  const town = read();
  const edgeOf = edgeReader(parts, how.necks);
  for (const s of late) {
    const face = faceWith(town, parts, s.seed, -1);
    if (face < 0) continue;
    done.read += 1;
    const now = edgeOf(town, face);
    if (now.ok && record(plan.blockFaces, s, now.value)) done.moved += 1;
  }
  return done;
}
