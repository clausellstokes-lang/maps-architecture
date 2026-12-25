// M0-a-07, hardening round S3, LINE 1: a set of faces read once into plain arrays (src/faces/net.ts), cut there and taken
// back exactly. On the fuzz faces of netSupport.ts (holes, spurs, edges leaving the outline, coarser runs, neighbours
// beside it, points on no ring): what the net holds is what the arena holds, read here by the arena's own primitives over
// the whole arena, never by the index the reading asks; the arena stays as it was, bit for bit; the net of one content
// read from two sets of slots is one net. Random sequences of cuts, all undone, leave the net a fresh one's, field for field.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { faceWalk, isFaceLive, isHalfEdgeLive, isVertexLive, outgoing, type FaceId, type HalfEdgeId, type Plat, type VertexId } from '../../src/arena/index.js';
import { levelDigests } from '../../src/digest/index.js';
import { compareRows, cutNet, NET_REACH_CM, readNet, ringFrom, undoCut, type NetCut, type NetRow } from '../../src/faces/net.js';
import { insertChain } from '../../src/insert/index.js';
import { removeEdges } from '../../src/tx/index.js';
import type { Level } from '../../src/types/index.js';
import { arenaBits, indexBits } from '../tx/support.js';
import { segDist, TIMEOUT } from '../insert/step3-5/support.js';
import { commit, faceAt, framed, isolate, pt } from './support.js';
import { arbCut, arbNetCase, arenaPair, arenaRings, buildNetCase, netCutPoints, netFields, netPair, netPrint, netRings, type Pt } from './netSupport.js';

const RUNS = fc.readConfigureGlobal().numRuns ?? 10_000;
const HARD = Math.max(TIMEOUT, RUNS * 60);
const lattice = (cut: readonly Pt[]) => cut.map(([x, y]) => pt(x, y));

/** The least distance of two segments that do not cross (from an end of one to the other). */
function apart(p: Plat, e: number, g: number): number {
  const O = p.halfEdges.origin;
  const [X, Y] = [p.vertices.x, p.vertices.y];
  const [a, b, c, d] = [O[2 * e], O[2 * e + 1], O[2 * g], O[2 * g + 1]];
  const to = (v: VertexId, u: VertexId, w: VertexId): number => segDist(X[v], Y[v], X[u], Y[u], X[w], Y[w]);
  return Math.min(to(a, c, d), to(b, c, d), to(c, a, b), to(d, a, b));
}

