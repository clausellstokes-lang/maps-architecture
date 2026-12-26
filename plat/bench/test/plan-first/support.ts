// The copy of a district (layout/src/infill/plan/town.ts) held to the arena on whole derivations (M0-b-03, hardening
// round S10). `watchTown` derives a town and stands between S8 and the façade, in the form of runs.ts `watchedKernel`:
// as a district's batch comes, the district is read from the arena as it stands and every reading of the copy is compared
// with the arena's (`agree`); the batch then runs as it is; and once it has committed, its cuts are made on the copy in
// their order, each compared, and the copy with its lanes is held to the arena that has them (`replay`).
//
// THE ORACLES are the kernel's and portals.ts's own functions on the arena: `chainRuns` for a line, `readFace` for the
// state of its ends and its half-width, `spinePortals` for the portals of a run and whether it bounds, `portalSeamAt` for
// the seam of a lane end, the arena's rows for junctions. The widths and seams of a turn are the stage's input and what each
// earlier batch's `PartitionResult` returned.
import { compareKeys, faceRings, faceWalk, outgoing, resolve, rowKey, rowsOn, STAGES, type FaceId, type Id, type Kernel, type LatticePoint, type Plat } from '@plat/kernel';
import { chainRuns, cutCells, portalGap, portalSeamAt, spinePortals, spineWidthsOf, vertexAt, wayWidthCm, type GrowthState, type PartitionResult, type PipelineContext, type PipelineStage } from '@plat/layout';
import type { Portal, Seam, Way } from '@plat/model';
import { exactRegionOfRecord } from '../../../packages/kernel/src/arr/exactPlain.js';
import { readFace } from '../../../packages/kernel/src/arr/kerb.js';
import { closeNecks } from '../../../packages/kernel/src/arr/necks.js';
import { loadSubdivision, proveSubdivision } from '../../../packages/kernel/src/faces/loadSubdivision.js';
import * as net from '../../../packages/kernel/src/faces/net.js';
import { ACROSS_TIP, judge, OFF_RINGS, OUTSIDE_JOIN, SHORT_END } from '../../../packages/kernel/src/faces/netLand.js';
import type { PlanParts } from '../../../packages/layout/src/infill/plan/parts.js';
import { cutLane, lineEnds, linesAt, readDistrict, runPortals, seamAt, undoLane, type Town, type TownLane } from '../../../packages/layout/src/infill/plan/town.js';
import { derive, GROUND, type RunKind } from '../../src/fusion/runs.js';
import { TEST_SIZE } from '../fusion/support.js';
import { ringsText, seen, type CutSeen, type EndSeen } from './spy.js';

export const PARTS: PlanParts = { ...net, judge, proveSubdivision, loadSubdivision, exactRegionOfRecord, closeNecks };
/**
 * The rare cuts the net refuses and the map makes (M0-a-07 S3; queue row Q284), by their details. Since M0-a-07 S4 two are left,
 * OFF_RINGS and ACROSS_TIP; none of the four may be met on a town of the pins (towns.ts), and one that is met is told by its name.
 */
const NAMED: ReadonlyMap<string, string> = new Map([[OFF_RINGS, 'OFF_RINGS'], [ACROSS_TIP, 'ACROSS_TIP'], [SHORT_END, 'SHORT_END'], [OUTSIDE_JOIN, 'OUTSIDE_JOIN']]);
const CELLS = cutCells();
/** The gap's reach at a portal, against a lane of the usual top width: any one width holds the two readings equal. */
const REACH = (w: number): number => portalGap(CELLS, w, 400);

const point = (q: LatticePoint): string => `${String(q.x)},${String(q.y)}`;
const vertexPoint = (p: Plat, v: number): LatticePoint => ({ x: p.vertices.x[v], y: p.vertices.y[v] }) as LatticePoint;

/** What was compared, over the districts of a town: a count of each. */
export type Tally = Record<
  'districts' | 'replayed' | 'faces' | 'lines' | 'farLines' | 'ends' | 'junctionEnds' | 'levelZeroEnds' | 'levelZeroWays' | 'seams' | 'twoSeamLines' | 'portals' | 'runs' | 'runPortals' | 'bounding' | 'seamAt' | 'seamByFarSide' | 'junctionRows'
  | 'cuts' | 'refusedBoth' | 'takenOut' | 'lanes' | 'slits' | 'lanePortals' | 'crossroads' | 'sequences' | 'sequenceCuts' | 'sequenceArms',
  number
