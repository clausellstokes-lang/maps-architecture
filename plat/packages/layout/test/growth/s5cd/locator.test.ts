// S5d's face of a cell (M0-c-05; src/growth/capacity.ts, `faceLocator`): one list of the L1 faces' edges in rows of
// height, read once per cell, in place of a point location per cell. It answers what `pointLocate` answers where that is
// an L1 face, and null for every other answer: on the CITY fixture for every cell and its three neighbour points, and on
// small arenas for each way a point can stand to an edge. The equality rests on one fact of S5d's arena, read here too:
// every vertex of level 1 or coarser lies on an edge of that level (on a bare vertex the two answers differ).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isHalfEdgeLive, isVertexLive, pointLocate, type FaceId, type LatticePoint, type Plat } from '@plat/kernel';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { faceLocator } from '../../../src/growth/capacity.js';
import { fixtureGrown, GROUND, lay, P, SMALL, squareArena } from './support.js';

/** The L1 face `pointLocate` finds at a point, null for its every other answer. */
function located(p: Plat, x: number, y: number): FaceId | null {
  const l = pointLocate(p, GROUND, 1, P(x, y));
  return l.on === 'face' && l.level === 1 ? l.face : null;
}

/** An arena with each of `lines` laid at L1, closed ones as rings. */
function arena(...lines: { pts: readonly LatticePoint[]; closed?: boolean }[]): Plat {
  const { plat, k } = squareArena(20_000);
  lines.forEach((l, i) => lay(k, l.pts, 'way', `way:${String(i)}`, l.closed ?? false));
  return plat;
}

/** Every point within 2 cm of each vertex, of each edge's midpoint, and level with each vertex on either side of it. */
function probes(p: Plat): [number, number][] {
  const out: [number, number][] = [];
  const near = (x: number, y: number): void => {
    for (let dx = -2; dx <= 2; dx += 1) for (let dy = -2; dy <= 2; dy += 1) out.push([x + dx, y + dy]);
  };
  const vs: number[] = [];
  for (let v = 0; v < p.slots.vertex.top; v += 1) if (isVertexLive(p, v)) vs.push(v);
  for (const v of vs) {
    near(p.vertices.x[v], p.vertices.y[v]);
    for (let x = -11_000; x <= 11_000; x += 500) out.push([x, p.vertices.y[v]]);
  }
  for (const v of vs) for (const w of vs) if (v < w) near(Math.round((p.vertices.x[v] + p.vertices.x[w]) / 2), Math.round((p.vertices.y[v] + p.vertices.y[w]) / 2));
  return out;
}

/** The probes at which the two differ. */
function differing(p: Plat): string[] {
  const at = faceLocator(p);
  return probes(p).filter(([x, y]) => at(x, y) !== located(p, x, y)).map(([x, y]) => `${String(x)},${String(y)}`);
}

describe('faceLocator equals pointLocate on the CITY fixture', () => {
  it('for every cell and its three neighbour points', { timeout: 240_000 }, () => {
    const g = fixtureGrown(1, {});
    const p = g.plat;
    const at = faceLocator(p);
    const wrong: string[] = [];
    const faces = new Set<FaceId>();
    let cells = 0;
    let none = 0;
    for (const q of g.slice.lattice.points) {
      cells += 1;
      for (const [x, y] of [[q.x, q.y], [q.x + 1, q.y], [q.x, q.y + 1], [q.x + 1, q.y + 1]] as const) {
        const want = located(p, x, y);
        if (want === null) none += 1;
        else faces.add(want);
        if (at(x, y) !== want && wrong.length < 5) wrong.push(`${String(x)},${String(y)}`);
      }
    }
    expect(wrong).toEqual([]);
    expect(cells).toBeGreaterThan(40_000);
    expect(faces.size).toBeGreaterThan(20);
    expect(none).toBeGreaterThan(0);
  });

  it('every vertex of level 1 or coarser lies on an edge of level 1 or coarser', { timeout: 240_000 }, () => {
    for (const fx of [SMALL, {}]) {
      const p = fixtureGrown(1, fx).plat;
      const onEdge = new Set<number>();
      for (let h = 0; h < 2 * p.slots.pair.top; h += 1) if (isHalfEdgeLive(p, h) && p.halfEdges.level[h >> 1] <= 1) onEdge.add(p.halfEdges.origin[h]);
      let coarse = 0;
      const bare: number[] = [];
      for (let v = 0; v < p.slots.vertex.top; v += 1) {
        if (!isVertexLive(p, v) || p.vertices.level[v] > 1) continue;
        coarse += 1;
        if (!onEdge.has(v)) bare.push(v);
      }
      expect(coarse).toBeGreaterThan(200);
      expect(bare).toEqual([]);
    }
  });
});

