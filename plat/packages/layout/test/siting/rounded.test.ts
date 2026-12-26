// The rounded selection of a walled stage (src/siting/rounded.ts; C-0566): the shares and the crossings against values
// worked out by hand, the land against the best of all levels tried one by one, and the shapes the rounding makes on flat
// lattices with a reach of 150 m.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { fieldSources } from '../../src/siting/field.js';
import type { XY } from '../../src/siting/geom.js';
import { crossingAt, landShare, roundSelection, spannedWater, type Rounded, type RoundOptions } from '../../src/siting/rounded.js';
import { buildLattice, levelSet, marchingRings, selectNodes, siteCosts, type Field, type Lattice, type LevelSet } from '../../src/index.js';
import { derived, P, RELIEF_60, SEEDS, sharpest, sliceOf, smallSite, solvedField } from './support.js';

const M = 100;
const REACH = 150 * M;

// ---- made lattices --------------------------------------------------------------------------------------------------------

/** A field that carries only the lattice: the rounding reads nothing else. */
function fieldOn(lattice: Lattice): Field {
  return { lattice, T: new Float64Array(lattice.points.length), road: new Uint8Array(0), a: 1 };
}

/** A hexagonal lattice of whole rows, 25 m between the nodes of a row and 21.65 m between rows, each node moved by `jitter`. */
function made(cols: number, rows: number, jitter: (k: number) => number = () => 0): Lattice {
  const at = (i: number, j: number): number => (i < 0 || i >= cols || j < 0 || j >= rows ? -1 : j * cols + i);
  const points = [];
  const adjacency: number[] = [];
  for (let j = 0; j < rows; j += 1) {
    const odd = j % 2;
    for (let i = 0; i < cols; i += 1) {
      points.push(P(2500 * i + 1250 * odd + jitter(2 * at(i, j)), 2165 * j + jitter(2 * at(i, j) + 1)));
      adjacency.push(at(i + 1, j), at(i + odd, j + 1), at(i + odd - 1, j + 1), at(i - 1, j), at(i + odd - 1, j - 1), at(i + odd, j - 1));
    }
  }
  const interior = Uint8Array.from(points, (_, k) => (adjacency.slice(6 * k, 6 * k + 6).includes(-1) ? 0 : 1));
  return { spacingCm: 2500, points, adjacency: Int32Array.from(adjacency), interior, rim: interior.map((v) => 1 - v), water: new Uint8Array(points.length) } as unknown as Lattice;
}

/** `L` with water where `wet` says. */
const withWater = (L: Lattice, wet: (p: XY) => boolean): Lattice => ({ ...L, water: Uint8Array.from(L.points, (p) => (wet(p) ? 1 : 0)) });

/** The land nodes of `L` where `where` says. */
const landIn = (L: Lattice, where: (p: XY) => boolean): Uint8Array => Uint8Array.from(L.points, (p, i) => (L.interior[i] === 1 && L.water[i] === 0 && where(p) ? 1 : 0));

const landOf = (L: Lattice, sel: Uint8Array): number => sel.reduce((n, s, i) => n + (s === 1 && L.water[i] === 0 ? 1 : 0), 0);

/** The site's own lattice (25 m, jittered) over a flat frame of 2 km by 2 km about (0, 0). */
const SITE = smallSite(3);
const FLAT = buildLattice(SITE, siteCosts(SITE));

function nodeNear(L: Lattice, x: number, y: number): number {
  let best = 0;
  L.points.forEach((p, i) => {
    if ((p.x - x) ** 2 + (p.y - y) ** 2 < (L.points[best].x - x) ** 2 + (L.points[best].y - y) ** 2) best = i;
  });
  return best;
}

const disc = (x: number, y: number, r: number) => (p: XY): boolean => Math.hypot(p.x - x * M, p.y - y * M) <= r * M;
const box = (x0: number, x1: number, y0: number, y1: number) => (p: XY): boolean => p.x >= x0 * M && p.x <= x1 * M && p.y >= y0 * M && p.y <= y1 * M;

/** Rounds what `where` chooses on `L`, grown from the node nearest (0, 0) unless told otherwise. */
function round(L: Lattice, where: (p: XY) => boolean, opts: Partial<RoundOptions> = {}): { chosen: Uint8Array; want: number; r: Rounded; opts: RoundOptions } {
  const chosen = landIn(L, where);
  const want = landOf(L, chosen);
  const all: RoundOptions = { reachCm: REACH, seeds: [nodeNear(L, 0, 0)], wantNodes: want, first: true, ...opts };
  return { chosen, want, r: roundSelection(fieldOn(L), chosen, all), opts: all };
}

/** The rounded line: the rings of the selection with each vertex where `crossingAt` puts it. */
function linesOf(L: Lattice, r: Rounded): XY[][] {
  return marchingRings(fieldOn(L), r.selected).map(({ edges }) =>
    edges.map(([u, v]) => {
      const f = crossingAt(r, u, v);
      return { x: L.points[u].x + f * (L.points[v].x - L.points[u].x), y: L.points[u].y + f * (L.points[v].y - L.points[u].y) };
    }),
  );
}

