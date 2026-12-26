// Round S22, LINE 5 (Q346): the gate route keeps §3.6 step 2 — an end of its segment not joined yet, whose input point has a
// standing vertex within attractCm (26 cm, inclusive), ends on the nearest of them or the route keeps nothing. Round S18
// looked for such an end at its input point, then within 36.8 cm, then within 73.5 cm, and so committed a chain asked
// exactly ON a standing vertex up to 73.5 cm beside it, across standing edges; the buffer's scratch overlay took such a
// commit for a joined pair and lost a ring's area.
//
// (i) the chain of the three triangles through the DOOR of tx/ at L1, both ways round; (ii) an end asked beside a vertex, at
// L0 through support.ts's transaction shell; (iii) ring sets drawn round the triangles, every bridge between two sides'
// ends, the same way; and the rule read on `portSearch` itself: its level rule (a vertex of level ≤ n before a finer
// one), its ties, its reach, a vertex given up, a vertex the other end is joined at. (iv), the two cases of the registers
// that are refused again, are in gates.test.ts and router.test.ts; the search's own count of them is here. LINE 3's pin, the
// frame's check in `portRoute`, is here too, as it needs the same watch on the search.
import fc from 'fast-check';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createPlat, type Plat, type VertexId } from '../../../src/arena/index.js';
import { attachIndex } from '../../../src/index/index.js';
import { insertChain, type ChainInsert } from '../../../src/insert/insertChain.js';
import { portSearch, type Port, type PortEnds, type PortSearch } from '../../../src/insert/snapRound.js';
import { chainJournal, type ChainCtx } from '../../../src/insert/stretch.js';
import { kernelExpect, suiteEnv } from '../../../src/invariants/index.js';
import type { KernelResult } from '../../../src/num/index.js';
import { tx as door } from '../../../src/tx/index.js';
import type { Cm, Level, StageId } from '../../../src/types/index.js';
import { insert, REGISTER, standing as replayed, type GateCase, type P2 } from './gateCases.js';
import { allProblems, contentPrint, framed, generator, ins, intIn, liveVertices, pt, TIMEOUT, tx, vertexAtPoint, wideArena } from './support.js';

/** Every search of the gate route since the last reset: its ends, the paths it gave, and whether it ended with none left. */
const searches = vi.hoisted(() => [] as { ends: { a: number; b: number }; paths: { x: number; y: number }[][]; ended: boolean }[]);
/** LINE 3's made path: when set, every search gives this path of its own first path before that one. */
const made = vi.hoisted(() => ({ from: null as ((path: readonly Port[], ends: PortEnds) => readonly Port[]) | null }));
vi.mock('../../../src/insert/snapRound.js', async (original) => {
  const real = await original<typeof import('../../../src/insert/snapRound.js')>();
  const watched: typeof real.portSearch = (ctx, ends) => {
    const r = real.portSearch(ctx, ends);
    if (!r.ok || r.value === null) return r;
    const s = { ends: { a: ends.a, b: ends.b }, paths: [] as { x: number; y: number }[][], ended: false };
    searches.push(s);
    const search = r.value;
    let held: readonly Port[] | null = null;
    const next = (): readonly Port[] | null => {
      const first = made.from !== null && s.paths.length === 0;
      let path = held ?? search.next();
      held = null;
      if (first && path !== null) {
        held = path;
        path = (made.from as NonNullable<typeof made.from>)(path, ends);
      }
      if (path === null) s.ended = true;
      else s.paths.push(path.map((g) => ({ x: g.x, y: g.y })));
      return path;
    };
    return { ...r, value: { ...search, next } };
  };
  return { ...real, portSearch: watched };
});

type Ring = readonly P2[];
/** docs/build/checks/M0-a-05-notes.md, 'Hardening round S22': three triangles with sides over 1 m, as M0-a-08's buffer laid them. */
const TRIANGLES: readonly Ring[] = [[[-760, 2180], [-2329, 3311], [-831, 2062]], [[-800, 2220], [-2225, 3225], [-661, 2212]], [[-1316, 3953], [-2158, 3170], [-2330, 1800]]];
/** Two crossings of the triangles' sides 67.9 cm apart: standing vertices once the nine sides are laid. */
const A: P2 = [-2129, 3199];
const B: P2 = [-2177, 3151];