>;
export interface Outcome {
  readonly tally: Tally;
  /** Every difference; a test asks for none. */
  readonly wrong: string[];
  /** The cuts at which a district's replay stopped: their named kind (Q284), or `slip` (Q283), and the district. */
  readonly stopped: string[];
}
export function newOutcome(): Outcome {
  const names = ['districts', 'replayed', 'faces', 'lines', 'farLines', 'ends', 'junctionEnds', 'levelZeroEnds', 'levelZeroWays', 'seams', 'twoSeamLines', 'portals', 'runs', 'runPortals', 'bounding', 'seamAt', 'seamByFarSide', 'junctionRows',
    'cuts', 'refusedBoth', 'takenOut', 'lanes', 'slits', 'lanePortals', 'crossroads', 'sequences', 'sequenceCuts', 'sequenceArms'] as const;
  return { tally: Object.fromEntries(names.map((n) => [n, 0])) as Tally, wrong: [], stopped: [] };
}

/** Everything a copy holds but what its cuts keep for their undo, as a text: two texts equal, two copies equal. */
export function print(town: Town): string {
  return JSON.stringify(town, (k, v: unknown) => (k === 'undo' ? undefined : v instanceof Map ? [...v] : v));
}

// ---- the copy against the arena ---------------------------------------------------------------------------------------------------

/** What S8 knows as it reads the arena: the seams as they stand, the widths, and the portals its own batch made with their spines. */
interface Now {
  readonly plat: Plat;
  readonly district: Id;
  readonly widths: ReadonlyMap<Id, number>;
  readonly seams: readonly Seam[];
  readonly extra: readonly { readonly portal: Portal; readonly at: LatticePoint; readonly spine: Id }[];
}

