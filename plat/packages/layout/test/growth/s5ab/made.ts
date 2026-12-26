// Made ground for the tests of the land outside the last wall: a lattice without jitter on even ground, the walled land a disc of
// 220 ha about the origin, roads along the lattice's directions, a river with a bridge.
import type { TableView } from '@plat/tables';
import { buildLattice, flatFixture, type Lattice, type Site } from '../../../src/index.js';
import { siteCosts } from '../../../src/siting/lattice.js';
import { EVEN_GROUND, tablesWith } from '../../siting/support.js';
import { P } from './support.js';

export const EVEN_ROWS: TableView = tablesWith({ ...EVEN_GROUND, 'lattice/route/jitterM': 0 });
/** The radius of a walled town of 220 ha (cm). */
export const WALLED_CM = 83_700;

/** Made ground: the town a disc about the origin; a river of `wideCm` from `fromCm` east of it, bridged at `deckY`. */
export interface Ground {
  readonly lattice: Lattice;
  readonly town: Uint8Array;
  readonly beyondCm: number;
}
export function ground(river?: { readonly fromCm: number; readonly wideCm: number; readonly deckY: number }): Ground {
  let water: Site['water'] | undefined;
  if (river !== undefined) {
    const [x0, x1] = [river.fromCm, river.fromCm + river.wideCm];
    water = { faces: [[P(x0, -240_000), P(x1, -240_000), P(x1, 240_000), P(x0, 240_000)]], decks: [{ id: 'bridge:1', a: P(x0, river.deckY), b: P(x1, river.deckY) }] };
  }
  const site = flatFixture(1, { tables: EVEN_ROWS, ...(water === undefined ? {} : { water }) });
  const lattice = buildLattice(site, siteCosts(site, []));
  const town = Uint8Array.from(lattice.points, (p, i) => (Math.hypot(p.x, p.y) <= WALLED_CM && lattice.water[i] === 0 ? 1 : 0));
  return { lattice, town, beyondCm: river === undefined ? 0 : river.fromCm + river.wideCm };
}

export function nodeAt(l: Lattice, x: number, y: number): number {
  let best = 0;
  l.points.forEach((p, i) => {
    if (Math.hypot(p.x - x, p.y - y) < Math.hypot(l.points[best].x - x, l.points[best].y - y)) best = i;
  });
  return best;
}

/** From `from`, `steps` steps in the lattice's directions in turn (0 east, 1 north-east, 2 north-west), or to the map's edge. */
export function walk(l: Lattice, from: number, dirs: readonly number[], steps = Infinity): number[] {
  const out = [from];
  for (let i = 0; i < steps; i += 1) {
    const v = l.adjacency[6 * out[out.length - 1] + dirs[i % dirs.length]];
    if (v === -1) break;
    out.push(v);
  }
  return out;
}

/**
 * Four roads out of the town at right angles, each from the middle to the map's edge: 0, 90, 180 and 270 degrees, the whole
 * cross turned by `sixths` of a circle's sixth. North and south run in turn along the two directions either side of them.
 */
export function crossRoads(l: Lattice, sixths = 0): number[][] {
  const o = nodeAt(l, 0, 0);
  return [[0], [1, 2], [3], [4, 5]].map((dirs) => walk(l, o, dirs.map((d) => (d + sixths) % 6)));
}