describe('LINE 5 (i): through the door of tx/, at L1 in an L0 frame, each side of the triangles a way of its own', () => {
  const GROUND = { layer: 'ground', part: 0 } as const;
  const put = (p: Plat, points: readonly P2[], entity: string, frame = false): KernelResult<ChainInsert> => {
    const stage = (frame ? 1 : 5) as StageId;
    let placed: KernelResult<ChainInsert> | null = null;
    const r = door(p, { key: GROUND, level: frame ? 0 : 1, ops: [], expect: kernelExpect(), onFail: 'reject', batch: { kind: 'stage', stage }, stage, rederivesFrom: stage, workLimit: 5_000_000 },
      (o) => (placed = insertChain(o, points.map(([x, y]) => pt(x, y)), [{ role: frame ? 'border' : 'way', entity }], 'mandatory', { closed: frame })), suiteEnv());
    return r.ok ? (placed as unknown as KernelResult<ChainInsert>) : { ok: false, code: r.code, detail: r.detail };
  };
  for (const [name, a, b] of [['as asked', A, B], ['reversed', B, A]] as const) {
    it(`the chain between two standing vertices, ${name}: refused E_INVARIANT, nothing written`, () => {
      const p = createPlat(GROUND, { widthCm: 4_000_000 as Cm, heightCm: 4_000_000 as Cm, aspect: 1, marginShare: 0 });
      attachIndex(p, { gridCellCm: 512 });
      expect(put(p, [[-7330, -3200], [4339, -3200], [4339, 8953], [-7330, 8953]], 'site', true).ok).toBe(true);
      TRIANGLES.forEach((r, k) => r.forEach((q, i) => expect(put(p, [q, r[(i + 1) % r.length]], `way:${k}${i}`).ok).toBe(true)));
      for (const q of [a, b]) expect(vertexAtPoint(p, q[0], q[1])).toBeGreaterThanOrEqual(0);
      const before = contentPrint(p);
      const r = put(p, [a, b], 'way:bridge');
      const ends = r.ok ? r.value.placed.map((v) => `(${p.vertices.x[v]}, ${p.vertices.y[v]})`).join(' to ') : `${r.code} ${r.detail}`;
      expect(ends).toMatch(new RegExp(`^E_INVARIANT insert: no route from \\(${a.join(', ')}\\) to \\(${b.join(', ')}\\) keeps clearance`));
      expect(contentPrint(p)).toBe(before);
    }, TIMEOUT);
  }
});

/** The sides of the rings, each a way of its own, in a frame at L0; the two vertices each side ends on (null: the side refused). */
function sides(rings: readonly Ring[]): { p: Plat; ends: (readonly [VertexId, VertexId] | null)[][] } {
  const p = wideArena(512);
  expect(ins(tx(p, 0), [[-9000, -4000], [6000, -4000], [6000, 10000], [-9000, 10000]], [{ role: 'border', entity: 'site' }], 'mandatory', { closed: true }).ok).toBe(true);
  const ends = rings.map((r, k) => r.map((q, i) => {
    const s = ins(tx(p, 0), [q, r[(i + 1) % r.length]], [{ role: 'way', entity: `way:${k}${i}` }]);
    return s.ok ? ([s.value.placed[0], s.value.placed[1]] as const) : null;
  }));
  return { p, ends };
}