/** The nodes of `sel` where `where` says. */
const taken = (L: Lattice, sel: Uint8Array, where: (p: XY) => boolean): number => L.points.reduce((n, p, i) => n + (sel[i] === 1 && where(p) ? 1 : 0), 0);

// ---- the oracle: every level tried -----------------------------------------------------------------------------------------

/** What one level gives, by the rule's own words: the nodes that pass, joined to the seeds, pockets filled. */
function atLevel(L: Lattice, share: Float64Array, level: number, seeds: readonly number[]): { sel: Uint8Array; filled: number } {
  const flood = (from: readonly number[], pass: (i: number) => boolean): Uint8Array => {
    const seen = new Uint8Array(L.points.length);
    const stack = from.filter(pass);
    for (const i of stack) seen[i] = 1;
    while (stack.length > 0) {
      const u = stack.pop() as number;
      for (let d = 0; d < 6; d += 1) {
        const v = L.adjacency[6 * u + d];
        if (v === -1 || seen[v] === 1 || !pass(v)) continue;
        seen[v] = 1;
        stack.push(v);
      }
    }
    return seen;
  };
  const joined = flood(seeds, (i) => L.interior[i] === 1 && share[i] > level);
  const rims = [...L.rim.keys()].filter((i) => L.rim[i] === 1);
  const outside = flood(rims, (i) => joined[i] === 0);
  return { sel: outside.map((o) => 1 - o), filled: outside.reduce((n, o, i) => n + (o === 0 && joined[i] === 0 ? 1 : 0), 0) };
}

/** The land nearest to `want` over every level the shares tell apart that leaves a town, the larger of two equally near. */
function bestLand(L: Lattice, share: Float64Array, seeds: readonly number[], want: number): number {
  let best = 0;
  for (const level of new Set([0, ...share.filter((s) => s > 0)])) {
    const land = landOf(L, atLevel(L, share, level, seeds).sel);
    if (land === 0) continue;
    const [a, b] = [Math.abs(land - want), Math.abs(best - want)];
    if (best === 0 || a < b || (a === b && land > best)) best = land;
  }
  return best;
}

/** `r` is what its own level gives, and no level's land is nearer to what was asked. */
function holdsBest(L: Lattice, r: Rounded, opts: RoundOptions): void {
  const own = atLevel(L, r.share, r.level, opts.seeds);
  expect(r.selected).toEqual(own.sel);
  expect(r.filled).toBe(own.filled);
  expect(landOf(L, r.selected)).toBe(bestLand(L, r.share, opts.seeds, opts.wantNodes));
}

// ---- the numbers ----------------------------------------------------------------------------------------------------------