describe('faceLocator on small arenas', () => {
  const ring = (...pts: [number, number][]): { pts: LatticePoint[]; closed: boolean } => ({ pts: pts.map(([x, y]) => P(x, y)), closed: true });

  it("right of a hole, in the hole's rows: the face round the hole", () => {
    const p = arena(ring([-4000, -4000], [4000, -4000], [4000, 4000], [-4000, 4000]), ring([-500, -500], [500, -500], [500, 500], [-500, 500]));
    const at = faceLocator(p);
    const round = located(p, 0, 2000);
    const hole = located(p, 0, 0);
    expect(round).not.toBeNull();
    expect(hole).not.toBeNull();
    expect(hole).not.toBe(round);
    for (const x of [501, 1000, 3999]) expect(at(x, 0), String(x)).toBe(round);
    expect(at(1000, 500)).toBe(round);
    expect(at(1000, -500)).toBe(round);
    expect(at(0, 0)).toBe(hole);
    expect(at(-1000, 0)).toBe(round);
    expect(differing(p)).toEqual([]);
  });

  it('on a vertex, on a slanted edge and on a horizontal edge: none', () => {
    const p = arena(ring([-3000, -2000], [3000, -2000], [1000, 2000], [-1000, 2000]));
    const at = faceLocator(p);
    for (const [x, y] of [[-3000, -2000], [3000, -2000], [1000, 2000], [-1000, 2000]] as const) expect(at(x, y), `vertex ${String(x)},${String(y)}`).toBeNull();
    for (const [x, y] of [[-2000, 0], [2000, 0]] as const) expect(at(x, y), `slanted ${String(x)},${String(y)}`).toBeNull();
    for (const [x, y] of [[0, -2000], [0, 2000], [2999, -2000]] as const) expect(at(x, y), `horizontal ${String(x)},${String(y)}`).toBeNull();
    // One centimetre off each: a face again.
    const inside = located(p, 0, 0);
    expect(inside).not.toBeNull();
    for (const [x, y] of [[-1999, 0], [1999, 0], [0, -1999], [0, 1999]] as const) expect(at(x, y)).toBe(inside);
    expect(at(-2001, 0)).toBe(located(p, 5000, 0));
    expect(differing(p)).toEqual([]);
  });

  it("level with an edge's upper end and right of it: the face beyond the apex, not the one below it", () => {
    const p = arena(ring([-2000, -1000], [2000, -1000], [0, 1000]));
    const at = faceLocator(p);
    const below = located(p, 0, 0);
    const beyond = located(p, 3000, 1000);
    expect(beyond).not.toBeNull();
    expect(beyond).not.toBe(below);
    for (const x of [1, 500, 3000]) expect(at(x, 1000), String(x)).toBe(beyond);
    expect(at(0, 999)).toBe(below);
    expect(differing(p)).toEqual([]);
  });

  it('level with the common lower end of two edges and right of it: the face right of both, whichever edge is read first', () => {
    // The same wedge above (0, −1 000), laid from each of its vertices and both ways round; then mirrored slopes.
    const wedges: [number, number][][] = [
      [[0, -1000], [2000, 1000], [-2000, 1000]],
      [[0, -1000], [2500, 1000], [500, 1000]],
      [[0, -1000], [-500, 1000], [-2500, 1000]],
    ];
    for (const w of wedges) {
      for (let r = 0; r < 3; r += 1) {
        for (const back of [false, true]) {
          const pts = [...w.slice(r), ...w.slice(0, r)];
          if (back) pts.reverse();
          const p = arena(ring(...pts));
          const at = faceLocator(p);
          const name = JSON.stringify(pts);
          const mid = [(w[1][0] + w[2][0]) / 2, 999];
          const above = located(p, mid[0], mid[1]);
          const right = located(p, 5000, -1000);
          expect(above, name).not.toBeNull();
          expect(right, name).not.toBeNull();
          expect(right, name).not.toBe(above);
          for (const x of [1, 100, 5000]) expect(at(x, -1000), `${name} at ${String(x)}`).toBe(right);
          expect(at(mid[0], mid[1]), name).toBe(above);
          expect(differing(p), name).toEqual([]);
        }
      }
    }
  });

  it('above, below and beside every face: none; an arena without an L1 face: none anywhere', () => {
    const p = arena(ring([-3000, -2000], [3000, -2000], [1000, 2000], [-1000, 2000]));
    const at = faceLocator(p);
    for (const [x, y] of [[0, 10_001], [0, -10_001], [10_001, 0], [-10_001, 0], [0, 1_000_000], [0, -1_000_000]] as const) {
      expect(located(p, x, y)).toBeNull();
      expect(at(x, y), `${String(x)},${String(y)}`).toBeNull();
    }
    const bare = squareArena(20_000).plat;
    expect(faceLocator(bare)(0, 0)).toBe(located(bare, 0, 0));
  });
});

describe('capacityCheck makes no point location, read from the source', () => {
  it('capacity.ts names pointLocate nowhere; capacityCheck takes one locator, outside every loop', () => {
    const sf = ts.createSourceFile('capacity.ts', readFileSync(fileURLToPath(new URL('../../../src/growth/capacity.ts', import.meta.url)), 'utf8'), ts.ScriptTarget.ES2022, true);
    const locations: number[] = [];
    const taken: { fn: string; looped: boolean }[] = [];
    const visit = (n: ts.Node, fn: string, looped: boolean): void => {
      if (ts.isIdentifier(n) && n.text === 'pointLocate') locations.push(sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1);
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'faceLocator') taken.push({ fn, looped });
      const inFn = ts.isFunctionDeclaration(n) && n.name !== undefined ? n.name.text : fn;
      const inLoop = looped || ts.isIterationStatement(n, false) || ts.isArrowFunction(n) || ts.isFunctionExpression(n);
      ts.forEachChild(n, (c) => visit(c, inFn, inLoop));
    };
    visit(sf, '', false);
    expect(locations).toEqual([]);
    expect(taken).toEqual([{ fn: 'capacityCheck', looped: false }]);
  });
});
