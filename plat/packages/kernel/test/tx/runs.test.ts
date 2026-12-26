// M0-a-06, hardening round S13 (lane build/M0-a-06-fix-s13; checks/M0-a-06-notes.md 'Hardening round S13'; queue rows Q181,
// Q228, Q195, N-s11-5): which run a split vertex split, how long it keeps its flag, and when it leaves (§2.2 rule 3).
//
//   LINE 1 — the flag stands while two edges of one level, on a run the vertex split, share a row of that level after the
//            batch, whatever else rides along; no batch takes a vertex out of a level coarser than its own;
//   LINE 2 — the rows say what split a run: an entity on two edges without its `shape` row at the vertex, within twice the
//            hot pixel, beside a guard that keeps the restored edge clear of the vertices of its level or coarser.
//
// Every row is `insertChain`'s own but in the two arenas built by hand (`by hand` in their titles). Coordinates are
// centimetres in the frame of 4 000.
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { addRoleRow, idOf, intern, isVertexLive, outgoing, roleIdOf, roleInfo, rowsOn, VERTEX_SPLIT, type Plat, type VertexId } from '../../src/arena/index.js';
import { attachIndex } from '../../src/index/index.js';
import { insertChain, type ChainInsert } from '../../src/insert/index.js';
import { checkCI, hardProblems } from '../../src/invariants/index.js';
import { removeEdges, retypeEdges, tx, type CommitRecord, type Committed } from '../../src/tx/index.js';
import type { Level } from '../../src/types/index.js';
import { warp } from '../../src/warp/index.js';
import { buildArena, CELLS } from '../insert/step3-5/support.js';
import { rng } from './fuzzgen.js';
import { allProblems, commit, contentPrint, degreeAt, framed, pt, readable, seeded, snapshot, spec, vertexAtPoint } from './support.js';

type XY = readonly [number, number];
type Chain = readonly [points: readonly XY[], entity: string, level?: Level];

const ROLE = 'invisible';
const FROM = { rederivesFrom: 0 as never };

/** The arena as every reader reads it: the oracles, the suite's hard rows, the encoder and every chain's route. */
function good(p: Plat): void {
  expect(allProblems(p)).toEqual([]);
  expect(hardProblems(checkCI(p))).toEqual([]);
  readable(p);
}

function lay(p: Plat, points: readonly XY[], entity: string, level: Level = 2, role = ROLE): void {
  commit(p, level, (o) => insertChain(o, points.map(([x, y]) => pt(x, y)), [{ role, entity }], 'mandatory'), FROM);
}

function put(p: Plat, points: readonly XY[], entity: string, level: Level = 2, role = ROLE): void {
  lay(p, points, entity, level, role);
  good(p);
}

function drop(p: Plat, entity: string, level: Level = 2, role = ROLE): CommitRecord {
  const c = commit(p, level, (o) => removeEdges(o, { role, entity }), FROM);
  good(p);
  return c.record as CommitRecord;
}

type Stretch = readonly [XY, XY];
const stretchOf = (entity: string, [a, b]: Stretch): Parameters<typeof removeEdges>[1] => ({ chain: { role: ROLE, entity }, from: pt(a[0], a[1]), to: pt(b[0], b[1]) });

function cut(p: Plat, entity: string, at: Stretch, level: Level = 2): CommitRecord {
  const c = commit(p, level, (o) => removeEdges(o, stretchOf(entity, at)), FROM);
  good(p);
  return c.record as CommitRecord;
}

/** `from` renamed `to`, whole or on a stretch. */
function rekey(p: Plat, from: string, to: string, at: Stretch | null = null, level: Level = 2): CommitRecord {
  const c = commit(p, level, (o) => retypeEdges(o, at === null ? { role: ROLE, entity: from } : (stretchOf(from, at) as never), [], [], { from, to }), FROM);
  good(p);
  return c.record as CommitRecord;
}

/** What is compared: the vertices, edges and rows, and the five digests. A ring that stands twice at its lowest vertex prints from either place, so the face lines are left to the digests. */
function print(p: Plat): string {
  return [...contentPrint(p).split('\n').filter((l) => !l.startsWith('f')), snapshot(p).digests].join('\n');
}

/** The chains on a fresh frame, in order. */
function fresh(...chains: readonly Chain[]): Plat {
  const p = framed();
  for (const [points, entity, level] of chains) put(p, points, entity, level);
  return p;
}
const alone = (...chains: readonly Chain[]): string => print(fresh(...chains));

const has = (p: Plat, [x, y]: XY): boolean => vertexAtPoint(p, x, y) >= 0;
const flagged = (p: Plat, [x, y]: XY): boolean => has(p, [x, y]) && (p.vertices.flags[vertexAtPoint(p, x, y)] & VERTEX_SPLIT) !== 0;
const splitsOf = (p: Plat): VertexId[] => [...Array(p.slots.vertex.top).keys()].filter((v) => isVertexLive(p, v) && (p.vertices.flags[v] & VERTEX_SPLIT) !== 0);
const shapes = (p: Plat, [x, y]: XY): string[] => rowsOn(p, 'vertex', vertexAtPoint(p, x, y)).filter((r) => roleInfo(p.roles.kind[r]).name === 'shape').map((r) => idOf(p, p.roles.entity[r])).sort();

