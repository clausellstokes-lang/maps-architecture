// skeleton(rings, use): §3.4's service, §3.8's construction (M0-a-11). The rings are the outer ring first and its
// holes after it, lattice points in either orientation. An off-lattice coordinate is the caller's bug (E_OUT_OF_RANGE,
// as every geometry service refuses it). Every other outcome is ok: the validated skeleton, or — when the numeric
// contract refuses the rings (without running), the queue reaches its work law (E_WORK_LIMIT), or the validator fails
// the output — the reader's typed downgrade, reported W_DOWNGRADE (§3.8, §5.2 F-SKELETON). Never a crash, never
// unvalidated output; nothing stored. The engine reads the rings in turn, four readings at most (engine.ts): `strict`
// first; `tolerant` only when that gives no validated graph; `coalescing` (§3.8's 1 mm / 1 cm coalescing of events at the
// event; hardening round S7) only when neither does; and `fine` (only coincident events joined, and then the crossings
// that the validator's millimetre grid makes undone, uncross.ts; hardening round S9) only when none of the three does. So
// a later reading only rescues a would-be downgrade. All four share one work law, each running under what the earlier ones
// left; the two middle readings also leave the last a quarter of the law's floor, n + r + 16. A reading whose events make
// progress has at most n + 2h − 2 of them for h holes, under a quarter, so only one that repeats itself is cut off there.
import { offLattice } from '../geom/common.js';
import { ok, type KernelResult } from '../num/index.js';
import type { Cm, Polygon } from '../types/index.js';
import { coalesce, type RawGraph } from './coalesce.js';
import { buildLines, runEngine, skeletonEventLimit, type EngineHooks, type EngineReading, type Lines } from './engine.js';
import { prepareRings } from './prepare.js';
import type {
  DowngradePath,
  Skeleton,
  SkeletonDowngrade,
  SkeletonFailure,
  SkeletonGraph,
  SkeletonOptions,
  SkeletonUse,
} from './types.js';
import { uncross } from './uncross.js';
import { validateSkeleton } from './validate.js';

/** Half of §3.8's 1 cm: what the fine reading coalesces within first, since a wider merge puts more nodes across the arcs beside them. */
const HALF_CM = 0.5;

/** Each reader's downgrade (§3.8). */
export const DOWNGRADE_OF: Readonly<Record<SkeletonUse, DowngradePath>> = Object.freeze({
  roof: 'plainRoof',
  spine: 'medialAxis',
  regions: 'reflexPreCut',
});

function downgrade<A>(
  rings: readonly Polygon[],
  use: SkeletonUse,
  cause: SkeletonFailure,
  events: number,
  opts: SkeletonOptions<A>,
): KernelResult<Skeleton<A>> {
  const value: SkeletonDowngrade<A> = { kind: 'downgrade', use, to: DOWNGRADE_OF[use], cause, events };
  if (use === 'spine' && opts.medialAxis !== undefined) value.axis = opts.medialAxis(rings);
  const at = cause.code === 'contract' ? cause.at : undefined;
  return ok(value, [at === undefined ? { code: 'W_DOWNGRADE', count: 1 } : { code: 'W_DOWNGRADE', count: 1, at }]);
}

/**
 * The graphs of a finished run in the order the validator judges them: coalesced (§3.8, C-0168 (4)), then the engine's own.
 * The fine reading adds, once both have failed, the graph coalesced within 5 mm, the one within 1 cm and the engine's own,
 * each with the crossings on the validator's grid undone (as it is when there is nothing to undo).
 */
function* graphsOf(raw: RawGraph, n: number, ringStart: Int32Array, lines: Lines, fine: boolean): Generator<RawGraph> {
  const merged = coalesce(raw, n, lines);
  if (merged !== null) yield merged;
  yield raw;
  if (!fine) return;
  // a set: where nothing coalesces the three are one graph, tried once
  for (const g of new Set([coalesce(raw, n, lines, HALF_CM) ?? raw, merged ?? raw, raw])) yield uncross(g, n, ringStart) ?? g;
}

/**
 * The service with the engine's test hook (the work-limit test's fault injection); `skeleton` is this without hooks.
 */
