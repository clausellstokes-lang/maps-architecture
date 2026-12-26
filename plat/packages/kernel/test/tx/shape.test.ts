// M0-a-06, hardening round S10 (lane build/M0-a-06-fix-s10; checks/M0-a-06-notes.md 'Hardening round S10'; C-0538): the
// kernel-internal vertex role `shape` (§2.2 rule 3; amendment ab items 997, 998, 1000, 1001) as tx keeps, strips and
// settles its rows, the pin rule beside it, and the caller's door closed to it. A chain C's own point v landed on another
// chain A's run it shares on both sides carries the split flag and the row (shape, C). `insertChain`
// writes such a row (M0-a-05 S21); where a case wants one the insertion does not write, the test plants it — inside a
// committed batch, at the chain's level — and it leaves only through the writers.
//
// The rule (tx/relevel.ts `settleShapeRows`): M1 e on fewer than two of v's edges → the row goes; M2 no split flag → the
// row goes; M3 v of degree 2 with no other entity's row → the row AND the flag go; M4 else kept — each read in the
// row's own level view.
import { describe, expect, it } from 'vitest';
import { addRole, idOf, outgoing, roleInfo, rowsOn, VERTEX_PINNED, VERTEX_SPLIT, type Plat, type VertexId } from '../../src/arena/index.js';
import { mergeFaces, pinVertices } from '../../src/faces/index.js';
import { insertChain } from '../../src/insert/index.js';
import { ok } from '../../src/num/index.js';
import { clearFiner, removeEdges, retypeEdges, setOwner, tx, type CommitRecord } from '../../src/tx/index.js';
import type { Cm, LatticePoint, Level } from '../../src/types/index.js';
import { warp } from '../../src/warp/index.js';
import { faceAt } from '../faces/support.js';
import { commit, degreeAt, framed, healthy, pt, readable, snapshot, spec, state, vertexAtPoint } from './support.js';

const ROLE = 'invisible';
type XY = readonly [number, number];

/** A's straight run, and C along it with its own interior point, which lands on A's edge 0.19 cm off its line. */
const A: readonly XY[] = [[3142, 2862], [499, 2966]];
const V: XY = [1800, 2915];
const C: readonly XY[] = [[3142, 2862], V, [499, 2966]];
/** C with three more interior own points round v, each on A's run. */
const CLONG: readonly XY[] = [[3142, 2862], [2700, 2879], [2400, 2891], V, [1200, 2939], [499, 2966]];

/** The middle of the run across the frame at y = 2000, where C's own point stands in `cell` and in the merge. */
const MID: XY = [1800, 2000];

const L2: Level = 2;

/** Every committed step: the oracles empty, the encoder and every chain's route read the arena. */
function valid(p: Plat): void {
  healthy(p);
  readable(p);
}

function put(p: Plat, points: readonly XY[], entity: string, level: Level = L2, roles: readonly string[] = [ROLE]): void {
  commit(p, level, (o) => insertChain(o, points.map(([x, y]) => pt(x, y)), roles.map((role) => ({ role, entity })), 'mandatory'), { rederivesFrom: 0 as never });
  valid(p);
}

function drop(p: Plat, entity: string, level: Level = L2, role = ROLE): CommitRecord {
  const c = commit(p, level, (o) => removeEdges(o, { role, entity }), { rederivesFrom: 0 as never });
  valid(p);
  return c.record as CommitRecord;
}

/** Plants (shape, entity) at the points' vertices, inside one committed batch of the chain's level. */
function plant(p: Plat, entity: string, at: readonly XY[] = [V], level: Level = L2): void {
  commit(p, level, () => {
    for (const [x, y] of at) if (!shapes(p, [x, y]).includes(entity)) addRole(p, vertexAtPoint(p, x, y), { role: 'shape', entity }, level);
    return ok(null);
  });
  valid(p);
}

