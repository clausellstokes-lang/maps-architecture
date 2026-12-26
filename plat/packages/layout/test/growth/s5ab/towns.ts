// Whole towns for the pins of the land outside the last wall (M0-c-04 hardening round S15): each derived through S6 of the base
// registration as it is shipped, and through S5 again with cells of walls.json's `gateLaw` at other values, so that one line of the round is
// off; and the readers the comparisons use, written here from the arena's own tables.
import { faceRings, idOf, isFaceLive, stageText, type LatticePoint, type Plat, type Seed } from '@plat/kernel';
import { baseArena, createRegistry, registerBase, run, type BaseBlueprint, type GrowthState, type S6Output } from '../../../src/index.js';
import type { StageBoundary } from '../../../src/growth/boundary.js';
import { capacityStep, faceLocator } from '../../../src/growth/capacity.js';
import { mainRoadsStep, mainRoadStream, traceStep, type OutsideReport } from '../../../src/growth/mainRoads.js';
import { growthRecord, growthStep, growthStreams, keepRecord, type S5cRecord } from '../../../src/growth/proposals.js';
import { pruneAndTrim } from '../../../src/growth/prune.js';
import { deriveToS5 } from './sitefix.js';
import { gateLawWith, insideRing, meetings, ringDist, roleEdges, segDist } from './support.js';

type Pt = { readonly x: number; readonly y: number };

/** A town through S6. */
export interface Town {
  readonly state: GrowthState;
  readonly s6: S6Output;
  readonly plat: Plat;
  readonly warnings: Readonly<Record<string, number>>;
  readonly refused: readonly string[];
}

