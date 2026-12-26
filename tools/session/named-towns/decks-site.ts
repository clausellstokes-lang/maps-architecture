// decks.test.ts's made site anew: a river the first wall crosses (C-0800), a fourth pick whose gate stands in it, its re-solve beside another gate, one re-draw.
import { angularGap, bearingCdeg, fieldT, gateRoutes, gatesOnBoundary, levelSet, pickCandidates, plazaTree, s3Slice, stageA, stageThreshold } from '@@/packages/layout/src/index.ts';
import { inWater } from '@@/packages/layout/src/siting/lattice.ts';
import { resolveOffDecks } from '@@/packages/layout/src/siting/routes.ts';
import { EVEN, P, smallSite, unlaid } from '@@/packages/layout/test/siting/support.ts';
const W = 4_000;
let looked = 0; let crossed = 0;
const from = Number(process.argv[2]), to = Number(process.argv[3]);
for (let seed = from; seed <= to; seed += 1) for (const x0 of [4_000, 6_000, 8_000, 10_000, 12_000]) for (const Y of [20_000, 24_000, 26_000, 28_000]) {
  looked += 1;
  const band = [P(x0, -100_000), P(x0 + W, -100_000), P(x0 + W, 100_000), P(x0, 100_000)];
  const water = { faces: [band], decks: [0, Y].map((y, i) => ({ id: `bridge:${i}`, a: P(x0, y), b: P(x0 + W, y) })) };
  const site = smallSite(seed, { water, tables: EVEN, rings: { walls: 1 } });
  const own = s3Slice(site, { requestedN: 3 });
  if (own.bank !== null) continue;
  crossed += 1;
  if (own.report.gateRungs.length > 0 || own.gates.length !== 3) continue;
  const L = unlaid(own);
  const limit = own.report.routeNodesLimit; const tree = plazaTree(L); const a1 = stageA(site); const area = site.land.stagesHa[0] * 1e8;
  const pts = L.points;
  const three = own.picks.map((p) => p.node);
  const cands = pts.map((_, i) => i).filter((i) => L.water[i] === 0 && pts[i].x > x0 + W && pts[i].x < x0 + W + 4_000 && Math.abs(pts[i].y - Y) < 4_000);
  const mk = (nodes: number[][]) => nodes.map((ranked, ordinal) => ({ ordinal, node: ranked[0], at: pts[ranked[0]], ranked, forced: false }));
  const apart = (a: any, b: any) => (a === null || b === null ? NaN : Math.hypot(a.at.x - b.at.x, a.at.y - b.at.y));
  const premise = (nodes: number[]) => {
    const base = mk(nodes.map((n) => [n]));
    const first = gateRoutes(tree, base, { nodeLimit: limit }).routes;
    if (first.length !== 4) return null;
    const f1 = fieldT(L, first, a1); const t1 = stageThreshold(f1, area).t;
    const set1 = levelSet(f1, t1, { keepClear: [own.plaza.ring], round: { reachCm: 15_000, first: true } });
    const g1 = gatesOnBoundary(first, t1, set1);
    if (g1.some((g, i) => g1.slice(0, i).some((h) => !(apart(g, h) > 10_000)))) return null;
    if (g1[3] === null || !inWater(L, g1[3].at) || g1.slice(0, 3).some((g) => inWater(L, g!.at))) return null;
    const off = resolveOffDecks(L, base[3], set1.selected, limit);
    if (off.routes.length !== 1) return null;
    const g1b = gatesOnBoundary([...first.slice(0, 3), off.routes[0]], t1, set1);
    return { g1, g1b, d: g1b.slice(0, 3).map((g) => apart(g1b[3], g)) };
  };
  for (const DECK of cands) for (const keep of [[0, 1], [0, 2], [1, 2]]) {
    const p0 = premise([...three, DECK]);
    if (p0 === null || p0.g1b[3] === null) continue;
    const beside = new Set([p0.g1b[3].edge[0], ...[0, 1, 2, 3, 4, 5].map((d) => L.adjacency[6 * p0.g1b[3]!.edge[0] + d])]);
    for (const x of beside) {
      if (x === -1 || L.water[x] === 1 || three.includes(x)) continue;
      const nodes = [...keep.map((k) => three[k]), x, DECK];
      const p = premise(nodes);
      if (p === null || !(p.d[2] <= 10_000)) continue;
      const bs = p.g1.slice(0, 3).map((g) => bearingCdeg(g!.at.x, g!.at.y));
      const far = pickCandidates(own.pickSet).filter((c) => L.water[c] === 0).map((c) => ({ c, g: Math.min(...bs.map((b) => angularGap(b, bearingCdeg(pts[c].x, pts[c].y)))) })).sort((a, b) => b.g - a.g || a.c - b.c)[0].c;
      const s = s3Slice(site, { requestedN: 4, picks: mk([...nodes.slice(0, 3).map((n) => [n]), [DECK, far]]) });
      const standing = gateRoutes(tree, s.picks, { nodeLimit: limit }).routes;
      const same = JSON.stringify(s.solvedRoutes) === JSON.stringify(standing);
      console.log(s.report.gateRungs.length === 1 && s.gates.length === 4 && same ? 'HIT' : 'part', seed, 'x0', x0, 'Y', Y, 'picks', nodes.slice(0, 3).join(), 'DECK', DECK, 'FAR', far, 'twin', Math.round(p.d[2]), JSON.stringify(s.report.gateRungs), 'gates', s.gates.length, 'same', same, JSON.stringify(s.report.river?.rivers));
    }
  }
}
console.log('looked', looked, 'crossed', crossed);