/** The vertex at a point (asserted there). */
function vertex(p: Plat, at: XY = V): VertexId {
  const v = vertexAtPoint(p, at[0], at[1]);
  expect(v, `a vertex at ${at.join(', ')}`).toBeGreaterThanOrEqual(0);
  return v;
}

/** The entities whose `shape` rows stand at a point, sorted. */
function shapes(p: Plat, at: XY = V): string[] {
  return rowsOn(p, 'vertex', vertex(p, at)).filter((r) => roleInfo(p.roles.kind[r]).name === 'shape').map((r) => idOf(p, p.roles.entity[r])).sort();
}

const split = (p: Plat, at: XY = V): boolean => (p.vertices.flags[vertex(p, at)] & VERTEX_SPLIT) !== 0;
const pinned = (p: Plat, at: XY = V): boolean => (p.vertices.flags[vertex(p, at)] & VERTEX_PINNED) !== 0;
const gone = (p: Plat, at: XY = V): boolean => vertexAtPoint(p, at[0], at[1]) < 0;

/** A fresh arena holding the chains given, in order: what a sequence of removals must equal. */
function alone(chains: readonly (readonly [readonly XY[], string, Level?])[]): ReturnType<typeof snapshot> {
  const p = framed();
  for (const [points, entity, level] of chains) put(p, points, entity, level ?? L2);
  return snapshot(p);
}

/** A and C on the frame, C's own point v guarded. */
function guarded(points: readonly XY[] = C, at: readonly XY[] = [V]): Plat {
  const p = framed();
  put(p, A, 'base:A');
  put(p, points, 'base:C');
  for (const q of at) {
    expect(split(p, q)).toBe(true);
    expect(degreeAt(p, q[0], q[1])).toBe(2);
  }
  plant(p, 'base:C', at);
  return p;
}

const stretchOf = (entity: string, from: XY, to: XY): Parameters<typeof removeEdges>[1] => ({ chain: { role: ROLE, entity }, from: pt(from[0], from[1]), to: pt(to[0], to[1]) });

