// The between-stage prune and trim (M0-c-05; §4.4 S5c *Between stages*, §4.1's S5 row "S5c L1: growth, then L1: the
// between-stage prune and trim"; readings C-0254 (8)): one L1 callback batch at S5's rank after a stage's growth —
//   * trim: only S5-grown provisional spines that run beyond the stage's boundary (an unwalled stage's streets whose last
//     step left it) are cut back where that step leaves it — or, where another chain stands on the part to go within
//     2 · `attractCm` of that point, on the vertex it stands on — the cut vertex their new dead end; S4 and S5b arterials
//     are never trimmed (only S5c's streets are candidates, and a `through` or `primary` way never is);
//   * prune: a dangling `secondary` street — a dead end that no other way meets but at its origin — shorter than one
//     block width (the regime's minimum block depth) is removed with its junctions, children before parents, until none
//     is left (a parent left dangling by its pruned children is pruned in turn when short); a street of any class goes so
//     when it is shorter than its own corridor is wide;
//   * last, the junctions are read against the arena (`joinStanding`): an arm that does not pass its vertex is given up, an `end`
//     that another way stands on becomes the T of the two, and every two ways on a vertex of a street are named by a junction.
//     Last, for the trim ends a street on the last junction that names it and the prune keeps one that a junction names.
import { compareKeys, LATTICE, ok, outgoing, rowKey, rowsOn, STAGES, type KernelResult, type LatticePoint, type StageId } from '@plat/kernel';
import type { Id, Junction } from '@plat/model';
import { crossParams, lat } from '../enceinte/plane.js';
import { generated } from '../enceinte/water.js';
import { insideRing } from '../siting/geom.js';
import type { StageBoundary } from './boundary.js';
import type { GrowthState } from './mainRoads.js';
import type { XY } from './legality.js';
import { falseCrossings, growthRecord, growthRules, idNumber, joinStanding, streetLine, type GrownStreet, type S5cRecord } from './proposals.js';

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

/** Where a line meets the closed rings, in the order of the line, each place with its segment. */
function meetings(line: readonly XY[], rings: readonly (readonly XY[])[]): { at: XY; seg: number }[] {
  const out: { at: XY; seg: number; t: number }[] = [];
  for (let i = 0; i + 1 < line.length; i += 1) {
    for (const ring of rings) {
      for (let j = 0; j < ring.length; j += 1) {
        const x = crossParams(line[i], line[i + 1], ring[j], ring[j + 1 === ring.length ? 0 : j + 1]);
        if (x !== null) out.push({ at: { x: line[i].x + x.t * (line[i + 1].x - line[i].x), y: line[i].y + x.t * (line[i + 1].y - line[i].y) }, seg: i, t: x.t });
      }
    }
  }
  return out.sort((a, b) => a.seg - b.seg || a.t - b.t);
}

/**
 * Where a street's last step leaves the stage's boundary, on its line in the arena: of the places where that line meets it, the
 * nearest to the one where the last piece of the line asked for does (with none there, to that piece's start, a crossing that
 * the lattice puts over the boundary). S5c judged the line asked for; the insertion moves a line by up to `attractCm` (§3.6),
 * and a corner of the boundary that only the move brings under it is no place to cut the street at. A line whose first point the
 * insertion laid beyond the boundary may leave there, and lie beyond it whole. Null: its last point stands inside, laid back onto
 * what stood there, and nothing of it is to go. The stage's land may be several rings that lie apart: inside is inside one of them.
 */