/** The base registration through S6 (S8 left out). */
export function throughS6(bp: BaseBlueprint, seed: number): Town {
  const registry = createRegistry();
  registerBase(registry);
  const stages = registry.products.get('base')?.stages ?? [];
  stages.splice(stages.findIndex((s) => stageText(s.id) === 'S8'), 1);
  const out = run(registry, { ...bp, seed: seed as Seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
  const { data, plats } = out.model;
  return {
    state: data.get('s5.growth') as GrowthState,
    s6: data.get('s6') as S6Output,
    plat: plats.get('ground/0') as Plat,
    warnings: out.report.stages.find((s) => s.name === 'S6')?.warnings ?? {},
    refused: out.report.bugs.map((b) => `${b.stage} ${b.cls}`),
  };
}

/**
 * The town through S5 alone, with cells of the gate law at other values: they are read by its last stage only, whose own streets are
 * not grown (the comparisons read its edge and the stages before it).
 */
export function throughS5(bp: BaseBlueprint, seed: number, cells: Parameters<typeof gateLawWith>[0]): GrowthState {
  const begun = deriveToS5(bp, seed, 'default');
  const { slice } = begun;
  const state: GrowthState = { ...begun, slice: { ...slice, site: { ...slice.site, tables: gateLawWith(cells, slice.site.tables) } } };
  const picks = mainRoadStream(slice);
  const streams = growthStreams(slice);
  const must = <T>(r: { ok: true; value: T } | { ok: false; code: string; detail: string }): T => {
    if (!r.ok) throw new Error(`towns: ${r.code} ${r.detail}`);
    return r.value;
  };
  for (let k = 1; k <= slice.site.land.stagesHa.length; k += 1) {
    if (k > 1) {
      must(mainRoadsStep(state, k, picks));
      must(traceStep(state, k));
    }
    if (k === slice.site.land.stagesHa.length) break;
    const record = must(growthStep(state, k, streams));
    keepRecord(state, record);
    must(pruneAndTrim({ state, k, record }));
    must(capacityStep(state, k, streams));
  }
  return state;
}

export const lastEdge = (s: GrowthState): StageBoundary => s.stages[s.stages.length - 1].boundary as StageBoundary;
export const lastWall = (s: GrowthState): readonly LatticePoint[] => s.stages.filter((x) => x.wall !== null).at(-1)?.wall as readonly LatticePoint[];
export const shared = (s: GrowthState): OutsideReport => s.stages[s.stages.length - 1].outside as OutsideReport;
export const grownLast = (s: GrowthState): S5cRecord => growthRecord(s, s.stages.length) as S5cRecord;

/** The first nodes outside of the roads that leave the last wall's stage, by the road's place in the list: what the reaches are read from. */
export function gateNodes(s: GrowthState): Map<number, LatticePoint> {
  const before = [...s.stages].slice(0, -1).reverse().find((x) => x.boundary !== null)?.boundary?.set.selected ?? new Uint8Array(0);
  const out = new Map<number, LatticePoint>();
  const list = [...s.outward, ...s.stages.slice(0, -1).flatMap((x) => x.roads)];
  const taken = new Set<number>();
  list.forEach(({ nodes }, i) => {
    nodes.forEach((v, j) => {
      if (before[v] === 1 || !(before[nodes[j - 1]] === 1 || before[nodes[j + 1]] === 1) || taken.has(v)) return;
      taken.add(v);
      if (!out.has(i)) out.set(i, s.slice.lattice.points[v]);
    });
  });
  return out;
}

/** The wall's main gates: where the ways that stood before the last stage pass its line. */
export function wallGates(s: GrowthState): Pt[] {
  const k = s.stages.length;
  const edges = roleEdges(s.kernel.plat(s.key), 'way');
  return s.ways.filter((w) => w.growthStage < k && (w.class === 'primary' || w.class === 'through')).flatMap((w) => meetings(edges.get(w.id) ?? [], lastWall(s)));
}

/** What the earlier stages of two runs of one town have not alike: walls, gates, and the lines of the older ways, to `cm`. */
export function earlierApart(a: GrowthState, b: GrowthState, cm: number): string[] {
  const out: string[] = [];
  const k = a.stages.length;
  if (b.stages.length !== k) return ['the number of stages'];
  for (let i = 0; i < k - 1; i += 1) {
    const [p, q] = [a.stages[i], b.stages[i]];
    if (JSON.stringify(p.wall) !== JSON.stringify(q.wall)) out.push(`the wall of stage ${String(i + 1)}`);
    if (JSON.stringify(p.gates.map((g) => [g.id, g.way])) !== JSON.stringify(q.gates.map((g) => [g.id, g.way]))) out.push(`the gates of stage ${String(i + 1)}`);
  }
  const [ea, eb] = [a, b].map((s) => roleEdges(s.kernel.plat(s.key), 'way'));
  const old = (s: GrowthState): string[] => s.ways.filter((w) => w.growthStage < k).map((w) => `${w.id} ${w.class}`);
  if (JSON.stringify(old(a)) !== JSON.stringify(old(b))) return [...out, 'the older ways'];
  for (const w of a.ways.filter((x) => x.growthStage < k)) {
    const [p, q] = [ea.get(w.id) ?? [], eb.get(w.id) ?? []];
    const far = (from: typeof p, to: typeof p): number => {
      const at = new Set(to.flat().map((v) => `${String(v.x)},${String(v.y)}`));
      return Math.max(0, ...from.flat().filter((v) => !at.has(`${String(v.x)},${String(v.y)}`)).map((v) => Math.min(...to.map(([c, d]) => segDist(v, c, d)))));
    };
    const off = Math.max(far(p, q), far(q, p));
    if (off > cm) out.push(`${w.id} by ${off.toFixed(1)} cm`);
  }
  return out;
}

/** The owner of the L1 face at a point, or '' for none. */
export function ownerAt(p: Plat): (q: Pt) => string {
  const at = faceLocator(p);
  return (q) => {
    const f = at(Math.round(q.x), Math.round(q.y)) ?? at(Math.round(q.x) + 1, Math.round(q.y));
    const h = f === null ? -1 : p.faces[1].owner[f];
    return h < 0 ? '' : idOf(p, h);
  };
}

/** Per district whether any of its faces lies inside the last wall. */
export function districtsInside(t: Town): number {
  const wall = lastWall(t.state);
  const ids = new Set(t.s6.districts.map((d) => d.id));
  const inside = new Set<string>();
  for (let f = 0; f < t.plat.slots.face[1].top; f += 1) {
    if (!isFaceLive(t.plat, 1, f)) continue;
    const h = t.plat.faces[1].owner[f];
    const id = h < 0 ? '' : idOf(t.plat, h);
    if (!ids.has(id) || inside.has(id)) continue;
    // The point of its outline, corners and middles, that lies farthest from the wall.
    const pts = faceRings(t.plat, 1, f).flatMap((r) => r.flatMap((a, i): Pt[] => [a, { x: (a.x + r[(i + 1) % r.length].x) / 2, y: (a.y + r[(i + 1) % r.length].y) / 2 }]));
    if (insideRing(wall, pts.reduce((m, q) => (ringDist(q, wall) > ringDist(m, wall) ? q : m)))) inside.add(id);
  }
  return inside.size;
}

/** The points of a line, or of a ring, `cm` apart. */
export function stepped(line: readonly Pt[], closed: boolean, cm: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i + (closed ? 0 : 1) < line.length; i += 1) {
    const [a, b] = [line[i], line[(i + 1) % line.length]];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / cm));
    for (let k = 0; k < n; k += 1) out.push({ x: a.x + (k / n) * (b.x - a.x), y: a.y + (k / n) * (b.y - a.y) });
  }
  return closed ? out : [...out, line[line.length - 1]];
}
export const lineDist = (p: Pt, line: readonly Pt[]): number => Math.min(...line.slice(1).map((q, i) => segDist(p, line[i], q)));
