// M0-a-06, hardening round S15 (queue rows Q303, Q373 (a)): where a removal leaves finer content out of place, and the
// seat it is given at the commit (tx/seats.ts).
//
//   Q373 (a) — a removal straightens an edge, or takes away the chain that alone joined a vertex to an edge beside it, and
//              a vertex of another level stands within minEdge of that edge: the finer of the two goes where §3.6 would
//              have laid it beside the coarser, and the removal commits;
//   Q303     — a vertex that split restoration makes finer stands within 1.42 cm of its route in the batch that restores
//              it, seated again where that batch took the route farther.
//
// A (0 or 200, 2 000) – (3 800 or 4 000, 2 000) is the coarse line; X leaves it at V and is removed. Every row is
// `insertChain`'s own or the seat's. Coordinates are centimetres in the frame of 4 000.
import { describe, expect, it } from 'vitest';
import { idOf, outgoing, rowsOn, VERTEX_PINNED, VERTEX_SPLIT, VERTEX_STEINER, type Plat } from '../../src/arena/index.js';
import { pinVertices } from '../../src/faces/index.js';
import { routeRun } from '../../src/index/index.js';
import { insertChain } from '../../src/insert/index.js';
import { checkCI, hardProblems, suiteEnv } from '../../src/invariants/index.js';
import { attachLevelDigests, hasLevelDigests, levelDigest, recomputeLevelDigest, updateLevelDigests } from '../../src/digest/index.js';
import { removeEdges, tx, type CommitRecord } from '../../src/tx/index.js';
import type { Level } from '../../src/types/index.js';
import { warp } from '../../src/warp/index.js';
import { rng } from './fuzzgen.js';
import { allProblems, bits, contentPrint, degreeAt, facesPerLevel, framed, pt, readable, spec, vertexAtPoint } from './support.js';

type XY = readonly [number, number];
type Chain = readonly [points: readonly XY[], entity: string, level: Level, closed?: boolean];

const ROLE = 'invisible';
const FROM = { rederivesFrom: 0 as never };

/** Every batch runs with the invariant suite wired in, and the digests kept from commit to commit are the ones read afresh. */
function batch(p: Plat, level: Level, fn: Parameters<typeof tx>[2]): { ok: boolean; detail: string; record: CommitRecord | null } {
  if (!hasLevelDigests(p)) attachLevelDigests(p);
  const r = tx(p, spec(level, FROM), fn, suiteEnv({ base: { onCommit: (q, dirty, record) => updateLevelDigests(q, dirty, record) } }));
  for (const l of [0, 1, 2, 3, 4] as const) expect(levelDigest(p, l), `L${l}`).toEqual(recomputeLevelDigest(p, l));
  return r.ok ? { ok: true, detail: '', record: r.value.record } : { ok: false, detail: r.detail, record: null };
}

function good(p: Plat): void {
  expect(allProblems(p)).toEqual([]);
  expect(hardProblems(checkCI(p))).toEqual([]);
  readable(p);
}

function laid(chains: readonly Chain[]): Plat {
  const p = framed();
  for (const [points, entity, level, closed] of chains) {
    expect(batch(p, level, (o) => insertChain(o, points.map(([x, y]) => pt(x, y)), [{ role: ROLE, entity }], 'mandatory', closed === true ? { closed } : {})), entity).toMatchObject({ ok: true });
  }
  good(p);
  return p;
}

const remove = (p: Plat, level: Level, ...entities: string[]) => batch(p, level, (o) => {
  let r = removeEdges(o, { role: ROLE, entity: entities[0] });
  for (const entity of entities.slice(1)) if (r.ok) r = removeEdges(o, { role: ROLE, entity });
  return r;
});

/** `gone` removed at L1: committed, sound, L1's digest as without the finer chains; then every chain left goes, the last laid first, and the frame alone stands. Returns the arena and record as the removal left them, read by `see`. */
function seated<T>(chains: readonly Chain[], gone: readonly string[], see: (p: Plat, record: CommitRecord) => T): T {
  const p = laid(chains);
  const q = laid(chains.filter(([, , level]) => level === 1));
  const r = remove(p, 1, ...gone);
  expect(r).toMatchObject({ ok: true, detail: '' });
  expect(remove(q, 1, ...gone).ok).toBe(true);
  good(p);
  expect(recomputeLevelDigest(p, 1)).toEqual(recomputeLevelDigest(q, 1));
  const seen = see(p, r.record as CommitRecord);
  for (const [, entity, level] of chains.filter(([, e]) => !gone.includes(e)).reverse()) {
    expect(remove(p, level, entity), entity).toMatchObject({ ok: true });
    good(p);
  }
  expect(contentPrint(p)).toBe(contentPrint(framed()));
  return seen;
}

const flags = (p: Plat, [x, y]: XY): number => p.vertices.flags[vertexAtPoint(p, x, y)] & (VERTEX_SPLIT | VERTEX_STEINER);
const shapes = (p: Plat, [x, y]: XY): string[] => rowsOn(p, 'vertex', vertexAtPoint(p, x, y)).map((r) => idOf(p, p.roles.entity[r])).sort();
const movedTo = (p: Plat, r: CommitRecord): string[] => r.moved.map((v) => `${p.vertices.x[v]},${p.vertices.y[v]}`);

