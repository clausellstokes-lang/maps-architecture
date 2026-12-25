// §4.2 S3 (7)'s deck rule on the registered river blueprints (M0-c-01 hardening round S2; refusal census R-28, the
// slice's share; C-0397): a gate route that first reaches T = t₁ on a deck edge put its gate on the crossing, in the
// river, and the trace refused the stage (`trace: gate gate:n is not on the committed trace at its point (§4.2 S3 (9))`,
// E_INVARIANT), or found a main gate standing in the water between a crossing's banks (`water: the crossing … has no
// clear chord between its two bank pins (a main gate stands in the water between its banks)`, R-29's class at these
// seeds). The slice now re-solves such a route off the decks straddling the boundary, so every gate stands on ground
// and S3 commits. Each of the first seven refused at S3 before the rule. With the edge rounded, the picks dealt anew
// (C-0602) and the roads on their own radii (C-0603) no gate of theirs falls on a deck any more, so the last town was looked for: of the river's seeds 1 – 120 at
// CITY it is the one the rule still acts on.
import { describe, expect, it } from 'vitest';
import {
  fieldT,
  gateRoutes,
  gatesOnBoundary,
  insideRing,
  levelSet,
  plazaTree,
  RIVER_BLUEPRINT,
  s3Slice,
  stageA,
  stageThreshold,
  type BaseBlueprint,
  type Gate,
  type GatePick,
} from '../../src/index.js';
import { inWater, meetsWater } from '../../src/siting/lattice.js';
import { resolveOffDecks } from '../../src/siting/routes.js';
import { derived, digestOf, EVEN, P, smallSite, unlaid } from './support.js';

/** M0-x-06's small river frame (CITY, 30 ha frame, 6 ha walled, the river from the west, no mouth, the base terrain). */
const SMALL_RIVER: BaseBlueprint = {
  size: { rung: 'CITY', aspect: 1, areaHa: 30 },
  site: { relief: 'plain', river: { inflowBearingCdeg: 27_000, mouth: 'none' } },
  terrain: 'base',
  walledHa: 6,
};

/** M0-x-04's river test frame (900 ha, 30 ha walled; C-0264 (10)). */
const RIVER_900: BaseBlueprint = { ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, areaHa: 900 }, walledHa: 30 };

/** Per town, the ordinals of the gates that (5)'s own routes put in the water, and the slice's digest (recorded by round S11). */
const CASES: readonly { name: string; bp: BaseBlueprint; seed: number; wet?: readonly number[]; digest: string }[] = [
  { name: 'the small river frame at seed 1409296145 (M0-x-06 cell/bridge×frame, Q52 C)', bp: SMALL_RIVER, seed: 1409296145, digest: 'e6fdc549170fc38f' },
  { name: 'the small river frame at seed 27 (M0-c-03 N-c1c-3)', bp: SMALL_RIVER, seed: 27, digest: '4b6a270a5622fa55' },
  { name: 'the 900 ha river frame at seed 12 (M0-c-02 N-33, gate:2)', bp: RIVER_900, seed: 12, digest: '1d4098342351ab16' },
  { name: 'the small river frame at seed 396602230 (M0-x-06 cell/bridge×frame, Q52 D: a main gate in the water)', bp: SMALL_RIVER, seed: 396602230, digest: '05cfb37dc0756b84' },
  { name: 'the small river frame at seed 765046355 (Q52 D)', bp: SMALL_RIVER, seed: 765046355, digest: '4a81a4f38879f181' },
  { name: 'the small river frame at seed 914597522 (Q52 D)', bp: SMALL_RIVER, seed: 914597522, digest: '8cdd1a155f234fc0' },
  { name: 'the small river frame at seed 3484178840 (Q52 D)', bp: SMALL_RIVER, seed: 3484178840, digest: '6a76a6c1420adb98' },
  { name: 'the 900 ha river frame at seed 290: gate 1 stands in the river as (5) solves its route', bp: RIVER_900, seed: 290, wet: [1], digest: 'ef755395ed9e0af8' },
];

describe("§4.2 S3 (7)'s deck rule: no gate on a deck edge, and S3 commits on the river seeds the trace refused (R-28, R-29; C-0397)", () => {
  for (const { name, bp, seed, wet = [], digest } of CASES) {
    it(name, { timeout: 600_000 }, () => {
      const { bugs, slice } = derived(bp, seed);
      expect(bugs).toEqual([]);
      expect(slice).toBeDefined();
      if (slice === undefined) return;
      const L = unlaid(slice);
      expect(L.costs.water.faces.length).toBeGreaterThan(0);
      expect(slice.gates.length).toBe(slice.n);
      for (const g of slice.gates) {
        const [u, v] = g.edge;
        expect(meetsWater(L, L.points[u], L.points[v])).toBe(false);
        for (const f of L.costs.water.faces) expect(insideRing(f, g.at, true)).toBe(false);
      }
      // Does the rule act here? (5)'s own routes, solved again, against the slice's.
      const solved = gateRoutes(plazaTree(L), slice.picks, { nodeLimit: slice.report.routeNodesLimit }).routes;
      expect(gatesOnBoundary(solved, slice.threshold.t, slice.levelSet).filter((g) => g !== null && inWater(L, g.at)).map((g) => g?.ordinal)).toEqual(wet);
      const edges = gatesOnBoundary(solved, slice.threshold.t, slice.levelSet).map((g) => g?.edge);
      expect(slice.gates.filter((g, i) => g.edge.join() !== edges[i]?.join()).map((g) => g.ordinal)).toEqual(wet);
      // T is the field of the routes as (5) solved them, the re-solved one among them as it was (C-0397, C-0603).
      expect(slice.solvedRoutes.map((r) => r.nodes)).toEqual(solved.map((r) => r.nodes));
      expect(Buffer.from(slice.field.T.buffer).equals(Buffer.from(fieldT(L, slice.solvedRoutes, stageA(slice.site)).T.buffer))).toBe(true);
      expect(digestOf(slice)).toBe(digest);
    });
  }
});