/** Holds every reading of a copy to the arena's; the differences go to `out`. */
function agree(town: Town, now: Now, out: Outcome, where: string): void {
  const { plat: p, widths, seams } = now;
  const { tally } = out;
  const same = (what: string, copy: unknown, arena: unknown): void => {
    const [a, b] = [JSON.stringify(copy), JSON.stringify(arena)];
    if (a !== b) out.wrong.push(`${where}: ${what}: the copy ${a}, the arena ${b}`.slice(0, 600));
  };
  const R = p.roles;
  const O = p.halfEdges.origin;
  const r = resolve(p, { owner: now.district, level: 1 }, GROUND);
  const faces: FaceId[] = r.view === 'faces' ? r.faces : [];
  same('rings', town.net.faces.map((_, f) => ringsText(PARTS.ringsOfNet(town.net, f).map((ring) => ring.map((h) => PARTS.pointAt(town.net, town.net.origin[h]))))).sort(), faces.map((f) => ringsText(faceRings(p, 1, f))).sort());
  tally.faces += faces.length;

  // Which ways are lines: read here from the rows, edge by edge.
  const ring = new Map<string, number>();
  for (const f of faces) for (const h of faceWalk(p, 1, f).flat()) ring.set(point(vertexPoint(p, O[h])), O[h]);
  const ways = new Set<Id>();
  const levelZero = new Set<Id>();
  /** The vertices of the rings on a line of level 0: a shore, the frame. */
  const onLevelZero = new Set<string>();
  for (const [at, v] of ring) {
    for (const h of outgoing(p, v)) {
      for (const row of rowsOn(p, 'edge', h)) {
        const k = rowKey(p, row);
        if (R.level[row] === 0) onLevelZero.add(at);
        if (k.role !== 'way' || R.level[row] > 1 || R.ordinal[row] !== 0) continue;
        if (R.level[row] === 0) {
          if (!widths.has(k.entity)) continue;
          levelZero.add(k.entity);
        }
        ways.add(k.entity);
      }
    }
  }
  same('the lines that bound or touch', town.lines.filter((l) => l.touches).map((l) => l.id).sort(compareKeys), [...ways].sort(compareKeys));
  tally.lines += ways.size;
  tally.farLines += town.lines.length - ways.size;
  tally.levelZeroWays += levelZero.size;

  // Each line whole, its ends and its half-width as the kernel buffers it.
  for (const l of town.lines) {
    same(`the line ${l.id}`, l.runs.map((x) => x.points.map(point)), chainRuns(p, GROUND, { role: 'way', entity: l.id }).map((run) => run.map(point)));
    same(`the half-width of ${l.id}`, l.halfWidthCm, (widths.get(l.id) ?? 0) / 2);
    for (const x of l.runs) for (const q of x.points) if (q.vertex >= 0 !== ring.has(point(q))) out.wrong.push(`${where}: ${l.id} at ${point(q)}: vertex ${String(q.vertex)}`);
  }
  const read = new Set<string>();
  const cache = new Map();
  for (const f of faces) {
    const face = readFace(p, f, spineWidthsOf(widths), cache);
    for (const spine of [...face.spines.values(), ...face.through]) {
      if (read.has(spine.key)) continue;
      read.add(spine.key);
      const li = town.lineOf.get(spine.chain.entity);
      if (li === undefined || spine.chain.role !== 'way') {
        out.wrong.push(`${where}: the kernel's spine ${spine.key} is no line of the copy`);
        continue;
      }
      same(`the ends of ${spine.key}`, town.lines[li].runs.map((_, i) => lineEnds(town, li, i)), spine.lines.map((x) => x.junction));
      same(`the kernel's half-width of ${spine.key}`, spine.lines.flatMap((x) => x.hw).every((w) => w === town.lines[li].halfWidthCm), true);
      tally.levelZeroEnds += town.lines[li].runs.filter((x) => !x.closed).flatMap((x) => [x.points[0], x.points[x.points.length - 1]]).filter((q) => onLevelZero.has(point(q))).length;
      tally.ends += 2 * spine.lines.filter((x) => !x.closed).length;
      tally.junctionEnds += spine.lines.flatMap((x) => x.junction).filter((x) => x).length;
    }
  }
  same('the lines the kernel buffers', town.lines.filter((l) => l.touches && l.halfWidthCm > 0).map((l) => `way:${l.id}`).sort(), [...read].sort());

  // The seams, their portals; what each run of a line carries and whether it bounds.
  const seamsHeld = seams.filter((s) => s.edges.some((e) => e.chain.role === 'way' && town.lineOf.has(e.chain.entity)));
  const placed = (s: Seam): string[] => s.portals.map((q) => {
    const at = resolve(p, q.at, GROUND);
    return at.view === 'vertices' && at.vertices.length === 1 ? `${point(vertexPoint(p, at.vertices[0]))} ${String(q.widthCm)}` : 'nowhere';
  }).filter((x) => x !== 'nowhere');
  same('the seams', town.seams.map((s) => [s.id, s.sides, s.lines.map((l) => town.lines[l].id), s.portals.map((q) => `${point(q.at)} ${String(q.widthCm)}`)]),
    seamsHeld.map((s) => [s.id, s.sides, [...new Set(s.edges.flatMap((e) => (e.chain.role === 'way' && town.lineOf.has(e.chain.entity) ? [e.chain.entity] : [])))].sort((a, b) => (town.lineOf.get(a) as number) - (town.lineOf.get(b) as number)), placed(s)]));
  tally.seams += seamsHeld.length;
  tally.portals += seamsHeld.reduce((n, s) => n + placed(s).length, 0);
  town.lines.forEach((l, li) => {
    if (!l.touches) return;
    if (l.seams.length > 1) tally.twoSeamLines += 1;
    l.runs.forEach((run, i) => {
      const a = runPortals(town, li, i, REACH);
      const b = spinePortals(p, GROUND, seams, l.id, run.points, now.extra, REACH);
      const text = (x: typeof b): unknown => [x.bounding, x.portals.map((q) => `${point(q.at as LatticePoint)} ${String(q.laneWidthCm)} past ${String((q as { pastCm?: number }).pastCm)}`)];
      same(`the portals of ${l.id}`, text(a), text(b));
      tally.runs += 1;
      tally.runPortals += b.portals.length;
      if (b.bounding) tally.bounding += 1;
    });
  });

  // The seam of a lane end at each vertex of the rings, planned on each line there and on none; the junction rows.
  for (const [at, v] of ring) {
    const n = town.lines.flatMap((l) => l.runs.flatMap((x) => x.points)).find((q) => point(q) === at)?.vertex;
    if (n === undefined) continue; // on no line: a shore's or the frame's
    const here = linesAt(town, n);
    if (seams.length > 0) {
      for (const spine of [-1, ...here]) {
        const a = seamAt(town, n, spine, -1);
        const b = portalSeamAt(p, seams, now.district, '', spine < 0 ? null : town.lines[spine].id, v);
        same(`the seam at ${at}`, a === null ? null : [town.seams[a.seam].id, town.lines[a.line].id], b === null ? null : [b.seam.id, b.way]);
        tally.seamAt += 1;
        if (b !== null && seams.filter((s) => s.sides.includes(now.district) && s.edges.some((e) => e.chain.role === 'way' && e.chain.entity === b.way)).findIndex((s) => s.id === b.seam.id) > 0) tally.seamByFarSide += 1;
      }
    }
  }
  const rows = new Map<string, Id>();
  for (const [at, v] of ring) {
    const row = rowsOn(p, 'vertex', v).map((x) => rowKey(p, x)).find((k) => k.role === 'junction');
    if (row !== undefined) rows.set(at, row.entity);
  }
  const held = [...town.junctions].map(([v, j]) => [point(PARTS.pointAt(town.net, v)), j.given] as const);
  same('the vertices with a junction row', held.map(([at]) => at).sort(), [...rows.keys()].sort());
  for (const [at, given] of held) if (given !== null) same(`the junction row at ${at}`, given, rows.get(at));
  tally.junctionRows += rows.size;
}