const A: Chain = [[[200, 2000], [3800, 2000]], 'A', 1];
const V: XY = [2000, 2000];
/** X leaves A at 16.7°; P on it, 17 cm above A, is joined to A by X alone. */
const X: Chain = [[V, [3000, 2300]], 'X', 1];
const P: XY = [2058, 2017];
const FOOT: XY = [2058, 2000];
/** X at 40°; Q on it, 34 cm out, stands 22 cm above A. */
const STEEP: Chain = [[V, [2766, 2643]], 'X', 1];
const Q: XY = [2026, 2022];

describe('Q373 (a): a finer vertex beside the edge a removal leaves goes onto it', () => {
  it('a chain\'s end: onto the edge at its foot, a split Steiner vertex of it, moved and listed', () => {
    seated([A, X, [[P, [1900, 2400]], 'f', 3]], ['X'], (p, r) => {
      expect(movedTo(p, r)).toEqual(['2058,2000']);
      expect(r.warnings).toEqual([{ code: 'W_ATTRACTED', count: 1, at: { x: 2058, y: 2017 } }]);
      expect(flags(p, FOOT)).toBe(VERTEX_SPLIT | VERTEX_STEINER);
      expect(p.vertices.level[vertexAtPoint(p, ...FOOT)]).toBe(3);
      expect([degreeAt(p, ...FOOT), vertexAtPoint(p, ...P)]).toEqual([3, -1]);
      expect(shapes(p, FOOT)).toEqual([]);
    });
  });

  it('a point the chain passes: both its sides with it, and its `shape` row, so the point is the chain\'s own once A is gone', () => {
    const f: Chain = [[[1900, 2400], P, [2300, 2400]], 'f', 3];
    seated([A, X, f], ['X'], (p) => {
      expect([degreeAt(p, ...FOOT), shapes(p, FOOT)]).toEqual([4, ['f']]);
    });
    const p = laid([A, X, f]);
    expect(remove(p, 1, 'X').ok && remove(p, 1, 'A').ok).toBe(true);
    good(p);
    expect([degreeAt(p, ...FOOT), flags(p, FOOT) & VERTEX_SPLIT, shapes(p, FOOT)]).toEqual([2, 0, []]);
  });

  it('a closed chain: its face stays, the ground between it and the edge is one face still', () => {
    seated([A, X, [[P, [2300, 2400], [1900, 2400]], 'f', 3, true]], ['X'], (p) => {
      expect(facesPerLevel(p)).toEqual([1, 1, 1, 2, 0]);
    });
  });

  it('a foot within attractCm of the edge\'s end: onto that end, with its rows and both its sides', () => {
    for (const f of [[[Q, [1900, 2400]], 'f', 3], [[[1900, 2400], Q, [2300, 2400]], 'f', 3]] as const satisfies readonly Chain[]) {
      seated([[[[200, 2000], [2045, 2000], [3800, 2000]], 'A', 1], STEEP, f], ['X'], (p, r) => {
        expect(r.moved).toEqual([]);
        expect([degreeAt(p, 2045, 2000), degreeAt(p, 2026, 2000), vertexAtPoint(p, ...Q)]).toEqual([f[0].length + 1, -1, -1]);
      });
    }
  });

  it('a feature\'s vertex: its row and its pin go with it, onto the edge and onto an end', () => {
    const cases: readonly (readonly [Chain, Chain, XY, XY])[] = [[A, X, P, FOOT], [[[[200, 2000], [2045, 2000], [3800, 2000]], 'A', 1], STEEP, Q, [2045, 2000]]];
    for (const [line, x, at, to] of cases) {
      const p = laid([line, x]);
      expect(batch(p, 3, (o) => insertChain(o, [pt(...at), pt(1900, 2400)], [{ role: ROLE, entity: 'f' }], 'mandatory', { knots: [{ index: 0, role: 'junction', entity: 'junction:1', ordinal: 0 }] })).ok).toBe(true);
      expect(batch(p, 3, (o) => pinVertices(o, [{ role: 'junction', entity: 'junction:1', ordinal: 0 }])).ok).toBe(true);
      expect(remove(p, 1, 'X').ok).toBe(true);
      good(p);
      expect([shapes(p, to), p.vertices.flags[vertexAtPoint(p, ...to)] & VERTEX_PINNED]).toEqual([['junction:1'], VERTEX_PINNED]);
    }
  });

  it('the faces the seat divides, and those of a third level in them: the parts keep their records, a part without an edge of its level has none', () => {
    const f: Chain = [[[1500, 2000], [1500, 2400], [1900, 2400], P], 'f', 3];
    expect(seated([A, X, f, [[[1700, 2000], [1700, 2400]], 'g', 4]], ['X'], (p) => facesPerLevel(p))).toEqual([1, 1, 1, 2, 2]);
    expect(seated([A, X, [[P, [1900, 2400]], 'f', 3], [[[1500, 2000], [1500, 2400], [1900, 2400]], 'g', 4]], ['X'], (p) => facesPerLevel(p))).toEqual([1, 1, 1, 1, 2]);
  });

  it('a finer island inside the pocket a seat closes is the pocket\'s, one outside it stays where it was', () => {
    // f (L2) leaves A at (1500, 2000) and comes back beside it at P: X gone the pocket is open, the seat closes it. r (L3) lies in it, s (L3) outside.
    const island = (x: number, y: number, e: string): Chain => [[[x, y], [x + 100, y], [x + 50, y + 80]], e, 3, true];
    seated([A, X, [[[1500, 2000], [1500, 2400], [1900, 2400], P], 'f', 2], island(1650, 2150, 'r'), island(1000, 2400, 's')], ['X'], (p) => {
      expect(facesPerLevel(p)).toEqual([1, 1, 2, 4, 0]);
    });
  });

  it('a finer face that touches the moved chain at one vertex is put under the part it lies in', () => {
    // The ring r (L3) turns on f (L2); f's end goes onto X2, and f, X2 and A then close an L2 face on r's other side.
    seated([[[[0, 2179], [1578, 2116], [4000, 2625]], 'A', 1], [[[1578, 2116], [2895, 0]], 'X', 1], [[[1578, 2116], [3764, 0]], 'X2', 1], [[[1612, 2062], [1238, 2224]], 'f', 2], [[[1603, 2121], [1550, 1688], [1452, 1626]], 'r', 3, true]], ['X'], (p, r) => {
      expect([movedTo(p, r), facesPerLevel(p)]).toEqual([['1623,2073', '1572,2090'], [1, 3, 3, 2, 0]]);
    });
    // The same where the touching vertex, 0.4 cm off A, lies in neither part by the parity of its crossings: r (L4) turns on A where Y ends.
    seated([[[[0, 1608], [4000, 2472]], 'A', 1], [[[2043, 2049], [4000, 1613]], 'X', 1], [[[3240, 2308], [4000, 1742]], 'Y', 1], [[[3240, 2308], [2956, 2192], [3111, 2193]], 'r', 4, true], [[[2087, 2032], [1599, 1835], [2554, 2424]], 'f', 3]], ['X'], (p, r) => {
      expect(movedTo(p, r)).toEqual(['2085,2058']);
    });
  });

  it('a vertex a third level uses too: its chains go with it', () => {
    seated([A, X, [[P, [1900, 2400]], 'f', 2], [[P, [2100, 2600]], 'h', 4]], ['X'], (p) => {
      expect([degreeAt(p, ...FOOT), p.vertices.level[vertexAtPoint(p, ...FOOT)]]).toEqual([4, 2]);
    });
    // The third level's edges first in the rotation on either side of the strip: every record stores an edge of its own walk.
    seated([A, X, [[P, [2000, 2500]], 'f', 2], [[P, [1500, 2250]], 'h', 4], [[P, [2700, 2700]], 'i', 4]], ['X'], (p) => {
      expect(degreeAt(p, ...FOOT)).toBe(5);
    });
  });

  it('a stranger on either side of one edge, of two levels: each at its own foot', () => {
    seated([A, X, [[[2600, 2000], [1600, 1700]], 'Y', 1], [[P, [1900, 2400]], 'f', 3], [[[2542, 1983], [2700, 1600]], 'g', 4]], ['X', 'Y'], (p, r) => {
      expect(movedTo(p, r)).toEqual(['2058,2000', '2542,2000']);
    });
  });

  it('what stands on the moved edges is seated on them again, and the place is chosen without it', () => {
    // g (L4) ends in the middle of f (L3): with it and without it f's end goes to the same foot, and g's end to f's new line.
    for (const [far, tip, on] of [[[1200, 2900], [1700, 2900], [1629, 2458]], [[1200, 2250], [1700, 2900], [1629, 2134]]] as const satisfies readonly (readonly [XY, XY, XY])[]) {
      const f: Chain = [[P, far], 'f', 3];
      const without = seated([A, X, f], ['X'], (p, r) => [movedTo(p, r), recomputeLevelDigest(p, 3)]);
      seated([A, X, f, [[tip, on], 'g', 4]], ['X'], (p, r) => {
        expect(without).toEqual([['2058,2000'], recomputeLevelDigest(p, 3)]);
        expect(movedTo(p, r).length).toBe(2);
        expect(movedTo(p, r)[0]).toBe('2058,2000');
      });
    }
  });

  it('the order of the ops of one batch decides nothing', () => {
    const chains: Chain[] = [A, X, [[[2600, 2000], [1600, 1700]], 'Y', 1], [[P, [1900, 2400]], 'f', 3], [[[2542, 1983], [2700, 1600]], 'g', 4]];
    const [p, q] = [laid(chains), laid(chains)];
    expect(remove(p, 1, 'X', 'Y').ok && remove(q, 1, 'Y', 'X').ok).toBe(true);
    expect(contentPrint(p)).toBe(contentPrint(q));
  });

  it('a stranger that the view of its own level alone shows: a finer vertex keeps the bend in the edge, and the seat is the one without it', () => {
    // The last road gone, t's end (L4) holds the junction 1 cm off A; in the L2 view A is straight and m's point stands within minEdge of it.
    const chains: Chain[] = [[[[200, 2679], [3800, 3205]], 'A', 1], [[[2119, 50], [1980, 2939]], 'x:0', 1], [[[1549, 50], [1836, 2918]], 'x:2', 1], [[[1823, 3950], [1569, 2879]], 'x:3', 1],
      [[[1551, 2474], [1833, 2892], [2241, 2710]], 'm:2', 2], [[[1266, 2958], [1573, 2905], [1872, 3346]], 'm:3', 2], [[[1993, 2952], [2087, 3105]], 't', 4]];
    const [p, q] = [laid(chains), laid(chains.slice(0, -1))];
    for (const x of ['x:3', 'x:2', 'x:0']) {
      const [r, s] = [remove(p, 1, x), remove(q, 1, x)];
      expect([r.ok, s.ok]).toEqual([true, true]);
      const seats = movedTo(p, r.record as CommitRecord);
      expect(seats).toEqual(movedTo(q, s.record as CommitRecord));
      if (x === 'x:0') expect(seats).toEqual(['1829,2917']);
      expect(recomputeLevelDigest(p, 2)).toEqual(recomputeLevelDigest(q, 2));
    }
    good(p);
  });

  it('a finer edge beside a coarser vertex: the edge goes through the vertex, which stays', () => {
    // k (L3) leaves V at 70°; r (L2) meets X from its other face at W, where m (L2) rides on: X gone, W stands 17 cm from k.
    const W: XY = [2031, 2026];
    seated([[[[0, 2000], [4000, 2000]], 'A', 1], [[V, [4000, 3678]], 'X', 1], [[V, [2342, 2940]], 'k', 3], [[W, [3000, 2866]], 'm', 2]], ['X'], (p, r) => {
      expect(r.moved).toEqual([]);
      expect(outgoing(p, vertexAtPoint(p, ...W)).map((h) => p.halfEdges.level[h >> 1]).sort()).toEqual([2, 3, 3]);
    });
  });

  it('an end that a neighbour of the stranger already joins is no place for it: onto the edge, 25 cm from that end', () => {
    seated([[[[200, 2000], [2045, 2000], [3800, 2000]], 'A', 1], STEEP, [[Q, [2300, 2400]], 'f', 3], [[[2045, 2000], [2300, 2400]], 'g', 3]], ['X'], (p, r) => {
      expect(movedTo(p, r)).toEqual(['2020,2000']);
    });
  });

  it('the first placement point that keeps clear of the edges beside it: 5 cm from the foot, beside a corner joined to the edge\'s end', () => {
    // n (L1) leaves A's end (2045, 2000), turns 30 cm out at (2022, 1981) and goes down; it was laid on Y, which is gone.
    const p = laid([[[[200, 2000], [2045, 2000], [3800, 2000]], 'A', 1], [[[2045, 2000], [1279, 1357]], 'Y', 1], [[[2045, 2000], [2022, 1981], [2000, 1500]], 'n', 1], [[[1982, 2000], [2748, 2643]], 'X', 1], [[[2010, 2023], [1900, 2400]], 'f', 3]]);
    expect(remove(p, 1, 'Y').ok).toBe(true);
    const r = remove(p, 1, 'X');
    expect(movedTo(p, r.record as CommitRecord)).toEqual(['2005,2000']);
    good(p);
  });

  it('beside an edge that leaves the same corner at one degree: the place is on the nearer edge, and the point\'s rounding takes it across neither', () => {
    // Y runs 0.6 cm above A below P's foot. The first point for A's edge, (2080, 2565), lies above Y too: A would be led across Y.
    const Y: Chain = [[[2107, 2576], [0, 1709]], 'Y', 1];
    seated([[[[0, 1661], [2136, 2589], [4000, 2493]], 'A', 1], Y, [[[2102, 2574], [0, 3081]], 'X', 1], [[[2074, 2603], [1797, 2488], [1602, 2727]], 'f', 3]], ['X'], (p, r) => {
      expect(movedTo(p, r)).toEqual(['2079,2564']);
      expect(outgoing(p, vertexAtPoint(p, 2079, 2564)).flatMap((h) => rowsOn(p, 'edge', h)).map((q) => idOf(p, p.roles.entity[q])).sort()).toEqual(['Y', 'Y', 'f']);
    });
  });

  it('the coarser stranger first: the finer one, its foot 22 cm from there, goes onto it', () => {
    seated([A, X, [[[2150, 2000], [1150, 1700]], 'Y', 1], [[P, [1900, 2400]], 'f', 2], [[[2080, 1979], [2100, 1600]], 'g', 3]], ['X', 'Y'], (p, r) => {
      expect([movedTo(p, r), r.warnings[0].count, degreeAt(p, ...FOOT)]).toEqual([['2058,2000'], 2, 4]);
    });
  });

  it('a breach that the view of a level alone has and no seat cures: the batch commits, nothing moved and nothing listed', () => {
    // l (L4) joins P to A: the arena has no breach, the L3 view has one, and P cannot go onto the edge that l ends on.
    const z = laid([A, X, [[P, [1900, 2400]], 'f', 3], [[P, [2095, 2000]], 'l', 4]]);
    const x = remove(z, 1, 'X');
    good(z);
    expect([x.ok, x.record?.moved, x.record?.warnings, degreeAt(z, ...P)]).toEqual([true, [], [], 2]);
    // An L4 batch may not move P, so l cannot go before f.
    expect(remove(z, 4, 'l').detail).toMatch(/^clearance: /);
    expect([remove(z, 3, 'f').ok, remove(z, 4, 'l').ok, remove(z, 1, 'A').ok, contentPrint(z) === contentPrint(framed())]).toEqual([true, true, true, true]);
    // t (L3) bends A 0.45 cm away from P (L2); P's seat is written, g (L4) finds no place on f's new line, and the seat is undone whole.
    const chains: Chain[] = [[[[0, 2000], [4000, 2100]], 'A', 1], [[[1774, 2044], [2742, 2428]], 'X', 1], [[[1842, 2071], [965, 2244]], 'f', 2], [[[1898, 2047], [1958, 1500]], 't', 3], [[[1510, 2103], [1531, 2132], [1544, 2098]], 'g', 4]];
    seated(chains.slice(0, -1), ['X'], (p, r) => expect(movedTo(p, r)).toEqual(['1843,2046']));
    const p = laid(chains);
    const r = remove(p, 1, 'X');
    good(p);
    expect([r.ok, r.record?.moved, r.record?.warnings, vertexAtPoint(p, 1842, 2071) >= 0]).toEqual([true, [], [], true]);
    for (const [e, l] of [['g', 4], ['f', 2], ['t', 3], ['A', 1]] as const) expect(remove(p, l, e), e).toMatchObject({ ok: true });
    expect(contentPrint(p)).toBe(contentPrint(framed()));
  });

  it('a place within minEdge of another edge is none: the batch commits with the stranger where it stands', () => {
    // Y and Z leave A's side 1 and 2 degrees below it. f's end (L3) stands 25 cm below Z; X gone, g (L4) keeps Z's bend, the L3 view has Z straight and
    // nearer. Every place for the end on Z stands within minEdge of Y.
    const p = laid([[[[0, 1536], [4000, 1698]], 'A', 1], [[[2345, 1631], [0, 1487]], 'Y', 1], [[[2321, 1630], [0, 1457]], 'Z', 1], [[[2319, 1093], [2287, 1627]], 'X', 1], [[[2287, 1627], [2540, 2107]], 'g', 4], [[[2102, 1629], [1841, 1498]], 'f', 3]]);
    expect(remove(p, 1, 'X')).toMatchObject({ ok: true, record: { moved: [], warnings: [] } });
    good(p);
  });

  it('a warp seats nothing: a vertex it draws to 25 cm from A as it stands, 24.6 cm from A as its level sees it, stays there', () => {
    const p = laid([[[[0, 2000], [4000, 2100]], 'A', 1], [[[1898, 2047], [1958, 1500]], 't', 3], [[[1842, 2111], [965, 2244]], 'f', 2]]);
    const r = batch(p, 2, (o) => warp(o, { displacement: () => ({ x: 0, y: -40 }) }, 2, [pt(1833, 2102), pt(1851, 2102), pt(1851, 2120), pt(1833, 2120)]));
    expect([movedTo(p, r.record as CommitRecord), r.record?.warnings]).toEqual([['1842,2071'], []]);
    good(p);
  });

  it('the vertex by an end of the finer edge that is coarser than it: the end stays, a corner of A, and the edge goes through the vertex', () => {
    // k (L3) leaves A's own corner V; X gone, W (L1) stands 23 cm from k, its foot 24 cm from V and V 33 cm from it.
    const W: XY = [2026, 2021];
    seated([[[[0, 2000], V, [4000, 1507]], 'A', 1], [[V, [4000, 3613]], 'X', 1], [[V, [2093, 2895]], 'k', 3], [[W, [2545, 2439], [4000, 2238]], 'm', 1]], ['X'], (p, r) => {
      expect([r.moved, r.warnings]).toEqual([[], [{ code: 'W_ATTRACTED', count: 1, at: { x: 2026, y: 2021 } }]]);
      expect([V, W].map((at) => outgoing(p, vertexAtPoint(p, ...at)).map((h) => p.halfEdges.level[h >> 1]).sort())).toEqual([[1, 1, 3], [1, 3, 3]]);
    });
  });

  it('a seat onto the edge\'s end seats again what stands on the edges it moved alone: what an earlier removal left off another run of that end stays, as without the stranger', () => {
    // d (L2) holds a junction of A that the last of five roads leaves 1 cm off it (0.71 to 1.42); f (L3) then goes onto A's corner, where that run ends.
    const chains: Chain[] = [[[[200, 2000], [2045, 2000], [3800, 2464]], 'A', 1], [[[2541, 50], [2595, 2145]], 'r:0', 1], [[[2998, 3950], [2968, 2244]], 'r:1', 1], [[[2812, 50], [2791, 2197]], 'r:2', 1], [[[2733, 3950], [2699, 2173]], 'r:3', 1], [[[2403, 50], [2445, 2106]], 'r:4', 1],
      [[[2445, 2105], [2446, 1982]], 'd', 2], STEEP, [[Q, [1900, 2400]], 'f', 3]];
    const [p, q] = [laid(chains), laid(chains.slice(0, -1))];
    for (const x of ['r:3', 'r:1', 'r:4', 'r:2', 'r:0', 'X']) expect([remove(p, 1, x).record?.moved, remove(q, 1, x).record?.moved], x).toEqual([[], []]);
    expect([degreeAt(p, 2045, 2000), degreeAt(p, 2445, 2105)]).toEqual([3, 3]);
    for (const l of [1, 2] as const) expect(recomputeLevelDigest(p, l)).toEqual(recomputeLevelDigest(q, l));
    good(p);
  });
});