const A: readonly XY[] = [[3142, 2862], [499, 2966]];
/** A's line again, with two points of its own on A's edge. */
const C: readonly XY[] = [[3142, 2862], [2400, 2891], [1800, 2915], [499, 2966]];
const LINE: readonly XY[] = [[200, 2000], [3800, 2000]];
const V: XY = [2000, 2000];
const WEST: readonly XY[] = [[200, 2000], V];
const EAST: readonly XY[] = [V, [3800, 2000]];

describe('LINE 1 (Q181): the flag stands while the run survives, whatever rides along on either side', () => {
  it('Q1: a stretch of C cut off at its own point: the flag stands, as inserted without it; C\'s rest gone, A alone', () => {
    const p = fresh([A, 'A'], [C, 'C']);
    expect(cut(p, 'C', [C[1], C[3]]).unflagged).toEqual([]);
    expect(print(p)).toBe(alone([A, 'A'], [[C[0], C[1]], 'C']));
    drop(p, 'C');
    expect(print(p)).toBe(alone([A, 'A']));
  });

  it('Q2: C cut there by a rekey: as the two chains inserted; both gone, A alone', () => {
    const p = fresh([A, 'A'], [C, 'C']);
    expect(rekey(p, 'C', 'K', [C[1], C[3]]).unflagged).toEqual([]);
    expect(print(p)).toBe(alone([A, 'A'], [[C[0], C[1]], 'C'], [C.slice(1), 'K']));
    drop(p, 'C');
    drop(p, 'K');
    expect(print(p)).toBe(alone([A, 'A']));
  });

  for (const [name, X] of [['a crossing', [[2000, 1500], [2000, 2500]]], ['a T-junction', [[2000, 1500], V]]] as const) {
    it(`Q3: ${name}, a rider on one side of it; the crossing road gone, then the rider: A alone`, () => {
      const p = fresh([LINE, 'A'], [X, 'X'], [WEST, 'B']);
      expect(drop(p, 'X').unflagged).toEqual([]);
      expect(print(p)).toBe(alone([LINE, 'A'], [WEST, 'B']));
      drop(p, 'B');
      expect(print(p)).toBe(alone([LINE, 'A']));
    });
  }

  it('Q4: the run renamed whole under a rider: the row in common is read after the batch', () => {
    const p = fresh([LINE, 'C'], [[[2000, 1500], V], 'X'], [WEST, 'D']);
    rekey(p, 'C', 'K');
    expect(flagged(p, V)).toBe(true);
    drop(p, 'D');
    drop(p, 'X');
    expect(print(p)).toBe(alone([LINE, 'K']));
  });

  it('Q5: two riders meeting at the junction, the run under them removed: no row in common, so the flag goes and is listed', () => {
    const p = fresh([LINE, 'C'], [[[2000, 1500], V], 'X'], [WEST, 'A'], [EAST, 'B']);
    expect(drop(p, 'C').unflagged).toContain(vertexAtPoint(p, 2000, 2000));
    drop(p, 'X');
    expect(print(p)).toBe(alone([WEST, 'A'], [EAST, 'B']));
  });

  it('Q7: beside the `shape` rows: a stretch cut off takes its end\'s row and leaves the flag; laid again, C goes whole', () => {
    const p = fresh([A, 'A'], [C, 'C']);
    expect([shapes(p, C[1]), shapes(p, C[2])]).toEqual([['C'], ['C']]);
    cut(p, 'C', [C[1], C[3]]);
    expect([shapes(p, C[1]), flagged(p, C[1])]).toEqual([[], true]);
    put(p, C.slice(1), 'C');
    drop(p, 'C');
    expect(print(p)).toBe(alone([A, 'A']));
  });

  it('Q8: a stretch of A cut off at C\'s own point: flag and row stay; A\'s rest gone, C alone', () => {
    const own: readonly XY[] = [C[0], C[2], C[3]];
    const p = fresh([A, 'A'], [own, 'C']);
    cut(p, 'A', [own[1], A[1]]);
    expect([shapes(p, own[1]), flagged(p, own[1])]).toEqual([['C'], true]);
    drop(p, 'A');
    expect(print(p)).toBe(alone([own, 'C']));
  });

  it('Q9: the run left at two levels is no run: the flag goes and is listed', () => {
    const v: XY = [1800, 2915];
    const p = fresh([A, 'A', 1], [A, 'C', 2], [[[1800, 2400], v], 'Y', 1]);
    expect(cut(p, 'A', [v, A[1]], 1).unflagged).toEqual([vertexAtPoint(p, v[0], v[1])]);
    expect(flagged(p, v)).toBe(false);
  });

  it('two edges of two levels before the batch are no run, though it leaves them at one: the flag goes and is listed', () => {
    // A (L1) crosses the line at V, and a second chain of it runs along the line to the west; C (L2) runs along that chain
    // and on. A gone, both edges are C's at L2: a pair of two levels is left out on purpose (a quay leaving a shore).
    const p = fresh([[[2000, 1000], [2000, 3000]], 'A', 1], [WEST, 'A', 1], [LINE, 'C']);
    const v = vertexAtPoint(p, 2000, 2000);
    expect(drop(p, 'A', 1).unflagged).toEqual([v]);
    expect(flagged(p, V)).toBe(false);
  });

  it('a row in common of another level than the two edges\' is none (N-s13c-1): the coarse run rekeyed at V under a finer rider, the flag goes', () => {
    const p = fresh([LINE, 'W', 1], [LINE, 'k', 2], [[[2000, 1000], V], 'X', 1]);
    const v = vertexAtPoint(p, 2000, 2000);
    expect(rekey(p, 'W', 'W2', [V, [3800, 2000]], 1).unflagged).toEqual([v]);
    expect(flagged(p, V)).toBe(false);
    drop(p, 'X', 1);
    expect(has(p, V)).toBe(true);
  });

  it('K3: a finer chain crossing a coarser one is as inserted alone once the coarser one goes', () => {
    const p = fresh([[[2000, 1000], [2000, 3000]], 'B', 1], [LINE, 'A', 2]);
    drop(p, 'B', 1);
    expect(print(p)).toBe(alone([LINE, 'A', 2]));
  });

  it('two chains of one entity joined end to end by a rekey: a run renamed, its join leaves in that batch', () => {
    const p = fresh([LINE, 'A'], [WEST, 'C'], [EAST, 'K']);
    rekey(p, 'C', 'K');
    expect(has(p, V)).toBe(false);
    expect(print(p)).toBe(alone([LINE, 'A'], [LINE, 'K']));
  });

  it('a lane at the end of a chain that rides one side, laid and removed: as before it', () => {
    const p = fresh([LINE, 'A'], [[[1000, 2000], V, [2600, 2600]], 'C']);
    const before = print(p);
    put(p, [V, [2000, 1200]], 'lane');
    drop(p, 'lane');
    expect(print(p)).toBe(before);
    drop(p, 'C');
    expect(print(p)).toBe(alone([LINE, 'A']));
  });

  it('a lane at each of the 17 own points of the register\'s pass4 chain, removed, then that chain: as before each', () => {
    interface Laid { readonly level: Level; readonly cls: 'mandatory' | 'optional'; readonly closed: boolean; readonly points: readonly XY[]; readonly pinned?: readonly number[]; readonly entity: string }
    const { cases } = JSON.parse(readFileSync(new URL('../insert/step3-5/register/s6-lifecycle.json', import.meta.url), 'utf8')) as { cases: { kind: string; log: Laid[] }[] };
    const log = (cases.find((c) => c.kind === 'pass4') as { log: Laid[] }).log;
    const last = log[log.length - 1];
    /** The chain laid; the vertices its points became, or null where it is refused. */
    const add = (p: Plat, c: Laid): readonly VertexId[] | null => {
      const r = tx(p, spec(c.level), (o) => insertChain(o, c.points.map(([x, y]) => pt(x, y)), [{ role: ROLE, entity: c.entity }], c.cls, { closed: c.closed, ...(c.pinned === undefined ? {} : { pinned: c.pinned }) }));
      return r.ok ? (r.value as Committed<ChainInsert>).value.placed : null;
    };
    const make = (): { p: Plat; without: string; placed: readonly VertexId[] } => {
      const p = framed();
      for (const c of log.slice(0, -1)) add(p, c);
      const without = print(p);
      return { p, without, placed: add(p, last) ?? [] };
    };
    const { p: p0, placed } = make();
    const own = [...new Set(placed)].map((v): XY => [p0.vertices.x[v], p0.vertices.y[v]]).filter((q) => flagged(p0, q));
    expect(own).toHaveLength(17);
    for (const at of own) {
      const { p, without } = make();
      const before = print(p);
      // The first of thirty-two lanes ending on the point, in turning directions, that the arena takes.
      const laid = [...Array(32).keys()].some((i) => {
        const reach = 150 + 20 * i;
        const from: XY = [Math.round(at[0] + reach * Math.cos((i * Math.PI) / 8)), Math.round(at[1] + reach * Math.sin((i * Math.PI) / 8))];
        return add(p, { level: last.level, cls: 'mandatory', closed: false, points: [at, from], entity: 'lane' }) !== null;
      });
      expect(laid, `a lane at ${at.join(', ')}`).toBe(true);
      commit(p, last.level, (o) => removeEdges(o, { role: ROLE, entity: 'lane' }));
      expect(print(p), `the lane at ${at.join(', ')} gone`).toBe(before);
      commit(p, last.level, (o) => removeEdges(o, { role: ROLE, entity: last.entity }));
      expect(print(p), `the chain gone after the lane at ${at.join(', ')}`).toBe(without);
    }
  }, 60_000);
});

