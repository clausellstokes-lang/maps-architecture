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
  /** Streets that S5c laid: a line from a way, ending dead, or in a T with a way, crossing another at a vertex of its own. */
  readonly streets?: readonly { readonly on: Id; readonly line: readonly Pt[]; readonly to?: Id; readonly cross?: readonly [number, Id] }[];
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
    const x = s.cross === undefined ? [] : [{ index: s.cross[0], entity: junction([s.cross[1], id], 'X') }];
    const way = add('secondary', s.line, [{ index: 0, entity: a }, ...x, { index: s.line.length - 1, entity: b }], a, b);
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
  'a street of the close ends on the first way it meets': { wall: high, roads: [road], streets: [{ on: 'way:0', line: [[-350, 0], [-350, 350], [300, 350]] }] },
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
  'near: an end 10 cm before the wall': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[0, 0], [0, 130], [50, 149.9]] }, { on: 'way:0', line: [[53, 0], [53, 149.5]] }] },
  'near: of two ends that face each other the first goes on': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[-100, 0], [-100, 100], [-2, 100]] }, { on: 'way:0', line: [[100, 0], [100, 101], [2, 101]] }] },
  'pair: a street leaves another 10 m before its end': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[-20, 0], [0, 100], [2, 110]] }, { on: 'way:1', line: [[0, 100], [-5, 107]] }] },
  'pair: it leaves 12 m before its end': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[0, 0], [0, 100], [0, 112]] }, { on: 'way:1', line: [[0, 100], [-5, 107]] }] },
  'pair: two that cross, the longer goes on': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[-60, 0], [0, 100], [5, 108]] }, { on: 'way:0', line: [[60, 0], [0, 100], [-6, 110]], cross: [1, 'way:1'] }] },
  'pair: two that cross before the wall, the one that ends on it goes on': { wall: small, roads: [short], streets: [{ on: 'way:0', line: [[-60, 0], [0, 141], [2, 150]] }, { on: 'way:0', line: [[60, 0], [0, 141], [-11, 143]], cross: [1, 'way:1'] }] },
  'far: four pieces and no face above the bound': { wall: box(-500, -500, 500, 500), roads: [[[-600, 0], [600, 0]], [[-140, -600], [-140, 600]], [[160, -600], [160, 600]]] },
  'far: a piece in a face above the bound': { wall: box(-250, -30, 250, 700), roads: [[[-300, 0], [300, 0]]], streets: [{ on: 'way:0', line: [[-200, 0], [-200, 100]] }] },
};
const want: Record<string, { said: unknown; faces: number[]; j: string[] }> = {
  'two faces side by side, no dead end': {
    said: {laid: [['side', 'way:1', '4000,0', '-6717,-40000', 'band', null, [15.5, 16.5], 0], ['side', 'way:2', '-18000,0', '-23264,-40000', 'band', null, [7.7, 7.7], 0], ['side', 'way:3', '17500,0', '22764,-40000', 'band', null, [8.6, 7.9], 0], ['side', 'way:4', '-4000,0', '6717,40000', 'band', null, [15.5, 16.5], 0], ['side', 'way:5', '1358,20000', '-40000,20000', 'band', null, [8.8, 7.7], 0], ['side', 'way:6', '26800,0', '16083,40000', 'band', null, [7.4, 8], 0]], left: []},
    faces: [8.8, 8.6, 8, 7.9, 7.7, 7.7, 7.7, 7.4],
    j: ['T way:0 way:1', 'end way:1', 'T way:0 way:2', 'end way:2', 'T way:0 way:3', 'end way:3', 'T way:0 way:4', 'end way:4', 'T way:4 way:5', 'end way:5', 'T way:0 way:6', 'end way:6'],
  },
  'a face whose outline is a wall but for one side': {
    said: {laid: [['side', 'way:1', '-4000,0', '5212,70000', 'band', null, [27.6, 28.4], 0], ['side', 'way:2', '1182,39375', '-40000,33955', 'band', null, [14.3, 14.1], 0], ['side', 'way:3', '30,30625', '40000,35885', 'band', null, [13.9, 13.7], 0], ['side', 'way:4', '-19409,36665', '-19409,70000', 'band', null, [7.2, 7.1], 0, [3.4, 0]], ['side', 'way:5', '20015,33255', '20015,70000', 'band', null, [7.1, 6.6], 0, [2.3, 0]]], left: []},
    faces: [14.1, 13.9, 7.2, 7.1, 7.1, 6.6, 2.4],
    j: ['T way:0 way:1', 'end way:1', 'T way:1 way:2', 'end way:2', 'T way:1 way:3', 'end way:3', 'T way:2 way:4', 'end way:4', 'T way:3 way:5', 'end way:5'],
  },
  'a dead end in it': {
    said: {laid: [['end', 'way:1', '-10000,20000', '18863,70000', 'band', null, [27.8, 28.2], 0], ['side', 'way:2', '-568,36339', '-40000,46904', 'band', null, [14.5, 13.8], 0], ['side', 'way:3', '10833,0', '29587,70000', 'band', null, [13.9, 13.9], 0], ['side', 'way:4', '1861,40547', '-27592,70000', 'band', null, [6.8, 7.6], 0, [2.2, 0]]], left: []},
    faces: [13.9, 13.9, 13.8, 7.6, 6.8, 2.4],
    j: ['T way:0 way:1', 'end way:1', 'T way:1 way:2', 'end way:2', 'T way:0 way:3', 'end way:3', 'T way:1 way:4', 'end way:4'],
  },
  'dead ends that all point the wrong way': {
    said: {laid: [['side', 'way:3', '0,0', '0,70000', 'band', null, [28, 28], 0], ['side', 'way:4', '0,30625', '-40000,41342', 'band', null, [13.6, 14.4], 0], ['side', 'way:5', '0,39375', '40000,28658', 'band', null, [13.6, 14.4], 0], ['side', 'way:6', '0,54688', '40000,49424', 'band', null, [7.2, 7.2], 0, [3.4, 0]], ['side', 'way:7', '-20000,35983', '-20000,70000', 'band', null, [7.3, 6.3], 0, [2, 0]]], left: []},
    faces: [14.4, 13.6, 7.3, 7.2, 7.2, 6.3, 2.4],
    j: ['T way:0 way:1', 'end way:1', 'T way:0 way:2', 'end way:2', 'T way:0 way:3', 'end way:3', 'T way:3 way:4', 'end way:4', 'T way:3 way:5', 'end way:5', 'T way:3 way:6', 'end way:6', 'T way:4 way:7', 'end way:7'],
  },
  'a street of the close ends on the first way it meets': {
    said: {laid: [['end', 'way:1', '30000,35000', '40000,40773', 'band', null, [26.5, 29.5], 0], ['side', 'way:2', '-5646,35000', '-1040,70000', 'band', null, [14.9, 14.6], 0], ['side', 'way:3', '2934,35000', '2934,0', 'T', 'way:0', [13.3, 13.3], 0], ['side', 'way:4', '17950,35000', '17950,70000', 'band', null, [7.4, 7.5], 0], ['side', 'way:5', '-3919,48125', '-40000,52873', 'band', null, [7.4, 7.2], 0, [2.7, 0]]], left: []},
    faces: [13.3, 13.3, 7.5, 7.4, 7.4, 7.2, 2.4],
    j: ['T way:0 way:1', 'end way:1', 'T way:1 way:2', 'end way:2', 'T way:1 way:3', 'T way:0 way:3', 'T way:1 way:4', 'end way:4', 'T way:2 way:5', 'end way:5'],
  },
  'no way on its outline': {
    said: {laid: [], left: [['-40000,-40000', 64, 'no way']], far: [['-39000,-39836', 64.3, 'far no way']]},
    faces: [64],
    j: [],
  },
  'cut by water': {
    said: {laid: [['side', 'way:1', '-28000,0', '-36410,70000', 'band', null, [52.2, 3.8], 2], ['side', 'way:2', '-36410,47779', '40000,47779', 'band', null, [35.2, 17], 0], ['side', 'way:3', '-33271,19675', '40000,19675', 'band', null, [13.9, 21.3], 0], ['side', 'way:4', '-36410,43026', '40000,37139', 'band', null, [13.8, 7.5], 2], ['side', 'way:5', '1795,47779', '1795,70000', 'band', null, [8.5, 8.5], 0]], left: []},
    faces: [13.9, 12, 8.5, 8.5, 7.5, 3.8, 2.4, 1.8],
    j: ['T way:0 way:1', 'end way:1', 'T way:1 way:2', 'end way:2', 'T way:1 way:3', 'end way:3', 'T way:1 way:4', 'end way:4', 'T way:2 way:5', 'end way:5'],
  },
  'a hole': {
    said: {laid: [['side', 'way:2', '-20000,0', '-10788,70000', 'band', null, [38.8, 17.2], 0], ['side', 'way:3', '-14818,39375', '-40000,36061', 'band', null, [8.7, 8.5], 0], ['side', 'way:4', '10000,0', '19212,70000', 'band', null, [17.8, 21], 0], ['side', 'way:5', '-13667,48125', '16699,50913', 'T', 'way:4', [15, 6], 0], ['side', 'way:6', '12792,21214', '-17140,21731', 'T', 'way:2', [8.6, 6.4], 0], ['side', 'way:7', '14030,30625', '40000,34043', 'band', null, [9, 8.8], 0]], left: []},
    faces: [9, 8.8, 8.7, 8.6, 8.5, 6.4, 6, 2.4],
    j: ['T way:0 way:2', 'end way:2', 'T way:2 way:3', 'end way:3', 'T way:0 way:4', 'end way:4', 'T way:2 way:5', 'T way:4 way:5', 'T way:4 way:6', 'T way:2 way:6', 'T way:4 way:7', 'end way:7'],
  },
  'just at the bound': {
    said: {laid: [], left: [], far: [['-9000,-12124', 5, 'far no way']]},
    faces: [5],
    j: [],
  },
  'a little above it': {
    said: {laid: [], left: [['-10400,0', 5.2, 'short']]},
    faces: [5.2],
    j: [],
  },
  'near: 4 m before a way': {
    said: {laid: [['join', 'way:1', '5000,10000', '5400,10000', 'T', 'way:2']], left: []},
    faces: [4.5, 3, 1.5],
    j: ['T way:0 way:1', 'T way:0 way:2', 'end way:2', 'T way:1 way:2'],
  },
  'near: 5 m before it': {
    said: null,
    faces: [4.5, 4.5],
    j: ['T way:0 way:1', 'end way:1', 'T way:0 way:2', 'end way:2'],
  },
  'near: the way beside it, not before it': {
    said: null,
    faces: [4.5, 4.5],
    j: ['T way:0 way:1', 'end way:1', 'T way:0 way:2', 'end way:2'],
  },
  'near: the way at 25 degrees': {
    said: {laid: [['join', 'way:1', '5000,10000', '5110,9784', 'T', 'way:2']], ended: [['way:2', '5110,9783', 'way:1', 213]], left: []},
    faces: [4.5, 3.3, 1.2],
    j: ['T way:0 way:1', 'T way:0 way:2', 'T way:1 way:2'],
  },
  'near: the end on the wall': {
    said: null,
    faces: [4.5, 3, 1.5],
    j: ['T way:0 way:1', 'end way:1', 'T way:0 way:2', 'end way:2'],
  },
  'near: an end 10 cm before the wall': {
    said: {laid: [['join', 'way:2', '5300,14950', '5000,15000', 'T', 'way:1']], left: []},
    faces: [4.5, 2.3, 1.5, 0.7],
    j: ['T way:0 way:1', 'end way:1', 'T way:0 way:2', 'T way:1 way:2'],
  },
  'near: of two ends that face each other the first goes on': {
    said: null,
    faces: [4.5, 4.5],
    j: ['T way:0 way:1', 'end way:1', 'T way:0 way:2', 'end way:2'],
  },
  'pair: a street leaves another 10 m before its end': {
    said: {laid: [], ended: [['way:2', '0,10000', 'way:1', 860]], left: []},
    faces: [4.5, 4.5],
    j: ['T way:0 way:1', 'end way:1'],
  },
  'pair: it leaves 12 m before its end': {
    said: null,
    faces: [4.5, 4.5],
    j: ['T way:0 way:1', 'end way:1', 'T way:1 way:2', 'end way:2'],
  },
  'pair: two that cross, the longer goes on': {
    said: {laid: [], ended: [['way:1', '0,10000', 'way:2', 943]], left: []},
    faces: [4.5, 3.9, 0.6],
    j: ['T way:0 way:1', 'T way:0 way:2', 'end way:2', 'T way:1 way:2'],
  },
  'pair: two that cross before the wall, the one that ends on it goes on': {
    said: {laid: [], ended: [['way:2', '0,14100', 'way:1', 1118]], left: []},
    faces: [4.5, 1.8, 1.8, 0.8],
    j: ['T way:0 way:1', 'end way:1', 'T way:0 way:2', 'T way:1 way:2'],
  },
  'far: four pieces and no face above the bound': {
    said: {laid: [['side', 'way:3', '-27500,0', '-34080,-50000', 'band', null, [9.6, 8.4], 0, [4.4, 0]], ['side', 'way:4', '-36500,0', '-29920,50000', 'band', null, [9.6, 8.4], 0, [4.4, 0]], ['side', 'way:5', '37250,0', '30670,-50000', 'band', null, [9, 8], 0, [3.8, 0]], ['side', 'way:6', '28750,0', '35330,50000', 'band', null, [9, 8], 0, [3.8, 0]]], left: []},
    faces: [15, 15, 9.6, 9.6, 9, 9, 8.4, 8.4, 8, 8],
    j: ['T way:0 way:3', 'end way:3', 'T way:0 way:4', 'end way:4', 'T way:0 way:5', 'end way:5', 'T way:0 way:6', 'end way:6'],
  },
  'far: a piece in a face above the bound': {
    said: {laid: [['end', 'way:1', '-20000,10000', '16052,70000', 'band', null, [20.7, 14.3], 0], ['side', 'way:2', '29,43333', '-25000,58372', 'band', null, [6.9, 7.4], 0], ['side', 'way:3', '-4549,35714', '25000,12207', 'band', null, [10.6, 10.1], 0], ['side', 'way:4', '6532,26899', '-3836,0', 'T', 'way:0', [5.4, 5.2], 0]], left: []},
    faces: [10.1, 7.4, 6.9, 5.4, 5.2, 1.5],
    j: ['T way:0 way:1', 'end way:1', 'T way:1 way:2', 'end way:2', 'T way:1 way:3', 'end way:3', 'T way:3 way:4', 'T way:0 way:4'],
  },
};