describe('Q373 (a), drawn', () => {
  /**
   * A line with three roads that end on it at 25° to 60°, and at each junction a finer chain whose end, or a point it
   * passes, stands on the road 27 to 50 cm out: up to 25 cm off the line, joined to it by the road alone.
   */
  const drawn = (seed: number): { chains: Chain[]; roads: string[] } => {
    const r = rng(seed);
    const int = (a: number, b: number): number => a + Math.floor(r() * (b - a + 1));
    const [y0, y1] = [int(1200, 2800), int(1200, 2800)];
    const chains: Chain[] = [[[[200, y0], [3800, y1]], 'A', 1]];
    const roads: { at: XY; ux: number; uy: number; up: 1 | -1 }[] = [];
    [int(500, 1200), int(1700, 2300), int(2800, 3500)].forEach((x, i) => {
      const up = r() < 0.5 ? 1 : -1;
      const steep = 0.55 + r();
      const dx = (r() < 0.5 ? 1 : -1) * int(250, 400);
      const at: XY = [x, Math.round(y0 + ((y1 - y0) * (x - 200)) / 3600)];
      const far: XY = [x + dx, Math.round(at[1] + up * Math.abs(dx) * steep + ((y1 - y0) * dx) / 3600)];
      const len = Math.hypot(far[0] - x, far[1] - at[1]);
      roads.push({ at, ux: (far[0] - x) / len, uy: (far[1] - at[1]) / len, up });
      chains.push([[far, at], `x:${i}`, 1]);
    });
    roads.forEach(({ at, ux, uy, up }, i) => {
      const t = int(27, 50);
      const on: XY = [Math.round(at[0] + ux * t), Math.round(at[1] + uy * t)];
      const beyond = (k: number): XY => [on[0] + k, on[1] + up * int(300, 500)];
      const level = int(2, 4) as Level;
      const w = r();
      chains.push([w < 0.4 ? [on, beyond(int(-250, 250))] : [beyond(-int(50, 250)), on, beyond(int(50, 250))], `f:${i}`, level]);
      if (level < 4 && r() < 0.5) chains.push([[on, beyond(int(-250, 250))], `g:${i}`, int(level + 1, 4) as Level]);
    });
    return { chains, roads: ['x:0', 'x:1', 'x:2'].sort(() => r() - 0.5) };
  };

  it('60 arrangements, the roads one a batch or all in one: every removal commits with every row green, or the clearance row refuses it; L1 as without the finer chains; the line alone at the end', () => {
    let [seats, refused] = [0, 0];
    for (let s = 0; s < 60; s++) {
      const { chains, roads } = drawn(15_000 + s);
      const [p, q] = [framed(), framed()];
      const stands: Chain[] = [];
      for (const c of chains) for (const z of c[2] === 1 ? [p, q] : [p]) if (batch(z, c[2], (o) => insertChain(o, c[0].map(([x, y]) => pt(x, y)), [{ role: ROLE, entity: c[1] }], 'mandatory')).ok && z === p) stands.push(c);
      let ok = true;
      for (const xs of s % 3 === 0 ? [roads] : roads.map((x) => [x])) {
        const r = remove(p, 1, ...xs);
        if (!r.ok) {
          expect(r.detail).toMatch(/^clearance: /);
          refused++;
          ok = false;
          break;
        }
        remove(q, 1, ...xs);
        seats += r.record?.warnings.find((w) => w.code === 'W_ATTRACTED')?.count ?? 0;
        good(p);
        expect(recomputeLevelDigest(p, 1), `${s}`).toEqual(recomputeLevelDigest(q, 1));
      }
      if (!ok) continue;
      for (const [, entity, level] of stands.filter(([, e]) => /^[fg]/.test(e)).reverse()) expect(remove(p, level, entity)).toMatchObject({ ok: true });
      expect(contentPrint(p), `${s}`).toBe(contentPrint(q));
    }
    expect([seats, refused]).toEqual([58, 0]);
  });
});