describe("F-WALL's re-draw of a route the deck rule re-solved: the re-draw replaces the route T reads (C-0397 (1); C-0201 (6))", () => {
  it('smallSite(3), river at x 200–240 m, deck at y 0, four picks given: one deck re-solve of gate 3, one re-draw, T the field of the standing routes, no second re-draw', () => {
    // Round S2's closing check (checks/M0-c-01-s2.md, mutant M8): with the re-draw keeping the deck rule's stored "route
    // as (5) solved it", T and the boundary went on reading the dropped pick's route, a second re-draw followed and T
    // was no longer the field of the gates' own routes. Drawn picks reach that branch once in some thousands
    // of small river sites, so these are given: the site's own three, the third's route the one the deck rule re-solves, and one
    // before it on the ground where the re-solved route leaves the stage (C-0603).
    const x0 = 20_000;
    const w = 4_000;
    const deckY = 0;
    const band = [P(x0, -100_000), P(x0 + w, -100_000), P(x0 + w, 100_000), P(x0, 100_000)];
    const water = { faces: [band], decks: [{ id: 'bridge:0', a: P(x0, deckY), b: P(x0 + w, deckY) }] };
    const site = smallSite(3, { water, tables: EVEN });
    const L = unlaid(s3Slice(site, { requestedN: 3 }));
    const [DECK, FAR] = [2918, 3724];
    const firstPicks: GatePick[] = [[4593], [3464], [2835], [DECK, FAR]].map((ranked, ordinal) => ({ ordinal, node: ranked[0], at: L.points[ranked[0]], ranked, forced: false }));
    const s = s3Slice(site, { requestedN: 4, picks: firstPicks });
    const limit = s.report.routeNodesLimit;
    const a1 = stageA(s.site);
    const areaCm2 = s.site.land.stagesHa[0] * 1e8;
    const tree = plazaTree(L);
    const apart = (a: Gate | null, b: Gate | null): number => (a === null || b === null ? NaN : Math.hypot(a.at.x - b.at.x, a.at.y - b.at.y));
    // The premise, step by step. (5)'s first routes give four gates, no two within
    // 100 m, and gate 3 standing in the river: the deck rule fires first.
    const first = gateRoutes(tree, firstPicks, { nodeLimit: limit }).routes;
    expect(first.map((r) => r.ordinal)).toEqual([0, 1, 2, 3]);
    const f1 = fieldT(L, first, a1);
    const t1 = stageThreshold(f1, areaCm2).t;
    const set1 = levelSet(f1, t1, { keepClear: [s.plaza.ring], round: { reachCm: 15_000, first: true } });
    const g1 = gatesOnBoundary(first, t1, set1);
    g1.forEach((g, i) => g1.slice(0, i).forEach((h) => expect(apart(g, h)).toBeGreaterThan(10_000)));
    const g3 = g1[3];
    expect(g3 !== null && inWater(L, g3.at)).toBe(true);
    // The deck rule re-solves gate 3's route off the straddling decks (T and the boundary keep (5)'s route), and the
    // re-solved route's gate stands within 100 m of gate 2: F-WALL's twins on a route the deck rule re-solved.
    const off = resolveOffDecks(L, firstPicks[3], set1.selected, limit);
    expect(off.routes.length).toBe(1);
    const g1b = gatesOnBoundary([...first.slice(0, 3), off.routes[0]], t1, set1);
    expect(apart(g1b[3], g1b[2])).toBeLessThanOrEqual(10_000);
    // One re-draw rung, of gate 3 against gate 2, and no second re-draw.
    expect(s.report.gateRungs).toEqual([{ rung: 'redraw', ordinal: 3, with: 2, attempt: 1, from: DECK, to: FAR }]);
    expect(s.picks.map((p) => p.node)).toEqual([4593, 3464, 2835, FAR]);
    // The re-draw replaces the route T reads: the standing routes are (5)'s routes of the standing picks, the re-drawn
    // route as (5) solves it, and T is their field byte for byte (not the dropped pick's stored route).
    const standing = gateRoutes(tree, s.picks, { nodeLimit: limit }).routes;
    expect(s.solvedRoutes).toEqual(standing);
    expect(Buffer.from(s.field.T.buffer).equals(Buffer.from(fieldT(L, standing, a1).T.buffer))).toBe(true);
    // Four gates, all on ground, none unserved.
    expect(s.report.unserved).toEqual([]);
    expect(s.gates.map((g) => g.ordinal)).toEqual([0, 1, 2, 3]);
    for (const g of s.gates) expect(inWater(L, g.at)).toBe(false);
  });
});
