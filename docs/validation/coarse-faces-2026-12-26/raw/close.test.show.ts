// M0-c-05 S12, the trial's pins (place: packages/layout/test/growth/s5cd/close.test.ts): the close of S5 on towns made by hand. A dead end beside a way
// is led on to it, of two streets that meet just before both end one goes on, a face above the bound is parted, land far from every street gets one.
import { describe, expect, it } from 'vitest';
import type { Id, Junction, Way } from '@plat/model';
import { faceRings, isFaceLive, type LatticePoint } from '@plat/kernel';
import { generated } from '../../../src/enceinte/water.js';
import { closeStreets, type CloseRecord } from '../../../src/growth/capacity.js';
import type { GrowthState } from '../../../src/growth/index.js';
import { wayLines } from '../../../src/growth/index.js';
import { keepRecord, type S5cRecord } from '../../../src/growth/proposals.js';
import { GROUND, lay, P, squareArena, strayArms, tables } from './support.js';

type Pt = readonly [number, number];
interface Hand {
  /** The wall (metres, counter-clockwise). */
  readonly wall: readonly Pt[];
  /** The main roads. */
  readonly roads?: readonly (readonly Pt[])[];
  /** Streets that S5c laid: a line from a way, ending dead, or in a T with a way. */
  readonly streets?: readonly { readonly on: Id; readonly line: readonly Pt[]; readonly to?: Id }[];
  readonly water?: readonly Pt[];
  readonly square?: readonly Pt[];
}
const box = (x0: number, y0: number, x1: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const cm = (l: readonly Pt[]): LatticePoint[] => l.map(([x, y]) => P(Math.round(x * 100), Math.round(y * 100)));
const area = (r: readonly { x: number; y: number }[]): number => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a.x * b.y - b.x * a.y; }, 0) / 2;

