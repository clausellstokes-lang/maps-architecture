// M0-c-03 S12 (Q392): a main road that has come to the map's edge leaves the map there and does not run on beside it (`toEdge`, `frameEnds`), on whole towns, S4's roads and
// S5b's alike. Each town is laid from S1 to S5; what is counted is read from the ways in the arena, the numbers of the roads and the gates are those before the round.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { stageText, type LatticePoint, type Seed } from '@plat/kernel';
import type { Gate, Way } from '@plat/model';
import { baseArena, createRegistry, FLAT_BLUEPRINT, registerBase, RIVER_BLUEPRINT, run, type PipelineStage, type S3Slice } from '../../src/index.js';
import { GROUND, key, segDist, wayEdges, wayLine } from './support.js';

type Road = { readonly id: string; readonly stage: number; readonly line: readonly LatticePoint[] };
type Town = { readonly roads: readonly Road[]; readonly gates: number; readonly plaza: readonly LatticePoint[]; readonly inset: (p: LatticePoint) => number; readonly along: (a: LatticePoint, b: LatticePoint) => boolean };

/** The main roads (classes primary and through) of a town, its main gates, and its frame: how far a point stands from it, and whether a piece runs at under 23.6 degrees to the side nearest to its middle. */
const townOf = (kind: 'flat' | 'river', seed: number): Town => {
  const bp = { ...(kind === 'flat' ? FLAT_BLUEPRINT : RIVER_BLUEPRINT), seed: seed as Seed };
  const registry = createRegistry();
  registerBase(registry);
  const stages = registry.products.get('base')?.stages ?? [];
  stages.forEach((s, i) => { if (['S6', 'S8'].includes(stageText(s.id))) stages[i] = { ...s, inputsOf: () => null } as PipelineStage; });
  const { model } = run(registry, bp, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
  const plat = model.kernel.plat(GROUND);
  const slice = model.data.get('s3.slice') as S3Slice;
  const { minX, minY, maxX, maxY } = slice.lattice.frame;
  const lines = wayEdges(plat);
  const ways = (model.data.get('ways') as Way[]).filter((w) => w.class === 'primary' || w.class === 'through');
  const sides = (p: { x: number; y: number }): number[] => [p.x - minX, maxX - p.x, p.y - minY, maxY - p.y];
  return {
    roads: ways.map((w) => ({ id: w.id, stage: w.growthStage, line: wayLine(lines.get(w.id) ?? []) })),
    gates: (model.data.get('gates') as Gate[]).filter((g) => g.kind === 'main').length,
    plaza: slice.plaza.ring,
    inset: (p) => Math.min(...sides(p)),
    along: (a, b) => {
      const at = sides({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      return Math.abs(at.indexOf(Math.min(...at)) < 2 ? b.x - a.x : b.y - a.y) < 0.4 * Math.hypot(b.x - a.x, b.y - a.y);
    },
  };
};
/** The longest stretch, in cm, on which a road stays within 60 m of the frame and runs along it, read every 5 m. */
const besideCm = (t: Town, line: readonly LatticePoint[]): number => {
  let [run, best] = [0, 0];
  for (let i = 0; i + 1 < line.length; i += 1) {
    const [a, b] = [line[i], line[i + 1]];
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(1, Math.round(l / 500));
    for (let k = 0; k < n; k += 1) {
      const [p, q] = [k / n, (k + 1) / n].map((u) => ({ x: a.x + u * (b.x - a.x), y: a.y + u * (b.y - a.y) }) as LatticePoint);
      run = t.inset({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 } as LatticePoint) <= 6000 && t.along(p, q) ? run + l / n : 0;
      best = Math.max(best, run);
    }
  }
  return best;
};
const beside = (t: Town): string[] => t.roads.filter((r) => besideCm(t, r.line) >= 6000).map((r) => r.id);
/** The ends of main roads that no other road holds, that stand off the frame's line and not on the plaza. */
const looseOff = (t: Town): string[] => {
  const held = new Map<string, number>();
  for (const r of t.roads) for (const p of new Set(r.line.map(key))) held.set(p, (held.get(p) ?? 0) + 1);
  const onPlaza = (p: LatticePoint): boolean => t.plaza.some((a, i) => segDist(p, a, t.plaza[(i + 1) % t.plaza.length]) < 26);
  return t.roads.flatMap((r) => [r.line[0], r.line[r.line.length - 1]].filter((p) => held.get(key(p)) === 1 && t.inset(p) > 50 && !onPlaza(p)).map((p) => `${r.id} ${key(p)}`));
};
const byStage = (t: Town): number[] => [1, 2, 3].map((k) => t.roads.filter((r) => r.stage === k).length);
const sha = (x: unknown): string => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
const lineOf = (t: Town, id: string): string[] => t.roads.find((r) => r.id === id)?.line.map(key) ?? [];

describe("no main road runs along the map's edge (c-03 S12)", () => {
  // The road named ran beside the edge before the round, so many metres.
  it.each([
    ['flat', 52, 'way:3', 221, [16, 5, 0], 8],
    ['river', 55, 'way:9', 582, [13, 2, 5], 14],
    ['flat', 19, 'way:3', 172, [10, 3, 5], 13],
    ['river', 21, 'way:70', 410, [10, 3, 5], 13],
    ['flat', 13, 'way:24', 486, [10, 3, 5], 13],
    ['flat', 9, 'way:20', 353, [8, 4, 5], 12],
  ] as const)('%s CITY %i: none for 60 m or more (%s before: %i m), every loose end on the frame, as many roads and gates as before', { timeout: 300_000 }, (kind, seed, _way, _m, roads, gates) => {
    const t = townOf(kind, seed);
    expect(beside(t)).toEqual([]);
    expect(looseOff(t)).toEqual([]);
    expect(byStage(t)).toEqual(roads);
    expect(t.gates).toBe(gates);
  });

  it('flat CITY 27, whose roads all go straight out: every main road the same to the centimetre as before', { timeout: 300_000 }, () => {
    const t = townOf('flat', 27);
    expect(beside(t)).toEqual([]);
    expect(byStage(t)).toEqual([8, 4, 4]);
    expect(sha(t.roads.map((r) => [r.id, r.stage, r.line.map(key)]))).toBe('9b47d281f7fdd797');
  });

  it('river CITY 76: way:101 comes to the edge on one even slant, 73 m within 60 m of it, and is the same line as before; no other road runs beside it', { timeout: 300_000 }, () => {
    const t = townOf('river', 76);
    expect(beside(t)).toEqual(['way:101']);
    expect(looseOff(t)).toEqual([]);
    expect(byStage(t)).toEqual([16, 5, 0]);
    expect(sha(lineOf(t, 'way:101'))).toBe('876edc3906523821');
  });
});
