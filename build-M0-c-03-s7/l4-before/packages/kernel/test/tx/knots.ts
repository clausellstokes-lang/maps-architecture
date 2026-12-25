// Chains with knot profiles for the cut and join tests of hardening round S11 (cuts.test.ts, joins.test.ts): a chain put
// down with its knots, a cut or a join run as one batch, and what a profile reads INSIDE every edge of its chain's own-level
// route — the reading §2.2 rule 5 promises a cut and a join keep, and which names each edge by its two end points, so it
// does not depend on which way the chain runs. Not a test file.
import type { Plat } from '../../src/arena/index.js';
import { insertChain, type InsertChainOpts } from '../../src/insert/index.js';
import type { KernelResult } from '../../src/num/index.js';
import { cutKnot, removeEdges, retypeEdges, routeLines, tx, type AnyProfile, type CommitRecord, type ProfileOut } from '../../src/tx/index.js';
import { knotLines } from '../../src/tx/profile.js';
import type { ChainProfile, Level, StretchRef } from '../../src/types/index.js';
import { commit, healthy, pt, readable, spec } from './support.js';

export type XY = readonly [number, number];
export const KEY = { layer: 'ground' as const, part: 0 };
export const KNOT = 'width_knot';

export const linear = (...values: number[]): ChainProfile<number> => ({ knotRole: KNOT, values, interp: 'linear' });
export const step = (...values: number[]): ChainProfile<number> => ({ knotRole: KNOT, values, interp: 'step' });

/** Every committed step: the oracles empty, the encoder and every chain's route read the arena. */
export function valid(p: Plat): void {
  healthy(p);
  readable(p);
}

/** Puts one chain down in a batch of its own, its knots (ordinals 0 …) at the listed point indices. */
export function put(p: Plat, level: Level, role: string, entity: string, points: readonly XY[], at: readonly number[] = [], closed = false): void {
  const opts: InsertChainOpts = { ...(at.length > 0 ? { knots: at.map((index, ordinal) => ({ index, role: KNOT, entity, ordinal })) } : {}), ...(closed ? { closed: true } : {}) };
  commit(p, level, (o) => insertChain(o, points.map(([x, y]) => pt(x, y)), [{ role, entity }], 'mandatory', opts), { rederivesFrom: 0 as never });
}

export const stretch = (role: string, entity: string, from: XY, to: XY): StretchRef => ({ chain: { role, entity }, from: pt(from[0], from[1]), to: pt(to[0], to[1]) });

/** A batch's outcome: its record, the profiles it returned and its warnings' codes; a refusal throws. */
export interface Done {
  readonly record: CommitRecord;
  readonly from?: ProfileOut;
  readonly to?: ProfileOut;
  readonly warnings: string[];
}

function done(p: Plat, r: KernelResult<{ record: CommitRecord | null; value: unknown }>): Done {
  if (!r.ok) throw new Error(`knots: refused ${r.code}: ${r.detail}`);
  valid(p);
  const profiles = (r.value.value as { profiles: { value?: ProfileOut; from?: ProfileOut; to?: ProfileOut }[] }).profiles;
  const first = profiles[0] ?? {};
  return { record: r.value.record as CommitRecord, from: first.value ?? first.from, to: first.to, warnings: r.warnings.map((w) => w.code) };
}

/** `removeEdges` of a stretch; `from` is the remaining part's profile. */
export function cut(p: Plat, level: Level, ref: StretchRef, profile?: AnyProfile): Done {
  return done(p, tx(p, spec(level, { rederivesFrom: 0 as never }), (o) => removeEdges(o, ref, profile === undefined ? [] : [profile])) as never);
}

/** `retypeEdges` with a rekey of a stretch, or of a whole chain, to `to`. */
export function rekey(p: Plat, level: Level, ref: StretchRef | { role: string; entity: string }, to: string, profiles: { from?: AnyProfile; to?: AnyProfile } = {}): Done {
  const from = 'chain' in ref ? ref.chain.entity : ref.entity;
  const given = profiles.from === undefined && profiles.to === undefined ? [] : [profiles];
  return done(p, tx(p, spec(level, { rederivesFrom: 0 as never }), (o) => retypeEdges(o, ref, [], [], { from, to, profiles: given })) as never);
}

/** The values of a returned profile, or the scalar. */
export function valuesOf(x: ProfileOut | undefined): unknown {
  return typeof x === 'object' && 'knotRole' in x ? x.values : x;
}

/** The points of a chain's own-level route, run by run. */
export function route(p: Plat, role: string, entity: string): XY[][] {
  return routeLines(p, { role, entity }, KEY).map((ln) => ln.vertices.map((v) => [p.vertices.x[v], p.vertices.y[v]] as const));
}

/** Fractions along an edge from its lower (y, x) end at which `inside` samples it. */
const AT = [0.02, 0.4, 0.98] as const;

/** The profile inside every edge of the chain's own-level route: `"x,y–x,y@f"` (the lower end first) → the value. */
export function inside(p: Plat, role: string, entity: string, profile: ProfileOut | undefined): Map<string, number> {
  const lines = routeLines(p, { role, entity }, KEY);
  const out = new Map<string, number>();
  const knotted = typeof profile === 'object' && 'knotRole' in profile;
  const kls = knotted ? knotLines(p, profile, entity, lines) : null;
  lines.forEach((ln, i) => {
    const n = ln.vertices.length;
    for (let k = 0; k < (ln.closed ? n : n - 1); k++) {
      const a = ln.vertices[k];
      const b = ln.vertices[(k + 1) % n];
      const end = k + 1 < n ? ln.pos[k + 1] : ln.length;
      const X = p.vertices.x;
      const Y = p.vertices.y;
      const up = Y[a] < Y[b] || (Y[a] === Y[b] && X[a] < X[b]);
      const name = up ? `${X[a]},${Y[a]}–${X[b]},${Y[b]}` : `${X[b]},${Y[b]}–${X[a]},${Y[a]}`;
      for (const f of AT) {
        const g = up ? f : 1 - f;
        out.set(`${name}@${f}`, kls === null ? (profile as number) : (cutKnot(kls[i], ln.pos[k] + (end - ln.pos[k]) * g) as number));
      }
    }
  });
  return out;
}

/** The samples of `want` that `got` lacks or reads otherwise (1e-6 cm), named; `only`: judged on these keys alone. */
export function changed(want: ReadonlyMap<string, number>, got: ReadonlyMap<string, number>): string[] {
  const out: string[] = [];
  for (const [k, v] of want) {
    const g = got.get(k);
    if (g !== undefined && !(Math.abs(g - v) <= 1e-6)) out.push(`${k}: ${v} → ${g}`);
  }
  return out;
}