describe('LINE 1 (N-s11-5): a batch takes no vertex out of a level coarser than its own', () => {
  it('a finer chain rekeyed at its own point, which a coarser chain over it had promoted: the L2 batch commits, the vertex stays at L1, and the L1 batches after it take it out', () => {
    const line: readonly XY[] = [[200, 2000], [3800, 1997]];
    const p = fresh(
      [line, 'A', 1],
      [[[400, 2000], [600, 2000], [900, 1999], [2700, 1998], [3500, 1997]], 'c3', 1],
      [[[1400, 1999], [2600, 1998], [2800, 1998]], 'c2', 2],
      [[[1300, 1999], [1700, 1999], [1900, 1999], [2900, 1998], [3500, 1997]], 'c1', 1],
    );
    rekey(p, 'c2', 'K', [[2600, 1998], [2800, 1998]]);
    expect(p.vertices.level[vertexAtPoint(p, 2600, 1998)]).toBe(1);
    drop(p, 'K');
    drop(p, 'c2');
    drop(p, 'c1', 1);
    drop(p, 'c3', 1);
    expect(print(p)).toBe(alone([line, 'A', 1]));
  });

  it('a stretch of an L3 chain cut off between two such points, then its rest', () => {
    const line: readonly XY[] = [[200, 2000], [3800, 1888]];
    const p = fresh(
      [line, 'A', 1],
      [[[600, 1988], [2000, 1944], [2200, 1938], [2700, 1922], [3200, 1907], [3500, 1897]], 'c3', 3],
      [[[700, 1984], [800, 1981], [2900, 1916], [3100, 1910]], 'c2', 1],
      [[[900, 1978], [3400, 1900]], 'c1', 1],
    );
    cut(p, 'c3', [[600, 1988], [2700, 1922]], 3);
    drop(p, 'c3', 3);
    drop(p, 'c1', 1);
    drop(p, 'c2', 1);
    expect(print(p)).toBe(alone([line, 'A', 1]));
  });
});