/** Everything `readNet` promises of the faces read from p, against the arena's own tables; how many vertices on no ring. */
function agrees(p: Plat, faces: readonly FaceId[]): number {
  const net = readNet(p, 1, faces);
  const [X, Y, O] = [p.vertices.x, p.vertices.y, p.halfEdges.origin];
  expect([...net.faceRef].sort((a, b) => a - b)).toEqual([...faces].sort((a, b) => a - b));
  // The faces by their keys: an outer ring's lowest vertex, then the next one along it.
  const starts = net.faceRef.map((f) => arenaRings(p, f)[0].split(' ').slice(0, 2).map((s) => s.split(',').map(Number)).flatMap(([x, y]) => [y, x]));
  for (let i = 1; i < starts.length; i++) {
    const k = starts[i].findIndex((v, j) => v !== starts[i - 1][j]);
    expect(k >= 0 && starts[i][k] > starts[i - 1][k], 'the faces stand by their keys').toBe(true);
  }
  // Every ring, its next and previous links, its side; each vertex and pair numbered by position.
  const ringPairs = new Set<number>();
  const ringVertices = new Set<VertexId>();
  net.faceRef.forEach((f, i) => {
    const walks = faceWalk(p, 1, f);
    expect(net.faces[i].holes).toHaveLength(walks.length - 1);
    expect(net.faces[i].of).toBe(i);
    expect(netRings(net, i)).toEqual(arenaRings(p, f));
    const read = [net.faces[i].outer, ...net.faces[i].holes].map((h) => ringFrom(net, h));
    const slots = read.map((r) => r.map((h) => net.pairRef[h >> 1] ^ (h & 1)));
    expect(slots.flat().sort((a, b) => a - b)).toEqual(walks.flat().sort((a, b) => a - b));
    read.forEach((r, k) => {
      const at = r.map((h) => net.origin[h]);
      expect(Math.min(...at), 'a ring starts at its lowest vertex').toBe(at[0]);
      if (k > 1) expect(net.origin[read[k - 1][0]]).toBeLessThanOrEqual(at[0]);
      r.forEach((h, j) => {
        expect([net.side[h], net.prev[net.next[h]], net.far[h]]).toEqual([i, h, -1]);
        expect(net.next[h]).toBe(r[(j + 1) % r.length]);
      });
    });
    for (const h of walks.flat()) {
      ringPairs.add(h >> 1);
      ringVertices.add(O[h]);
    }
  });
  net.vertexRef.forEach((v, i) => {
    expect([net.x[i], net.y[i], net.vertexLevel[i]]).toEqual([X[v], Y[v], p.vertices.level[v]]);
    if (i > 0) expect(net.y[i - 1] < net.y[i] || (net.y[i - 1] === net.y[i] && net.x[i - 1] < net.x[i])).toBe(true);
  });
  // Every row of the level and coarser, with its level; the half-edges leaving a vertex are those of the pairs read.
  net.pairRef.forEach((h, e) => {
    expect(netPair(net, e)).toBe(arenaPair(p, h));
    expect([net.vertexRef[net.origin[2 * e]], net.vertexRef[net.origin[2 * e + 1]]]).toEqual([O[h], O[h ^ 1]]);
    expect(net.origin[2 * e]).toBeLessThan(net.origin[2 * e + 1]);
    for (const s of [2 * e, 2 * e + 1]) expect(net.out[net.origin[s]]).toContain(s);
  });
  expect(net.out.reduce((n, l) => n + l.length, 0)).toBe(net.origin.length);
  // Every edge that leaves a vertex of a ring, whatever its level.
  const pairs = new Set(net.pairRef.map((h) => h >> 1));
  const vertices = new Set(net.vertexRef);
  net.vertexRef.forEach((v, i) => {
    if (!ringVertices.has(v)) return;
    expect(net.out[i].map((h) => net.pairRef[h >> 1] ^ (h & 1)).sort((a, b) => a - b)).toEqual(outgoing(p, v).sort((a, b) => a - b));
  });
  // Everything within the reach of a ring; the vertices the faces hold on none.
  const held = new Map<VertexId, FaceId>();
  for (let v = 0; v < p.slots.vertex.top; v++) {
    if (!isVertexLive(p, v) || ringVertices.has(v)) continue;
    const d = Math.min(...[...ringPairs].map((e) => segDist(X[v], Y[v], X[O[2 * e]], Y[O[2 * e]], X[O[2 * e + 1]], Y[O[2 * e + 1]])));
    if (d < NET_REACH_CM) expect(vertices.has(v), `the vertex (${X[v]}, ${Y[v]}) ${d} cm from a ring`).toBe(true);
    const f = faceAt(p, 1, X[v], Y[v]);
    if (faces.includes(f)) held.set(v, f);
  }
  for (let e = 0; e < p.slots.pair.top; e++) {
    if (!isHalfEdgeLive(p, 2 * e) || pairs.has(e)) continue;
    expect(Math.min(...[...ringPairs].map((g) => apart(p, e, g)))).toBeGreaterThan(NET_REACH_CM - 0.001);
  }
  const loose = net.faces.flatMap((f, i) => f.loose.map((v) => [net.vertexRef[v], net.faceRef[i]] as const));
  expect(loose.sort((a, b) => a[0] - b[0])).toEqual([...held].sort((a, b) => a[0] - b[0]));
  // The far side of the outline: the arena's face of the level there, or none.
  const left = new Map<HalfEdgeId, FaceId>();
  for (let f = 0; f < p.slots.face[1].top; f++) if (isFaceLive(p, 1, f)) for (const h of faceWalk(p, 1, f).flat()) left.set(h, f);
  net.side.forEach((s, h) => {
    if (s >= 0) return;
    const slot = net.pairRef[h >> 1] ^ (h & 1);
    expect(net.far[h]).toBe(ringPairs.has(slot >> 1) ? (left.get(slot) ?? -1) : -1);
    expect([net.next[h], net.prev[h]]).toEqual([-1, -1]);
  });
  // A ring pair's run: its ends of the pair's level or coarser, the pair between them within the hot pixel, lower end first.
  net.pairRef.forEach((h, e) => {
    const [a, b] = [net.runA[e], net.runB[e]];
    expect([a >= 0, b >= 0]).toEqual([ringPairs.has(h >> 1), ringPairs.has(h >> 1)]);
    if (a < 0) return;
    expect(Math.max(net.vertexLevel[a], net.vertexLevel[b])).toBeLessThanOrEqual(net.pairLevel[e]);
    expect(a).toBeLessThan(b);
    if (net.pairLevel[e] === 1) expect([a, b]).toEqual([net.origin[2 * e], net.origin[2 * e + 1]]);
    for (const v of [net.origin[2 * e], net.origin[2 * e + 1]]) expect(segDist(net.x[v], net.y[v], net.x[a], net.y[a], net.x[b], net.y[b])).toBeLessThan(0.7101);
  });
  return loose.length;
}

