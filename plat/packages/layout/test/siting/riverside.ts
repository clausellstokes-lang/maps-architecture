// Test support of M0-c-01's round S21, read by its five test files: towns made with a river, CITY towns on the grounds that have one,
// how far a slice's square stands from the water, and the main street S4 committed from the square to a gate.
import { ok, stageText, type Cm, type LatticePoint, type Seed } from '@plat/kernel';
import { riverStrategy, type RiverStrategy } from '@plat/site';
import { loadWorkLimits } from '@plat/tables';
import type { S4Output } from '../../src/backbone/stage.js';
import { baseArena, createRegistry, FLAT_BLUEPRINT, flatFixture, hydroCellsLimit, insideRing, registerBase, RIVER_BLUEPRINT, run, type BaseBlueprint, type DeckSegment, type S3Slice, type Site } from '../../src/index.js';
import { distToSegment2, type XY } from '../../src/siting/geom.js';
import { P, RELIEF_60 } from './support.js';

/** The half side (cm) of a made river: it runs out of a frame of 900 ha at both ends. */
export const HIGH = 152_000;
/** A river `w` cm wide whose west bank is the line at `x`. */
export const straight = (x: number, w: number): LatticePoint[] => [P(x, -HIGH), P(x + w, -HIGH), P(x + w, HIGH), P(x, HIGH)];
export const box = (x0: number, y0: number, x1: number, y1: number): LatticePoint[] => [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)];
export const deck = (id: number, a: LatticePoint, b: LatticePoint): DeckSegment => ({ id: `bridge:${String(id)}`, a, b });

export interface Made {
  seed?: number;
  x?: number;
  w?: number;
  limit?: number;
  ha?: number;
  frameHa?: number;
  /** Two walls with this growth; without it one. */
  growth?: number;
  faces?: LatticePoint[][];
  decks?: DeckSegment[];
}

/** bank.test.ts's town: 100 ha on a flat frame of 900 ha, a river `w` wide 150 m east of its centre with one deck on the way due east. */
export function made({ seed = 5, x = 15_000, w = 6_000, limit = 20, ha = 100, frameHa = 900, growth, faces, decks }: Made = {}): Site {
  const walls = growth === undefined ? { walls: 1 as const } : { walls: 2 as const, growth };
  return flatFixture(seed, { frameAreaHa: frameHa, walledHa: ha, rings: { ...walls, riverLimitM: limit, between: false }, water: { faces: faces ?? [straight(x, w)], decks: decks ?? [deck(0, P(x, 0), P(x + w, 0))] } });
}

/** The same town with its river 60 m wide turned `deg` degrees about the centre, the deck with it. */
export function turned(seed: number, deg: number, x = 15_000): Site {
  const t = (deg * Math.PI) / 180;
  const at = (px: number, py: number): LatticePoint => P(Math.round(px * Math.cos(t) - py * Math.sin(t)), Math.round(px * Math.sin(t) + py * Math.cos(t)));
  const far = 400_000;
  return made({ seed, faces: [[at(x, -far), at(x + 6_000, -far), at(x + 6_000, far), at(x, far)]], decks: [deck(0, at(x, 0), at(x + 6_000, 0))] });
}

/** The site spike's `coarse` rivers (R12-5's `hydroCoarsen`). */
function coarseRivers(): RiverStrategy {
  const wl = loadWorkLimits();
  return Object.freeze({
    rivers(bp, terrain, water, ctx, k) {
      const limit = hydroCellsLimit(terrain, ctx.tables, ctx.rung.rung as Parameters<typeof hydroCellsLimit>[2], wl);
      return riverStrategy({ hydroCoarsen: true, hydroCellsLimit: limit }).rivers(bp, terrain, water, ctx, k);
    },
  } satisfies RiverStrategy);
}

const RELIEF_3000: BaseBlueprint = {
  ...RIVER_BLUEPRINT,
  site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0 as Cm, y: 0 as Cm }, radiusM: 1200, heightM: 3000 }], river: RIVER_BLUEPRINT.site.river ?? null },
  terrain: 'base',
};
export type Ground = 'flat' | 'river' | 'relief-60' | 'coarse' | 'relief-3000';
const GROUNDS: Readonly<Record<Ground, BaseBlueprint>> = { flat: FLAT_BLUEPRINT, river: RIVER_BLUEPRINT, 'relief-60': RELIEF_60, coarse: { ...RELIEF_60, river: 'coarse' }, 'relief-3000': RELIEF_3000 };

/** CITY `seed` of a ground through S1 and S3, and S4 where `s4` asks it; a stage that refuses throws. */
export function town(ground: Ground, seed: number, s4 = false): { s: S3Slice; s4: S4Output } {
  const registry = createRegistry();
  registerBase(registry);
  registry.river.set('coarse', coarseRivers());
  const product = registry.products.get('base');
  if (product === undefined) throw new Error('riverside: the registry holds no base product');
  const last = s4 ? ['S1', 'S3', 'S4'] : ['S1', 'S3'];
  product.stages.splice(0, product.stages.length, ...product.stages.map((s) => (last.includes(stageText(s.id)) ? s : Object.freeze({ ...s, run: () => ok({}) }))));
  const bp: BaseBlueprint = GROUNDS[ground];
  const { model, report } = run(registry, { ...bp, seed: seed as Seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
  if (report.bugs.length > 0) throw new Error(`riverside: ${ground} ${String(seed)}: ${report.bugs.map((b) => `${b.stage} ${b.cls}`).join('; ')}`);
  return { s: model.data.get('s3.slice') as S3Slice, s4: model.data.get('s4') as S4Output };
}

/** The least distance (cm) between two closed lines, or a closed line and a segment, that do not cross: from a corner of the one to a side of the other. */
export function gap(a: readonly XY[], b: readonly XY[]): number {
  const from = (p: readonly XY[], q: readonly XY[]): number => Math.min(...p.map((c) => Math.min(...q.map((d, i) => distToSegment2(c, d, q[(i + 1) % q.length])))));
  return Math.sqrt(Math.min(from(a, b), from(b, a)));
}

/** The least distance (cm) of a slice's square from the water, −1 where it stands in it. */
export function offWater(s: S3Slice): number {
  const { ring } = s.plaza;
  const { faces } = s.site.water;
  if (faces.some((f) => ring.some((p) => insideRing(f, p, true)) || f.some((p) => insideRing(ring, p, true)))) return -1;
  return Math.min(...faces.map((f) => gap(ring, f)));
}

/** The main street S4 committed from the square to gate `ordinal`, inside the wall: whether it runs from a corner of the square to the gate, and the bridges it takes. */
export function streetTo(s: S3Slice, s4: S4Output, ordinal: number): { joined: boolean; bridges: string[] } {
  const r = s4.routes.find((q) => q.id === `gate:${String(ordinal)}/in`);
  const at = s.gates.find((g) => g.ordinal === ordinal)?.at;
  if (r === undefined || at === undefined) return { joined: false, bridges: [] };
  const same = (p: XY, q: XY): boolean => p.x === q.x && p.y === q.y;
  const ends = [r.points[0].at, r.points[r.points.length - 1].at];
  return { joined: ends.some((p) => same(p, at)) && ends.some((p) => s.plaza.ring.some((q) => same(p, q))), bridges: r.spans.map((x) => x.bridge) };
}