export function runSkeleton<A = unknown>(
  rings: readonly Polygon[],
  use: SkeletonUse,
  opts: SkeletonOptions<A> = {},
  hooks: EngineHooks = {},
): KernelResult<Skeleton<A>> {
  for (const ring of rings) {
    const bad = offLattice<Skeleton<A>>(ring);
    if (bad !== null) return bad;
  }
  const prep = prepareRings(rings, use);
  if (!prep.ok) {
    const cause: SkeletonFailure = prep.at === undefined ? { code: 'contract', refusal: prep.refusal } : { code: 'contract', refusal: prep.refusal, at: prep.at };
    return downgrade(rings, use, cause, 0, opts);
  }
  const { rings: clean, edges, n, r } = prep.value;
  let ox = clean[0][0].x as number;
  let oy = clean[0][0].y as number;
  for (const ring of clean) {
    for (const p of ring) {
      if (p.x < ox) ox = p.x;
      if (p.y < oy) oy = p.y;
    }
  }
  const xs = new Float64Array(n);
  const ys = new Float64Array(n);
  const ringStart = new Int32Array(clean.length + 1);
  let i = 0;
  for (let k = 0; k < clean.length; k += 1) {
    ringStart[k] = i;
    for (const p of clean[k]) {
      xs[i] = p.x - ox;
      ys[i] = p.y - oy;
      i += 1;
    }
  }
  ringStart[clean.length] = i;
  const floor = skeletonEventLimit(n, r);
  const asked = opts.maxEvents;
  const limit = asked !== undefined && Number.isInteger(asked) && asked > floor ? asked : floor;
  const input = { xs, ys, ringStart };
  const lines = buildLines(input);
  let first: SkeletonFailure | null = null;
  let spent = 0;
  for (const reading of ['strict', 'tolerant', 'coalescing', 'fine'] as readonly EngineReading[]) {
    // one law for every reading of the rings: a later reading runs under what the earlier ones left, the middle two less
    // the last one's quarter of the floor (a whole number: the floor is 4 · (n + r) + 64)
    const middle = reading === 'tolerant' || reading === 'coalescing';
    const left = limit - spent - (middle ? floor / 4 : 0);
    if (left <= 0) continue;
    const run = runEngine(input, left, hooks, reading);
    spent += run.events;
    if (run.status === 'workLimit') {
      if (first === null) return downgrade(rings, use, { code: 'E_WORK_LIMIT', count: spent, limit }, spent, opts);
      continue; // a middle reading that met its bound: the next one runs
    }
    const graphOf = (g: RawGraph): SkeletonGraph => ({
      kind: 'skeleton',
      use,
      rings: clean.map((ring) => ring.map((p) => ({ x: p.x as Cm, y: p.y as Cm }))),
      edges,
      nodes: g.nodes.map((q, j) => (j < n ? { x: q.x + ox, y: q.y + oy, t: 0 } : { x: q.x + ox, y: q.y + oy, t: q.t })),
      arcs: g.arcs,
      faces: [],
      events: spent,
    });
    const raw: RawGraph = { nodes: run.nodes, arcs: run.arcs };
    for (const g of run.status === 'ok' ? graphsOf(raw, n, ringStart, lines, reading === 'fine') : [raw]) {
      const graph = graphOf(g);
      const verdict = validateSkeleton(graph);
      if (!verdict.ok) {
        first ??= { code: 'validator', check: verdict.check, detail: verdict.detail };
        continue;
      }
      if (run.status !== 'ok') {
        first ??= { code: 'validator', check: 'topology', detail: `the wavefront ${run.status} before it collapsed` };
        continue;
      }
      graph.faces = verdict.faces;
      return ok(graph);
    }
  }
  return downgrade(rings, use, first ?? { code: 'validator', check: 'topology', detail: 'no output' }, spent, opts);
}

/**
 * §3.4's `skeleton(rings, use)`: the validated straight skeleton of the face the rings bound (`rings[0]` the outer
 * ring, the rest its holes) or `use`'s typed downgrade, W_DOWNGRADE. `opts.medialAxis` injects the `spine` reader's
 * sampled medial axis (M0-a-12's); `opts.maxEvents` a table law above §3.8's floor.
 */
export function skeleton<A = unknown>(rings: readonly Polygon[], use: SkeletonUse, opts: SkeletonOptions<A> = {}): KernelResult<Skeleton<A>> {
  return runSkeleton(rings, use, opts);
}