describe('LINE 1: the net holds what the arena holds', () => {
  it('on PLAT_FUZZ_RUNS / 10 fuzz faces with holes and spurs, the arena untouched bit for bit', () => {
    let built = 0;
    let faces = 0;
    let holed = 0;
    let coarse = 0;
    let held = 0;
    let loose = 0;
    fc.assert(
      fc.property(arbNetCase, (c) => {
        const b = buildNetCase(c);
        if (b === null) return;
        built++;
        faces += b.faces.length;
        const digest = JSON.stringify(levelDigests(b.p));
        const bits = arenaBits(b.p) + indexBits(b.p);
        const n = agrees(b.p, b.faces);
        expect(JSON.stringify(levelDigests(b.p))).toBe(digest);
        expect(arenaBits(b.p) + indexBits(b.p) === bits, 'the reading wrote').toBe(true);
        if (n > 0) held++;
        loose += n;
        if (b.faces.some((f) => faceWalk(b.p, 1, f).length > 1)) holed++;
        if (c.chord !== null) coarse++;
        // One face alone: what it shares with another is outline then.
        if (b.faces.length > 1) agrees(b.p, [b.faces[built % b.faces.length]]);
      }),
      { numRuns: Math.ceil(RUNS / 10) },
    );
    console.log(`net: ${built} readings, ${faces} faces, ${holed} with a hole, ${coarse} on a coarser star; ${held} hold ${loose} vertices on no ring`);
    expect(built).toBeGreaterThan(RUNS / 20);
    for (const n of [holed, coarse, held]) expect(n).toBeGreaterThan(0);
  }, HARD);

  it('the same content in other slots is the same net', () => {
    let moved = 0;
    fc.assert(
      fc.property(arbNetCase, fc.integer({ min: 2, max: 9 }), (c, k) => {
        const b = buildNetCase(c);
        const other = buildNetCase(c, (p) => {
          commit(p, 1, (o) => insertChain(o, Array.from({ length: k }, (_, i) => pt(300 + 100 * i, 3000 + 70 * (i % 2))), [{ role: 'way', entity: 'way:gone' }], 'mandatory'));
          commit(p, 1, (o) => removeEdges(o, { role: 'way', entity: 'way:gone' }));
        });
        if (b === null || other === null) return;
        const [one, two] = [readNet(b.p, 1, b.faces), readNet(other.p, 1, [...other.faces].reverse())];
        expect(netPrint(two)).toBe(netPrint(one));
        if (JSON.stringify([two.vertexRef, two.pairRef]) !== JSON.stringify([one.vertexRef, one.pairRef])) moved++;
      }),
      { numRuns: Math.ceil(RUNS / 50) },
    );
    expect(moved, 'the slots differed').toBeGreaterThan(RUNS / 100);
  }, HARD);
});

describe('LINE 1: cuts taken back leave the net a fresh one', () => {
  it('PLAT_FUZZ_RUNS random sequences of cuts, all undone, field for field; the arena untouched', () => {
    const PER_CASE = 10;
    let sequences = 0;
    let cuts = 0;
    let deepest = 0;
    fc.assert(
      fc.property(arbNetCase, fc.array(fc.array(arbCut, { minLength: 1, maxLength: 12 }), { minLength: PER_CASE, maxLength: PER_CASE }), (c, runs) => {
        const b = buildNetCase(c);
        if (b === null) return;
        const digest = JSON.stringify(levelDigests(b.p));
        const net = readNet(b.p, 1, b.faces);
        const fresh = netFields(net);
        for (const draws of runs) {
          sequences++;
          const done: NetCut[] = [];
          const stood: string[] = [];
          draws.forEach((d, j) => {
            const f = b.faces[j % b.faces.length];
            const of = net.faceRef.indexOf(f);
            // Any part of the face read, those cut off it among them.
            const parts = net.faces.flatMap((g, i) => (g.of === of ? [i] : []));
            const was = netFields(net);
            const part = parts[d.ends[0][1] % parts.length];
            const r = cutNet(net, part, lattice(netCutPoints(net, part, d)), [{ role: 'district_bound', entity: `cut:${j}` }]);
            if (!r.ok) {
              expect(netFields(net), 'a refusal changed the net').toBe(was);
              return;
            }
            done.push(r.value);
            stood.push(was);
          });
          cuts += done.length;
          deepest = Math.max(deepest, done.length);
          expect(net.cuts).toEqual(done);
          while (done.length > 0) {
            undoCut(net, done.pop() as NetCut);
            expect(netFields(net)).toBe(stood.pop());
          }
          expect(netFields(net)).toBe(fresh);
        }
        expect(netFields(readNet(b.p, 1, b.faces))).toBe(fresh);
        expect(JSON.stringify(levelDigests(b.p))).toBe(digest);
      }),
      { numRuns: Math.ceil((RUNS * 1.1) / PER_CASE) },
    );
    console.log(`net: ${sequences} sequences, ${cuts} cuts made and undone, at most ${deepest} deep`);
    expect(sequences).toBeGreaterThanOrEqual(RUNS);
    expect(cuts).toBeGreaterThan(RUNS / 2);
    expect(deepest).toBeGreaterThan(3);
  }, HARD);
});