describe('Q373 (a), what stays refused: by the clearance row, the arena as it was', () => {
  const refused = (chains: readonly Chain[], then: (p: Plat) => void = () => undefined, at = '\\d+, \\d+'): void => {
    const p = laid(chains);
    then(p);
    good(p);
    const before = bits(p);
    const r = remove(p, 1, 'X');
    expect(r.ok).toBe(false);
    expect(r.detail).toMatch(new RegExp(`^clearance: the vertex \\(${at}\\) stands within minEdge of the edge `));
    expect(bits(p)).toBe(before);
  };
  /** An L1 warp that takes the vertex at `from` to `to`. */
  const dragged = ([x, y]: XY, to: XY) => (p: Plat): void => {
    const v = vertexAtPoint(p, x, y);
    expect(batch(p, 1, (o) => warp(o, { displacement: () => ({ x: to[0] - x, y: to[1] - y }) }, 1, [pt(x - 9, y - 9), pt(x + 9, y - 9), pt(x + 9, y + 9), pt(x - 9, y + 9)])).ok).toBe(true);
    expect(vertexAtPoint(p, ...to)).toBe(v);
  };

  it('two of one level, both finer than the batch', () => {
    refused([A, [[V, [2766, 2643]], 'X', 1], [[V, [2940, 2342]], 'k', 3], [[[2046, 2039], [1900, 2400]], 'f', 3]]);
  });

  it('a stranger whose edge, moved, would come within minEdge of another vertex: no route is sought round it', () => {
    // w's end stands 19 cm off the line from f's foot to f's far end.
    refused([A, X, [[P, [1000, 2300]], 'f', 3], [[[1700, 2000], [1700, 2082]], 'w', 3]]);
  });

  it('an edge whose end another edge at its other end stands near: it is not split, the two would no longer be joined', () => {
    // The L2 edge (1852, 2010) – (1906, 2026) beside h's end (L4): split, it would leave (1852, 2010) 22 cm from A and joined to it no more.
    const chains: Chain[] = [[[[0, 2171], [1906, 2026], [4000, 1840]], 'A', 1], [[[1966, 2021], [995, 0]], 'Y', 1], [[[1881, 2028], [0, 229]], 'X', 1], [[[1913, 1952], [2013, 2022], [1459, 1897]], 'f', 2], [[[1854, 2002], [2053, 1678]], 'g', 2], [[[1907, 2216], [1931, 1948], [1885, 2009]], 'h', 4]];
    refused(chains, (p) => expect(remove(p, 1, 'Y').ok).toBe(true), '1886, 2008');
  });

  it('a stranger inside a run coarser than itself: it is that run\'s, and stays on it', () => {
    // P holds f (L3) on Y (L1); X joined it to A, and Z's end stands on Y between P and A's junction with Y.
    refused([A, [[V, [3000, 2300]], 'Y', 1], [[P, [2090, 2000]], 'X', 1], [[[2030, 2009], [1900, 2500]], 'Z', 1], [[P, [2100, 2500]], 'f', 3]], undefined, '2058, 2017');
  });

  it('a stranger coarser than the batch: an L3 batch moves no L2 vertex', () => {
    const p = laid([A, X, [[V, P], 'l', 3], [[P, [1900, 2400]], 'f', 2]]);
    expect(remove(p, 1, 'X').record?.moved).toEqual([]);
    const before = bits(p);
    expect(remove(p, 3, 'l').detail).toMatch(/^clearance: the vertex \(2058, 2017\) stands within minEdge of the edge /);
    expect(bits(p)).toBe(before);
  });

  it('what stands on a moved edge would come beside a still finer vertex: the whole seat is undone', () => {
    // g's end (L3) on f (L2) would go to within 25 cm of o's (L4).
    refused([A, X, [[P, [1200, 2250]], 'f', 2], [[[1700, 2900], [1629, 2134]], 'g', 3], [[[1500, 1700], [1629, 2100]], 'o', 4]], undefined, '2058, 2017');
  });

  it('what stands on a moved edge has no place on its new line: the whole seat is undone', () => {
    // g (L4) passes f's middle between two points 33 cm from it, below f: moved down to f's new line it would come within 25 cm of one of them.
    refused([A, X, [[P, [1200, 2250]], 'f', 3], [[[1609, 2108], [1629, 2134], [1637, 2101]], 'g', 4]]);
  });

  it('a finer vertex on the edge within minEdge of the foot: the place is chosen without it, and no other is tried', () => {
    // h (L4) holds the junction V on A; f's foot stands 23 cm from it. Without h the same removal seats f there.
    const f: Chain = [[[2023, 2019], [1900, 2400]], 'f', 3];
    seated([A, STEEP, f], ['X'], (p, r) => expect(movedTo(p, r)).toEqual(['2023,2000']));
    refused([A, STEEP, f, [[V, [2000, 1500]], 'h', 4]]);
  });

  it('a vertex between a moved edge\'s old line and its new one: the edge is not swept over it, though it is joined to the vertex that moves', () => {
    // n's end stands 31 cm from P under f's line and above the line from P's foot to f's far end; it was laid on g, which is gone.
    const f: Chain = [[[2096, 2024], [1731, 2187]], 'f', 3];
    const x: Chain = [[V, [2969, 2247]], 'X', 1];
    seated([A, x, f], ['X'], (p, r) => expect(movedTo(p, r)).toEqual(['2096,2000']));
    refused([A, x, f, [[[2096, 2024], [1720, 2077]], 'g', 3], [[[2096, 2024], [2065, 2028]], 'n', 3]], (p) => expect(remove(p, 3, 'g').ok).toBe(true));
  });

  it('a place that is the stranger\'s own, 0.42 cm from the edge: a vertex a warp drew that near is not seated where it stands', () => {
    refused([[[[0, 2000], [4000, 1961]], 'A', 1], [[[1720, 1983], [1787, 2069], [2126, 2389]], 'X', 1], [[[1787, 2069], [1616, 2452]], 'f', 3]], dragged([1787, 2069], [1787, 1983]));
    // The same for an edge: W (L1) drawn to 0.01 cm from k (L3).
    refused([[[[0, 2000], V, [4000, 1507]], 'A', 1], [[V, [4000, 3613]], 'X', 1], [[V, [2093, 2895]], 'k', 3], [[[2026, 2021], [2545, 2439], [4000, 2238]], 'm', 1]], dragged([2026, 2021], [2005, 2048]));
  });

  it('a chain that rides the edge and comes back beside it: it is led onto itself by no seat', () => {
    refused([A, X, [[[200, 2000], [3800, 2000], [3700, 2600], P], 'f', 3]]);
  });
});

