// The band certificate (certificate.ts) asked of a chain as step 1 leaves it (round S18, LINE 3): the segments are step
// 1's points run by run (M0-a-04's `decimate`, tested on its own). B-FUZZ and the fidelity property ask it of every
// refusal the fidelity bound causes, tallied certified (a cut: no lawful route exists) and open apart (caps.ts); with
// PLAT_CERTIFY_COMMITS set they ask it of every chain BEFORE its insertion too, and a cut on a chain that commits fails
// the run: the certificate's soundness measured on the kernel's own commits (a step of the round's chain at a recorded
// seed, about a second a chain — never an ordinary run).
import { expect } from 'vitest';
import type { Plat } from '../../../src/arena/index.js';
import { insertTx } from '../../../src/insert/classes.js';
import { decimate } from '../../../src/insert/decimate.js';
import type { Level } from '../../../src/types/index.js';
import { certify, type Cut, type P2, type Rules } from './certificate.js';

/** Is the certificate asked of every chain before its insertion (PLAT_CERTIFY_COMMITS)? */
export const CERTIFY_COMMITS = (process.env.PLAT_CERTIFY_COMMITS ?? '') !== '';

/** Step 1's segments of a chain, run by run (none for a chain step 1 refuses). */
export function chainSegments(p: Plat, level: Level, cls: 'mandatory' | 'optional', points: readonly P2[], opts: { closed?: boolean; pinned?: readonly number[] }): (readonly [P2, P2])[] {
  const d = decimate(insertTx(p, level), points.map(([x, y]) => ({ x, y })), cls, opts);
  if (!d.ok) return [];
  const at = (j: number): P2 => [d.value.points[j].x, d.value.points[j].y];
  return d.value.runs.flatMap((run) => run.vertices.slice(run.closed ? 0 : 1).map((j, k): readonly [P2, P2] => {
    const from = run.closed ? j : run.vertices[k];
    return [at(from), at(run.closed ? run.vertices[(k + 1) % run.vertices.length] : j)];
  }));
}

/** The certificate of a chain on the arena before its insertion (a refused chain leaves it as it was): its cut, or null. */
export function certifyChain(p: Plat, level: Level, cls: 'mandatory' | 'optional', points: readonly P2[], opts: { closed?: boolean; pinned?: readonly number[] }, rules: Rules = {}): Cut | null {
  return certify(p, level, chainSegments(p, level, cls, points, opts), rules);
}

/**
 * What the certificate says of a refused chain (round S24, LINE 2): 'certified' — no lawful route exists; 'step 2' — a route
 * may exist, but none from an end asked exactly on a standing vertex, where step 2 as round S22 rules it for the port
 * route ends the chain (the reading `exact`: a lawful refusal under J264, never a proof); 'open' — nothing said.
 */
export type RefusalVerdict = 'certified' | 'step 2' | 'open';
export function verdictOf(p: Plat, level: Level, cls: 'mandatory' | 'optional', points: readonly P2[], opts: { closed?: boolean; pinned?: readonly number[] }): { readonly verdict: RefusalVerdict; readonly cut: Cut | null } {
  const cut = certifyChain(p, level, cls, points, opts);
  if (cut !== null) return { verdict: 'certified', cut };
  const at2 = certifyChain(p, level, cls, points, opts, { exact: true });
  return at2 === null ? { verdict: 'open', cut: null } : { verdict: 'step 2', cut: at2 };
}

/** The commits asked with PLAT_CERTIFY_COMMITS (the run says how many it judged). */
export const asked = { commits: 0 };

/** The certificate of a chain about to be inserted, asked only with PLAT_CERTIFY_COMMITS: call the answer with whether it committed. */
export function soundness(p: Plat, level: Level, cls: 'mandatory' | 'optional', points: readonly P2[], opts: { closed?: boolean; pinned?: readonly number[] }): (committed: boolean) => void {
  if (!CERTIFY_COMMITS) return () => {};
  const cut = certifyChain(p, level, cls, points, opts);
  return (committed) => {
    if (!committed) return;
    asked.commits += 1;
    expect(cut, 'the certificate cuts a chain that commits').toBeNull();
  };
}

/** A verdict as one line: its cut's segment and walls. */
export function cutText({ verdict, cut }: ReturnType<typeof verdictOf>): string {
  if (cut === null) return 'open';
  const [[ax, ay], [bx, by]] = cut.segment;
  return `${verdict === 'certified' ? 'certified' : 'refused by step 2'}: (${ax}, ${ay}) → (${bx}, ${by}) cut by ${cut.walls.join('; ')}`;
}
