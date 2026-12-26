// Stage 1's edge as the slice has it (§4.2 S3 (6), (7); C-0602; M0-c-01): a walled stage's is rounded with the reach of
// walls.json's `trace.edgeReachM`, so no gate road draws it out to a point; the gates stand where their routes cross it;
// the land inside is the threshold's; an unwalled stage's edge is T's own. The corners are measured here, by `sharpest`
// (support.ts): every 5 m along the ring, with arms of 25 m. Where a river bounds the town (C-0800) the edge turns off its quay onto the
// land, and there a corner may have up to 94 degrees, for no reach rounds the river's own line; everywhere else 60 stand. The slice a
// run hands on has its gates where the wall's course laid them (C-0650), so S3's own is read here, and the run's beside it.
import { parseTable, TABLE_IDS, tableView } from '@plat/tables';
import { describe, expect, it } from 'vitest';
import { gatesOnBoundary, insideRing, levelSet, RIVER_BLUEPRINT, ringIsSimple, s3Slice, s6Table, selectNodes, type S3Slice, type Site } from '../../src/index.js';
import { crossingPoint, keepsClear } from '../../src/siting/levelset.js';
import { quayCm } from '../../src/siting/bank.js';
import { distToSegment, type XY } from '../../src/siting/geom.js';
import { cornersOf, s3Own } from './own-slice.js';
import { EVEN, P, RELIEF_60, derived, sharpest, SEEDS, sliceOf, smallSite, solvedField, vertexIndex } from './support.js';

/** The most an outward corner turns by (degrees), and the most where the edge turns off the quay of a river that bounds the town. */
const CORNER = 60;
const QUAY_CORNER = 94;

/** The sharpest corner of the outline where it turns off a bounding river's quay, one arm within 10 m of the quay's line and the other 15 m or more beyond it, and the sharpest elsewhere. */
function sharpestBy(s: S3Slice): { quay: number; land: number } {
  const rings = s.bank?.rivers.map((r) => r.ring) ?? [];
  const off = (p: XY): number => Math.min(Infinity, ...rings.flatMap((r) => r.map((a, i) => distToSegment(p, a, r[(i + 1) % r.length]))));
  const quayAt = s.bank === null ? 0 : quayCm(s.site, 1, s.bank.between);
  const out = { quay: 0, land: 0 };
  for (const { before, after, turn } of cornersOf(s.levelSet.outline)) {
    const [near, far] = [off(before), off(after)].sort((a, b) => a - b);
    const where = near <= quayAt + 1_000 && far >= quayAt + 1_500 ? 'quay' : 'land';
    out[where] = Math.max(out[where], turn);
  }
  return out;
}

/** The outline is one simple ring with no outward corner over 60 degrees but where it turns off a quay, the plaza inside it and clear. */
function expectRound(s: S3Slice): void {
  const set = s.levelSet;
  expect(set.rings).toBe(1);
  expect(ringIsSimple(set.outline)).toBe(true);
  const { quay, land } = sharpestBy(s);
  expect(land).toBeLessThanOrEqual(CORNER);
  expect(quay).toBeLessThanOrEqual(QUAY_CORNER);
  expect(Math.max(quay, land)).toBe(sharpest(set.outline));
  expect(keepsClear(set.outline, [s.plaza.ring])).toBe(true);
  for (const q of s.plaza.ring) expect(insideRing(set.outline, q)).toBe(true);
}

/** The threshold's land, to the node; the gates on the line where their routes first leave it, vertices of contour and outline. */
function expectLandAndGates(s: S3Slice): void {
  const { levelSet: set, lattice } = s;
  let land = 0;
  for (let i = 0; i < set.selected.length; i += 1) if (lattice.water[i] === 0) land += set.selected[i];
  expect(land * lattice.cellAreaCm2).toBe(s.threshold.landCm2);
  expect(s.gates.length).toBe(s.n);
  for (const g of s.gates) {
    const r = s.routes.find((q) => q.ordinal === g.ordinal);
    expect(r?.nodes.findIndex((v) => set.selected[v] === 0)).toBe(g.routeIndex + 1);
    expect(r?.nodes.slice(g.routeIndex, g.routeIndex + 2)).toEqual(g.edge);
    expect(g.at).toEqual(crossingPoint(lattice.points, g.edge[0], g.edge[1], set.rounded));
    expect(set.contourEdges[vertexIndex(set.contour, g.at)]).toEqual(g.edge);
    expect(vertexIndex(set.outline, g.at)).toBeGreaterThanOrEqual(0);
  }
}