// ---- a batch's cuts on the copy ------------------------------------------------------------------------------------------------------

/** A face of the copy by its rings' text, −1 for none. */
function faceOf(town: Town, text: string): number {
  return town.net.faces.findIndex((_, f) => ringsText(PARTS.ringsOfNet(town.net, f).map((ring) => ring.map((h) => PARTS.pointAt(town.net, town.net.origin[h])))) === text);
}

/** The committed batch made again on the copy, cut by cut; the lanes that stand, or null where it stopped at a named cut. */
function replay(town: Town, cuts: readonly CutSeen[], ends: readonly EndSeen[], v: PartitionResult, out: Outcome): TownLane[] | null {
  const { tally } = out;
  const ways = new Map<Id, Way>(v.ways.map((w) => [w.id, w]));
  const district = v.report.district;
  const lanes: TownLane[] = [];
  for (const [i, c] of cuts.entries()) {
    const wrong = (what: string): null => {
      out.wrong.push(`${district}: cut ${String(i)} of ${c.lane} (${c.points.map(point).join(' ')}): ${what}`.slice(0, 600));
      return null;
    };
    const face = faceOf(town, c.before);
    if (face < 0) return wrong('the face it was put to is none of the copy');
    // The lane stands at the end where no later cut took its id again.
    const stands = ways.has(c.lane) && c.code === 'ok' && !cuts.slice(i + 1).some((d) => d.lane === c.lane && d.code === 'ok');
    const spines = ends.filter((e) => e.lane === c.lane).slice(-2).map((e) => (e.spine === null ? -1 : (town.lineOf.get(e.spine) ?? -2)));
    if (stands && (spines.length !== 2 || spines.includes(-2))) return wrong(`its planned spines are ${JSON.stringify(spines)}`);
    tally.cuts += 1;
    const width = ways.get(c.lane)?.width;
    const r = cutLane(town, PARTS, face, c.points, { id: c.lane, widthCm: typeof width === 'number' ? width : 400, spines: stands ? [spines[0], spines[1]] : [-1, -1] });
    if (!r.ok) {
      if (c.code !== 'ok') {
        tally.refusedBoth += 1;
        continue;
      }
      const named = c.slip ? 'slip' : NAMED.get(r.detail);
      if (named === undefined) return wrong(`the arena cut, the copy refused ${r.code} (${r.detail})`);
      out.stopped.push(`${named} ${district} (cut ${String(i + 1)} of ${String(cuts.length)})`);
      return null;
    }
    if (c.code !== 'ok') return wrong(`the arena refused ${c.code}, the copy cut`);
    const { left, right, kind } = r.value.cut;
    const parts = (kind === 'join' ? [left] : [left, right]).map((f) => ringsText(PARTS.ringsOfNet(town.net, f).map((ring) => ring.map((h) => PARTS.pointAt(town.net, town.net.origin[h])))));
    if (JSON.stringify(parts) !== JSON.stringify(c.after)) return wrong(`the copy's parts ${parts.join(' ; ')}, the arena's ${c.after.join(' ; ')}`);
    if (!stands) {
      undoLane(town, PARTS, r.value);
      tally.takenOut += 1;
      continue;
    }
    if (kind === 'join') tally.slits += 1;
    lanes.push(r.value);
  }
  return lanes;
}

