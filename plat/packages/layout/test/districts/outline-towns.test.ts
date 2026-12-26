// The outline S6 is handed on whole towns (M0-c-04 S20, LINE 3; Q364; §2.2 rule 7, §4.5): no open land inside the last wall of a town with land
// outside it, the wall one edge over the water at each of its gates there, and every dry point of the stage in it that the stage's
// edge holds. The four towns stood red one way or the other before the round. Made lines: ../pipeline/base/outline.test.ts.
import { describe, expect, it } from 'vitest';
import { faceRings, idOf, isFaceLive, type LatticePoint, type Plat } from '@plat/kernel';
import { RIVER_BLUEPRINT, type BaseBlueprint } from '../../src/index.js';
import { RELIEF_60 } from '../growth/s5ab/sitefix.js';
import { insideRing, ringDist, roleEdges, verticesWith } from '../growth/s5ab/support.js';
import { lastWall, throughS6, type Town } from '../growth/s5ab/towns.js';

const HA2 = 200_000_000;

/** A point inside a face: the middle of the widest stretch a level line cuts from it, asked half way between its vertices' heights. */
function pointIn(rings: readonly (readonly LatticePoint[])[]): { x: number; y: number } | null {
  const ys = [...new Set(rings.flatMap((r) => r.map((p) => p.y)))].sort((a, b) => a - b);
  let best: { x: number; y: number } | null = null;
  let wide = 0;
  for (let i = 1; i < ys.length; i += 1) {
    const y = (ys[i - 1] + ys[i]) / 2;
    const xs = rings.flatMap((r) => r.flatMap((a, j) => {
      const b = r[(j + 1) % r.length];
      return a.y < y === b.y < y ? [] : [a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x)];
    })).sort((a, b) => a - b);
    for (let j = 1; j < xs.length; j += 2) if (xs[j] - xs[j - 1] > wide) [wide, best] = [xs[j] - xs[j - 1], { x: (xs[j] + xs[j - 1]) / 2, y }];
  }
  return best;
}

/** The land inside a ring that no district holds (ha): strips, reservations and water apart. */
function openInside(t: Town, ring: readonly LatticePoint[], p: Plat): number {
  const districts = new Set(t.s6.districts.map((d) => d.id));
  let ha = 0;
  for (let f = 0; f < p.slots.face[1].top; f += 1) {
    if (!isFaceLive(p, 1, f)) continue;
    const h = p.faces[1].owner[f];
    const id = h < 0 ? '' : idOf(p, h);
    if (districts.has(id) || /^(wall_strip|plaza|water):/.test(id)) continue;
    const rings = faceRings(p, 1, f);
    const at = pointIn(rings);
    if (at === null || !insideRing(ring, at)) continue;
    for (const r of rings) for (let i = 0; i < r.length; i += 1) ha += (r[i].x * r[(i + 1) % r.length].y - r[(i + 1) % r.length].x * r[i].y) / HA2;
  }
  return ha;
}

describe('S6 on towns with land outside the last wall', () => {
  const TOWNS: readonly [string, BaseBlueprint, number, number][] = [
    ['river', RIVER_BLUEPRINT, 11, 2],
    ['river', RIVER_BLUEPRINT, 20, 2],
    ['river', RIVER_BLUEPRINT, 31, 0],
    ['relief-60', RELIEF_60, 13, 2],
  ];
  for (const [name, bp, seed, gates] of TOWNS) {
    it(`${name} CITY ${String(seed)}: under 0.05 ha of open land inside the wall; the wall over the water ${gates === 0 ? 'nowhere' : 'one edge at each gate'}; the stage's ground all in the outline`, { timeout: 300_000 }, () => {
      const t = throughS6({ ...bp, rings: 'drawn' }, seed);
      expect(t.refused).toEqual([]);
      const { state, plat } = t;
      const wall = lastWall(state);
      expect(openInside(t, wall, plat)).toBeLessThan(0.05);
      const over = state.stages.filter((s) => s.wall !== null).at(-1)?.gates.filter((g) => g.kind === 'water') ?? [];
      expect(over).toHaveLength(gates);
      const edges = roleEdges(plat, 'wall_gate');
      const keys = (q: readonly LatticePoint[]): string[] => q.map((p) => `${String(p.x)},${String(p.y)}`).sort();
      for (const g of over) {
        const mine = edges.get(g.id) ?? [];
        expect(mine, g.id).toHaveLength(1);
        expect(keys(mine[0])).toEqual(keys(verticesWith(plat, 'gate_end', g.id)));
      }
      // S5's record keeps the edge, which leaves some of the wall's land out; the outline holds what the edge holds of the stage's ground.
      const set = state.stages[state.stages.length - 1].boundary?.set;
      if (set === undefined) throw new Error('outline-towns.test: no last stage');
      expect(wall.some((p) => !insideRing(set.outline, p) && ringDist(p, set.outline) > 10)).toBe(true);
      const { points, water } = state.slice.lattice;
      const lost = points.filter((p, i) => set.selected[i] === 1 && water[i] === 0 && insideRing(set.outline, p) && !insideRing(t.s6.perimeter, p) && ringDist(p, t.s6.perimeter) > 5);
      expect(lost).toEqual([]);
    });
  }
});