// ---- hand faces ---------------------------------------------------------------------------------------------------------------

const DB = [{ role: 'district_bound' as const, entity: 'q:1' }];

/** The square [1000, 3000] × [500, 1800] at a level, with holes. */
function square(level: 0 | 1 = 1, holes: readonly (readonly Pt[])[] = []): Plat {
  const p = framed();
  commit(p, level, (o) => insertChain(o, lattice([[1000, 500], [3000, 500], [3000, 1800], [1000, 1800]]), [{ role: level === 0 ? 'shore' : 'district_bound', entity: 'r:1' }], 'mandatory', { closed: true }));
  holes.forEach((h, i) => commit(p, 1, (o) => insertChain(o, lattice(h), [{ role: 'district_bound', entity: `h:${i}` }], 'mandatory', { closed: true })));
  return p;
}

describe('readNet: levels, rows, refusals', () => {
  it('a coarser edge keeps its level, its run and every row with the level that added it', () => {
    const p = square(0);
    // Two chains of level 1: one splits the lower edge in two places, one runs along a part of it and gives it a row.
    commit(p, 1, (o) => insertChain(o, lattice([[1500, 200], [1500, 500], [2200, 500], [2200, 200]]), [{ role: 'way', entity: 'way:7' }], 'mandatory'));
    commit(p, 1, (o) => insertChain(o, lattice([[1000, 1200], [3000, 1200]]), [{ role: 'way', entity: 'way:8' }], 'mandatory'));
    const net = readNet(p, 1, [faceAt(p, 1, 2000, 800)]);
    const e = net.pairRef.findIndex((_, i) => netPair(net, i).startsWith('1500,500 2200,500'));
    expect(net.rows[e]).toEqual([{ role: 'way', entity: 'way:7', ordinal: 0, level: 1 }, { role: 'shore', entity: 'r:1', ordinal: 0, level: 0 }].sort((a, b) => compareRows(a as NetRow, b as NetRow)));
    expect(net.pairLevel[e]).toBe(0);
    expect([net.runA[e], net.runB[e]].map((v) => [net.x[v], net.y[v]])).toEqual([[1000, 500], [3000, 500]]);
    // Its parts after a cut stay on the run; the parts of an edge of the net's own level are runs of their own.
    const cut = cutNet(net, 0, lattice([[1800, 500], [1900, 1200]]), DB);
    if (!cut.ok) throw new Error(cut.detail);
    const [low, high] = net.splits;
    expect([low.pair, net.runA[low.added], net.runB[low.added], net.pairLevel[low.added]]).toEqual([e, net.runA[e], net.runB[e], 0]);
    expect([net.runA[high.pair], net.runB[high.pair], net.runA[high.added], net.runB[high.added]].map((v) => net.x[v])).toEqual([1000, 1900, 1900, 3000]);
    expect(net.rows[low.added]).toBe(net.rows[e]);
    expect(net.rows[cut.value.halfEdges[0] >> 1]).toEqual([{ ...DB[0], ordinal: 0, level: 1 }]);
  });

  it('a cut\'s rows stand by the kernel\'s order of rows, each key once', () => {
    const p = square();
    const net = readNet(p, 1, [faceAt(p, 1, 2000, 800)]);
    const rows = [{ role: 'way' as const, entity: 'way:b' }, { role: 'district_bound' as const, entity: 'z' }, { role: 'way' as const, entity: 'way:a' }, { role: 'way' as const, entity: 'way:b' }];
    const cut = cutNet(net, 0, lattice([[2000, 500], [2000, 1800]]), rows);
    if (!cut.ok) throw new Error(cut.detail);
    const h = commit(p, 1, (o) => insertChain(o, lattice([[2000, 500], [2000, 1800]]), rows, 'mandatory')).value.placed;
    const of = outgoing(p, h[0]).find((g) => p.halfEdges.origin[g ^ 1] === h[1]) as number;
    expect(netPair(net, cut.value.halfEdges[0] >> 1)).toBe(arenaPair(p, of));
    expect(() => cutNet(net, 0, lattice([[1500, 500], [1500, 1800]]), [])).toThrow(/names the rows its pairs take/);
  });

  it('content finer than the level refuses the reading: a vertex on a ring, an edge inside from the outline or clear of it, a chain across', () => {
    const finer = (level: Level, pts: readonly Pt[]) => (p: Plat): void => {
      commit(p, level, (o) => insertChain(o, lattice(pts), [{ role: 'way', entity: 'way:7' }], 'mandatory'));
    };
    const read = (put: (p: Plat) => void): (() => unknown) => {
      const p = square();
      put(p);
      const f = faceAt(p, 1, 1100, 600);
      return () => readNet(p, 1, [f]);
    };
    expect(read(() => {})).not.toThrow();
    expect(read(finer(2, [[2000, 200], [2000, 500]]))).toThrow(/holds content finer than L1 \(the vertex \(2000, 500\) on a ring\)/);
    expect(read(finer(2, [[1000, 500], [1500, 900]]))).toThrow(/holds content finer than L1/);
    expect(read(finer(2, [[1500, 900], [1900, 900]]))).toThrow(/holds content finer than L1/);
    expect(read(finer(2, [[1000, 500], [3000, 1800]]))).toThrow(/holds content finer than L1/);
    // Its finer edges gone, the face reads again: no finer record outlives them.
    expect(read((p) => {
      finer(2, [[1000, 1800], [3000, 500]])(p);
      commit(p, 2, (o) => removeEdges(o, { role: 'way', entity: 'way:7' }));
    })).not.toThrow();
    // Outside it is only what stands near the outline.
    expect(read(finer(2, [[1000, 500], [700, 300]]))).not.toThrow();
  });

  it('a face named twice, none, or a dead one is a programming error; so is an undo out of order', () => {
    const p = square();
    const f = faceAt(p, 1, 2000, 800);
    expect(() => readNet(p, 1, [])).toThrow(/at least one face/);
    expect(() => readNet(p, 1, [f, f])).toThrow(/each named once/);
    expect(() => readNet(p, 1, [f + 50])).toThrow(/is not live/);
    const net = readNet(p, 1, [f]);
    const one = cutNet(net, 0, lattice([[1500, 500], [1500, 1800]]), DB);
    const two = cutNet(net, 0, lattice([[1250, 500], [1250, 1800]]), DB);
    if (!one.ok || !two.ok) throw new Error('both cuts pass');
    expect(() => undoCut(net, one.value)).toThrow(/its last cut first/);
    undoCut(net, two.value);
    undoCut(net, one.value);
    expect(netFields(net)).toBe(netFields(readNet(p, 1, [f])));
    expect(() => undoCut(net, one.value)).toThrow(/its last cut first/);
  });
});

