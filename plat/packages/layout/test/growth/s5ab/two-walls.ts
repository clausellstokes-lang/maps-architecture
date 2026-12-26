// Dry made towns whose second wall comes near the first on one side (M0-c-04 S23): 60 ha in the first wall and four times as much in
// both unless a case says other, and roads laid by hand that leave the first wall by a gate on that side: straight out, or out between
// the two walls. Shared by one-gate.test.ts, asked-again.test.ts and served.test.ts.
import { STAGES, type KernelTx, type LatticePoint, type StageId } from '@plat/kernel';
import type { Gate, Way } from '@plat/model';
import { flatFixture, growthStart, type GrowthState } from '../../../src/index.js';
import { runSite } from '../../backbone/support.js';
import { secondStage } from './rivertown.js';
import { GROUND, P, ringDist } from './support.js';

type XY = { x: number; y: number };
const S5: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S5 as StageId }, stage: STAGES.S5 as StageId, rederivesFrom: STAGES.S5 as StageId, workLimit: 1_000_000 };

export function dryTown(seed: number, walledHa = 60, growth = 4, frameAreaHa = 900): GrowthState {
  const r = runSite(flatFixture(seed, { frameAreaHa, walledHa, rings: { walls: 2, growth } }));
  return growthStart({ slice: r.slice, commit: r.commit, s4: r.s4, kernel: r.k, water: r.water });
}

/** The point of the closed line nearest p. */
function footOn(p: XY, ring: readonly XY[]): XY {
  let best: XY = ring[0];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const [ex, ey] = [b.x - a.x, b.y - a.y];
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1)));
    const q = { x: a.x + t * ex, y: a.y + t * ey };
    if (Math.hypot(p.x - q.x, p.y - q.y) < Math.hypot(p.x - best.x, p.y - best.y)) best = q;
  });
  return best;
}

/** The place where the edge runs nearer than 150 m to the first wall, by its points each 5 m: the k-th of them, how many, and the foot of the k-th on that wall. */
function nearPlace(state: GrowthState, edge: readonly XY[]): { at: (k: number) => XY; foot: (k: number) => XY; count: number } {
  const older = state.stages[0].wall ?? [];
  const pts = edge.flatMap((a, i) => {
    const b = edge[(i + 1) % edge.length];
    const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 500));
    return Array.from({ length: n }, (_, k) => ({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n }));
  });
  const n = pts.length;
  const near = pts.map((p) => ringDist(p, older) < 15_000);
  const from = near.findIndex((v, i) => v && !near[(i + n - 1) % n]);
  let count = 0;
  while (near[(from + count) % n]) count += 1;
  const at = (k: number): XY => pts[(((from + k) % n) + n) % n];
  return { at, foot: (k) => footOn(at(k), older), count };
}

/** The point `cm` from a towards b. */
const towards = (a: XY, b: XY, cm: number): XY => ({ x: a.x + (cm * (b.x - a.x)) / Math.hypot(b.x - a.x, b.y - a.y), y: a.y + (cm * (b.y - a.y)) / Math.hypot(b.x - a.x, b.y - a.y) });

/** `gate:90` on the first wall at `q`, one of its vertices, and the ways 90 on by hand through `lines`; the first point of each a gate's or a road's own. */
function lay(state: GrowthState, lines: readonly (readonly XY[])[], gated: boolean): void {
  lines.forEach((l, i) => {
    const line = l.map((p): LatticePoint => P(Math.round(p.x), Math.round(p.y)));
    const id = `way:${String(90 + i)}`;
    const first = gated ? { index: 0, role: 'gate', ordinal: 0, entity: 'gate:90' } : { index: 0, role: 'junction', ordinal: 0, entity: `junction:${String(900 + 2 * i)}` };
    const last = { index: line.length - 1, role: 'junction', ordinal: 0, entity: `junction:${String(901 + 2 * i)}` };
    const laid = state.kernel.tx(S5, (o) => state.kernel.geom.insertChain(o, line, [{ role: 'way', entity: id }], 'mandatory', { knots: gated && i > 0 ? [last] : [first, last] }));
    if (!laid.ok) throw new Error(`two-walls: ${laid.code} ${laid.detail}`);
    state.ways.push({ ...(state.ways.find((w) => w.class === 'primary') as Way), id, spine: { role: 'way', entity: id } } as Way);
  });
  if (gated) state.stages[0].gates.push({ ...(state.stages[0].gates.find((g) => g.kind === 'main') as Gate), id: 'gate:90', way: 'way:90' });
}

/** The first wall's own vertex nearest p. */
const vertexAt = (state: GrowthState, p: XY): XY => (state.stages[0].wall ?? []).reduce((m, q) => (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(m.x - p.x, m.y - p.y) ? q : m));

/**
 * The second stage up to its roads, and by hand a road (`way:90`, `way:91`) toward each of `ends` of the place where its edge is near the
 * first wall: from one gate there (`gated` false: from 35 m before the wall, by no gate), half way between the two lines, over the edge
 * 40 m past that end, and 200 m on. The gate stands in the middle for two roads, 60 m from the other end for one.
 */
export function roadsBetween(state: GrowthState, ends: readonly (-1 | 1)[], gated = true): void {
  const { at, foot, count } = nearPlace(state, secondStage(state, false).boundary.set.outline);
  const by = ends.length > 1 ? count >> 1 : ends[0] === 1 ? 12 : count - 13;
  const half = (k: number): XY => ({ x: (at(k).x + foot(k).x) / 2, y: (at(k).y + foot(k).y) / 2 });
  const gate = vertexAt(state, foot(by));
  const lines = ends.map((end) => {
    const out = end === 1 ? count + 7 : -8;
    const mids: XY[] = [];
    for (let k = by + 12 * end; (out - k) * end > 8; k += 8 * end) mids.push(half(k));
    return [gated ? gate : towards(gate, half(by), 3_500), ...mids, towards(at(out), foot(out), 1_500), towards(foot(out), at(out), Math.hypot(at(out).x - foot(out).x, at(out).y - foot(out).y) + 20_000)];
  });
  lay(state, lines, gated);
}

/** The second stage up to its roads, and a road by hand from a gate in the middle of the place where the edge is near the first wall, straight out to 600 m beyond it. */
export function roadStraightOut(state: GrowthState): LatticePoint[] {
  const { at, foot, count } = nearPlace(state, secondStage(state, false).boundary.set.outline);
  const gate = vertexAt(state, foot(count >> 1));
  const line = Array.from({ length: 16 }, (_, i) => (i === 0 ? gate : towards(gate, at(count >> 1), 4_000 * i)));
  lay(state, [line], true);
  return line.map((p) => P(Math.round(p.x), Math.round(p.y)));
}

/** The second stage up to its roads, and a street by hand (`way:90`) along the first wall there, 8 m inside it over 100 m, by no gate. */
export function streetWithin(state: GrowthState): LatticePoint[] {
  const { at, foot, count } = nearPlace(state, secondStage(state, false).boundary.set.outline);
  const line = Array.from({ length: 6 }, (_, i) => (count >> 1) - 10 + 4 * i).map((k) => towards(foot(k), at(k), -800));
  lay(state, [line], false);
  state.ways.splice(0, state.ways.length, ...state.ways.map((w) => (w.id === 'way:90' ? { ...w, class: 'secondary' as const } : w)));
  return line.map((p) => P(Math.round(p.x), Math.round(p.y)));
}