describe('S10 line 1: the shape rows, kept, stripped and settled by one rule (M1 – M4)', () => {
  it('(a) C removed whole: M1 — the row goes, v dissolves, the arena equals A alone', () => {
    const p = guarded();
    const rec = drop(p, 'base:C');
    expect(gone(p)).toBe(true);
    expect(snapshot(p)).toEqual(alone([[A, 'base:A']]));
    expect(rec.roles.map((k) => `${k.role}/${k.entity}`)).toContain('shape/base:C');
  });

  it('(b) A removed while C lives: M3 — the row and the flag go, the arena equals C inserted alone', () => {
    const p = guarded();
    const v = vertex(p);
    const rec = drop(p, 'base:A');
    expect(vertex(p)).toBe(v);
    expect(shapes(p)).toEqual([]);
    expect(split(p)).toBe(false);
    expect(rec.unflagged).toContain(v);
    expect(snapshot(p)).toEqual(alone([[C, 'base:C']]));
  });

  describe('(c) a chain D crossing at v (degree 4), A removed: M4 — row and flag kept', () => {
    const D: readonly XY[] = [[1800, 1500], [1800, 3600]];
    const crossed = (): Plat => {
      const p = guarded();
      put(p, D, 'base:D');
      expect(degreeAt(p, V[0], V[1])).toBe(4);
      drop(p, 'base:A');
      expect(shapes(p)).toEqual(['base:C']);
      expect(split(p)).toBe(true);
      return p;
    };

    it('then D removed: M3 — equal to C alone', () => {
      const p = crossed();
      drop(p, 'base:D');
      expect(snapshot(p)).toEqual(alone([[C, 'base:C']]));
    });

    it('then C removed: M1 and the flag — equal to D alone', () => {
      const p = crossed();
      drop(p, 'base:C');
      expect(snapshot(p)).toEqual(alone([[D, 'base:D']]));
    });
  });

  it('(d) a stretch of C through v removed: the interior rows go and their vertices dissolve', () => {
    const own: XY[] = [[2700, 2879], [2400, 2891], V, [1200, 2939]];
    const p = guarded(CLONG, own);
    commit(p, L2, (o) => removeEdges(o, stretchOf('base:C', own[0], own[3])));
    valid(p);
    expect(gone(p, own[1])).toBe(true);
    expect(gone(p)).toBe(true);
    // The two ends: C on one edge each (M1).
    expect(shapes(p, own[0])).toEqual([]);
    expect(shapes(p, own[3])).toEqual([]);
  });

  it('(e) a stretch of C ending at v removed: M1 at the end — the row goes, the flag stays (A runs on; round S13); C\'s rest removed: equal to A alone', () => {
    const p = guarded();
    commit(p, L2, (o) => removeEdges(o, stretchOf('base:C', V, C[2])));
    valid(p);
    expect(shapes(p)).toEqual([]);
    expect(split(p)).toBe(true);
    drop(p, 'base:C');
    expect(snapshot(p)).toEqual(alone([[A, 'base:A']]));
  });

  it('(f) C rekeyed from v on: M1 at the cut — the row goes, the flag stays (round S13); C and K removed: equal to A alone', () => {
    const p = guarded();
    commit(p, L2, (o) => retypeEdges(o, stretchOf('base:C', V, C[2]) as never, [], [], { from: 'base:C', to: 'base:K' }));
    valid(p);
    expect(shapes(p)).toEqual([]);
    expect(split(p)).toBe(true);
    drop(p, 'base:C');
    drop(p, 'base:K');
    expect(snapshot(p)).toEqual(alone([[A, 'base:A']]));
  });

  it('(g) one role of C\'s two removed: C still passes on its other role — the row is kept; the other removed: equal to A alone', () => {
    const p = framed();
    put(p, A, 'base:A');
    put(p, C, 'base:C', L2, [ROLE, 'district_bound']);
    plant(p, 'base:C');
    drop(p, 'base:C', L2, 'district_bound');
    expect(shapes(p)).toEqual(['base:C']);
    expect(split(p)).toBe(true);
    drop(p, 'base:C');
    expect(snapshot(p)).toEqual(alone([[A, 'base:A']]));
  });

  it('(h) a finer rider along A from its end to v, leaving there, removed: the batch commits, v keeps its flag and its row (M4)', () => {
    const p = framed();
    put(p, A, 'base:A', 1);
    put(p, [A[0], V, [2300, 1000]], 'base:R');
    put(p, C, 'base:C', 1);
    plant(p, 'base:C', [V], 1);
    expect(degreeAt(p, V[0], V[1])).toBe(3);
    drop(p, 'base:R');
    expect(shapes(p)).toEqual(['base:C']);
    expect(split(p)).toBe(true);
    drop(p, 'base:C', 1);
    expect(snapshot(p)).toEqual(alone([[A, 'base:A', 1]]));
  });

  it('(i) a third chain attached at v, then removed: v survives, the arena equal to before it', () => {
    const p = guarded();
    const before = snapshot(p);
    put(p, [[0, 3501], [735, 705], V], 'x:1');
    expect(degreeAt(p, V[0], V[1])).toBe(3);
    drop(p, 'x:1');
    expect(snapshot(p)).toEqual(before);
  });

  it('(j) clearFiner over an L2 C along an L1 A: the row goes with C and A\'s route is restored', () => {
    const { p, before } = cell();
    commit(p, 1, (o) => clearFiner(o, { owner: 'block:c', level: 1 }, 1));
    valid(p);
    expect(gone(p, MID)).toBe(true);
    expect(snapshot(p)).toEqual(before);
  });

  it('(k) C rekeyed, v interior to the moved part: (shape, C) becomes (shape, K) and is kept', () => {
    const p = guarded();
    commit(p, L2, (o) => retypeEdges(o, { role: ROLE, entity: 'base:C' }, [], [], { from: 'base:C', to: 'base:K' }));
    valid(p);
    expect(shapes(p)).toEqual(['base:K']);
    expect(split(p)).toBe(true);
    drop(p, 'base:K');
    expect(snapshot(p)).toEqual(alone([[A, 'base:A']]));
  });

  describe('(l) a warp step clears a flag with no removal at the vertex: M2 at the commit', () => {
    const own: XY[] = [[2400, 2891], V];
    const drag = (p: Plat, [x, y]: XY): CommitRecord => {
      const ring = [[x - 40, y - 40], [x + 40, y - 40], [x + 40, y + 40], [x - 40, y + 40]].map(([a, b]) => ({ x: a as Cm, y: b as Cm })) as LatticePoint[];
      const c = commit(p, L2, (o) => warp(o, { displacement: () => ({ x: 0, y: 30 }) }, L2, ring));
      valid(p);
      return c.record as CommitRecord;
    };

    it('v\'s neighbour on its run moved ((b′), the log\'s `unflagged`): the row goes', () => {
      const p = guarded([C[0], own[0], V, C[2]], own);
      const v = vertex(p);
      const rec = drag(p, own[0]);
      expect(rec.unflagged).toContain(v);
      expect(rec.moved).not.toContain(v);
      expect(split(p)).toBe(false);
      expect(shapes(p)).toEqual([]);
      expect(rec.roles.map((k) => `${k.role}/${k.entity}`)).toContain('shape/base:C');
    });

    it('v itself moved (the log\'s `moved` alone): the row goes', () => {
      const p = guarded();
      const v = vertex(p);
      const rec = drag(p, V);
      expect(rec.moved).toContain(v);
      expect(rec.unflagged).not.toContain(v);
      expect(p.vertices.flags[v] & VERTEX_SPLIT).toBe(0);
      expect(rowsOn(p, 'vertex', v)).toEqual([]);
    });
  });

  it('(m) C on a third edge at v (a later chain of its entity under another role): kept by M4 through an unrelated removal at v, and after that chain goes', () => {
    const p = framed();
    put(p, A, 'base:A');
    put(p, C, 'base:C', L2, ['shore']);
    plant(p, 'base:C');
    put(p, [V, [2300, 1000]], 'base:C', L2, ['bank']);
    put(p, [[900, 1600], V], 'x:1');
    drop(p, 'x:1');
    expect(degreeAt(p, V[0], V[1])).toBe(3);
    expect(shapes(p)).toEqual(['base:C']);
    drop(p, 'base:C', L2, 'bank');
    expect(degreeAt(p, V[0], V[1])).toBe(2);
    expect(shapes(p)).toEqual(['base:C']);
    expect(split(p)).toBe(true);
    drop(p, 'base:C', L2, 'shore');
    expect(snapshot(p)).toEqual(alone([[A, 'base:A']]));
  });
});