describe('cutNet: what goes to which part', () => {
  const small = (x: number, y: number): Pt[] => [[x, y], [x + 100, y], [x + 50, y + 100]];

  it('each hole and each vertex on no ring to the part that holds it; the cut face\'s index to the smaller key', () => {
    const p = square(1, [small(1300, 700), small(2500, 700), small(2500, 1400)]);
    expect(isolate(p, 1500, 1500, 'iso:1')).toBe(true);
    expect(isolate(p, 2200, 1500, 'iso:2')).toBe(true);
    const f = faceAt(p, 1, 1050, 550);
    const net = readNet(p, 1, [f]);
    const cut = cutNet(net, 0, lattice([[2000, 1800], [2000, 500]]), DB);
    if (!cut.ok) throw new Error(cut.detail);
    // Downward: the left part is the eastern one; the western holds the lowest-leftmost corner and keeps the index.
    expect([cut.value.left, cut.value.right]).toEqual([1, 0]);
    const at = (g: number): string[] => [...net.faces[g].holes.map((h) => net.origin[h]), ...net.faces[g].loose].map((v) => `${net.x[v]},${net.y[v]}`).sort();
    expect(at(0)).toEqual(['1300,700', '1500,1500']);
    expect(at(1)).toEqual(['2200,1500', '2500,1400', '2500,700']);
    for (const g of [0, 1]) for (const h of [net.faces[g].outer, ...net.faces[g].holes]) for (const r of ringFrom(net, h)) expect(net.side[r]).toBe(g);
  });
});
