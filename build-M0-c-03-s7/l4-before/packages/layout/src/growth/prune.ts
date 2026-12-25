// The between-stage prune and trim (M0-c-05; §4.4 S5c *Between stages*, §4.1's S5 row "S5c L1: growth, then L1: the
// between-stage prune and trim"; readings C-0254 (8)): one L1 callback batch at S5's rank after a stage's growth —
//   * trim: only S5-grown provisional spines that run beyond the stage's boundary (an unwalled stage's streets whose last
//     step left it) are cut back where they first leave it — or, where another chain stands on the part to go within
//     2 · `attractCm` of that point, on the vertex it stands on — the cut vertex their new dead end; S4 and S5b arterials
//     are never trimmed (only S5c's streets are candidates, and a `through` or `primary` way never is);
//   * prune: a dangling `secondary` street — a dead end that no other way meets but at its origin — shorter than one
//     block width (the regime's minimum block depth) is removed with its junctions, children before parents, until none
//     is left (a parent left dangling by its pruned children is pruned in turn when short).
import { compareKeys, LATTICE, ok, outgoing, STAGES, type HalfEdgeId, type KernelResult, type LatticePoint, type StageId, type VertexId } from '@plat/kernel';
import type { Id, Junction } from '@plat/model';
import { crossParams, lat } from '../enceinte/plane.js';
import { generated } from '../enceinte/water.js';
import { wayLines, type StageBoundary } from './boundary.js';
import type { GrowthState } from './mainRoads.js';
import type { XY } from './legality.js';
import { growthRecord, growthRules, idNumber, type GrownStreet, type S5cRecord } from './proposals.js';

/** A growth stage as the prune, the trim and S5d read it: the growth state, the stage and its S5c record. */
export interface StageRef {
  readonly state: GrowthState;
  readonly k: number;
  /** The stage's S5c record (default the one the state holds). */
  readonly record?: S5cRecord;
}

/** What the prune and trim did. */
export interface PruneRecord {
  readonly k: number;
  readonly trimmed: { readonly way: Id; readonly cutAt: LatticePoint; readonly removedCm: number }[];
  readonly pruned: { readonly way: Id; readonly lengthCm: number }[];
  /** The block width the prune read (cm). */
  readonly blockWidthCm: number;
  /** Kernel refusals by code (each leaves its street as it stood). */
  readonly refused: Record<string, number>;
}

/** The options of `pruneAndTrim`. */
export interface PruneOptions {
  /** The boundary the trim cuts at (default the stage's record's). */
  readonly boundary?: StageBoundary;
}

function lengthOf(pts: readonly XY[]): number {
  let s = 0;
  for (let i = 1; i < pts.length; i += 1) s += Math.sqrt((pts[i].x - pts[i - 1].x) * (pts[i].x - pts[i - 1].x) + (pts[i].y - pts[i - 1].y) * (pts[i].y - pts[i - 1].y));
  return s;
}

/** The first point where a line leaves the closed ring (its first crossing along the line), with its segment. */
function firstExit(line: readonly XY[], ring: readonly XY[]): { at: XY; seg: number } | null {
  for (let i = 0; i + 1 < line.length; i += 1) {
    let best: { t: number; at: XY } | null = null;
    for (let j = 0; j < ring.length; j += 1) {
      const x = crossParams(line[i], line[i + 1], ring[j], ring[j + 1 === ring.length ? 0 : j + 1]);
      if (x === null || (best !== null && x.t >= best.t)) continue;
      best = { t: x.t, at: { x: line[i].x + x.t * (line[i + 1].x - line[i].x), y: line[i].y + x.t * (line[i + 1].y - line[i].y) } };
    }
    if (best !== null) return { at: best.at, seg: i };
  }
  return null;
}

/**
 * `pruneAndTrim(stage)` (§4.4 *Between stages*; see the module comment): the trim of the stage's provisional streets at
 * its boundary, then the prune of its short dangling secondaries, in one L1 callback batch. The records — the S5c
 * record's streets and junctions, the state's ways and junctions — follow what the batch committed.
 */