// ---- LINE 2 ------------------------------------------------------------------------------------------------------------

/** Q228's recipe: a straight chain A and `min` to `max` roads that end on it from either side, in a drawn order. */
function arrangement(seed: number, min: number, max: number): { a: readonly [XY, XY]; roads: readonly (readonly [XY, XY])[] } {
  const r = rng(seed);
  const int = (lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
  const a: readonly [XY, XY] = [[200, int(600, 3400)], [3800, int(600, 3400)]];
  const xs: number[] = [];
  for (const k = int(min, max); xs.length < k;) {
    const x = int(350, 3650);
    if (!xs.some((q) => Math.abs(q - x) < 120)) xs.push(x);
  }
  const roads = xs.map((x) => {
    const up = r() < 0.5;
    return [[x + int(-90, 90), up ? 3950 : 50], [x, Math.round(a[0][1] + ((a[1][1] - a[0][1]) * (x - 200)) / 3600)]] as const;
  });
  return { a, roads };
}

const permutations = (xs: readonly number[]): number[][] => (xs.length < 2 ? [[...xs]] : xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));
const shuffled = (n: number, r: () => number): number[] => [...Array(n).keys()].map((i) => [r(), i]).sort((x, y) => x[0] - y[0]).map(([, i]) => i);

/** A and the roads laid, the roads removed in the order given: A as inserted alone. */
function restored(a: readonly XY[], roads: readonly (readonly XY[])[], order: readonly number[]): boolean {
  const p = framed();
  lay(p, a, 'A');
  roads.forEach((q, i) => lay(p, q, `x:${i}`));
  for (const i of order) commit(p, 2, (o) => removeEdges(o, { role: ROLE, entity: `x:${i}` }), FROM);
  expect(allProblems(p)).toEqual([]);
  const q = framed();
  lay(q, a, 'A');
  return print(p) === print(q);
}

/** PLAT_FUZZ_RUNS (10⁴ in the PR tier, C-0057): a fiftieth of it, at least forty. */
const DRAWN = Math.max(40, Math.floor((fc.readConfigureGlobal().numRuns ?? 10_000) / 50));