/** The lanes on the copy against the batch's records: their order, their junctions with every arm, their portals and seams. */
function lanesAgree(town: Town, lanes: readonly TownLane[], v: PartitionResult, now: Now, out: Outcome): void {
  const idOf = (line: number): Id => town.lines[line].id;
  const copy = lanes.map((l) => [idOf(l.line), 2 * town.lines[l.line].halfWidthCm, ...l.ends.flatMap((e) => [
    e.junction.given ?? v.junctions.find((j) => point(vertexPoint(now.plat, (resolve(now.plat, j.vertex, GROUND) as { vertices: number[] }).vertices[0])) === point(PARTS.pointAt(town.net, e.vertex)))?.id,
    e.junction.arms.map(idOf),
    e.portal === null ? null : [town.seams[e.portal.seam].id, point(e.portal.portal.at), e.portal.portal.widthCm],
  ])]);
  const portalAt = (w: Way, junction: Id): unknown => {
    const j = resolve(now.plat, { role: 'junction', entity: junction }, GROUND);
    const at = j.view === 'vertices' ? point(vertexPoint(now.plat, j.vertices[0])) : '';
    const q = now.extra.find((x) => x.portal.wayId === w.id && point(x.at) === at);
    return q === undefined ? null : [now.seams.find((s) => s.portals.some((x) => x.id === q.portal.id))?.id, at, q.portal.widthCm];
  };
  const nodes = (w: Way): Id[] => [w.from, w.to].map((n) => (n.kind === 'junction' ? n.id : ''));
  const arena = v.ways.map((w) => [w.id, w.width, ...nodes(w).flatMap((j) => [j, v.junctions.find((x) => x.id === j)?.arms ?? [], portalAt(w, j)])]);
  copy.forEach((c, i) => {
    if (JSON.stringify(c) !== JSON.stringify(arena[i])) out.wrong.push(`${now.district}: lane ${String(i)}: the copy ${JSON.stringify(c)}, the batch ${JSON.stringify(arena[i])}`.slice(0, 600));
  });
  if (copy.length !== arena.length) out.wrong.push(`${now.district}: ${String(copy.length)} lanes on the copy, ${String(arena.length)} in the batch`);
  if (v.portals.length !== lanes.flatMap((l) => l.ends).filter((e) => e.portal !== null).length) out.wrong.push(`${now.district}: the number of portals`);
  out.tally.lanes += lanes.length;
  out.tally.lanePortals += v.portals.length;
  out.tally.crossroads += v.junctions.filter((j) => j.arms.length >= 4).length;
}

// ---- random lanes, taken out again -------------------------------------------------------------------------------------------------------

/** A small stream of whole numbers (32-bit linear congruence): a test's own draws. */
export function draws(seed: number): (n: number) => number {
  let s = seed >>> 0;
  return (n) => {
    s = (Math.imul(s, 1_664_525) + 1_013_904_223) >>> 0;
    return Math.floor((s / 2 ** 32) * n);
  };
}

/** One sequence of random lanes on a copy, each taken out again: the copy must read as before after each step back. */
function sequence(town: Town, draw: (n: number) => number, out: Outcome): void {
  const was = [print(town)];
  const lanes: TownLane[] = [];
  const O = town.net.origin;
  const place = (face: number): { at: LatticePoint; spine: number } => {
    const rings = PARTS.ringsOfNet(town.net, face);
    const ring = rings[draw(rings.length)];
    const h = ring[draw(ring.length)];
    const [a, b] = [PARTS.pointAt(town.net, O[h]), PARTS.pointAt(town.net, O[h ^ 1])];
    // A vertex itself one time in three: a crossroads, a junction that has a row.
    const t = draw(3) === 0 ? 0 : draw(1000) / 1000;
    const on = linesAt(town, O[h]);
    return { at: { x: Math.round(a.x + t * (b.x - a.x)), y: Math.round(a.y + t * (b.y - a.y)) } as LatticePoint, spine: on.length === 0 ? -1 : on[draw(on.length)] };
  };
  for (let i = 0; i < 40 && lanes.length < 6; i += 1) {
    const face = draw(town.net.faces.length);
    const [a, b] = [place(face), place(face)];
    const r = cutLane(town, PARTS, face, [a.at, b.at], { id: `way:random${String(i)}`, widthCm: 300 + draw(300), spines: [a.spine, b.spine] });
    if (!r.ok) {
      if (print(town) !== was[was.length - 1]) out.wrong.push(`${town.district}: a refused lane changed the copy`);
      continue;
    }
    lanes.push(r.value);
    was.push(print(town));
  }
  out.tally.sequences += 1;
  out.tally.sequenceCuts += lanes.length;
  out.tally.sequenceArms += lanes.flatMap((l) => l.ends).filter((e) => !e.fresh && e.junction.given === null).length;
  while (lanes.length > 0) {
    undoLane(town, PARTS, lanes.pop() as TownLane);
    was.pop();
    if (print(town) !== was[was.length - 1]) out.wrong.push(`${town.district}: the copy is not as it was before lane ${String(lanes.length + 1)} of a random sequence`);
  }
}