/** A town of one wall after S5: way:0 … the roads, then the streets, each with its junctions. */
function town(h: Hand): { state: GrowthState; rec: S5cRecord } {
  const { k } = squareArena(400_000);
  lay(k, cm(box(-1900, -1900, 1900, 1900)), 'border', 'terrain:t', true);
  const wall = cm(h.wall);
  lay(k, wall, 'setback', 'enceinte:1', true);
  const water = h.water === undefined ? [] : [cm(h.water)];
  for (const w of water) lay(k, w, 'shore', 'river:1', true);
  const square = cm(h.square ?? box(-1500, -1500, -1490, -1490));
  const ways: Way[] = [];
  const junctions: Junction[] = [];
  const streets: S5cRecord['streets'] = [];
  const add = (cls: Way['class'], line: readonly Pt[], knots: { index: number; entity: Id }[], from: Id, to: Id): Way => {
    const id = `way:${String(ways.length)}`;
    const r = k.tx({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: 5 as never }, stage: 5 as never, rederivesFrom: 5 as never, workLimit: 10_000_000 }, (o) =>
      k.geom.insertChain(o, cm(line), [{ role: 'way', entity: id }], 'mandatory', { knots: knots.map((q) => ({ index: q.index, role: 'junction' as const, ordinal: 0, entity: q.entity })) }));
    if (!r.ok) throw new Error(`${id}: ${r.code} ${r.detail}`);
    const way: Way = { id, class: cls, spine: { role: 'way', entity: id }, width: (cls === 'primary' ? 800 : 600) as Way['width'], from: { kind: 'junction', id: from }, to: { kind: 'junction', id: to }, growthStage: 1, epoch: 0, provisional: false, lifecycle: generated(0) };
    ways.push(way);
    return way;
  };
  for (const r of h.roads ?? []) add('primary', r, [], 'junction:900', 'junction:901');
  const junction = (arms: Id[], kind: Junction['kind']): Id => {
    const id = `junction:${String(junctions.length)}`;
    junctions.push({ id, vertex: { role: 'junction', entity: id, ordinal: 0 }, arms, kind, lifecycle: generated(0) });
    return id;
  };
  for (const s of h.streets ?? []) {
    const id = `way:${String(ways.length)}`;
    const a = junction([s.on, id], 'T');
    const b = junction(s.to === undefined ? [id] : [s.to, id], s.to === undefined ? 'end' : 'T');
    const way = add('secondary', s.line, [{ index: 0, entity: a }, { index: s.line.length - 1, entity: b }], a, b);
    streets.push({ way, lineage: [0, 0, 0, 0] as never, index: streets.length, proposal: streets.length, parent: s.on, points: cm(s.line), ends: s.to === undefined ? 'dead' : 'T', meets: s.to ?? null, provisional: false });
  }
  // The site's lattice: a node every 20 m, the six round it.
  const n = 121;
  const points = Array.from({ length: n * n }, (_, i) => P(((i % n) - 60) * 2_000 + (Math.floor(i / n) % 2) * 1_000, (Math.floor(i / n) - 60) * 1_732));
  const adjacency = new Int32Array(6 * n * n).fill(-1);
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) [[1, 0], [y % 2, 1], [(y % 2) - 1, 1], [-1, 0], [(y % 2) - 1, -1], [y % 2, -1]].forEach(([dx, dy], d) => { if (x + dx >= 0 && x + dx < n && y + dy >= 0 && y + dy < n) adjacency[6 * (y * n + x) + d] = (y + dy) * n + x + dx; });
  const wet = (q: LatticePoint): number => (h.water !== undefined && q.x > h.water[0][0] * 100 && q.x < h.water[2][0] * 100 && q.y > h.water[0][1] * 100 && q.y < h.water[2][1] * 100 ? 1 : 0);
  const lattice = { points, adjacency, interior: new Uint8Array(n * n).fill(1), water: Uint8Array.from(points.map(wet)), cellAreaCm2: 2_000 * 1_732, costs: { water: { faces: water } } };
  const state = {
    kernel: k, key: GROUND, slice: { site: { tables, rung: 'CITY', land: { stagesHa: [100] } }, plaza: { ring: square }, lattice }, water: { bodies: [] },
    stages: [{ k: 1, regime: 'dense_core', walled: true, wall, boundary: null, gates: [{ enceinte: 'enceinte:1' }] }], ways, junctions,
  } as unknown as GrowthState;
  const rec = { k: 1, streets, junctions: junctions.slice() } as unknown as S5cRecord;
  keepRecord(state, rec);
  return { state, rec };
}

