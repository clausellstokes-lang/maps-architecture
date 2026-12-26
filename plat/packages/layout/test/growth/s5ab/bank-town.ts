// The made towns by a river that bounds their walls (M0-c-04 S14 and S20): a straight river whose numbers are known by hand, east of a
// town of 220 ha, its stages laid one by one; and what the tests read of them.
import { expect } from 'vitest';
import type { Stream } from '@plat/kernel';
import { flatFixture, growthStart, HA_CM2, mainRoadsStep, mainRoadStream, traceStep, type DeckSegment, type GrowthStage, type GrowthState, type Site, type StageBoundary } from '../../../src/index.js';
import type { Bank } from '../../../src/siting/bank.js';
import { handBuildRiver, runSite } from '../../backbone/support.js';
import { gateLawWith, P } from './support.js';

/** The half side (cm) of a made river: it runs out of a frame of 900 ha at both ends. */
export const HIGH = 152_000;

export interface Made {
  seed?: number;
  /** The river's near bank (cm east of the centre) and its width. */
  x?: number;
  w?: number;
  between?: boolean;
  limit?: number;
  /** The far bank north of 300 m, where the river is narrower or wider there; and its decks. */
  north?: number;
  decks?: DeckSegment[];
  /** One wall about it all in place of two. */
  one?: boolean;
}

/** A town of 220 ha in two walls, the second 2.5 times the first, a river of 60 m 260 m east of its centre with one bridge due east. */
export function town(o: Made = {}): GrowthState {
  const { seed = 5, x = 26_000, w = 6_000, between = true, limit = 20, north } = o;
  const decks = o.decks ?? [{ id: 'bridge:0', a: P(x, 0), b: P(x + w, 0) }];
  const ring = north === undefined ? [P(x, -HIGH), P(x + w, -HIGH), P(x + w, HIGH), P(x, HIGH)] : [P(x, -HIGH), P(x + w, -HIGH), P(x + w, 25_000), P(north, 30_000), P(north, HIGH), P(x, HIGH)];
  const site: Site = flatFixture(seed, { frameAreaHa: 900, walledHa: 220, rings: { ...(o.one === true ? { walls: 1 } : { walls: 2, growth: 2.5 }), riverLimitM: limit, between }, water: { faces: [ring], decks } });
  const run = runSite(site, { prepare: (k) => handBuildRiver(k, ring, decks) });
  return growthStart({ slice: run.slice, commit: run.commit, s4: run.s4, kernel: run.k, water: run.water });
}

/** Stage k's S5a and S5b, and its wall; a refusal throws. `weight`: the numbers the land outside the last wall is shared by, in place of the town's. */
export function stage(state: GrowthState, k: number, weight?: Stream): GrowthStage & { boundary: StageBoundary } {
  const m = mainRoadsStep(state, k, STREAMS.get(state) ?? STREAMS.set(state, mainRoadStream(state.slice)).get(state)!, weight);
  if (!m.ok) throw new Error(`bank-town: stage ${String(k)}: ${m.code} ${m.detail}`);
  const t = traceStep(state, k);
  if (!t.ok) throw new Error(`bank-town: the wall of stage ${String(k)}: ${t.code} ${t.detail}`);
  return t.value as GrowthStage & { boundary: StageBoundary };
}
const STREAMS = new WeakMap<GrowthState, ReturnType<typeof mainRoadStream>>();

export const bankOfTown = (g: GrowthState): Bank => g.slice.bankLater as Bank;
/** The dry nodes of a selection where `where` holds, in hectares. */
export function haOf(g: GrowthState, selected: Uint8Array, where: (i: number) => boolean): number {
  const l = g.slice.lattice;
  return (selected.reduce((n, v, i) => n + (v === 1 && l.water[i] === 0 && where(i) ? 1 : 0), 0) * l.cellAreaCm2) / HA_CM2;
}
/** Is a stage's land the asked land to a cell? The last one's with the land of its loose clusters, those a later road took away among them. */
export function exactLand(g: GrowthState, s: GrowthStage): void {
  const b = s.boundary as StageBoundary;
  const loose = (s.outside?.clusters.clusters ?? []).reduce((n, c) => n + c.landCm2, 0);
  expect(Math.abs(b.set.landCm2 + loose - b.askedCm2)).toBeLessThanOrEqual(g.slice.lattice.cellAreaCm2);
}
/** The standing roads that lead to dry land beyond the river, before stage `k`: the nodes of each from the selection of stage `k` − 1 to that land. */
export function roadsOver(g: GrowthState, k: number): { nodes: readonly number[]; way: readonly number[] }[] {
  const held = g.stages[k - 2].boundary?.set.selected ?? new Uint8Array(0);
  return [...g.outward, ...g.stages.slice(0, k - 1).flatMap((s) => s.roads)].flatMap(({ nodes }) => {
    const from = nodes.reduce((m, v, i) => (held[v] === 1 ? i : m), -1);
    const to = nodes.findIndex((v, i) => i > from && bankOfTown(g).own[v] === 0 && g.slice.lattice.water[v] === 0);
    return from < 0 || to < 0 ? [] : [{ nodes, way: nodes.slice(from + 1, to) }];
  });
}

/** The numbers a last stage reads first: 0.5 for the town's fall, `roads` by a road's place in the list, then 0.5 wherever it asks. */
export function drawn(roads: readonly number[]): Stream {
  let i = 0;
  const next = (): number => [0.5, ...roads][i++] ?? 0.5;
  return { float01: next } as unknown as Stream;
}

/** The town with cells of walls.json's `gateLaw` at other values, read by its last stage alone. */
export function withCells(g: GrowthState, cells: Parameters<typeof gateLawWith>[0]): GrowthState {
  return { ...g, slice: { ...g.slice, site: { ...g.slice.site, tables: gateLawWith(cells, g.slice.site.tables) } } };
}

/** The land of a selection's parts, each joined by the lattice's steps over its nodes, the largest first (ha). */
export function partsOf(g: GrowthState, selected: Uint8Array): number[] {
  const { adjacency, water, cellAreaCm2 } = g.slice.lattice;
  const seen = new Uint8Array(selected.length);
  const out: number[] = [];
  selected.forEach((v, i) => {
    if (v !== 1 || seen[i] === 1) return;
    seen[i] = 1;
    const part = [i];
    for (const u of part) {
      for (let d = 0; d < 6; d += 1) {
        const w = adjacency[6 * u + d];
        if (w === -1 || selected[w] !== 1 || seen[w] === 1) continue;
        seen[w] = 1;
        part.push(w);
      }
    }
    out.push((part.filter((u) => water[u] === 0).length * cellAreaCm2) / HA_CM2);
  });
  return out.sort((a, b) => b - a);
}