describe('LINE 2 (Q228): the rows say what split a run', () => {
  it('six arrangements of three and four junctions, every removal order: A alone', () => {
    const left: string[] = [];
    let orders = 0;
    for (const s of [6, 7, 20, 35, 43, 52]) {
      const { a, roads } = arrangement(1_000_003 + s, 3, 4);
      for (const order of permutations([...roads.keys()])) {
        orders++;
        if (!restored(a, roads, order)) left.push(`${s}: ${order.join(' ')}`);
      }
    }
    expect(left).toEqual([]);
    expect(orders).toBeGreaterThan(50);
  }, 120_000);

  it(`${DRAWN} drawn arrangements of three to six junctions, a drawn order: A alone`, () => {
    const r = rng(seeded('runs: junctions').seed);
    for (let i = 0; i < DRAWN; i++) {
      const seed = Math.floor(r() * 2 ** 31);
      const { a, roads } = arrangement(seed, 3, 6);
      expect(restored(a, roads, shuffled(roads.length, r)), `arrangement ${seed}`).toBe(true);
    }
  }, 60_000 + 200 * DRAWN);

  it(`${DRAWN} drawn arrangements whose roads end on A, cross it, or cross it at a point of their own: A alone`, () => {
    const r = rng(seeded('runs: crossings').seed);
    for (let i = 0; i < DRAWN; i++) {
      const seed = Math.floor(r() * 2 ** 31);
      const { a, roads } = arrangement(seed, 3, 6);
      const across = roads.map(([top, at]): readonly XY[] => {
        const kind = r();
        const far: XY = [at[0] + Math.floor(121 * r()) - 60, top[1] === 50 ? 3950 : 50];
        return kind < 0.3 ? [top, at] : kind < 0.65 ? [top, at, far] : [top, far];
      });
      expect(restored(a, across, shuffled(roads.length, r)), `arrangement ${seed}`).toBe(true);
    }
  }, 60_000 + 300 * DRAWN);

  it('S4: a chain\'s own collinear point where another crosses it stays when the other goes, in either order of laying and under a rider', () => {
    const c: readonly XY[] = [[1000, 2000], V, [3000, 2000]];
    const x: readonly XY[] = [[2000, 1000], [2000, 3000]];
    const want = alone([c, 'C']);
    for (const chains of [[[x, 'X'], [c, 'C']], [[c, 'C'], [x, 'X']], [[x, 'X'], [c, 'C'], [[[1000, 2000], V], 'r']]] as const) {
      const p = fresh(...chains);
      drop(p, 'X');
      if (chains.length === 3) drop(p, 'r');
      expect(print(p)).toBe(want);
    }
  });

  it('a chain\'s own point 1 cm off its neighbours\' segment, where a road ends on it: the crossing chain gone, its row says it is no split: flag and row go, as inserted without it', () => {
    const c: readonly XY[] = [[1000, 2000], [2000, 2001], [3000, 2000]];
    const road: readonly XY[] = [[2700, 2700], c[1]];
    const p = fresh([[[2000, 1000], [2000, 3000]], 'A'], [c, 'C'], [road, 'D']);
    expect(shapes(p, c[1])).toEqual(['C']);
    drop(p, 'A');
    expect(print(p)).toBe(alone([c, 'C'], [road, 'D']));
  });

  it('such a point laid where a second chain of its entity ends, so without a row: the entity on three edges says nothing, and the point stays when both others go', () => {
    const c: readonly XY[] = [[1000, 2000], [2000, 2001], [3000, 2000]];
    const p = fresh([[[2000, 1000], [2000, 3000]], 'A']);
    put(p, [[2700, 2700], c[1]], 'C', 2, 'kerb');
    put(p, c, 'C');
    expect(shapes(p, c[1])).toEqual([]);
    drop(p, 'A');
    drop(p, 'C', 2, 'kerb');
    expect(print(p)).toBe(alone([c, 'C']));
  });

  for (const d of [1, 5, 14, 25]) {
    for (const side of [1, -1]) {
      it(`a bend of ${side * d} cm a chain was attracted to stays when the chains it was bent onto go, in both orders`, () => {
        for (const order of ['xy', 'yx']) {
          const p = fresh([[[1800, 500], [1800, 3500]], 'x'], [[[1800, 2000 + side * d], [2300, 2000 + side * 1000]], 'y'], [[[400, 2000], [3200, 2000]], 'C']);
          for (const e of order) drop(p, e);
          expect(print(p)).toBe(alone([[[400, 2000], [1800, 2000 + side * d], [3200, 2000]], 'C']));
        }
      });
    }
  }
});