describe('LINE 5 (ii), (iii): through support.ts\'s transaction shell, at L0', () => {
  it('(ii) an end asked 10 cm beside its standing vertex, where a free landing is reached sooner: on the vertex, or refused', () => {
    let { p } = sides(TRIANGLES);
    for (const [a, b] of [[A, B], [B, A]]) {
      for (const [dx, dy] of [[10, 0], [-10, 0], [0, 10], [0, -10], [6, 8], [-6, 8], [6, -8], [-6, -8]]) {
        for (const which of [0, 1]) {
          const chain = [a, b].map(([x, y], i): P2 => (i === which ? [x + dx, y + dy] : [x, y]));
          const r = ins(tx(p, 0), chain, [{ role: 'way', entity: 'way:x' }]);
          if (!r.ok) {
            expect(r.code).toBe('E_INVARIANT');
            continue;
          }
          expect(r.value.placed.map((v) => [p.vertices.x[v], p.vertices.y[v]]), JSON.stringify(chain)).toEqual([a, b]);
          ({ p } = sides(TRIANGLES));
        }
      }
    }
  }, TIMEOUT);

  /**
   * The bridges of a ring set (the buffer overlay's `bridgeGaps`): where one side ends on another vertex than the next side starts on, at
   * least minEdge off, a chain from the one to the other. The committed ones that end elsewhere, as text.
   */
  const tally = { bridges: 0, committed: 0 };
  const beside = (rings: readonly Ring[]): string[] => {
    const { p, ends } = sides(rings);
    const at = (v: VertexId): P2 => [p.vertices.x[v], p.vertices.y[v]];
    const out: string[] = [];
    ends.forEach((ring, k) => ring.forEach((e, i) => {
      const f = ring[(i + 1) % ring.length];
      if (e === null || f === null || e[1] === f[0]) return;
      const [u, w] = [at(e[1]), at(f[0])];
      if (Math.hypot(u[0] - w[0], u[1] - w[1]) < 25) return;
      tally.bridges += 1;
      const r = ins(tx(p, 0), [u, w], [{ role: 'way', entity: `way:b${k}${i}` }]);
      if (!r.ok) return;
      tally.committed += 1;
      if (r.value.placed[0] !== e[1] || r.value.placed[1] !== f[0]) out.push(`(${u.join(', ')}) to (${w.join(', ')}) ended on ${r.value.placed.map((v) => `(${at(v).join(', ')})`).join(' and ')}`);
    }));
    return out;
  };

  it('(iii) two ring sets whose bridges the rule at the start alone would leave beside their end vertices', () => {
    expect(beside([[[-765, 2170], [-2332, 3310], [-829, 2056]], [[-798, 2214], [-2233, 3219], [-660, 2218]], [[-1314, 3957], [-2152, 3171], [-2329, 1799]]])).toEqual([]);
    expect(beside([[[-764, 2208], [-2320, 3302], [-856, 2059]], [[-793, 2216], [-2237, 3221], [-686, 2215]], [[-1298, 3972], [-2175, 3168], [-2306, 1784]]])).toEqual([]);
  }, TIMEOUT);

  it('(iii) ring sets drawn round the triangles, every point moved up to 3, 10, 30 or 80 cm: every committed bridge ends on its two vertices', () => {
    const runs = Math.max(20, Math.floor((fc.readConfigureGlobal().numRuns ?? 10_000) / 50));
    Object.assign(tally, { bridges: 0, committed: 0 });
    fc.assert(fc.property(fc.integer({ min: 1, max: 0x7fffffff }), (seed) => {
      const rnd = generator(seed);
      const j = [3, 10, 30, 80][intIn(rnd, 0, 3)];
      expect(beside(TRIANGLES.map((r) => r.map(([x, y]): P2 => [x + intIn(rnd, -j, j), y + intIn(rnd, -j, j)])))).toEqual([]);
    }), { numRuns: runs, endOnFailure: true });
    console.log(`LINE 5 (iii): ${runs} ring sets, ${tally.bridges} bridges, ${tally.committed} committed, each on its two vertices`);
    expect(tally.bridges).toBeGreaterThan(0);
  }, TIMEOUT);
});

// LINE 3: `portRoute` keeps a written path only if no new edge of it lies outside every L0 face. The search itself proposes no
// such path — `openArc` asks an L0 record round each new edge's midpoint — and 250 000 made cases (M0-a-05-notes.md, round
// S22) hold none, so the check is asked here with a made candidate: the register's chain, its search handed its own first
// path led on to the end's input point 70 cm outside the frame. Without the check (mutant G-UNJ-L0) that path is kept, and
// the re-walk refuses the whole chain.
describe('LINE 3 (round S22): a written gate path with an edge outside every L0 face is undone and searched past', () => {
  afterEach(() => {
    made.from = null;
  });
  it('s22/outside-the-frame, handed a path to its end outside the frame first: written, refused, the next one lands on the frame and commits as without it', () => {
    const c = REGISTER.cases.find((k) => k.name === 's22/outside-the-frame') as GateCase;
    const { p, last } = replayed(c);
    const [x, y] = last.points[1];
    expect(x).toBe(4070);
    made.from = (path, ends) => {
      expect([ends.a, ends.b]).toEqual([-1, -1]);
      return [...path, { x: ends.pb.x, y: ends.pb.y, vertex: -1, host: null, on: -1, needs: [], off: 0 }];
    };
    searches.length = 0;
    const r = insert(p, last);
    expect(r.ok, r.ok ? '' : `${r.code} ${r.detail}`).toBe(true);
    if (!r.ok) return;
    expect(searches).toHaveLength(1);
    const [handed, own] = searches[0].paths;
    expect(searches[0].paths).toHaveLength(2);
    expect(handed).toEqual([...own, { x, y }]);
    expect(own[own.length - 1]).toEqual({ x: 4000, y: 2237 });
    expect(r.value.placed.map((v) => [p.vertices.x[v], p.vertices.y[v]])).toEqual(c.placed);
    expect(r.warnings).toEqual(c.warnings);
    expect(vertexAtPoint(p, x, y)).toBe(-1);
    for (const v of liveVertices(p)) expect(p.vertices.x[v]).toBeLessThanOrEqual(4000);
    expect(allProblems(p)).toEqual([]);
  }, TIMEOUT);
});

