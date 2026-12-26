// §4.2 S3 (7)'s deck rule on the registered river blueprints (M0-c-01 hardening round S2; refusal census R-28, the
// slice's share; C-0397): a gate route that first reaches T = t₁ on a deck edge put its gate on the crossing, in the
// river, and the trace refused the stage (`trace: gate gate:n is not on the committed trace at its point (§4.2 S3 (9))`,
// E_INVARIANT), or found a main gate standing in the water between a crossing's banks (`water: the crossing … has no
// clear chord between its two bank pins (a main gate stands in the water between its banks)`, R-29's class at these
// seeds). The slice now re-solves such a route off the decks straddling the boundary, so every gate stands on ground
// and S3 commits. Each of the first seven refused at S3 before the rule. With the edge rounded, the picks dealt anew
// (C-0602) and the roads on their own radii (C-0603) no gate of theirs falls on a deck any more, so the last town was looked for: of the
// 900 ha river frame's seeds from 1 on it is the first the rule still acts on, 53 looked at. The rule needs a river the walls cross, for
// no land gate's road goes over one that bounds the town (C-0800): this one lies too near the plaza for a wall between, so they cross it.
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
import { landGates, s3Own } from './own-slice.js';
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

/**
 * Per town, the ordinals of the gates that (5)'s own routes put in the water, of the gates F-WALL dropped and of the roads re-routed
 * outside, whether a river bounds it, and the digest of S3's own slice: recorded on the towns with the walls their key draws (Q293;
 * ledger row L-1202) and the rivers that bound them (C-0800). Without the two each of the first seven has the digest of round S11.
 */
const CASES: readonly { name: string; bp: BaseBlueprint; seed: number; wet?: readonly number[]; dropped?: readonly number[]; rerouted?: readonly number[]; bounded: boolean; digest: string }[] = [
  { name: 'the small river frame at seed 1409296145 (M0-x-06 cell/bridge×frame, Q52 C)', bp: SMALL_RIVER, seed: 1409296145, dropped: [1], bounded: true, digest: '14cf5e07fe65d385' },
  { name: 'the small river frame at seed 27 (M0-c-03 N-c1c-3)', bp: SMALL_RIVER, seed: 27, bounded: true, digest: '6bf7a84bb68b0d9b' },
  { name: 'the 900 ha river frame at seed 12 (M0-c-02 N-33, gate:2)', bp: RIVER_900, seed: 12, bounded: true, digest: '511b6f4a87c16de9' },
  { name: 'the small river frame at seed 396602230 (M0-x-06 cell/bridge×frame, Q52 D: a main gate in the water)', bp: SMALL_RIVER, seed: 396602230, bounded: false, digest: 'f0025e8a4314ef32' },
  { name: 'the small river frame at seed 765046355 (Q52 D)', bp: SMALL_RIVER, seed: 765046355, bounded: true, digest: '71e3288b37345e3c' },
  { name: 'the small river frame at seed 914597522 (Q52 D)', bp: SMALL_RIVER, seed: 914597522, rerouted: [1], bounded: true, digest: 'd0dd27695c179c7b' },
  { name: 'the small river frame at seed 3484178840 (Q52 D)', bp: SMALL_RIVER, seed: 3484178840, bounded: true, digest: '27405abef1fa9be8' },
  { name: 'the 900 ha river frame at seed 53: gate 1 stands in the river as (5) solves its route', bp: RIVER_900, seed: 53, wet: [1], bounded: false, digest: 'fda9d734da2f01bd' },
];