describe('the close of S5 on towns made by hand', () => {
  it.each(Object.keys(hands))('%s', (name) => {
    const t = town(hands[name]);
    const before = linesOf(t.state);
    const r = closeStreets(t.state);
    expect(said(r)).toEqual(want[name].said);
    expect(facesOf(t.state).filter((x) => x < 150)).toEqual(want[name].faces);
    expect(t.state.junctions.map((j) => `${j.kind} ${j.arms.join(' ')}`)).toEqual(want[name].j);
    expect(strayArms(t.state)).toEqual([]);
    if (r === null) expect(linesOf(t.state)).toEqual(before);
    // The close leaves nothing for a second one but what it names itself.
    const again = closeStreets(t.state);
    expect(again?.laid ?? []).toEqual([]);
    expect(again?.ended ?? []).toEqual([]);
  });
  it('a street of the close is the stage\'s, numbered and kept in its record; one led on keeps its id, and its line is the arena\'s', () => {
    const t = town(hands['a dead end in it']);
    const r = closeStreets(t.state) as CloseRecord;
    expect(r.record.streets.map((s) => [s.way.id, s.way.class, s.way.growthStage, s.index, s.parent])).toEqual([['way:2', 'secondary', 1, 0, 'way:1'], ['way:3', 'secondary', 1, 1, 'way:0'], ['way:4', 'secondary', 1, 2, 'way:1']]);
    expect(t.state.ways.map((w) => w.id)).toEqual(['way:0', 'way:1', 'way:2', 'way:3', 'way:4']);
    const line = linesOf(t.state)[1].slice(6).split(' ');
    expect(t.rec.streets[0].points.map(at).filter((q) => !line.includes(q))).toEqual([]);
  });
  it('two runs are one', () => {
    for (const name of ['a hole', 'cut by water']) {
      const [a, b] = [town(hands[name]), town(hands[name])];
      closeStreets(a.state);
      closeStreets(b.state);
      expect(linesOf(a.state)).toEqual(linesOf(b.state));
    }
  });
});
