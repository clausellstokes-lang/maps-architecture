// The cases of register/s18-gates.json (round S18) as gates.test.ts and certificate.test.ts replay them: B-FUZZ logs in the
// framed 4 000 cm square, trimmed overlay logs in an empty wide arena, inputs of register/s15-routerset.json by their id.
import { readFileSync } from 'node:fs';
import { expect } from 'vitest';
import type { Plat } from '../../../src/arena/index.js';
import type { Level } from '../../../src/types/index.js';
import { countedRefusal } from './caps.js';
import { framed, ins, tx, wideArena } from './support.js';

export type P2 = readonly [number, number];
export interface Chain {
  readonly level: Level;
  readonly cls: 'mandatory' | 'optional';
  readonly closed: boolean;
  readonly points: readonly P2[];
  readonly pinned?: readonly number[];
  readonly entity: string;
  readonly role: string;
}
export interface GateCase {
  readonly name: string;
  readonly shape: string;
  readonly seed?: string;
  readonly role?: string;
  /** A B-FUZZ case's chains, into the framed 4 000 cm square … */
  readonly log?: readonly Omit<Chain, 'role'>[];
  /** … or two-point chains one by one into an empty wide arena, or an input of register/s15-routerset.json. */
  readonly segments?: readonly (readonly P2[])[];
  readonly routerSet?: string;
  readonly refusedOnBase: string;
  readonly refused?: string;
  readonly warnings: readonly { readonly code: string; readonly count: number }[];
  readonly placed: readonly P2[];
}
export const REGISTER = JSON.parse(readFileSync(new URL('./register/s18-gates.json', import.meta.url), 'utf8')) as { readonly cases: GateCase[]; readonly refused: GateCase[]; readonly level: GateCase[]; readonly cut: (GateCase & { readonly segment: readonly [P2, P2] })[] };
const ROUTER_SET = (JSON.parse(readFileSync(new URL('./register/s15-routerset.json', import.meta.url), 'utf8')) as { cases: { id: string; gridCellCm: number; frame: P2[]; segments: P2[][]; refused: string }[] }).cases;

/** The refusal register/s15-routerset.json records of each of its inputs. */
export const ROUTER_SET_REFUSED: ReadonlyMap<string, string> = new Map(ROUTER_SET.map((c) => [c.id, c.refused]));

/** A case's arena with every chain but the last inserted, and the last. */
export function standing(c: GateCase): { readonly p: Plat; readonly last: Chain } {
  const overlay = (points: readonly P2[], i: number): Chain => ({ level: 0, cls: 'mandatory', closed: false, points, entity: `arr:s${i}`, role: 'invisible' });
  let p = framed(4000);
  let chains: Chain[] = (c.log ?? []).map((k) => ({ ...k, role: c.role ?? 'way' }));
  if (c.segments !== undefined) {
    p = wideArena(4096);
    chains = c.segments.map(overlay);
  } else if (c.routerSet !== undefined) {
    const set = ROUTER_SET.find((s) => s.id === c.routerSet);
    if (set === undefined) throw new Error(`no router-set input ${c.routerSet}`);
    expect(set.refused).toBe(c.refusedOnBase);
    p = wideArena(set.gridCellCm);
    chains = [{ ...overlay(set.frame, -1), closed: true, entity: 'arr:frame' }, ...set.segments.map(overlay)];
  }
  for (const k of chains.slice(0, -1)) {
    const r = insert(p, k);
    if (!r.ok) expect(countedRefusal(r.code, r.detail), `${k.entity} ${r.code} ${r.detail}`).toBe(false);
  }
  return { p, last: chains[chains.length - 1] };
}

export const optsOf = (k: Chain): { closed: boolean; pinned?: readonly number[] } => ({ closed: k.closed, ...(k.pinned === undefined ? {} : { pinned: k.pinned }) });
/** Inserts a chain of a case. */
export const insert = (p: Plat, k: Chain, workLimit?: number): ReturnType<typeof ins> => ins(tx(p, k.level, workLimit), k.points, [{ role: k.role, entity: k.entity }], k.cls, optsOf(k));