describe('S10 line 1: the rule runs before the vertices\' step (rule 3 (c)), for every caller of the rewrite', () => {
  it('two faces merged across the run A and C share: every edge at v goes at once, the row with them, and v is freed', () => {
    const across: readonly XY[] = [[0, 2000], [4000, 2000]];
    const p = framed();
    const before = snapshot(p);
    put(p, across, 'base:A');
    put(p, [across[0], MID, across[1]], 'base:C');
    plant(p, 'base:C', [MID]);
    commit(p, L2, (o) => mergeFaces(o, faceAt(p, L2, 2000, 500), faceAt(p, L2, 2000, 3500)));
    valid(p);
    expect(gone(p, MID)).toBe(true);
    expect(snapshot(p)).toEqual(before);
  });
});

describe('S10 line 1: the rule is read in the row\'s level view — a finer level decides nothing about a coarser row', () => {
  /** The digests L0, L1 of a snapshot. */
  const coarse = (s: ReturnType<typeof snapshot>): unknown => (JSON.parse(s.digests) as unknown[]).slice(0, 2);
  const FINER: readonly (readonly [string, readonly XY[]])[] = [
    ['a rider on one side, leaving at v', [A[0], V, [2300, 1000]]],
    ['a rider through v', [A[0], A[1]]],
    ['a chain crossing at v', [[1800, 1500], [1800, 3600]]],
  ];
  for (const [name, points] of FINER) {
    it(`${name}: A's removal settles L1 as without it, and its own removal moves no L1 digest`, () => {
      const p = framed();
      put(p, A, 'base:A', 1);
      put(p, C, 'base:C', 1);
      plant(p, 'base:C', [V], 1);
      put(p, points, 'base:R');
      drop(p, 'base:A', 1);
      const want = alone([[C, 'base:C', 1]]);
      expect(coarse(snapshot(p))).toEqual(coarse(want));
      drop(p, 'base:R');
      expect(snapshot(p)).toEqual(want);
    });
  }
});