describe("§4.2 S3 (7)'s deck rule: no gate on a deck edge, and S3 commits on the river seeds the trace refused (R-28, R-29; C-0397)", () => {
  for (const { name, bp, seed, wet = [], dropped = [], rerouted = [], bounded, digest } of CASES) {
    it(name, { timeout: 600_000 }, () => {
      const { bugs, slice: laid } = derived(bp, seed);
      expect(bugs).toEqual([]);
      expect(laid).toBeDefined();
      if (laid === undefined) return;
      // S3's own slice, its gates where the roads leave the edge; the run's names them where the wall's course has them (C-0650).
      const slice = s3Own(laid);
      const L = unlaid(slice);
      expect(L.costs.water.faces.length).toBeGreaterThan(0);
      expect(slice.report.gateRungs.filter((g) => g.rung === 'drop').map((g) => g.ordinal)).toEqual(dropped);
      expect(slice.report.unserved).toEqual([]);
      for (const { gates } of [slice, laid]) {
        expect(gates.length).toBe(slice.n - dropped.length);
        for (const g of gates) {
          const [u, v] = g.edge;
          expect(meetsWater(L, L.points[u], L.points[v])).toBe(false);
          for (const f of L.costs.water.faces) expect(insideRing(f, g.at, true)).toBe(false);
        }
      }
      // Does the rule act here? (5)'s own routes to the land gates, solved again on their own lattice (C-0800), against the slice's.
      expect(slice.bank !== null).toBe(bounded);
      const { lattice, picks } = landGates(slice);
      const mine = new Set(picks.map((p) => p.ordinal));
      const solved = gateRoutes(plazaTree(lattice), picks, { nodeLimit: slice.report.routeNodesLimit }).routes;
      const first = gatesOnBoundary(solved, slice.threshold.t, slice.levelSet);
      expect(first.filter((g) => g !== null && inWater(L, g.at)).map((g) => g?.ordinal)).toEqual(wet);
      const gates = slice.gates.filter((g) => mine.has(g.ordinal));
      expect(gates.map((g) => g.ordinal)).toEqual(solved.map((r) => r.ordinal));
      expect(gates.filter((g, i) => g.edge.join() !== first[i]?.edge.join()).map((g) => g.ordinal)).toEqual(wet);
      // T is the field of the routes as (5) solved them, the re-solved one among them as it was (C-0397, C-0603); one that came back
      // into the stage as it was up to its gate and from there on outside (C-0201 (6)).
      expect(slice.report.gateRungs.filter((g) => g.rung === 'reroute').map((g) => g.ordinal)).toEqual(rerouted);
      slice.solvedRoutes.filter((r) => mine.has(r.ordinal)).forEach((r, i) => {
        if (!rerouted.includes(r.ordinal)) return expect(r.nodes).toEqual(solved[i].nodes);
        const out = (first[i] as Gate).routeIndex + 1;
        expect(r.nodes.slice(0, out + 1)).toEqual(solved[i].nodes.slice(0, out + 1));
        expect(solved[i].nodes.slice(out).some((v) => slice.levelSet.selected[v] === 1)).toBe(true);
        expect(r.nodes.slice(out).some((v) => slice.levelSet.selected[v] === 1)).toBe(false);
      });
      expect(Buffer.from(slice.field.T.buffer).equals(Buffer.from(fieldT(L, slice.solvedRoutes, stageA(slice.site)).T.buffer))).toBe(true);
      expect(digestOf(slice)).toBe(digest);
    });
  }
});

describe("F-WALL's re-draw of a route the deck rule re-solved: the re-draw replaces the route T reads (C-0397 (1); C-0201 (6))", () => {
  it('smallSite(6), river at x 80–120 m, decks at y 0 and 280 m, four picks given: one deck re-solve of gate 3, one re-draw, T the field of the standing routes, no second re-draw', () => {
    // Round S2's closing check (checks/M0-c-01-s2.md, mutant M8): with the re-draw keeping the deck rule's stored "route
    // as (5) solved it", T and the boundary went on reading the dropped pick's route, a second re-draw followed and T
    // was no longer the field of the gates' own routes. Drawn picks reach that branch once in some thousands
    // of small river sites, so these are given: two of the site's own, the last, whose route the
    // deck rule re-solves, and one before it on the ground where the re-solved route leaves the stage (C-0603). The town's one wall
    // crosses the river (C-0800), at the second deck.
    const x0 = 8_000;
    const w = 4_000;
    const band = [P(x0, -100_000), P(x0 + w, -100_000), P(x0 + w, 100_000), P(x0, 100_000)];
    const water = { faces: [band], decks: [0, 28_000].map((y, i) => ({ id: `bridge:${String(i)}`, a: P(x0, y), b: P(x0 + w, y) })) };
    const site = smallSite(6, { water, tables: EVEN, rings: { walls: 1 } });
    const own = s3Slice(site, { requestedN: 3 });
    const L = unlaid(own);
    const [DECK, FAR] = [4847, 2596];
    expect(own.picks.slice(0, 2).map((p) => p.node)).toEqual([4110, 3251]);
    const firstPicks: GatePick[] = [[4110], [3251], [4448], [DECK, FAR]].map((ranked, ordinal) => ({ ordinal, node: ranked[0], at: L.points[ranked[0]], ranked, forced: false }));
    const s = s3Slice(site, { requestedN: 4, picks: firstPicks });
    expect(s.report.river?.rivers).toEqual([{ widthM: 40, role: 'crossed' }]);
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
    expect(s.picks.map((p) => p.node)).toEqual([4110, 3251, 4448, FAR]);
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