describe('landShare: the weight of the chosen land over the weight of the ground', () => {
  // With a reach of 40 m a node reads itself and its six neighbours: 40² m² less 0, less 25² (along the row), less
  // 12.5² + 21.65² (on the rows beside it). The next nodes stand 43.3 m off.
  const OWN = 16_000_000;
  const ROW = 9_750_000;
  const SIDE = 9_750_275;
  const L = made(9, 9);
  const id = (i: number, j: number): number => 9 * j + i;
  const chosenOf = (n: number, ...ids: number[]): Uint8Array => {
    const c = new Uint8Array(n);
    for (const i of ids) c[i] = 1;
    return c;
  };

  it('amid land, beside the rim and beside water, by hand', () => {
    // amid land: itself, its east and its north-east neighbour chosen (row 4 is even: north-east stands at the same i)
    const amid = landShare(fieldOn(L), chosenOf(81, id(4, 4), id(5, 4), id(4, 5)), 4000);
    expect(amid[id(4, 4)]).toBe((OWN + ROW + SIDE) / (OWN + 2 * ROW + 4 * SIDE));
    // beside the rim: of (1, 1)'s neighbours the west one and the two of row 0 are rim nodes, no ground, chosen or not
    const rim = landShare(fieldOn(L), chosenOf(81, id(1, 1), id(2, 1), id(0, 1), id(1, 0), id(2, 0)), 4000);
    expect([id(0, 1), id(1, 0), id(2, 0)].map((i) => L.rim[i])).toEqual([1, 1, 1]);
    expect(rim[id(1, 1)]).toBe((OWN + ROW) / (OWN + ROW + 2 * SIDE));
    // beside water: the east and the north-east neighbour are water, no ground, chosen or not
    const W = { ...L, water: chosenOf(81, id(5, 4), id(4, 5)) };
    const beside = chosenOf(81, id(4, 4), id(5, 4));
    expect(landShare(fieldOn(W), beside, 4000)[id(4, 4)]).toBe(OWN / (OWN + ROW + 3 * SIDE));
    // … and with `overWater` they are ground that is not chosen
    expect(landShare(fieldOn(W), beside, 4000, true)[id(4, 4)]).toBe(OWN / (OWN + 2 * ROW + 4 * SIDE));
  });

  it('reads -1 where no ground lies within the reach, and 0 there over water that counts', () => {
    const lake = { ...L, water: chosenOf(81, ...[0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((i) => [3, 4, 5].map((j) => id(i, j)))) };
    const chosen = landIn(lake, () => true);
    expect(landShare(fieldOn(lake), chosen, 4000)[id(4, 4)]).toBe(-1);
    expect(landShare(fieldOn(lake), chosen, 4000, true)[id(4, 4)]).toBe(0);
    expect(landShare(fieldOn(lake), chosen, 4000)[id(4, 3)]).toBe(1);
  });

  it('towards water beyond the reach of all land the value is 0, no mark: the line falls where the share passes the level', () => {
    const lake = { ...L, water: chosenOf(81, ...[0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((i) => [3, 4, 5].map((j) => id(i, j)))) };
    const chosen = landIn(lake, () => true);
    // The lake's first row held, so that the line runs between it and the middle row, which no land is near.
    const keep = chosenOf(81, ...[1, 2, 3, 4, 5, 6, 7].map((i) => id(i, 3)));
    const r = roundSelection(fieldOn(lake), chosen, { reachCm: 4000, seeds: [id(4, 1)], keep, wantNodes: 14, first: true });
    expect(landShare(fieldOn(lake), chosen, 4000)[id(4, 4)]).toBe(-1);
    expect([r.selected[id(4, 3)], r.selected[id(4, 4)], r.share[id(4, 3)], r.share[id(4, 4)]]).toEqual([1, 0, 1, 0]);
    expect(r.share.every((v, i) => v >= 0 || lake.rim[i] === 1)).toBe(true);
    expect(crossingAt(r, id(4, 3), id(4, 4))).toBeCloseTo(Math.min(0.9, 1 - r.level), 12);
    expect(r.level).toBeGreaterThan(0.1);
  });

  it('the same nodes in another order of indices give the same shares, bit for bit', () => {
    const wet = withWater(FLAT, (p) => Math.abs(p.x - 0.3 * p.y - 20_000) < 4000);
    const chosen = landIn(wet, (p) => disc(0, 0, 420)(p) || box(0, 900, -30, 30)(p));
    const n = wet.points.length;
    // k → (k · step) mod n visits every index once, step and n without a common factor
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    for (const from of [1001, 2718, 4999]) {
      let step = from;
      while (gcd(step, n) !== 1) step += 1;
      const old = Array.from({ length: n }, (_, k) => (k * step) % n);
      const now = new Int32Array(n);
      old.forEach((o, k) => (now[o] = k));
      const moved = {
        ...wet,
        points: old.map((o) => wet.points[o]),
        interior: Uint8Array.from(old, (o) => wet.interior[o]),
        rim: Uint8Array.from(old, (o) => wet.rim[o]),
        water: Uint8Array.from(old, (o) => wet.water[o]),
        adjacency: Int32Array.from(old.flatMap((o) => [...wet.adjacency.subarray(6 * o, 6 * o + 6)].map((v) => (v === -1 ? -1 : now[v])))),
      };
      const chosenMoved = Uint8Array.from(old, (o) => chosen[o]);
      for (const overWater of [false, true]) {
        const a = landShare(fieldOn(wet), chosen, REACH, overWater);
        const b = landShare(fieldOn(moved), chosenMoved, REACH, overWater);
        expect(old.every((o, k) => Object.is(a[o], b[k]))).toBe(true);
      }
      const seed = nodeNear(wet, 0, 0);
      const opts = { reachCm: REACH, wantNodes: landOf(wet, chosen), first: true };
      const a = roundSelection(fieldOn(wet), chosen, { ...opts, seeds: [seed] });
      const b = roundSelection(fieldOn(moved), chosenMoved, { ...opts, seeds: [now[seed]] });
      expect(b.level).toBe(a.level);
      expect(old.every((o, k) => a.selected[o] === b.selected[k])).toBe(true);
    }
  });

  it('refuses a reach that is no whole number of centimetres from 1 up, or whose sums could pass 2^53', () => {
    const chosen = new Uint8Array(81);
    for (const reach of [0, -1, 1.5, NaN, Infinity, 2 ** 24]) expect(() => landShare(fieldOn(L), chosen, reach)).toThrow(RangeError);
    expect(landShare(fieldOn(L), chosenOf(81, id(4, 4)), 1)[id(4, 4)]).toBe(1);
  });
});

describe('spannedWater: the water between two chosen banks', () => {
  // a river two nodes wide down the middle of a lattice, columns 4 and 5
  const L = made(10, 9);
  const id = (i: number, j: number): number => 10 * j + i;
  const river: Lattice = { ...L, water: Uint8Array.from(L.points, (_, k) => (k % 10 === 4 || k % 10 === 5 ? 1 : 0)) };
  const spanned = (chosen: Uint8Array, reachCm: number): number[] => [...spannedWater(fieldOn(river), chosen, reachCm).entries()].filter(([, s]) => s === 1).map(([k]) => k);

  it('needs both banks, the first land node each way, at most twice the reach apart', () => {
    const inner = [1, 2, 3, 4, 5, 6, 7];
    // the banks of a row stand 75 m apart
    expect(spanned(landIn(river, () => true), 3750)).toEqual(inner.flatMap((j) => [id(4, j), id(5, j)]));
    expect(spanned(landIn(river, () => true), 3749)).toEqual([]);
    expect(spanned(landIn(river, (p) => p.x < 11_300), 100_000)).toEqual([]);
    // one row's two banks: the river's nodes of that row alone
    expect(spanned(Uint8Array.from(L.points, (_, k) => (k === id(3, 4) || k === id(6, 4) ? 1 : 0)), 3750)).toEqual([id(4, 4), id(5, 4)]);
    // chosen land behind a bank that is not chosen does not count
    expect(spanned(Uint8Array.from(L.points, (_, k) => (k === id(3, 4) || k === id(7, 4) ? 1 : 0)), 100_000)).toEqual([]);
  });

  it('reads all three axes', () => {
    for (const d of [0, 1, 2]) {
      const one: Lattice = { ...L, water: Uint8Array.from(L.points, (_, k) => (k === id(5, 4) ? 1 : 0)) };
      const chosen = new Uint8Array(L.points.length);
      chosen[L.adjacency[6 * id(5, 4) + d]] = 1;
      chosen[L.adjacency[6 * id(5, 4) + d + 3]] = 1;
      expect(spannedWater(fieldOn(one), chosen, 3000)[id(5, 4)]).toBe(1);
      chosen[L.adjacency[6 * id(5, 4) + d]] = 0;
      expect(spannedWater(fieldOn(one), chosen, 3000)[id(5, 4)]).toBe(0);
    }
  });
});

describe('crossingAt: where the line crosses a lattice edge', () => {
  const r = { share: Float64Array.of(0.75, 0.375, 0.5078125, 0, 1, 0.4921875, 0.25, NaN, 0.5), level: 0.5, rimAt: 0.1 };

  it('interpolates the values, held in [0.1, 0.9]; the middle where u does not pass', () => {
    expect(crossingAt(r, 0, 1)).toBe(2 / 3);
    expect(crossingAt(r, 2, 3)).toBe(0.1); // 1 / 65 by the values
    expect(crossingAt(r, 4, 5)).toBe(0.9); // 64 / 65 by the values
    expect(crossingAt(r, 4, 8)).toBe(0.9); // v at the level itself
    expect(crossingAt(r, 5, 6)).toBe(0.5); // u filled in, below the level
    expect(crossingAt(r, 0, 7)).toBe(0.1); // v on the rim
    expect(crossingAt({ ...r, rimAt: 0.5 }, 0, 7)).toBe(0.5);
  });

  it('shares as small and as near as they can be still give a parameter, no throw', () => {
    const share = Float64Array.of(2 ** -53 + 2 ** -104, 2 ** -53, 2 ** -53 + 2 ** -105);
    expect(crossingAt({ share, level: share[2], rimAt: 0.1 }, 0, 1)).toBe(0.5);
    expect(crossingAt({ share, level: share[1], rimAt: 0.1 }, 2, 1)).toBe(0.9);
  });

  it('beside a held node the value is 1, so the line stands well outside it', () => {
    const finger = box(300, 700, -30, 30);
    const keep = landIn(FLAT, finger);
    const { r: held, chosen } = round(FLAT, (p) => disc(0, 0, 400)(p) || finger(p), { keep });
    const own = landShare(fieldOn(FLAT), chosen, REACH);
    let seen = 0;
    for (let u = 0; u < keep.length; u += 1) {
      if (keep[u] !== 1) continue;
      expect(held.share[u]).toBe(1);
      for (let d = 0; d < 6; d += 1) {
        const v = FLAT.adjacency[6 * u + d];
        if (held.selected[v] === 1 || own[u] > held.level) continue;
        // its own share would not even pass
        expect(crossingAt(held, u, v)).toBeCloseTo(Math.min(0.9, (1 - held.level) / (1 - own[v])), 12);
        expect(crossingAt(held, u, v)).toBeGreaterThan(0.55);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(10);
  });

  it('towards the rim it stops at 0.1 for the first walled stage and at 0.5 for a later one', () => {
    for (const [first, at] of [[true, 0.1], [false, 0.5]] as const) {
      const { r: full, want } = round(FLAT, () => true, { first });
      expect(landOf(FLAT, full.selected)).toBe(want);
      const crossed = marchingRings(fieldOn(FLAT), full.selected);
      expect(crossed).toHaveLength(1);
      for (const [u, v] of crossed[0].edges) {
        expect(FLAT.rim[v]).toBe(1);
        expect(crossingAt(full, u, v)).toBe(at);
      }
    }
  });
});

// ---- the land -------------------------------------------------------------------------------------------------------------

describe('the land is the nearest any level gives', () => {
  it('over 200 drawn connected choices, with water, held nodes and land asked beside what was chosen', { timeout: 120_000 }, () => {
    let missed = 0;
    let watery = 0;
    let holding = 0;
    fc.assert(
      fc.property(
        fc.record({
          draw: fc.integer({ min: 1, max: 2 ** 31 - 2 }),
          size: fc.integer({ min: 1, max: 160 }),
          jitterCm: fc.constantFrom(0, 700),
          lakes: fc.integer({ min: 0, max: 2 }),
          held: fc.integer({ min: 0, max: 12 }),
          ask: fc.oneof(fc.constant(0), fc.integer({ min: -20, max: 20 })),
          reachCm: fc.constantFrom(4000, 7500, 9000),
        }),
        ({ draw, size, jitterCm, lakes, held, ask, reachCm }) => {
          // Lehmer's generator, multiplier 48 271
          let state = draw;
          const next = (below: number): number => {
            state = (state * 48_271) % (2 ** 31 - 1);
            return state % below;
          };
          let L = made(20, 20, () => (jitterCm === 0 ? 0 : next(2 * jitterCm + 1) - jitterCm));
          const pools = Array.from({ length: lakes }, () => disc(next(500), next(430), 30 + next(60)));
          L = withWater(L, (p) => pools.some((pool) => pool(p)));
          const dry = [...L.points.keys()].filter((i) => L.interior[i] === 1 && L.water[i] === 0);
          const seed = dry[next(dry.length)];
          const chosen = new Uint8Array(L.points.length);
          chosen[seed] = 1;
          const edge = [seed];
          for (let k = 1; k < size && edge.length > 0; ) {
            const e = next(edge.length);
            const free = [...L.adjacency.subarray(6 * edge[e], 6 * edge[e] + 6)].filter((v) => L.interior[v] === 1 && L.water[v] === 0 && chosen[v] === 0);
            if (free.length === 0) {
              edge.splice(e, 1);
              continue;
            }
            const v = free[next(free.length)];
            chosen[v] = 1;
            edge.push(v);
            k += 1;
          }
          const keep = new Uint8Array(L.points.length);
          for (let k = 0; k < held; k += 1) keep[next(keep.length)] = 1;
          const opts = { reachCm, seeds: [seed], keep, wantNodes: Math.max(0, landOf(L, chosen) + ask), first: true };
          const r = roundSelection(fieldOn(L), chosen, opts);
          holdsBest(L, r, opts);
          if (landOf(L, r.selected) !== opts.wantNodes) missed += 1;
          if (r.selected.some((s, i) => s === 1 && L.water[i] === 1)) watery += 1;
          if (r.selected.some((s, i) => s === 1 && keep[i] === 1)) holding += 1;
        },
      ),
      { numRuns: 200 },
    );
    // the draw reaches the cases that are not plain
    expect(Math.min(missed, watery, holding)).toBeGreaterThan(10);
  });

  it('at the jump, where a part cut off joins again whole, the smaller miss is taken: less land or more', { timeout: 60_000 }, () => {
    const neck = box(0, 700, -30, 30);
    const { r, want, opts, chosen } = round(FLAT, (p) => disc(0, 0, 250)(p) || neck(p) || disc(700, 0, 150)(p));
    const land = landOf(FLAT, r.selected);
    expect(Math.abs(land - want)).toBeGreaterThan(40);
    holdsBest(FLAT, r, opts);
    // the lands on both sides of the jump, and each asked for one cell past the middle between them
    const lands = [...new Set([...r.share].filter((s) => s > 0))].map((level) => landOf(FLAT, atLevel(FLAT, r.share, level, opts.seeds).sel)).sort((a, b) => a - b);
    let k = 1;
    for (let i = 1; i < lands.length; i += 1) if (lands[i] - lands[i - 1] > lands[k] - lands[k - 1]) k = i;
    const [few, many] = [lands[k - 1], lands[k]];
    expect(few).toBeLessThan(want);
    expect(many).toBeGreaterThan(want);
    const ask = (wantNodes: number): number => landOf(FLAT, roundSelection(fieldOn(FLAT), chosen, { ...opts, wantNodes }).selected);
    const middle = (few + many) / 2;
    expect(ask(Math.ceil(middle) - 1)).toBe(few);
    expect(ask(Math.floor(middle) + 1)).toBe(many);
    if (Number.isInteger(middle)) expect(ask(middle)).toBe(many);
  });

  it('two equally near: the larger land', () => {
    // no jitter: about one chosen node its four neighbours on the rows beside it tie, a hair above the two on its own
    // row, so the land goes 1, 5, 7
    const L = made(15, 15);
    const seed = 7 * 15 + 7;
    const chosen = new Uint8Array(225);
    chosen[seed] = 1;
    const at = (wantNodes: number): number => landOf(L, roundSelection(fieldOn(L), chosen, { reachCm: 4000, seeds: [seed], wantNodes, first: true }).selected);
    expect([1, 2, 3, 4, 5, 6, 7].map(at)).toEqual([1, 1, 5, 5, 5, 7, 7]);
  });

  it('less land than asked: all of it; nothing chosen: nothing; nothing asked: the least town there is', () => {
    const all = round(FLAT, () => true, { wantNodes: 1e9 });
    expect(landOf(FLAT, all.r.selected)).toBe(all.want);
    const none = round(FLAT, () => false);
    expect([landOf(FLAT, none.r.selected), none.r.filled, none.r.level]).toEqual([0, 0, 0]);
    const least = round(FLAT, disc(0, 0, 100), { wantNodes: 0 });
    expect(landOf(FLAT, least.r.selected)).toBeGreaterThan(0);
  });
});

// ---- the shapes -----------------------------------------------------------------------------------------------------------

describe('the shapes, flat ground, a reach of 150 m', () => {
  /** The land asked, in one ring; the ring. */
  function oneRing(L: Lattice, r: Rounded, want: number): XY[] {
    expect(landOf(L, r.selected)).toBe(want);
    const rings = linesOf(L, r);
    expect(rings).toHaveLength(1);
    return rings[0];
  }

  /** The same, and the ring turns outward by no more than 60 degrees anywhere. */
  function sound(L: Lattice, r: Rounded, want: number): void {
    expect(sharpest(oneRing(L, r, want))).toBeLessThanOrEqual(60);
  }

  it('a finger 60 m wide and 300 m long is cut back to within 100 m of its disc', () => {
    const { r, want } = round(FLAT, (p) => disc(0, 0, 400)(p) || box(0, 700, -30, 30)(p));
    sound(FLAT, r, want);
    expect(taken(FLAT, r.selected, (p) => !disc(0, 0, 500)(p))).toBe(0);
  });

  it('a notch as narrow is filled', () => {
    const notch = box(100, 400, -30, 30);
    const { r, want, chosen } = round(FLAT, (p) => disc(0, 0, 400)(p) && !notch(p));
    sound(FLAT, r, want);
    const deep = (p: XY): boolean => notch(p) && disc(0, 0, 330)(p);
    expect(taken(FLAT, chosen, deep)).toBe(0);
    expect(taken(FLAT, r.selected, deep)).toBe(landOf(FLAT, landIn(FLAT, deep)));
  });

  it('two discs and a neck 60 m wide become the one that holds the seeds, its land as asked', () => {
    const { r, want } = round(FLAT, (p) => disc(-300, 0, 250)(p) || box(-300, 330, -30, 30)(p) || disc(330, 0, 80)(p), { seeds: [nodeNear(FLAT, -30_000, 0)] });
    oneRing(FLAT, r, want);
    expect(taken(FLAT, r.selected, (p) => p.x > 100 * M)).toBe(0);
  });

  it('joined by a neck 150 m wide, both stay', () => {
    const { r, want } = round(FLAT, (p) => disc(-300, 0, 250)(p) || box(-300, 330, -75, 75)(p) || disc(330, 0, 80)(p), { seeds: [nodeNear(FLAT, -30_000, 0)] });
    sound(FLAT, r, want);
    expect(taken(FLAT, r.selected, disc(300, 0, 30))).toBe(landOf(FLAT, landIn(FLAT, disc(300, 0, 30))));
  });

  /** The lattice steps from the nearest land node of `sel` to the farthest water node of `sel`. */
  function stepsOut(L: Lattice, sel: Uint8Array): number {
    let near = [...sel.keys()].filter((i) => sel[i] === 1 && L.water[i] === 0);
    const seen = new Set(near);
    let steps = 0;
    for (;;) {
      const next: number[] = [];
      for (const u of near) for (const v of L.adjacency.subarray(6 * u, 6 * u + 6)) if (v !== -1 && sel[v] === 1 && !seen.has(v)) (seen.add(v), next.push(v));
      if (next.length === 0) return steps;
      near = next;
      steps += 1;
    }
  }

  it('a town that fills an island keeps its shore', () => {
    const L = withWater(FLAT, (p) => Math.hypot(p.x * 0.7, p.y) > 300 * M);
    const { r, want } = round(L, () => true);
    oneRing(L, r, want);
    expect(stepsOut(L, r.selected)).toBeLessThanOrEqual(2);
  });

  it('a town on one bank does not take a river 75 m wide; on both banks it takes it, and one 200 m wide, in one ring', () => {
    const river = (w: number) => withWater(FLAT, (p) => p.x > 100 * M && p.x < (100 + w) * M);
    const narrow = river(75);
    const one = round(narrow, (p) => disc(0, 0, 350)(p) && p.x <= 100 * M);
    sound(narrow, one.r, one.want);
    expect(stepsOut(narrow, one.r.selected)).toBeLessThanOrEqual(1);
    expect(taken(narrow, one.r.selected, (p) => p.x > 150 * M)).toBe(0);
    for (const w of [75, 200]) {
      const L = river(w);
      const { r, want } = round(L, disc(100 + w / 2, 0, 400), { seeds: [nodeNear(L, 0, 0)] });
      sound(L, r, want);
      const amid = (p: XY): boolean => Math.abs(p.y) < 250 * M && p.x > 100 * M && p.x < (100 + w) * M;
      expect(taken(L, r.selected, amid)).toBe(L.points.filter(amid).length);
    }
  });

  it('along a bank that curves no outward corner is over 60 degrees', () => {
    // the bank swings by `swing` metres to either side, once in `wave` metres; the town stands south of it, the river is
    // 250 m wide, and the 800 m amid the town are read
    for (const [wave, swing] of [[400, 60], [700, 60], [700, 80], [900, 80]]) {
      const bank = (p: XY): number => (150 + swing * Math.sin((2 * Math.PI * p.x) / (wave * M))) * M;
      const L = withWater(FLAT, (p) => p.y > bank(p) && p.y < bank(p) + 250 * M);
      const { r, want } = round(L, (p) => disc(0, 0, 550)(p) && p.y <= bank(p));
      const line = oneRing(L, r, want);
      expect(sharpest(line, (p) => Math.abs(p.x) < 400 * M && p.y > 0)).toBeLessThanOrEqual(60);
    }
  });

  it('held nodes joined to the seeds stay whatever their share; a held part that is not joined goes', () => {
    const finger = box(300, 700, -30, 30);
    const apart = disc(-800, 0, 40);
    const keep = landIn(FLAT, (p) => finger(p) || apart(p));
    const { r, want } = round(FLAT, (p) => disc(0, 0, 400)(p) || finger(p), { keep });
    expect(landOf(FLAT, r.selected)).toBe(want);
    expect(taken(FLAT, r.selected, finger)).toBe(landOf(FLAT, landIn(FLAT, finger)));
    expect(taken(FLAT, r.selected, apart)).toBe(0);
    expect(linesOf(FLAT, r)).toHaveLength(1);
    // the shares alone would not keep the finger's far half
    expect(taken(FLAT, round(FLAT, (p) => disc(0, 0, 400)(p) || finger(p)).r.selected, box(550, 700, -30, 30))).toBe(0);
  });

  it("the flat fixture's stage 1: the same land, and the points on the roads gone", { timeout: 60_000 }, () => {
    for (const seed of SEEDS) {
      const { levelSet: own, plaza, threshold } = sliceOf(seed);
      const field = solvedField(sliceOf(seed));
      const { lattice } = field;
      const set = levelSet(field, threshold.t);
      const want = landOf(lattice, set.selected);
      const keep = selectNodes(field, -1, [plaza.ring]).selected;
      const r = roundSelection(field, set.selected, { reachCm: REACH, seeds: fieldSources(lattice), keep, wantNodes: want, first: true });
      expect(sharpest(set.contour)).toBeGreaterThan(60);
      // The slice stands on it.
      expect(own.selected).toEqual(r.selected);
      expect(own.rounded).toEqual({ share: r.share, level: r.level, rimAt: r.rimAt });
      sound(lattice, r, want);
      for (let i = 0; i < keep.length; i += 1) if (keep[i] === 1) expect(r.selected[i]).toBe(1);
    }
  });
});

describe('a bank the rounding takes itself: the water between two banks of the result is the town\'s (C-0604)', () => {
  /** `made`, its points moved so that the plaza's node stands nearest (0, 0). */
  const at = made(81, 93);
  const L0: Lattice = { ...at, points: at.points.map((p) => P(p.x - 100_000, p.y - 99_590)) };
  /** Along and across a direction, in metres. */
  const turned = (degrees: number) => (p: XY): [number, number] => {
    const [c, s] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
    return [(p.x * c + p.y * s) / M, (p.y * c - p.x * s) / M];
  };
  const leftOut = (L: Lattice, r: Pick<Rounded, 'selected'>): number[] => {
    const between = spannedWater(fieldOn(L), r.selected, REACH);
    return [...between.keys()].filter((i) => between[i] === 1 && r.selected[i] === 0);
  };
  /** Each node's value where water counts as the town's by the banks of `chosen` alone, by the rule's own words. */
  const firstValues = (L: Lattice, chosen: Uint8Array): Float64Array => {
    const [land, open, spanned] = [landShare(fieldOn(L), chosen, REACH), landShare(fieldOn(L), chosen, REACH, true), spannedWater(fieldOn(L), chosen, REACH)];
    return land.map((v, i) => (L.interior[i] !== 1 ? NaN : Math.max(0, L.water[i] === 1 && spanned[i] === 0 ? Math.min(v, open[i]) : v)));
  };

  it('a river 60 m wide along the edge, both banks chosen: no water between two banks of the result is left out', { timeout: 60_000 }, () => {
    const strip = turned(15);
    const L = withWater(L0, (p) => strip(p)[0] >= 450 && strip(p)[0] <= 510);
    const { chosen, want, r } = round(L, disc(0, 0, 550));
    expect(leftOut(L, r)).toEqual([]);
    // The premise: by the banks of the chosen land alone six such nodes stay out.
    const first = firstValues(L, chosen);
    const once = atLevel(L, first, r.level, [nodeNear(L, 0, 0)]);
    expect(once.sel).not.toEqual(r.selected);
    // The land asked is the chosen land's and the land's own values are those of the chosen land, whatever the river takes.
    expect(Math.abs(landOf(L, r.selected) - want)).toBeLessThanOrEqual(1);
    for (let i = 0; i < first.length; i += 1) {
      if (L.water[i] === 0) expect(r.share[i]).toBe(first[i]);
      else if (L.interior[i] === 1) expect([first[i], landShare(fieldOn(L), chosen, REACH)[i]]).toContain(r.share[i]);
    }
  });

  it('it holds always: random land on random rivers, straight or bent, and the land stays the nearest to what is asked', { timeout: 240_000 }, () => {
    let grown = 0;
    fc.assert(
      fc.property(fc.integer({ min: 300, max: 600 }), fc.integer({ min: 40, max: 80 }), fc.integer({ min: 0, max: 359 }), fc.integer({ min: -140, max: 40 }), fc.constantFrom(0, 900, 1_500), fc.array(fc.record({ x: fc.integer({ min: -500, max: 500 }), y: fc.integer({ min: -500, max: 500 }), r: fc.integer({ min: 40, max: 200 }) }), { maxLength: 3 }), fc.boolean(), (radius, width, degrees, off, bend, bites, both) => {
        const strip = turned(degrees);
        const depth = (p: XY): number => {
          const [x, y] = strip(p);
          return x - radius - off + (bend === 0 ? 0 : (y * y) / (2 * bend));
        };
        const L = withWater(L0, (p) => depth(p) >= 0 && depth(p) <= width);
        const { chosen, r, want, opts } = round(L, (p) => disc(0, 0, radius)(p) && (both || depth(p) < 0) && (disc(0, 0, 100)(p) || !bites.some((b) => disc(b.x, b.y, b.r)(p))));
        expect(leftOut(L, r)).toEqual([]);
        const first = firstValues(L, chosen);
        // The first pass is the property's above; here every level is asked where the river took more.
        if (r.share.every((v, i) => Object.is(v, first[i]))) return;
        grown += 1;
        expect(Math.abs(landOf(L, r.selected) - want)).toBe(Math.abs(bestLand(L, r.share, opts.seeds, want) - want));
      }),
      { numRuns: 150, seed: 20261225 },
    );
    expect(grown).toBeGreaterThan(0);
  });

  it('without water, and where the first pass leaves no such node, the values are the first pass\'s', () => {
    const river = turned(15);
    for (const L of [L0, withWater(L0, (p) => river(p)[0] >= 300 && river(p)[0] <= 360), withWater(L0, (p) => river(p)[0] >= 900 && river(p)[0] <= 960)]) {
      const { chosen, r } = round(L, disc(0, 0, 550));
      expect(r.share).toEqual(firstValues(L, chosen));
      expect(leftOut(L, r)).toEqual([]);
    }
  });

  // Two CITY towns where the rounding takes a bank itself: of 188 looked at six do. At the other four (38, 64, 127, 169) and at seed 23 two
  // far sides of the town's own shape miss the bar: they stand 394 to 1 427 m apart with a little over twice as much way between them,
  // which is no fold. Seed 188 holds the bar for every length of way, and the nodes left out; its edge does not fold without the rule
  // either. Seed 23 alone holds the fold: without the rule its edge comes back to within 24 m of itself after 70 m of way. Its own shape
  // misses the bar from 810 m of way on, so there the bar is read for ways of up to 800 m.
  for (const [seed, upTo] of [[188, Infinity], [23, 80_000]] as const) {
    it(`relief-60 at CITY, seed ${String(seed)}: S3 commits, and no two sides of the edge fold onto one another`, { timeout: 300_000 }, () => {
      const { bugs, slice } = derived(RELIEF_60, seed);
      expect(bugs).toEqual([]);
      if (slice === undefined) throw new Error('no slice');
      const { levelSet: set, plaza: square, threshold } = slice;
      // The premise: the wall crosses the river, and by the banks of the threshold's land alone water between two banks stays out.
      expect(slice.bank).toBeNull();
      const field = solvedField(slice);
      const L = field.lattice;
      const first = firstValues(L, levelSet(field, threshold.t, { keepClear: [square.ring] }).selected);
      const { share, level } = set.rounded as NonNullable<LevelSet['rounded']>;
      // The nodes held about the plaza have the value 1.
      const once = atLevel(L, first.map((v, i) => (share[i] === 1 ? 1 : v)), level, fieldSources(L));
      expect(leftOut(L, { selected: once.sel }).length).toBeGreaterThan(0);
      expect(leftOut(L, set)).toEqual([]);
      const ring = set.outline;
      const s = [0];
      ring.forEach((p, i) => s.push(s[i] + Math.hypot(ring[(i + 1) % ring.length].x - p.x, ring[(i + 1) % ring.length].y - p.y)));
      const length = s[ring.length];
      // Read every 10 m along the edge.
      const points: XY[] = [];
      for (let t = 0, k = 0; t < length; t += 1_000) {
        while (s[k + 1] < t) k += 1;
        const f = (t - s[k]) / (s[k + 1] - s[k]);
        const [a, b] = [ring[k], ring[(k + 1) % ring.length]];
        points.push({ x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y) });
      }
      expect(points.length).toBeGreaterThan(seed === 23 ? 250 : 300);
      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 3; j < points.length; j += 1) {
          const way = Math.min((j - i) * 1_000, length - (j - i) * 1_000);
          if (way >= 3_000 && way <= upTo) expect(Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y)).toBeGreaterThan(way / 2 - 1_000);
        }
      }
    });
  }
});
