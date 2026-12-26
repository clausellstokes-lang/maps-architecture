// A small even town whose main roads are laid by hand (M0-c-04 S10, S20 and S17): 900 ha of frame, 30 ha inside its first wall, as its last
// stage begins, or the stage of its second wall; the tests of the later roads read what leaves which of them, and where. `gateTown` offers
// a stage places at given spots alone, and leaves the land outside its edge open along given strips alone.
import { STAGES, type KernelTx, type LatticePoint, type StageId } from '@plat/kernel';
import type { Way } from '@plat/model';
import { commitS3Slice, flatFixture, growthStart, mainRoadsStep, mainRoadStream, s3Slice, type GrowthStage, type GrowthState, type Lattice, type S4Output, type Site } from '../../../src/index.js';
import { leastCourse } from '../../../src/siting/wide.js';
import { EVEN } from '../../siting/support.js';
import { gateLawWith, GROUND, insideRing, kernelFor, P, regimesWith, segDist } from './support.js';

const L1: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S4 as StageId }, stage: STAGES.S4 as StageId, rederivesFrom: STAGES.S4 as StageId, workLimit: 1_000_000 };

function nodeAt(l: Lattice, p: { x: number; y: number }): number {
  const off = (q: { x: number; y: number }): number => Math.hypot(q.x - p.x, q.y - p.y);
  return l.points.reduce((m, q, i) => (off(q) < off(l.points[m]) ? i : m), 0);
}

/** The points of a road at every 50 m from 400 to 1 400 m (cm). */
export const EVERY_50_M = Array.from({ length: 21 }, (_u, k) => 40_000 + 5_000 * k);

/** A hand town whose one main road runs from 40 m outside the wall due east to the frame, its points between the two at the distances `xs` (cm) from the centre. */
export function handTown(xs: readonly number[], spacingM: number): { state: GrowthState; line: LatticePoint[] } {
  const { state, lines } = handRoads([[...xs.map((x) => [x, 0] as const), [150_000, 0]]], spacingM);
  return { state, line: lines[0] };
}

/** What a town by hand has beside its roads. */
export interface HandOptions {
  /** Two walls, the second round 2.5 times the first one's land: its stage 2 is walled. Default: one, and stage 2 its last. */
  readonly walls?: 1 | 2;
  readonly water?: Site['water'];
  /** Points of the roads that are junctions beside their ends: the road's place in the list, the point's in the road's. */
  readonly junctions?: readonly (readonly [number, number])[];
}

/**
 * The town with a road by hand for each of `roads`, `way:1` on: from 40 m outside the wall, in the direction of its first point from the
 * centre, through its points (cm) to the last, which stands on the frame 1 500 m from the centre. The roads share the land outside evenly.
 */
export function handRoads(roads: readonly (readonly (readonly [number, number])[])[], spacingM: number, opts: HandOptions = {}): { state: GrowthState; lines: LatticePoint[][] } {
  const site = flatFixture(1, { frameAreaHa: 900, walledHa: 30, rings: opts.walls === 2 ? { walls: 2, growth: 2.5, outside: 0.12 } : { walls: 1, outside: 0.12 }, ...(opts.water === undefined ? {} : { water: opts.water }), tables: regimesWith('ribbon', 'mainRoadSpacingM.CITY', spacingM, gateLawWith({ outsideFall: [1, 1], outsideLeastHa: 0 }, EVEN)) });
  const { k } = kernelFor(site);
  const c = commitS3Slice(s3Slice(site), k);
  if (!c.ok) throw new Error(c.detail);
  const { slice, traced } = c.value;
  const { lattice } = slice;
  const lines = roads.map((road, i) => {
    const [x, y] = road[0];
    const at = (cm: number): LatticePoint => P(Math.round((x * cm) / Math.hypot(x, y)), Math.round((y * cm) / Math.hypot(x, y)));
    let out = 0;
    while (insideRing(traced.line, at(out))) out += 100;
    const line = [at(out + 4_000), ...road.map(([px, py]) => P(px, py))];
    const more = (opts.junctions ?? []).filter(([way]) => way === i).map(([way, at]) => ({ index: at + 1, role: 'junction', ordinal: 0, entity: `junction:${String(2 * roads.length + 100 * way + at)}` }));
    const ends = [...[0, line.length - 1].map((index, e) => ({ index, role: 'junction', ordinal: 0, entity: `junction:${String(2 * i + e)}` })), ...more].sort((a, b) => a.index - b.index);
    const laid = k.tx(L1, (o) => k.geom.insertChain(o, line, [{ role: 'way', entity: `way:${String(i + 1)}` }], 'mandatory', { knots: ends }));
    if (!laid.ok) throw new Error(laid.detail);
    // Its lattice course, from the town through the nodes nearest its points.
    const through = [at(opts.walls === 2 ? 10_000 : 20_000), ...line.slice(1)].map((p) => nodeAt(lattice, p)).filter((v, j, all) => v !== all[j - 1]);
    const nodes = [through[0]];
    for (let j = 1; j < through.length; j += 1) nodes.push(...(leastCourse(lattice, [through[j - 1]], [through[j]], () => 0)?.nodes ?? []).slice(1));
    return { line, ends, outward: { ordinal: i, nodes: nodes.slice(nodes.findIndex((v) => slice.levelSet.selected[v] === 0) - 1) } };
  });
  const ways = lines.map((_, i) => ({ id: `way:${String(i + 1)}`, class: 'through' }) as unknown as Way);
  const junctions = lines.flatMap((l) => l.ends.map((e) => ({ id: e.entity, vertex: { role: 'junction', entity: e.entity, ordinal: 0 } })));
  const s4 = { gates: [], network: { ways, junctions }, outward: lines.map((l) => l.outward) } as unknown as S4Output;
  return { state: growthStart({ slice, commit: c.value, s4, kernel: k }), lines: lines.map((l) => l.line) };
}

