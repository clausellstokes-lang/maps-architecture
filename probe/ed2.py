p='/home/user/maps-architecture/plat/packages/layout/test/siting/decks.test.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("""(C-0602) and the roads on their own radii (C-0603) no gate of theirs falls on a deck any more, so the last town was looked for: of the river's seeds 1 – 120 at
// CITY it is the one the rule still acts on.
""","""(C-0602) and the roads on their own radii (C-0603) no gate of theirs falls on a deck any more, so the last town was looked for: of the
// 900 ha river frame's seeds from 1 on it is the first the rule still acts on, 53 looked at. The rule needs a river the walls cross: one that
// bounds the town has no land gate's road over it (C-0800), and stands beside this one too near its plaza for a wall between.
""")
r("""/** Per town, the ordinals of the gates that (5)'s own routes put in the water, and the slice's digest (recorded by round S11). */
const CASES: readonly { name: string; bp: BaseBlueprint; seed: number; wet?: readonly number[]; digest: string }[] = [""",
"""/**
 * Per town, the ordinals of the gates that (5)'s own routes put in the water, of the gates F-WALL dropped and of the roads re-routed
 * outside, whether a river bounds it, and the digest of S3's own slice: recorded on the towns with the walls their key draws (Q293;
 * ledger row L-1202) and the rivers that bound them (C-0800). Without the two each of the first seven has the digest of round S11.
 */
const CASES: readonly { name: string; bp: BaseBlueprint; seed: number; wet?: readonly number[]; dropped?: readonly number[]; rerouted?: readonly number[]; bounded: boolean; digest: string }[] = [""")
def case(old,new): r(old,new)
r("seed: 1409296145, digest: 'e6fdc549170fc38f'","seed: 1409296145, dropped: [1], bounded: true, digest: '14cf5e07fe65d385'")
r("seed: 27, digest: '4b6a270a5622fa55'","seed: 27, bounded: true, digest: '6bf7a84bb68b0d9b'")
r("seed: 12, digest: '1d4098342351ab16'","seed: 12, bounded: true, digest: '511b6f4a87c16de9'")
r("seed: 396602230, digest: '05cfb37dc0756b84'","seed: 396602230, bounded: false, digest: 'f0025e8a4314ef32'")
r("seed: 765046355, digest: '4a81a4f38879f181'","seed: 765046355, bounded: true, digest: '71e3288b37345e3c'")
r("seed: 914597522, digest: '8cdd1a155f234fc0'","seed: 914597522, rerouted: [1], bounded: true, digest: 'd0dd27695c179c7b'")
r("seed: 3484178840, digest: '6a76a6c1420adb98'","seed: 3484178840, bounded: true, digest: '27405abef1fa9be8'")
r("{ name: 'the 900 ha river frame at seed 290: gate 1 stands in the river as (5) solves its route', bp: RIVER_900, seed: 290, wet: [1], digest: 'ef755395ed9e0af8' }",
  "{ name: 'the 900 ha river frame at seed 53: gate 1 stands in the river as (5) solves its route', bp: RIVER_900, seed: 53, wet: [1], bounded: false, digest: 'fda9d734da2f01bd' }")
a=s.index("  for (const { name, bp, seed, wet = [], digest } of CASES) {"); b=s.index("describe(\"F-WALL's re-draw of a route")
s=s[:a]+"""  for (const { name, bp, seed, wet = [], dropped = [], rerouted = [], bounded, digest } of CASES) {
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

"""+s[b:]
r("import { derived, digestOf, EVEN, P, smallSite, unlaid } from './support.js';","import { landGates, s3Own } from './own-slice.js';\nimport { derived, digestOf, EVEN, P, smallSite, unlaid } from './support.js';")
open(p,'w').write(s)