export function pruneAndTrim(stage: StageRef, opts: PruneOptions = {}): KernelResult<PruneRecord> {
  const { state, k } = stage;
  const rec = stage.record ?? growthRecord(state, k);
  const gs = state.stages[k - 1];
  if (gs === undefined || gs.k !== k) throw new RangeError(`pruneAndTrim: stage ${String(k)} has no S5a / S5b record`);
  const site = state.slice.site;
  const rules = growthRules(site.tables, gs.regime, site.rung);
  const out: PruneRecord = { k, trimmed: [], pruned: [], blockWidthCm: rules.blockDepthCm, refused: {} };
  if (rec === undefined || rec.streets.length === 0) return ok(out);
  const kernel = state.kernel;
  const key = state.key;
  const boundary = opts.boundary ?? gs.boundary;
  let jN = 0;
  for (const j of state.junctions) jN = Math.max(jN, idNumber(j.id, 'junction:') + 1);
  for (const j of rec.junctions) jN = Math.max(jN, idNumber(j.id, 'junction:') + 1);
  const refuse = (code: string): void => {
    out.refused[code] = (out.refused[code] ?? 0) + 1;
  };
  const dropJunction = (id: Id): void => {
    const a = rec.junctions.findIndex((j) => j.id === id);
    if (a >= 0) rec.junctions.splice(a, 1);
    const b = state.junctions.findIndex((j) => j.id === id);
    if (b >= 0) state.junctions.splice(b, 1);
  };
  const setJunction = (j: Junction): void => {
    const a = rec.junctions.findIndex((x) => x.id === j.id);
    if (a >= 0) rec.junctions[a] = j;
    const b = state.junctions.findIndex((x) => x.id === j.id);
    if (b >= 0) state.junctions[b] = j;
  };
  const junctionOf = (id: Id): Junction | undefined => state.junctions.find((j) => j.id === id) ?? rec.junctions.find((j) => j.id === id);

  // The records as they stand: a batch refused at its commit writes nothing, and they are put back (fail safe).
  const saved = {
    streets: rec.streets.slice(),
    junctions: rec.junctions.slice(),
    ways: state.ways.slice(),
    stateJunctions: state.junctions.slice(),
    each: rec.streets.map((st) => ({ st, points: st.points.slice(), way: { ...st.way }, ends: st.ends, meets: st.meets, provisional: st.provisional })),
  };
  const r = kernel.tx(
    {
      key,
      level: 1,
      ops: [],
      expect: [],
      onFail: 'reject',
      batch: { kind: 'stage', stage: STAGES.S5 as StageId },
      stage: STAGES.S5 as StageId,
      rederivesFrom: STAGES.S5 as StageId,
      workLimit: 10_000_000,
    },
    (o) => {
      // ---- the trim -------------------------------------------------------------------------------------------------
      if (boundary !== null && !gs.walled) {
        for (const st of rec.streets) {
          if (!st.provisional || st.way.class === 'through' || st.way.class === 'primary') continue;
          const line = wayLines(kernel, [st.way.id], key)[0];
          if (line.runs.length !== 1) {
            refuse('E_RUNS');
            continue;
          }
          // The arena's run, read from the street's origin (a chain's run order is the arena's, not the insert's): the end
          // that stands on the vertex of its `from` junction. The street's first step laid that junction's row on its first
          // point, and the row goes where the insertion carries the point — onto a standing vertex, or onto the lattice point
          // beside it on an oblique way (§3.6) — while the record keeps the point asked for, which need be no vertex at all.
          const run = line.runs[0];
          const p = kernel.plat(key);
          const row = st.way.from.kind === 'junction' ? junctionOf(st.way.from.id) : undefined;
          const at = row === undefined ? null : kernel.resolve(row.vertex, key);
          const origin = at !== null && at.view === 'vertices' && at.vertices.length === 1 ? at.vertices[0] : -1;
          const pts: XY[] = run.points.slice();
          const halfEdges = run.halfEdges.slice();
          const vertices = [...halfEdges, halfEdges[halfEdges.length - 1] ^ 1].map((g) => p.halfEdges.origin[g]);
          if (vertices[0] !== origin) for (const list of [pts, halfEdges, vertices]) list.reverse();
          if (vertices[0] !== origin) {
            refuse('E_RUNS');
            continue;
          }
          const first = firstExit(pts, boundary.set.outline);
          if (first === null) continue;
          const endAt = pts[pts.length - 1];
          // Another chain may stand on the part to be removed: S5c judges a step no further than the boundary, so a
          // provisional end may run across an arterial, or across another provisional end, and no junction names the
          // place. With that part gone the chain's edges leave the cut vertex's one-ring, and one within `minEdge` of the
          // cut refuses the whole batch at its commit (§3.10), or the cut cannot be placed and lands on an end of its
          // segment, metres away (§3.6's fallback). So where a chain stands on the part to go within 2 · `attractCm`
          // (52 cm) of the exit, the street ends on the vertex it stands on. No farther: S5c refuses a step that runs within
          // its clearance of a way at under 30°, over the whole step, the part beyond the boundary included, so a chain met
          // more than minEdge / sin 30° = 50 cm from the cut keeps `minEdge` from it; the rest is lattice rounding. (Of the
          // half-edges at a vertex of the street two are its own, one at its end.)
          const stands = (i: number): boolean => outgoing(p, vertices[i] as VertexId).length > (i < pts.length - 1 ? 2 : 1);
          const met = pts.findIndex((q, i) => i > first.seg && lengthOf([first.at, q]) <= 2 * LATTICE.attractCm && stands(i));
          const exit = met < 0 ? first : { at: pts[met], seg: met - 1 };
          const cut = lat(exit.at);
          // The cut vertex on the way, carrying the new end's junction row.
          const h = halfEdges[exit.seg];
          if (h === undefined) {
            refuse('E_RUNS');
            continue;
          }
          const newEnd = `junction:${String(jN)}`;
          const s = kernel.geom.splitThrough(o, h as HalfEdgeId, cut, { role: 'junction', entity: newEnd, ordinal: 0 });
          if (!s.ok) {
            refuse(s.code);
            continue;
          }
          const cv = s.value;
          const cutAt = { x: p.vertices.x[cv], y: p.vertices.y[cv] } as LatticePoint;
          // Nothing to trim (round S4, N-s3c-5): the cut vertex IS the street's end. The exit lies on its last segment
          // within `attractCm` of its end, so §3.6's placement (step 2) lands the cut on the end vertex itself: its last
          // step stopped on the boundary, and nothing of it lies beyond. The new row comes back off the end (as a refusal
          // took it back), no stretch is removed and no refusal counted, and the street is made final as a trimmed street
          // is — not provisional, a dead end meeting nothing — its end keeping the `end` row it holds there (the row a
          // trim gives its cut: kind `end`, the street its one arm).
          const endRow = st.way.to.kind === 'junction' ? junctionOf(st.way.to.id) : undefined;
          if (cutAt.x === endAt.x && cutAt.y === endAt.y && exit.seg === pts.length - 2 && endRow?.kind === 'end' && endRow.arms.length === 1 && endRow.arms[0] === st.way.id) {
            kernel.geom.removeEdges(o, { role: 'junction', entity: newEnd, ordinal: 0 });
            st.way.provisional = false;
            st.provisional = false;
            st.ends = 'dead';
            st.meets = null;
            continue;
          }
          const removed = kernel.geom.removeEdges(o, { chain: { role: 'way', entity: st.way.id }, from: cutAt, to: endAt as LatticePoint });
          if (!removed.ok) {
            refuse(removed.code);
            kernel.geom.removeEdges(o, { role: 'junction', entity: newEnd, ordinal: 0 });
            continue;
          }
          jN += 1;
          // The old end's row and record go; the street ends at the cut and its record is final (a dead end, not
          // provisional).
          const old = st.way.to.kind === 'junction' ? st.way.to.id : null;
          if (old !== null && old !== '' && junctionOf(old)?.kind === 'end') {
            kernel.geom.removeEdges(o, { role: 'junction', entity: old, ordinal: 0 });
            dropJunction(old);
          }
          const j: Junction = { id: newEnd, vertex: { role: 'junction', entity: newEnd, ordinal: 0 }, arms: [st.way.id], kind: 'end', lifecycle: generated(0) };
          rec.junctions.push(j);
          if (state.ways.includes(st.way)) state.junctions.push(j);
          // The arena's chain from the origin to the cut, each vertex once (the cut may stand on the street's own vertex
          // before the exit).
          const kept = pts.slice(0, exit.seg + 1).map((q) => q as LatticePoint);
          if (kept[exit.seg].x !== cutAt.x || kept[exit.seg].y !== cutAt.y) kept.push(cutAt);
          out.trimmed.push({ way: st.way.id, cutAt, removedCm: lengthOf(pts) - lengthOf(kept) });
          st.points.splice(0, st.points.length, ...kept);
          st.way.to = { kind: 'junction', id: newEnd };
          st.way.provisional = false;
          st.provisional = false;
          st.ends = 'dead';
          st.meets = null;
        }
      }
      // ---- the prune ------------------------------------------------------------------------------------------------
      const gone = new Set<Id>();
      let changed = true;
      while (changed) {
        changed = false;
        for (let i = rec.streets.length - 1; i >= 0; i -= 1) {
          const st: GrownStreet = rec.streets[i];
          if (gone.has(st.way.id)) continue;
          // Secondaries alone are pruned for their length; a street cut on its own origin has no chain left, and it goes
          // whatever its class (a lane kept there would be a way without a line).
          const len = lengthOf(st.points);
          if (st.way.class !== 'secondary' && len > 0) continue;
          if (st.ends === 'T' || st.ends === 'snap' || st.ends === null) continue;
          const from = st.way.from.kind === 'junction' ? st.way.from.id : '';
          const to = st.way.to.kind === 'junction' ? st.way.to.id : '';
          // Dangling: no other way meets it but at its origin.
          const meets = [...state.junctions, ...rec.junctions].some((j) => j.id !== from && j.id !== to && j.arms.includes(st.way.id));
          if (meets) continue;
          if (!(len < rules.blockDepthCm)) continue;
          const removed = kernel.geom.removeEdges(o, { role: 'way', entity: st.way.id });
          if (!removed.ok) {
            refuse(removed.code);
            continue;
          }
          if (to !== '' && junctionOf(to)?.kind === 'end') {
            kernel.geom.removeEdges(o, { role: 'junction', entity: to, ordinal: 0 });
            dropJunction(to);
          }
          const oj = junctionOf(from);
          if (oj !== undefined) {
            const arms = oj.arms.filter((a) => a !== st.way.id);
            if (arms.length <= 1) {
              kernel.geom.removeEdges(o, { role: 'junction', entity: from, ordinal: 0 });
              dropJunction(from);
            } else setJunction({ ...oj, arms: arms.sort(compareKeys), kind: arms.length >= 4 ? 'X' : oj.kind });
          }
          gone.add(st.way.id);
          out.pruned.push({ way: st.way.id, lengthCm: len });
          changed = true;
        }
      }
      if (gone.size > 0) {
        for (let i = rec.streets.length - 1; i >= 0; i -= 1) if (gone.has(rec.streets[i].way.id)) rec.streets.splice(i, 1);
        for (let i = state.ways.length - 1; i >= 0; i -= 1) if (gone.has(state.ways[i].id)) state.ways.splice(i, 1);
      }
      return ok(null);
    },
  );
  if (!r.ok) {
    rec.streets.splice(0, rec.streets.length, ...saved.streets);
    rec.junctions.splice(0, rec.junctions.length, ...saved.junctions);
    state.ways.splice(0, state.ways.length, ...saved.ways);
    state.junctions.splice(0, state.junctions.length, ...saved.stateJunctions);
    for (const e of saved.each) {
      e.st.points.splice(0, e.st.points.length, ...e.points);
      Object.assign(e.st.way, e.way);
      e.st.ends = e.ends;
      e.st.meets = e.meets;
      e.st.provisional = e.provisional;
    }
    return ok({ k, trimmed: [], pruned: [], blockWidthCm: out.blockWidthCm, refused: { [`batch:${r.code}`]: 1 } });
  }
  return ok(out, r.warnings);
}