// ---- a town ---------------------------------------------------------------------------------------------------------------------------------

/** How many random sequences a district's copy goes through, half before its lanes stand and half after. */
const SEQUENCES = 16;

/** Derives a town at the test size and holds the copy of every district, at its turn and with its lanes, to the arena. */
export function watchTown(kind: RunKind, seed: number, river: boolean): Outcome {
  const out = newOutcome();
  const draw = draws(seed);
  let widths = new Map<Id, number>();
  let seams: readonly Seam[] = [];
  const turn = <T>(kernel: Kernel, spec: Parameters<Kernel['tx']>[0], run: () => T & { readonly ok: boolean }): T => {
    const district = spec.batch.kind === 'district' ? spec.batch.id : '';
    const plat = kernel.plat(GROUND);
    const town = readDistrict(plat, GROUND, district, widths, seams, PARTS);
    out.tally.districts += 1;
    agree(town, { plat, district, widths, seams, extra: [] }, out, `${district} at its turn`);
    const start = print(town);
    for (let i = 0; i < SEQUENCES / 2; i += 1) sequence(town, draw, out);
    const asked = { cuts: [], ends: [] };
    seen.now = asked;
    const r = run();
    seen.now = null;
    if (!r.ok) {
      out.wrong.push(`${district}: S8 refused it`);
      return r;
    }
    const v = (r as unknown as { value: { value: PartitionResult } }).value.value;
    for (const w of v.ways) widths.set(w.id, w.width as number);
    seams = v.seams;
    const lanes = replay(town, asked.cuts, asked.ends, v, out);
    if (lanes === null) return r;
    out.tally.replayed += 1;
    const ends = asked.ends as readonly EndSeen[];
    const extra = v.portals.map((portal) => {
      const at = vertexPoint(plat, (resolve(plat, portal.at, GROUND) as { vertices: number[] }).vertices[0]);
      const spine = ends.filter((e) => e.lane === portal.wayId && point(e.at) === point(at)).pop()?.spine ?? null;
      return { portal, at, spine: portalSeamAt(plat, seams, district, portal.wayId, spine, vertexAt(plat, GROUND, at) as number)?.way as Id };
    });
    const now = { plat, district, widths, seams, extra };
    agree(town, now, out, `${district} with its lanes`);
    lanesAgree(town, lanes, v, now, out);
    for (let i = 0; i < SEQUENCES / 2; i += 1) sequence(town, draw, out);
    for (const l of lanes.slice().reverse()) undoLane(town, PARTS, l);
    if (print(town) !== start) out.wrong.push(`${district}: the copy with its lanes taken out is not the copy as read`);
    return r;
  };
  derive(kind, seed, {
    ...TEST_SIZE,
    river,
    plant: (registry) => {
      const stages = registry.products.get('base')?.stages as PipelineStage[];
      const at = stages.findIndex((s) => s.id === STAGES.S8);
      const s8 = stages[at];
      stages[at] = {
        ...s8,
        run(input: unknown, ctx: PipelineContext) {
          const { state, s6 } = input as { state: GrowthState; s6?: { seams: readonly Seam[] } };
          widths = new Map(state.ways.map((w) => [w.id, wayWidthCm(w)]));
          seams = s6?.seams ?? [];
          const tx = ((spec, fn) => (spec.batch.kind === 'district' ? turn(ctx.kernel, spec, () => ctx.kernel.tx(spec, fn as never)) : ctx.kernel.tx(spec, fn as never))) as Kernel['tx'];
          const batch = ((spec: never, fn: never) => ((spec as { batch?: { kind: string } }).batch?.kind === 'district' ? turn(ctx.kernel, spec, () => ctx.batch(spec, fn) as never) : ctx.batch(spec, fn))) as never;
          return s8.run.call(s8, input, { ...ctx, batch, kernel: Object.freeze({ ...ctx.kernel, tx }) });
        },
      };
    },
  });
  return out;
}