const at = (q: { x: number; y: number }): string => `${String(q.x)},${String(q.y)}`;
const ha = (x: number): number => Math.round(x / 1e7) / 10;
/** What the close did, in short. */
function said(r: CloseRecord | null): unknown {
  if (r === null) return null;
  return {
    laid: r.laid.map((l) => [l.how, l.way, at(l.from), at(l.to), l.ends, l.meets, ...(l.parts === undefined ? [] : [l.parts.map(ha), l.pass]), ...(l.far === undefined ? [] : [l.far.map(ha)])]),
    ...(r.ended === undefined ? {} : { ended: r.ended.map((e) => [e.way, at(e.at), e.meets, Math.round(e.removedCm)]) }),
    left: r.left.map((l) => [l.face, ha(l.areaCm2), Object.keys(l.refused).sort().join(' ')]),
    ...(r.far === undefined ? {} : { far: r.far.map((f) => [at(f.at), ha(f.areaCm2), Object.keys(f.refused).sort().join(' ')]) }),
    ...(Object.keys(r.refused).length === 0 ? {} : { refused: r.refused }),
  };
}
const linesOf = (s: GrowthState): string[] => wayLines(s.kernel, s.ways.map((w) => w.id), GROUND).map((l) => `${l.way} ${l.runs.map((r) => r.points.map(at).join(' ')).join(' | ')}`);
const facesOf = (s: GrowthState): number[] => {
  const p = s.kernel.plat(GROUND);
  const out: number[] = [];
  for (let f = 0; f < p.slots.face[1].top; f += 1) if (isFaceLive(p, 1, f)) { const [o, ...holes] = faceRings(p, 1, f); out.push(ha(Math.abs(area(o)) - holes.reduce((x, y) => x + Math.abs(area(y)), 0))); }
  return out.sort((a, b) => b - a);
};
const road: readonly Pt[] = [[-500, 0], [500, 0]];
const high = box(-400, -30, 400, 700);
const small = box(-150, -150, 150, 150);
const short: readonly Pt[] = [[-200, 0], [200, 0]];
const hands: Record<string, Hand> = {
  'two faces side by side, no dead end': { wall: box(-400, -400, 400, 400), roads: [road] },
  'a face whose outline is a wall but for one side': { wall: high, roads: [road] },
  'a dead end in it': { wall: high, roads: [road], streets: [{ on: 'way:0', line: [[-100, 0], [-100, 200]] }] },
  'dead ends that all point the wrong way': { wall: high, roads: [road], streets: [{ on: 'way:0', line: [[-200, 0], [-200, 100], [-300, 100]] }, { on: 'way:0', line: [[200, 0], [200, 100], [300, 100]] }] },
  'no way on its outline': { wall: box(-400, -400, 400, 400) },
  'cut by water': { wall: high, roads: [road], water: box(-300, 300, 300, 330) },
  'a hole': { wall: high, roads: [road, [[-50, 300], [50, 300], [50, 400], [-50, 400], [-50, 301]]] },
  'just at the bound': { wall: box(-100, -125, 100, 125) },
  'a little above it': { wall: box(-104, 0, 104, 250), roads: [[[-200, 0], [200, 0]]] },
  'near: 4 m before a way': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[-100, 0], [-100, 100], [50, 100]] }, { on: 'way:0', line: [[54, 0], [54, 148]] }] },
  'near: 5 m before it': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[-100, 0], [-100, 100], [49, 100]] }, { on: 'way:0', line: [[54, 0], [54, 148]] }] },
  'near: the way beside it, not before it': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[50, 0], [50, 100]] }, { on: 'way:0', line: [[54, 0], [54, 148]] }] },
  'near: the way at 25 degrees': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[-100, 0], [-100, 100], [50, 100]] }, { on: 'way:0', line: [[20, 0], [20, 82], [53, 98.8]] }] },
  'near: the end on the wall': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[50, 0], [50, 150]] }, { on: 'way:0', line: [[54, 0], [54, 148]] }] },
  'near: of two ends that face each other the first goes on': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[-100, 0], [-100, 100], [-2, 100]] }, { on: 'way:0', line: [[100, 0], [100, 101], [2, 101]] }] },
  'pair: a street leaves another 10 m before its end': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[-20, 0], [0, 100], [2, 110]] }, { on: 'way:1', line: [[0, 100], [-5, 107]] }] },
  'pair: it leaves 12 m before its end': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[0, 0], [0, 100], [0, 112]] }, { on: 'way:1', line: [[0, 100], [-5, 107]] }] },
  'pair: two that cross, the longer goes on': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[-60, 0], [0, 100], [5, 108]] }, { on: 'way:0', line: [[60, 0], [0, 100], [-6, 110]] }] },
  'far: four pieces and no face above the bound': { wall: box(-500, -500, 500, 500), roads: [[[-600, 0], [600, 0]], [[-140, -600], [-140, 600]], [[160, -600], [160, 600]]] },
  'far: a piece in a face above the bound': { wall: box(-250, -30, 250, 700), roads: [[[-300, 0], [300, 0]]], streets: [{ on: 'way:0', line: [[-200, 0], [-200, 100]] }] },
};
it('show', async () => {
  const fs = await import('node:fs');
  const out: Record<string, unknown> = {};
  for (const [n, h] of Object.entries(hands)) { const t = town(h); const l = linesOf(t.state).join(); const r = closeStreets(t.state); out[n] = { said: said(r), faces: facesOf(t.state).filter((x) => x < 150), same: l === linesOf(t.state).join(), stray: strayArms(t.state), j: t.state.junctions.map((j) => `${j.kind} ${j.arms.join(' ')}`), streets: t.rec.streets.map((x) => [x.way.id, x.ends, x.meets]) }; }
  fs.writeFileSync('/tmp/s12show.json', JSON.stringify(out));
});
void describe; void expect;