describe('S10 line 1: a split off its neighbours\' segment, under shape rows that leave with the batch', () => {
  it('three junctions on A, the middle one first, C\'s own points on all three: the outer chains gone, C removed — the middle vertex keeps its flag (its run is A\'s), and A is restored when its chain goes', () => {
    // The middle vertex (2404, 2491) splits A itself and stands 0.83 cm off its neighbours' segment (beyond the hot pixel):
    // it carries C's `shape` row and none of A's, so the rows say that it split A (round S13).
    const LINE: readonly XY[] = [[200, 1766], [3800, 2951]];
    const at: readonly XY[] = [[1563, 2215], [2404, 2491], [3264, 2775]];
    const roads: readonly (readonly XY[])[] = [[[1582, 3800], [1563, 2216]], [[2442, 3800], [2404, 2491]], [[3217, 3800], [3264, 2776]]];
    const p = framed();
    put(p, LINE, 'base:A');
    for (const i of [1, 0, 2]) put(p, roads[i], `x:${i}`);
    expect(at.map((q) => degreeAt(p, q[0], q[1]))).toEqual([3, 3, 3]);
    put(p, [LINE[0], ...at, LINE[1]], 'base:C');
    plant(p, 'base:C', at);
    drop(p, 'x:0');
    drop(p, 'x:2');
    expect(at.map((q) => shapes(p, q))).toEqual([['base:C'], ['base:C'], ['base:C']]);
    drop(p, 'base:C');
    expect(at.map((q) => gone(p, q))).toEqual([true, false, true]);
    expect(split(p, at[1])).toBe(true);
    drop(p, 'x:1');
    expect(snapshot(p)).toEqual(alone([[LINE, 'base:A']]));
  });
});

describe('S10 line 1: the fail-safe beside it', () => {
  it('C and K each guarded at one crossing, C rekeyed to K: the row K holds there stands for both (no throw), and goes with K', () => {
    const p = guarded();
    const B: readonly XY[] = [[1800, 1500], [1800, 3600]];
    put(p, B, 'base:B');
    put(p, [B[0], V, B[1]], 'base:K');
    plant(p, 'base:K');
    commit(p, L2, (o) => retypeEdges(o, { role: ROLE, entity: 'base:C' }, [], [], { from: 'base:C', to: 'base:K' }));
    valid(p);
    expect(shapes(p)).toEqual(['base:K']);
    drop(p, 'base:K');
    expect(shapes(p)).toEqual([]);
    drop(p, 'base:B');
    expect(snapshot(p)).toEqual(alone([[A, 'base:A']]));
  });
});

/** An L1 way across the frame, the L1 face below it owned, and an L2 ring C along it with an own point at MID (guarded). */
function cell(): { p: Plat; before: ReturnType<typeof snapshot> } {
  const p = framed();
  put(p, [[0, 2000], [4000, 2000]], 'base:A', 1);
  commit(p, 1, (o) => setOwner(o, [faceAt(p, 1, 2000, 500)], 'block:c'));
  valid(p);
  const before = snapshot(p);
  commit(p, L2, (o) => insertChain(o, [[600, 2000], MID, [3000, 2000], [3000, 1000], [600, 1000]].map(([x, y]) => pt(x, y)), [{ role: ROLE, entity: 'base:C' }], 'mandatory', { closed: true }));
  valid(p);
  expect(split(p, MID)).toBe(true);
  expect(degreeAt(p, MID[0], MID[1])).toBe(2);
  plant(p, 'base:C', [MID]);
  return { p, before };
}