describe('LINE 2, the bound: a bend no writer marked stays where it is', () => {
  /** The vertices an entity's edges pass, sorted. */
  const passed = (p: Plat, entity: string): string[] =>
    [...new Set(contentPrint(p).split('\n').filter((l) => l.startsWith('e') && l.includes(`/${entity}/`)).flatMap((l) => l.split(' ')[1].split('-')))].sort();
  /** A removed: the surviving chain passes every vertex it did, but the crossing of A on a straight edge of its own. */
  const kept = (p: Plat, entity: string, level: Level = 2, crossing = ''): void => {
    const was = passed(p, entity);
    expect(was.length).toBeGreaterThan(2);
    drop(p, 'A', level);
    expect(passed(p, entity)).toEqual(was.filter((v) => v !== crossing));
  };

  it('J: a corner made by a rekey that joins two chains', () => {
    const p = fresh([LINE, 'A'], [[[2000, 1000], V], 'C'], [[V, [2700, 2700]], 'K']);
    rekey(p, 'C', 'K');
    expect(has(p, V)).toBe(true);
    kept(p, 'K');
  });

  it('J at the bound (N-s13c-2): a corner 1 cm off its neighbours\' segment is straightened, one 1.5 cm or 2 cm off it stays', () => {
    for (const [far, stays] of [[2002, false], [2003, true], [2004, true]] as const) {
      const p = fresh([LINE, 'A'], [[[2000, 1000], V], 'C'], [[V, [far, 3000]], 'K']);
      rekey(p, 'C', 'K');
      drop(p, 'A');
      expect(has(p, V)).toBe(stays);
    }
  });

  it('R: a corner cut there and joined again', () => {
    const upper: Stretch = [V, [2700, 2700]];
    const p = fresh([LINE, 'A'], [[[2000, 1000], ...upper], 'C']);
    rekey(p, 'C', 'K', upper);
    rekey(p, 'K', 'C');
    kept(p, 'C');
  });

  it('S: a corner left when the entity\'s second chain goes', () => {
    const p = fresh([LINE, 'A']);
    put(p, [[1300, 2700], V], 'C', 2, 'kerb');
    put(p, [[2000, 1000], V, [2700, 2700]], 'C');
    drop(p, 'C', 2, 'kerb');
    kept(p, 'C');
  });

  it('W3: a bend a warp made in a finer chain', () => {
    const p = fresh([LINE, 'A', 1], [[[2000, 1000], [2000, 3000]], 'e', 2]);
    commit(p, 1, (o) => warp(o, { displacement: () => ({ x: 20, y: 0 }) } as never, 1, [pt(1700, 1700), pt(2300, 1700), pt(2300, 2300), pt(1700, 2300)]), FROM);
    good(p);
    expect(has(p, [2020, 2000])).toBe(true);
    kept(p, 'e', 1);
  });

  it('I: J with the joined chain closed round a stranger', () => {
    const p = fresh([LINE, 'A'], [[[2000, 1000], V], 'C'], [[V, [2700, 2700], [2700, 1000], [2000, 1000]], 'K'], [[[2050, 1850], [2110, 1850]], 's']);
    rekey(p, 'C', 'K');
    kept(p, 'K', 2, '2700,2000');
  });
});

describe('LINE 2, the bound at the merge', () => {
  it('by hand: a split between two others, 1.3 cm off their segment and 2.5 cm off the line their own leaving gives: it stays', () => {
    const p = byHand(
      [[200, 1997, 2], [600, 1999, 2, VERTEX_SPLIT], [2000, 2001, 2, VERTEX_SPLIT], [2600, 2000, 2, VERTEX_SPLIT], [3800, 2000, 2], [600, 3000, 2], [2000, 3000, 2], [2600, 3000, 2]],
      [[0, 1, ['A', 2]], [1, 2, ['A', 2]], [2, 3, ['A', 2]], [3, 4, ['A', 2]], [1, 5, ['x', 2]], [2, 6, ['x', 2]], [3, 7, ['x', 2]]],
    );
    drop(p, 'x');
    expect(splitsOf(p).map((v) => [p.vertices.x[v], p.vertices.y[v]])).toEqual([[2000, 2001]]);
  });
});