describe("a walled stage 1 stands on its rounded edge (C-0602)", () => {
  for (const seed of SEEDS) {
    it(`flat, seed ${String(seed)}: no outward corner over 60 degrees where T's own edge has them, the threshold's land, the gates on the line`, () => {
      const s = sliceOf(seed);
      expect(sharpest(levelSet(s.field, s.threshold.t).outline)).toBeGreaterThan(60);
      expectRound(s);
      expectLandAndGates(s);
    });
  }

  // Of the towns two have a corner over 60 degrees, where the edge turns off the quay: river 23 one of 71, relief-60 seed 12 one of 94.
  const turned = ['a river 23', 'rolling ground with a river 12'];
  for (const [name, bp, seeds] of [
    ['a river', RIVER_BLUEPRINT, [1, 9, 23]],
    ['rolling ground with a river', RELIEF_60, [1, 2, 12]],
  ] as const) {
    for (const seed of seeds) {
      it(`${name}, seed ${String(seed)} at CITY: the same`, { timeout: 300_000 }, () => {
        const { bugs, slice } = derived(bp, seed);
        expect(bugs).toEqual([]);
        const laid = slice as S3Slice;
        const s = s3Own(laid);
        expect(s.site.water.faces.length).toBeGreaterThan(0);
        expectRound(s);
        expectLandAndGates(s);
        expect(sharpestBy(s).quay > CORNER).toBe(turned.includes(`${name} ${String(seed)}`));
        // The run's gates: S3's own, each slid along its road onto the wall's line, 120 m at the most; the edge is the same.
        expect(laid.levelSet.outline).toEqual(s.levelSet.outline);
        expect(laid.gates.map((g) => g.ordinal)).toEqual(s.gates.map((g) => g.ordinal));
        laid.gates.forEach((g, i) => {
          const { nodes } = laid.routes[i];
          expect(nodes.slice(g.routeIndex, g.routeIndex + 2)).toEqual(g.edge);
          expect(distToSegment(g.at, laid.lattice.points[g.edge[0]], laid.lattice.points[g.edge[1]])).toBeLessThanOrEqual(60);
          expect(Math.hypot(g.at.x - s.gates[i].at.x, g.at.y - s.gates[i].at.y)).toBeLessThanOrEqual(12_000);
        });
        expect(laid.gates.some((g, i) => g.at.x !== s.gates[i].at.x || g.at.y !== s.gates[i].at.y)).toBe(true);
      });
    }
  }

  it('the reach is the table\'s: 150 m as shipped, and another where a view gives another', () => {
    const shipped = tableView(TABLE_IDS, [s6Table()]);
    const walls = shipped.table('walls');
    expect(walls.num('trace', 'edgeReachM')).toBe(150);
    const cell = (value: number, unit: string): unknown => ({ value, unit, provenance: 'own', calibratable: false });
    const reachOf = (reachM: number): Site => {
      const patched = parseTable('walls', { table: 'walls', version: 1, section: '§4.8', rows: { trace: { edgeReachM: cell(reachM, 'm') }, gateLaw: { intercept: cell(1, 'count'), coefficient: cell(0.47, 'ratio'), apartM: cell(100, 'm'), joinM: cell(60, 'm'), riverLimitM: { value: [15, 40], unit: 'm', provenance: 'own', calibratable: false } } } });
      return smallSite(3, { tables: { ...shipped, table: (id: string) => (id === 'walls' ? patched : shipped.table(id as never)) } as never });
    };
    const s = s3Slice(smallSite(3));
    const at = (reachCm: number) => levelSet(solvedField(s), s.threshold.t, { keepClear: [s.plaza.ring], round: { reachCm, first: true } }).selected;
    expect(s.levelSet.selected).toEqual(at(15_000));
    const wide = s3Slice(reachOf(60));
    expect(wide.levelSet.selected).toEqual(at(6_000));
    expect(wide.levelSet.selected).not.toEqual(s.levelSet.selected);
  });

  it("the pockets it counts are the rounding's own, on a town where the set before it has another number of them", () => {
    // The check of round S9's town (its F1), on level ground with no land on it: a lake 200 m square inside the town, whose first wall
    // holds 62.5 ha.
    const lake = [P(15_000, -10_000), P(35_000, -10_000), P(35_000, 10_000), P(15_000, 10_000)];
    const s = s3Slice(smallSite(5, { frameAreaHa: 900, walledHa: 100, rings: { walls: 2, growth: 1.6 }, water: { faces: [lake], decks: [] }, tables: EVEN }), { requestedN: 3 });
    expect(s.levelSet.filled).toBe(1);
    expect(selectNodes(solvedField(s), s.threshold.t, [s.plaza.ring]).filled).toBe(0);
  });

  it("an unwalled stage 1 is not rounded: its edge is T's own, the crossings the edges' midpoints", () => {
    const site = smallSite(3);
    const s = s3Slice({ ...site, land: { ...site.land, regimes: ['suburb', ...site.land.regimes.slice(1)] } });
    expect(site.tables.table('regimes').value('suburb', 'walled')).toBe(false);
    expect('rounded' in s.levelSet).toBe(false);
    const own = levelSet(s.field, s.threshold.t, { keepClear: [s.plaza.ring] });
    expect(s.levelSet.selected).toEqual(own.selected);
    expect(s.levelSet.contour).toEqual(own.contour);
    expect(s.gates).toEqual(gatesOnBoundary(s.routes, s.threshold.t, own));
  });

  it('the pick contour is not rounded: it is the terrain\'s own, with no road in it', () => {
    const s = sliceOf(1);
    expect('rounded' in s.pickSet).toBe(false);
    const { interior } = s.lattice;
    for (let i = 0; i < interior.length; i += 1) expect(s.pickSet.selected[i]).toBe(interior[i] === 1 && s.pickSet.field.T[i] <= s.pickSet.t ? 1 : 0);
  });
});