function exitOf(line: readonly XY[], asked: readonly XY[], rings: readonly (readonly XY[])[]): { at: XY; seg: number } | null {
  const inside = (q: XY): boolean => rings.some((ring) => insideRing(ring, q));
  if (inside(line[line.length - 1])) return null;
  const last = asked.slice(-2);
  const left = meetings(last, rings).at(0)?.at ?? last[0];
  let best: { at: XY; seg: number } | null = inside(line[0]) ? null : { at: line[0], seg: 0 };
  for (const m of meetings(line, rings)) if (best === null || lengthOf([left, m.at]) < lengthOf([left, best.at])) best = m;
  return best;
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
  /** The trim is done with a street: final, a dead end that meets nothing. */
  const settle = (st: GrownStreet): void => {
    st.way.provisional = false;
    st.provisional = false;
    st.ends = 'dead';
    st.meets = null;
  };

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
          // The arena's run, read from the street's origin (its `from` junction's vertex); null: counted, left as it stands.
          const line = streetLine(kernel, key, st.way);
          if (line === null) {
            refuse('E_RUNS');
            continue;
          }
          const { points: pts, halfEdges, vertices } = line;
          const p = kernel.plat(key);
          const first = exitOf(pts, st.points, [boundary.set.outline, ...(boundary.loose ?? [])]);
          // Nothing of it is to go: the insertion laid its last point back inside, onto what stood there.
          if (first === null) {
            settle(st);
            continue;
          }
          const endAt = pts[pts.length - 1];
          // Another chain may stand on the part to be removed: S5c judges a step no further than the boundary, so a
          // provisional end may run across an arterial, or across another provisional end, and no junction names the
          // place. With that part gone the chain's edges leave the cut vertex's one-ring, and one within `minEdge` of the
          // cut refuses the whole batch at its commit (§3.10), or the cut cannot be placed and lands on an end of its
          // segment, metres away (§3.6's fallback). So where a chain stands on the part to go within 2 · `attractCm`
          // (52 cm) of the exit, the street ends on the vertex it stands on. No farther: S5c refuses a step that runs within
          // its clearance of a way at under 30°, over the whole step, the part beyond the boundary included, so a chain met
          // more than minEdge / sin 30° = 50 cm from the cut keeps `minEdge` from it; the rest is lattice rounding. (Of the
          // half-edges at a vertex of the street two are its own, one at its end.) The arena is asked as it stands: where two
          // provisional ends cross and one exit alone lies within the reach of their crossing, the record's order decides
          // whether that street ends on the crossing or, the other's tail gone, at its own exit; both are lawful (N-s8c-2).
          const stands = (i: number): boolean => outgoing(p, vertices[i]).length > (i < pts.length - 1 ? 2 : 1);
          let met = pts.findIndex((q, i) => i > first.seg && lengthOf([first.at, q]) <= 2 * LATTICE.attractCm && stands(i));
          // A crossing that S5c judged before the boundary can be laid a hair beyond it, and beyond that vertex: no junction
          // that names the street goes with the tail (its own end's aside); the street ends on the last.
          for (let i = first.seg + 1; i < pts.length - 1; i += 1) if (rowsOn(p, 'vertex', vertices[i]).some((r) => junctionOf(rowKey(p, r).entity)?.arms.includes(st.way.id) === true)) met = i;
          const exit = met < 0 ? first : { at: pts[met], seg: met - 1 };
          const cut = lat(exit.at);
          // The cut vertex on the way, carrying the new end's junction row.
          const h = halfEdges[exit.seg];
          if (h === undefined) {
            refuse('E_RUNS');
            continue;
          }
          const newEnd = `junction:${String(jN)}`;
          const s = kernel.geom.splitThrough(o, h, cut, { role: 'junction', entity: newEnd, ordinal: 0 });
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
            settle(st);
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
          settle(st);
        }
        // A crossing the cut lands on is one no more: the street stops there.
        for (const j of falseCrossings(kernel, key, rec.junctions)) setJunction({ ...j, kind: 'T' });
      }
      // ---- the prune ------------------------------------------------------------------------------------------------
      const gone = new Set<Id>();
      let changed = true;
      while (changed) {
        changed = false;
        for (let i = rec.streets.length - 1; i >= 0; i -= 1) {
          const st: GrownStreet = rec.streets[i];
          if (gone.has(st.way.id)) continue;
          // Secondaries alone are pruned for the block width, a street of any class where its own corridor is wider than it is
          // long (a width given by a profile counts as 0); one cut on its own origin has no chain left, and it goes whatever its
          // class (a lane kept there would be a way without a line).
          const len = lengthOf(st.points);
          const width = typeof st.way.width === 'number' ? st.way.width : 0;
          if (len > 0 && !(len < width) && !(st.way.class === 'secondary' && len < rules.blockDepthCm)) continue;
          if (st.ends === 'T' || st.ends === 'snap' || st.ends === null) continue;
          const from = st.way.from.kind === 'junction' ? st.way.from.id : '';
          const to = st.way.to.kind === 'junction' ? st.way.to.id : '';
          // Dangling: no other way meets it but at its origin. What met a street that has no chain left did so on its origin.
          const meets = [...state.junctions, ...rec.junctions].filter((j) => j.id !== from && j.id !== to && j.arms.includes(st.way.id));
          if (meets.length > 0 && len > 0) continue;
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
          // There it meets the way that the street left.
          for (const j of meets) setJunction({ ...j, arms: j.arms.map((a) => (a === st.way.id ? st.parent : a)).sort(compareKeys) });
          for (const x of rec.streets) if (x.meets === st.way.id) x.meets = st.parent;
          gone.add(st.way.id);
          out.pruned.push({ way: st.way.id, lengthCm: len });
          changed = true;
        }
      }
      if (gone.size > 0) {
        for (let i = rec.streets.length - 1; i >= 0; i -= 1) if (gone.has(rec.streets[i].way.id)) rec.streets.splice(i, 1);
        for (let i = state.ways.length - 1; i >= 0; i -= 1) if (gone.has(state.ways[i].id)) state.ways.splice(i, 1);
      }
      // The junctions of the streets left, read against the arena.
      joinStanding(kernel, key, rec, {
        all: () => [...state.junctions, ...rec.junctions],
        set: setJunction,
        drop: (j) => {
          kernel.geom.removeEdges(o, { role: 'junction', entity: j.id, ordinal: 0 });
          dropJunction(j.id);
        },
        add: (h, at, arms, kind) => {
          const id = `junction:${String(jN)}`;
          const vertex = { role: 'junction', entity: id, ordinal: 0 } as const;
          const s = kernel.geom.splitThrough(o, h, at, vertex);
          if (!s.ok) {
            refuse(s.code);
            return null;
          }
          jN += 1;
          const j: Junction = { id, vertex, arms, kind, lifecycle: generated(0) };
          rec.junctions.push(j);
          if (rec.streets.some((st) => arms.includes(st.way.id) && state.ways.includes(st.way))) state.junctions.push(j);
          return j;
        },
      });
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