describe('LINE 2, the guard: a stranger near the line behind a split that drifted off it', () => {
  // One arrangement of the recipe (seed 5, sequence 1176). A split stands about 1 cm off A's line by now; a road ends
  // beyond the line, 24.9 cm + 0.06 cm · station from the split, so the edge restored comes within 25 cm of its end.
  const { a, roads } = arrangement(5 * 1_000_003 + 1176, 3, 6);
  const dy = a[1][1] - a[0][1];
  const len = Math.hypot(3600, dy);
  /** A and the roads, and the stranger at the station and level given (none: without it). */
  const laid = (station: number, level: Level | null): Plat => {
    const p = framed();
    lay(p, a, 'A');
    roads.forEach((q, i) => lay(p, q, `x:${i}`));
    if (level === null) return p;
    const off = (v: number): number => (3600 * (p.vertices.y[v] - a[0][1]) - dy * (p.vertices.x[v] - 200)) / len;
    const v = splitsOf(p).reduce((best, u) => (Math.abs(off(u)) > Math.abs(off(best)) ? u : best));
    const side = -Math.sign(off(v));
    const [nx, ny] = [(-dy / len) * side, (3600 / len) * side];
    const at = (o: number): XY => [Math.round(p.vertices.x[v] + nx * o), Math.round(p.vertices.y[v] + ny * o)];
    const o = 24.9 + station * 0.06;
    const end = at(o);
    lay(p, [end, [Math.round(p.vertices.x[v] + nx * o + nx * 200), Math.round(p.vertices.y[v] + ny * o + ny * 200)]], 'n', level);
    return p;
  };
  /** Every road's removal: how each ended (`seated`: committed, a finer vertex moved onto A). */
  const cleared = (p: Plat): string[] => roads.map((_, i) => {
    const t = tx(p, spec(2, FROM), (o) => removeEdges(o, { role: ROLE, entity: `x:${i}` }));
    good(p);
    if (t.ok) return (t.value.record as CommitRecord).moved.length > 0 ? 'seated' : 'ok';
    return `${t.code} ${t.detail.replace(/-?\d+/g, '#')}`;
  });
  const l2 = (p: Plat): unknown => (JSON.parse(snapshot(p).digests) as unknown[])[2];

  for (const station of [12, 13]) {
    it(`a stranger of A's level, station ${station}: every removal commits, and the split stays, flag and all`, () => {
      const p = laid(station, 2);
      expect(cleared(p)).toEqual(roads.map(() => 'ok'));
      expect(splitsOf(p).map((v) => outgoing(p, v).length)).toEqual([2]);
    });
  }

  it('a stranger one level finer is never read: every removal commits, the L2 digest is the one without it, and at stations 12 and 13 it is seated on A (round S15)', () => {
    const bare = laid(0, null);
    cleared(bare);
    const onA: number[] = [];
    for (let station = 0; station < 14; station++) {
      const p = laid(station, 3);
      const ended = cleared(p);
      expect(ended.filter((c) => c !== 'ok' && c !== 'seated'), `station ${station}`).toEqual([]);
      expect(l2(p), `station ${station}`).toEqual(l2(bare));
      if (ended.includes('seated')) onA.push(station);
    }
    expect(onA).toEqual([12, 13]);
  });
});

/** An arena of raw primitives in the frame: its vertices (x, y, level, flags), and edges between them, each with its rows (entity, level, role). */
function byHand(vertices: readonly (readonly [number, number, Level, number?])[], edges: readonly (readonly [number, number, ...(readonly [string, Level, string?])[]])[]): Plat {
  const b = buildArena({
    vertices: [[0, 0, 0], [4000, 0, 0], [4000, 4000, 0], [0, 4000, 0], ...vertices],
    edges: [[0, 1, 0], [1, 2, 0], [2, 3, 0], [3, 0, 0], ...edges.map(([x, y, ...rows]) => [x + 4, y + 4, Math.min(...rows.map(([, l]) => l)) as Level] as const)],
  });
  for (let i = 0; i < 4; i++) addRoleRow(b.plat, b.he[i], roleIdOf('margin'), intern(b.plat, 'terrain:1'), 0, 0);
  edges.forEach(([, , ...rows], i) => {
    for (const [entity, level, role] of rows) addRoleRow(b.plat, b.he[i + 4], roleIdOf(role ?? ROLE), intern(b.plat, entity), level, 0);
  });
  attachIndex(b.plat, { gridCellCm: CELLS });
  expect(allProblems(b.plat)).toEqual([]);
  return b.plat;
}

describe('LINE 2, the guard, by hand', () => {
  const S = VERTEX_SPLIT;

  it('a stranger joined to an end of the restored edge is a stranger too: the split stays', () => {
    const p = byHand(
      [[200, 2000, 2], [2000, 2000, 2, S], [3800, 1998, 2], [2000, 3000, 2], [1700, 1975, 2]],
      [[0, 1, ['A', 2]], [1, 2, ['A', 2]], [1, 3, ['x', 2]], [0, 4, ['n', 2]]],
    );
    drop(p, 'x');
    expect(splitsOf(p)).toEqual([vertexAtPoint(p, 2000, 2000)]);
  });

  it('a stranger beside the far end of the stretch, past a split that leaves first: the second stays', () => {
    // (1000, 1972) is 25.3 cm from both pieces it stands beside, and 24.9 cm from the line of A's two ends.
    const p = byHand(
      [[200, 1996, 2], [1400, 1998, 2, S], [2600, 2000, 2, S], [3800, 2000, 2], [1400, 3000, 2], [2600, 3000, 2], [1000, 1972, 2], [1000, 1500, 2]],
      [[0, 1, ['A', 2]], [1, 2, ['A', 2]], [2, 3, ['A', 2]], [1, 4, ['x', 2]], [2, 5, ['x', 2]], [6, 7, ['n', 2]]],
    );
    drop(p, 'x');
    expect(splitsOf(p)).toEqual([vertexAtPoint(p, 2600, 2000)]);
  });
});