describe('LINE 5 (iv): the two cases round S18 committed — the search gives no path from the vertex step 2 names', () => {
  const routerSet = (id: string): GateCase => ({ name: id, shape: '', routerSet: id, refusedOnBase: REFUSED[id], warnings: [], placed: [] });
  const REFUSED: Readonly<Record<string, string>> = {
    'integrated-751': REGISTER.refused[0].refusedOnBase,
    'flat-8': 'E_INVARIANT insert: no route from (-83676, 16571) to (-83752, 16074) keeps clearance (§3.10) within the fidelity bound (N-43); class S (notBuilt #2, M4): the design route\'s farthest vertex (-83737, 16773), 211.0 cm off',
  };
  for (const [id, asked, vertex] of [['integrated-751', [57875, 80875], [57875, 80875]], ['flat-8', [-83683, 16569], [-83676, 16571]]] as const) {
    it(`${id}: asked at (${asked.join(', ')}), it belongs on (${vertex.join(', ')}); no attempt of the pass finds one path`, () => {
      const { p, last } = replayed(routerSet(id));
      expect(last.points).toContainEqual(asked);
      expect(vertexAtPoint(p, vertex[0], vertex[1])).toBeGreaterThanOrEqual(0);
      searches.length = 0;
      expect(insert(p, last).ok).toBe(false);
      // one search an attempt: the third (round S24) finds no fan, and a two-point chain has no pair
      const none = { ends: { a: -1, b: -1 }, paths: [], ended: true };
      expect(searches).toEqual([none, none, none]);
    }, TIMEOUT);
  }
});