/** A strip of open land: within `halfCm` of the line, each step on it `cost` times as dear as the lattice has it. */
export interface Strip {
  readonly line: readonly (readonly [number, number])[];
  readonly halfCm: number;
  readonly cost?: number;
}

export interface GateTown {
  readonly state: GrowthState;
  readonly lines: LatticePoint[][];
  /** The stage's outline before its roads. */
  readonly edge: readonly LatticePoint[];
  step(): GrowthStage;
}

/**
 * A town by hand as stage 2 begins, offered places within `roomCm` of the points `gates` alone, and, with `strips`, its land outside the
 * stage's edge open on them alone (their costs in place of the land's: the dearest that holds a node counts, where two do).
 */
export function gateTown(roads: Parameters<typeof handRoads>[0], gates: readonly (readonly [number, number])[], strips: readonly Strip[] | null, opts: HandOptions & { readonly roomCm?: number; readonly spacingM?: number } = {}): GateTown {
  const make = (): ReturnType<typeof handRoads> => handRoads(roads, opts.spacingM ?? 1_900, opts);
  const set = stepOf(make().state).boundary?.set;
  if (set === undefined) throw new Error('hand-town: no boundary');
  const { state, lines } = make();
  const l = state.slice.lattice;
  const { offsets, targets, weights, n } = l.graph;
  const room = opts.roomCm ?? 1_500;
  // Every crossed edge of the contour shut but those near a gate.
  const near = (p: LatticePoint): boolean => gates.some(([x, y]) => Math.hypot(p.x - x, p.y - y) <= room);
  const shut = new Set(set.contour.flatMap((p, i) => (near(p) ? [] : [set.contourEdges[i].join(' '), [...set.contourEdges[i]].reverse().join(' ')])));
  const price = Float64Array.from(l.points, (p, v) => {
    if (strips === null || set.selected[v] === 1) return 1;
    const on = strips.filter((s) => s.line.slice(1).some(([x, y], i) => segDist(p, { x: s.line[i][0], y: s.line[i][1] }, { x, y }) <= s.halfCm));
    return on.length === 0 ? Infinity : Math.max(...on.map((s) => s.cost ?? 1));
  });
  // A last stage's road may stay outside the edge too: no place there either but near a gate.
  if (opts.walls !== 2) {
    const kept = new Set(set.contour.flatMap((p, i) => (near(p) ? [set.contourEdges[i][1]] : [])));
    for (const [, v] of set.contourEdges) if (!kept.has(v)) price[v] = Infinity;
  }
  for (let u = 0; u < n; u += 1) for (let e = offsets[u]; e < offsets[u + 1]; e += 1) weights[e] *= shut.has(`${String(u)} ${String(targets[e])}`) ? Infinity : (price[u] + price[targets[e]]) / 2;
  if (l.long !== undefined) for (let u = 0; u < n; u += 1) for (let d = 0; d < 6; d += 1) if (l.long.to[6 * u + d] !== -1) l.long.weight[6 * u + d] *= (price[u] + price[l.long.to[6 * u + d]]) / 2;
  return { state, lines, edge: set.outline, step: () => stepOf(state) };
}

function stepOf(state: GrowthState): GrowthStage {
  const m = mainRoadsStep(state, 2, mainRoadStream(state.slice));
  if (!m.ok) throw new Error(`hand-town: ${m.code} ${m.detail}`);
  return m.value;
}