describe('LINES 1 and 2 are read in the run\'s level view: a coarse level is the same whether or not a finer one is there', () => {
  const coarse = (p: Plat): unknown[] => (JSON.parse(snapshot(p).digests) as unknown[]).slice(0, 3);

  it('an L3 chain over the neighbour of a split, A removed: the L2 digest is the one without it', () => {
    const chains: readonly Chain[] = [
      [[[200, 2149], [3800, 2145]], 'A'],
      [[[1135, 3950], [1170, 2148]], 'x:0'],
      [[[538, 2149], [2514, 2146]], 'x:1'],
      [[[2429, 50], [2514, 2146], [2581, 3950]], 'x:2'],
    ];
    const [bare, finer] = [fresh(...chains), fresh(...chains, [[[2513, 2175], [2479, 2472]], 'f', 3])];
    for (const p of [bare, finer]) drop(p, 'A');
    expect(coarse(finer)).toEqual(coarse(bare));
  });

  const S = VERTEX_SPLIT;
  it('by hand: a split 1 cm off its line, a stranger of its level 24.2 cm from the line, an L3 chain at the split: it stays at L2 with the L3 chain as without it', () => {
    const make = (finer: boolean): Plat => byHand(
      [[200, 2000, 2], [2000, 2000, 2, S], [3800, 1998, 2], [2000, 3000, 2], [1700, 1975, 2], [1700, 1500, 2], ...(finer ? [[2300, 2600, 3] as const] : [])],
      [[0, 1, ['A', 2]], [1, 2, ['A', 2]], [1, 3, ['x', 2]], [4, 5, ['n', 2]], ...(finer ? [[1, 6, ['f', 3]] as const] : [])],
    );
    const [bare, finer] = [make(false), make(true)];
    for (const p of [bare, finer]) {
      drop(p, 'x');
      expect([p.vertices.level[vertexAtPoint(p, 2000, 2000)], flagged(p, V)]).toEqual([2, true]);
    }
    expect(coarse(finer)).toEqual(coarse(bare));
  });

  it('by hand: such a split where the run\'s own entity has a kerb of L3 ending: read at L2, the run passes it on two edges, and it leaves L2 with the kerb as without it', () => {
    const make = (finer: boolean): Plat => byHand(
      [[200, 2000, 2], [2000, 2000, 2, S], [3800, 1998, 2], [2000, 3000, 2], ...(finer ? [[2300, 2600, 3] as const] : [])],
      [[0, 1, ['A', 2]], [1, 2, ['A', 2]], [1, 3, ['x', 2]], ...(finer ? [[1, 4, ['A', 3, 'kerb']] as const] : [])],
    );
    const [bare, finer] = [make(false), make(true)];
    for (const p of [bare, finer]) drop(p, 'x');
    expect(has(bare, V)).toBe(false);
    expect(finer.vertices.level[vertexAtPoint(finer, 2000, 2000)]).toBe(3);
    expect(coarse(finer)).toEqual(coarse(bare));
  });

  it('by hand: three splits off one line, an L3 chain at the first by position: the vertices that leave a level are judged in one order, whether they are freed or go finer', () => {
    // The third, (2000, 2001), stands 1.56 cm off the line from the first to A's end, and 1 cm off A: it may leave once
    // the first has left L2, freed or not.
    const make = (finer: boolean): Plat => byHand(
      [[200, 2000, 2], [600, 1999, 2, S], [2000, 2001, 2, S], [2500, 2000, 2, S], [3800, 2000, 2], [600, 3000, 2], [2000, 3000, 2], [2500, 3000, 2], ...(finer ? [[800, 2600, 3] as const] : [])],
      [[0, 1, ['A', 2]], [1, 2, ['A', 2]], [2, 3, ['A', 2]], [3, 4, ['A', 2]], [1, 5, ['x', 2]], [2, 6, ['x', 2]], [3, 7, ['x', 2]], ...(finer ? [[1, 8, ['f', 3]] as const] : [])],
    );
    const [bare, finer] = [make(false), make(true)];
    for (const p of [bare, finer]) drop(p, 'x');
    expect(splitsOf(bare)).toEqual([]);
    expect(coarse(finer)).toEqual(coarse(bare));
    drop(finer, 'f', 3);
    expect(print(finer)).toBe(print(bare));
  });

  it('by hand: the run the batch itself takes down a level: the guard reads the vertices of the level it is left at', () => {
    const make = (stranger: boolean): Plat => byHand(
      [[200, 2000, 1], [2000, 2000, 1, S], [3800, 1998, 1], ...(stranger ? [[1700, 1975, 2], [1700, 1500, 2]] as const : [])],
      [[0, 1, ['W', 1], ['B', 2]], [1, 2, ['W', 1], ['B', 2]], ...(stranger ? [[3, 4, ['n', 2]] as const] : [])],
    );
    const p = make(true);
    drop(p, 'W', 1);
    expect([degreeAt(p, 2000, 2000), p.vertices.level[vertexAtPoint(p, 2000, 2000)], flagged(p, V)]).toEqual([2, 2, true]);
    const q = make(false);
    drop(q, 'W', 1);
    expect(has(q, V)).toBe(false);
  });
});