describe('S11 line 11: a rekey of one role of an entity leaves the entity\'s shape row where another of its roles passes', () => {
  // A at L1 along y = 2000; e at (1000), (2000), (3000) on it, under `invisible` and under `kerb`: e's point (2000, 2000)
  // stands on A's edge, guarded by (shape, e). The kerb is rekeyed to K.
  const LONG: readonly XY[] = [[200, 2000], [3800, 2000]];
  const E: readonly XY[] = [[1000, 2000], [2000, 2000], [3000, 2000]];
  const AT: XY = E[1];
  const both = (kerb: Level): Plat => {
    const p = framed();
    put(p, LONG, 'base:A', 1);
    put(p, E, 'base:e', 2);
    put(p, E, 'base:e', kerb, ['kerb']);
    if (shapes(p, AT).length === 0) plant(p, 'base:e', [AT], 2);
    expect(shapeRows(p)).toEqual(['base:e L2']);
    return p;
  };
  /** The `shape` rows at (2000, 2000) as "entity L<level>", sorted. */
  const shapeRows = (p: Plat): string[] => rowsOn(p, 'vertex', vertex(p, AT)).filter((r) => roleInfo(p.roles.kind[r]).name === 'shape').map((r) => `${idOf(p, p.roles.entity[r])} L${p.roles.level[r]}`).sort();
  const rekeyed = (p: Plat, level: Level, role: string): void => {
    commit(p, level, (o) => retypeEdges(o, { role, entity: 'base:e' }, [], [], { from: 'base:e', to: 'base:K' }), { rederivesFrom: 0 as never });
    valid(p);
  };

  it('the kerb finer than the row: the L3 batch strips no L2 row — e keeps it, K has its own at L3', () => {
    const p = both(3);
    rekeyed(p, 3, 'kerb');
    expect(shapeRows(p)).toEqual(['base:K L3', 'base:e L2']);
  });

  it('both roles at one level: e keeps the row, K has its own; K and then A removed: e\'s point stands as its own, flag and rows gone', () => {
    const p = both(2);
    rekeyed(p, 2, 'kerb');
    expect(shapeRows(p)).toEqual(['base:K L2', 'base:e L2']);
    drop(p, 'base:K', 2, 'kerb');
    expect(shapeRows(p)).toEqual(['base:e L2']);
    drop(p, 'base:A', 1);
    expect(shapes(p, AT)).toEqual([]);
    expect(gone(p, AT)).toBe(false);
    expect(split(p, AT)).toBe(false);
    // e's own three points stand, as e inserted alone (its vertices keep the Steiner flag of the edge they split)
    expect(snapshot(p).digests).toBe(alone([[E, 'base:e', 2]]).digests);
  });

  it('a batch coarser than the chain it moves: K\'s row is of the chain\'s level, so it guards K\'s point when e and A go', () => {
    const p = both(3);
    rekeyed(p, 2, 'kerb');
    expect(shapeRows(p)).toEqual(['base:K L3', 'base:e L2']);
    drop(p, 'base:e', 2);
    expect(shapeRows(p)).toEqual(['base:K L3']);
    drop(p, 'base:A', 1);
    const q = framed();
    put(q, E, 'base:K', 3, ['kerb']);
    expect(gone(p, AT)).toBe(false);
    expect(snapshot(p).digests).toBe(snapshot(q).digests);
  });

  it('a point of the finer role alone, on the straight edge of the one rekeyed: K gets no row there', () => {
    const p = framed();
    put(p, LONG, 'base:A', 1);
    put(p, [E[0], E[2]], 'base:e', 2);
    put(p, E, 'base:e', 3, ['kerb']);
    if (shapes(p, AT).length === 0) plant(p, 'base:e', [AT], 3);
    expect(p.vertices.level[vertex(p, AT)]).toBe(3);
    rekeyed(p, 2, ROLE);
    expect(shapeRows(p)).toEqual(['base:e L3']);
    drop(p, 'base:e', 3, 'kerb');
    expect(gone(p, AT)).toBe(true);
  });

  it('a row of a level at which no other chain of e passes is not e\'s to keep: it moves, so an L3 batch refuses it (E_LEVEL)', () => {
    // Such a row stands on no arena a stage makes (rule M1 strips it); planted here, it shows which rows the reading counts.
    const p = framed();
    put(p, LONG, 'base:A', 1);
    put(p, [[2000, 1000], AT, [2000, 3000]], 'base:D', 2);
    put(p, E, 'base:e', 3);
    put(p, E, 'base:e', 3, ['kerb']);
    if (shapes(p, AT).length > 0) return; // once insertChain writes the row (M0-a-05 S21) it stands at L3
    plant(p, 'base:e', [AT], 2);
    const before = state(p);
    const r = tx(p, spec(3, { rederivesFrom: 0 as never }), (o) => retypeEdges(o, { role: 'kerb', entity: 'base:e' }, [], [], { from: 'base:e', to: 'base:K' }));
    expect(!r.ok && `${r.code} ${r.detail}`).toBe('E_LEVEL an L3 batch strips no L2 row (§3.3: one level per transaction)');
    expect(state(p)).toBe(before);
  });

  it('read in the row\'s level view: e stays on a finer role alone — the row moves with the coarser one, as before', () => {
    const p = both(3);
    rekeyed(p, 2, ROLE);
    expect(shapeRows(p)).toEqual(['base:K L2']);
  });
});

