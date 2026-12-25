// A plan proved before it is written (§4.6 step 8; §5.2 F-CUT; M0-b-03, hardening round S12). The proof is the kernel's
// (`proveSubdivision`, on the record the writer loads); beside it stand the layout's own two tests:
//   * EVERY FACE ANSWERED FOR: the ladder wrote down each face of the copy as it ended (`DistrictPlan.ended`), once unless a
//     further part was cut; each entry names a block the plan has, or none.
//   * THE LANE A REFUSAL BELONGS TO, where it can be named, so that the plan can be made again without it (groups.ts). The
//     kernel names no lane; it names points. So the lane is read off the refusal's text, against the record as it was
//     handed over: a proof's refusal names an edge, and the edge's row set is the lane, for `recordOf` gives one set a cut in the
//     order of the cuts, which is the lanes'. For a piece of a standing edge, which has no set, and for a refusal of the
//     batch's commit (`clearance: …`, no tag), it is the lane that ends on one of the points named, the first point first.
import type { DistrictPlan } from './ladder.js';
import type { PlanParts, SubdivisionRecord } from './parts.js';

/** Why a plan was refused, by the proof or by the arena: `lane` is the lane it belongs to among the plan's, −1 where none can be named. */
export interface PlanRefusal {
  readonly code: string;
  readonly detail: string;
  readonly lane: number;
}

/**
 * The record of a plan's lanes for the one write: at each end of a lane the junction's row where the lane made the junction,
 * and the portal's where the end has one. Null for a plan without a lane, which writes nothing.
 */
export function recordOfPlan(plan: DistrictPlan, parts: Pick<PlanParts, 'recordOf'>): SubdivisionRecord | null {
  if (plan.lanes.length === 0) return null;
  const rows = plan.lanes.flatMap((lane) =>
    lane.on.ends.flatMap((end, e) => {
      const portal = lane.portals[e];
      return [
        ...(end.fresh ? [{ v: end.vertex, row: { role: 'junction' as const, entity: lane.junctions[e] } }] : []),
        ...(portal === null ? [] : [{ v: end.vertex, row: { role: 'portal' as const, entity: portal } }]),
      ];
    }),
  );
  return parts.recordOf(plan.town.net, rows);
}

/** A face the plan does not answer for, as a text; null where every face is answered for (the module comment). */
export function faceUnanswered(plan: Pick<DistrictPlan, 'ended' | 'blockFaces' | 'counts'> & { readonly town: { readonly net: { readonly faces: { readonly length: number } } } }): string | null {
  const faces = plan.town.net.faces.length;
  const times = new Array<number>(faces).fill(0);
  for (const { face, block } of plan.ended) {
    if (!(face >= 0 && face < faces)) return `the face ${String(face)} ended and is none of the ${String(faces)} of the plan`;
    if (block < -1 || block >= plan.blockFaces.length) return `the face ${String(face)} is the block ${String(block)}, which the plan does not have`;
    times[face] += 1;
  }
  const none = times.indexOf(0);
  if (none >= 0) return `the face ${String(none)} is no block and is not said to have no land of its own`;
  const twice = plan.counts.further.cut === 0 ? times.findIndex((n) => n > 1) : -1;
  return twice >= 0 ? `the face ${String(twice)} ended twice, and no further part was cut` : null;
}

/** Proves a plan and the record made of it (the module comment); null where both hold. */
export function provePlan(plan: DistrictPlan, record: SubdivisionRecord | null, parts: Pick<PlanParts, 'proveSubdivision'>): PlanRefusal | null {
  const face = faceUnanswered(plan);
  if (face !== null) return { code: 'E_INVARIANT', detail: `plan faces: ${face}`, lane: -1 };
  if (record === null) return null;
  const r = parts.proveSubdivision(record);
  return r.ok ? null : { code: r.code, detail: r.detail, lane: laneOf(record, r.detail) };
}

const POINT = /\((-?\d+), (-?\d+)\)/g;
const EDGE = / at the edge \((-?\d+, -?\d+)\)–\((-?\d+, -?\d+)\)$/;

/** The lane a refusal of a record belongs to, by its place in the record's lines; −1 where none can be named (the module comment). */
export function laneOf(record: SubdivisionRecord, detail: string): number {
  const { x, y, origin, rows } = record;
  const at = (v: number): string => `${String(x[v])}, ${String(y[v])}`;
  const edge = detail.startsWith('subdivision ') ? EDGE.exec(detail) : null;
  // How many edges of its own a lane has at a vertex: one at its two ends, two between them.
  const degree = new Map<string, number>();
  for (let e = 0; e < rows.length; e += 1) {
    if (rows[e] < 0) continue;
    const [a, b] = [at(origin[2 * e]), at(origin[2 * e + 1])];
    if (edge !== null && ((a === edge[1] && b === edge[2]) || (a === edge[2] && b === edge[1]))) return rows[e];
    for (const q of [a, b]) degree.set(`${String(rows[e])} ${q}`, (degree.get(`${String(rows[e])} ${q}`) ?? 0) + 1);
  }
  // Of several lanes that end on one point the last laid: the others stood when it came.
  const ends = (q: string): number => {
    for (let lane = record.rowSets.length - 1; lane >= 0; lane -= 1) if (degree.get(`${String(lane)} ${q}`) === 1) return lane;
    return -1;
  };
  for (const [, px, py] of detail.matchAll(POINT)) {
    const lane = ends(`${px}, ${py}`);
    if (lane >= 0) return lane;
  }
  return -1;
}