describe('Q303: a restored vertex stands within two hot pixels of its route', () => {
  /** Nine roads on A (seed 2, sequence 2 400 of the trial's recipe) and five finer chains at their junctions. */
  const LINE: Chain = [[[200, 3121], [3800, 2611]], 'A', 1];
  const ROADS = ([[[2653, 3950], [2625, 2777]], [[774, 3950], [761, 3042]], [[2675, 50], [2745, 2760]], [[2274, 50], [2277, 2827]], [[3521, 3950], [3557, 2645]], [[1874, 50], [1845, 2888]], [[1108, 50], [1181, 2982]], [[1601, 50], [1639, 2917]], [[1384, 3950], [1467, 2942]]] as const).map((c, i): Chain => [c, `x:${i}`, 1]);
  const FINE = ([[[761, 3041], [656, 2813]], [[2745, 2760], [2898, 2866]], [[1845, 2887], [1891, 3010]], [[1639, 2916], [1836, 3111]], [[1467, 2940], [1482, 2738]]] as const).map((c, i): Chain => [c, `f:${i}`, 2]);
  const ORDER = [7, 8, 0, 1, 6, 4, 5, 3, 2];
  /** How far each finer vertex on A's run stands off it, squared, in hundredths. */
  const off = (p: Plat): number[] => {
    const h = outgoing(p, vertexAtPoint(p, 200, 3121))[0];
    const { x, y } = p.vertices;
    return routeRun(p, h).halfEdges.slice(1).map((g) => p.halfEdges.origin[g]).map((v) => {
      const o = 3600 * (y[v] - 3121) + 510 * (x[v] - 200);
      return Math.round((100 * o * o) / (3600 * 3600 + 510 * 510));
    });
  };

  it('nine roads gone in one batch: the vertex 1.49 cm off is seated again within 0.71 cm, the others stay, and A is itself at the end', () => {
    const p = laid([LINE, ...ROADS, ...FINE]);
    expect(vertexAtPoint(p, 1467, 2940)).toBeGreaterThanOrEqual(0);
    const r = remove(p, 1, ...ORDER.map((i) => `x:${i}`));
    expect(r).toMatchObject({ ok: true });
    good(p);
    expect(r.record?.moved.length).toBe(1);
    expect(off(p).filter((d) => d > 201)).toEqual([]);
    expect(off(p).filter((d) => d > 50).length).toBeGreaterThan(0);
    for (const [, e] of FINE) expect(remove(p, 2, e).ok).toBe(true);
    expect(contentPrint(p)).toBe(contentPrint(laid([LINE])));
  });

  it('the same roads one a batch: a vertex restored earlier is left where a later removal of its level leaves the route (§3.6)', () => {
    const p = laid([LINE, ...ROADS, ...FINE]);
    for (const i of ORDER) {
      const r = remove(p, 1, `x:${i}`);
      expect(r).toMatchObject({ ok: true });
      expect(r.record?.moved).toEqual([]);
    }
    expect(vertexAtPoint(p, 1467, 2940)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...off(p))).toBe(223);
  });
});