describe('S10 line 2: a shape row names no feature — it neither keeps a kernel pin nor drops one (§2.2 rule 3 (b))', () => {
  it('PIN-SHAPE: a pinned junction with a shape row beside it, the junction stripped — the pin goes, the row stays', () => {
    const p = guarded();
    commit(p, L2, () => {
      addRole(p, vertex(p), { role: 'junction', entity: 'j:1' }, L2);
      return ok(null);
    });
    commit(p, L2, (o) => pinVertices(o, [{ role: 'junction', entity: 'j:1' }]));
    expect(pinned(p)).toBe(true);
    const c = commit(p, L2, (o) => removeEdges(o, { role: 'junction', entity: 'j:1' }));
    valid(p);
    expect(pinned(p)).toBe(false);
    expect(c.record?.unflagged).toContain(vertex(p));
    expect(shapes(p)).toEqual(['base:C']);
  });

  it('PIN-SHAPE2: a pinned vertex carrying only (shape, C), the row stripped by clearFiner — the pin is kept', () => {
    const { p } = cell();
    commit(p, L2, (o) => pinVertices(o, [{ role: 'shape', entity: 'base:C' }]));
    expect(pinned(p, MID)).toBe(true);
    commit(p, 1, (o) => clearFiner(o, { owner: 'block:c', level: 1 }, 1));
    valid(p);
    expect(shapes(p, MID)).toEqual([]);
    expect(pinned(p, MID)).toBe(true);
  });
});

describe('S10 line 6: no caller strips a shape row by name', () => {
  it('REF-SHAPE: removeEdges on a VertexRef of role `shape` throws and changes nothing, whether or not the key stands', () => {
    const p = guarded();
    for (const entity of ['base:C', 'no:such']) {
      const before = state(p);
      let work = -1;
      expect(() => tx(p, spec(L2), (o) => {
        try {
          return removeEdges(o, { role: 'shape', entity });
        } finally {
          work = o.work.total;
        }
      })).toThrow('tx 8/L2/callback/removeEdges: tx: removeEdges strips no shape row: the role is kernel-internal, kept or stripped by the re-levelling alone (§2.2 rule 3)');
      expect(work).toBe(0);
      expect(state(p)).toBe(before);
    }
    expect(outgoing(p, vertex(p)).length).toBe(2);
  });
});