describe('LINE 5: the rule on the search\'s own call (`portSearch`)', () => {
  /** The search of the segment pa → pb in a batch of level n, its ends free unless joined, each end's input point its one free landing. */
  const search = (p: Plat, n: Level, pa: P2, pb: P2, over: Partial<PortEnds> = {}): PortSearch => {
    const t = tx(p, n);
    const [qa, qb] = [pt(...pa), pt(...pb)];
    const ctx: ChainCtx = { tx: t, p, n, cls: 'mandatory', rows: [], warnings: [], journal: chainJournal(t), pairsFrom: 0, txPairsFrom: 0, maxPass: 0, strict: false, undo: [], fifth: { a: qa, b: qb } };
    const r = portSearch(ctx, { pa: qa, pb: qb, a: -1, b: -1, aFree: [qa], bFree: [qb], ownPairs: new Set(), ownVertices: new Set(), ...over });
    if (!r.ok || r.value === null) throw new Error('the band holds too many ports');
    return r.value;
  };
  const ends = (path: readonly Port[] | null): P2[] | null => (path === null ? null : [path[0], path[path.length - 1]].map((g): P2 => [g.x, g.y]));
  const way = (p: Plat, n: Level, points: readonly P2[], entity: string): void => {
    const r = ins(tx(p, n), points, [{ role: 'way', entity }]);
    expect(r.ok, r.ok ? '' : `${r.code} ${r.detail}`).toBe(true);
  };
  /** Dead ends of ways that come from the left, one a point: standing vertices the segment to FAR leaves freely. */
  const stubs = (n: Level, ...tips: readonly P2[]): Plat => {
    const p = framed(4000);
    tips.forEach((q, i) => way(p, n, [[q[0] - 900, q[1] + (i - (tips.length - 1) / 2) * 600], q], `way:${i}`));
    return p;
  };
  const FAR: P2 = [3500, 2000];

  it('the nearest vertex within 26 cm, inclusive; one farther off is no seat, the end keeps its input point', () => {
    expect(ends(search(stubs(0, [1974, 2000]), 0, [2000, 2000], FAR).next())).toEqual([[1974, 2000], FAR]);
    expect(ends(search(stubs(0, [1974, 2001]), 0, [2000, 2000], FAR).next())).toEqual([[2000, 2000], FAR]);
    expect(ends(search(stubs(0, [1974, 2000]), 0, FAR, [2000, 2000]).next())).toEqual([FAR, [1974, 2000]]);
    expect(ends(search(stubs(0, [1974, 2001]), 0, FAR, [2000, 2000]).next())).toEqual([FAR, [2000, 2000]]);
  });

  it('of two the nearer; at one distance the lower y, then the lower x', () => {
    expect(ends(search(stubs(0, [1990, 1985], [1990, 2016]), 0, [2000, 2000], FAR).next())).toEqual([[1990, 1985], FAR]);
    expect(ends(search(stubs(0, [1990, 1984], [1990, 2015]), 0, [2000, 2000], FAR).next())).toEqual([[1990, 2015], FAR]);
    expect(ends(search(stubs(0, [1990, 1985], [1990, 2015]), 0, [2000, 2000], FAR).next())).toEqual([[1990, 1985], FAR]);
    // one way through both, so they stand on one y
    const p = framed(4000);
    way(p, 0, [[1985, 2600], [1985, 2000]], 'way:l');
    way(p, 0, [[2015, 1400], [2015, 2000]], 'way:r');
    expect(ends(search(p, 0, [2000, 2000], FAR).next())).toEqual([[1985, 2000], FAR]);
  });

  // An L1 way across the frame along y = 2000 with a vertex at (1978, 2000), and the foot of an L2 way from above at (2008,
  // 2000): 22.6 cm and 9.4 cm from (2000, 1995). The half below holds no L2 record, so an L1 segment into it is open.
  it('a vertex of level ≤ n before a nearer finer one on a route; a finer one alone is the seat', () => {
    const p = framed(4000);
    way(p, 1, [[0, 2000], [1978, 2000], [4000, 2020]], 'way:1');
    way(p, 2, [[2008, 2600], [2008, 2001]], 'way:2');
    const foot = Array.from({ length: p.slots.vertex.top }, (_, v) => v).filter((v) => p.vertices.level[v] === 2 && Math.abs(p.vertices.x[v] - 2008) <= 1 && Math.abs(p.vertices.y[v] - 2001) <= 1);
    expect(foot).toHaveLength(1);
    const at: P2 = [p.vertices.x[foot[0]], p.vertices.y[foot[0]]];
    const down: P2 = [2000, 600];
    expect(ends(search(p, 1, [2000, 1995], down).next())).toEqual([[1978, 2000], down]);
    expect(ends(search(p, 1, down, [2000, 1995]).next())).toEqual([down, [1978, 2000]]);
    // 26 cm below the foot, where the end could stand free as well (≥ minEdge from it and from the way)
    const below: P2 = [at[0], at[1] - 26];
    expect(ends(search(p, 1, below, down).next())).toEqual([at, down]);
    expect(ends(search(p, 2, [2000, 1995], down).next())).toEqual([at, down]);
  });

  it('a seat given up after a refused path opens no ring again: the search has nothing left', () => {
    // 26 cm off: the input point is a free landing of its own, and stays shut
    const s = search(stubs(0, [1974, 2000]), 0, [2000, 2000], FAR);
    const path = s.next();
    expect(ends(path)).toEqual([[1974, 2000], FAR]);
    s.giveUp((path as readonly Port[])[0], false);
    expect(s.next()).toBeNull();
  });

  it('the vertex the other end is joined at is no seat: the next nearest is, else the end keeps its rings', () => {
    const two = stubs(0, [1990, 1990], [1990, 2018]);
    const a = vertexAtPoint(two, 1990, 1990);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(ends(search(two, 0, [1990, 1990], [2000, 2000], { a }).next())?.[1]).toEqual([1990, 2018]);
    const one = stubs(0, [1990, 1990]);
    const only = vertexAtPoint(one, 1990, 1990);
    expect(ends(search(one, 0, [1990, 1990], [2003, 2012], { a: only }).next())).toEqual([[1990, 1990], [2003, 2012]]);
    expect(ends(search(one, 0, [2003, 2012], [1990, 1990], { b: only }).next())).toEqual([[2003, 2012], [1990, 1990]]);
  });
});
