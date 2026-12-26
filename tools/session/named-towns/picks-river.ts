// picks.test.ts: made river sites whose first wall crosses the river (C-0800): one gate on a deck edge, dry ('dry') or in the water at the far bridgehead ('head').
import { gateRoutes, gatesOnBoundary, plazaTree, s3Slice } from '@@/packages/layout/src/index.ts';
import { inWater, meetsWater } from '@@/packages/layout/src/siting/lattice.ts';
import { EVEN, P, smallSite, unlaid } from '@@/packages/layout/test/siting/support.ts';
const [from, to] = [+process.argv[2], +process.argv[3]];
const W = 4_000;
let looked = 0, crossed = 0, none = 0;
for (let seed = from; seed <= to; seed += 1) for (const x0 of [6_000, 8_000, 10_000, 12_000]) for (const decks of [16, 20, 22, 24, 26, 28, 30, 32].flatMap((k) => [[0, k * 1000], [0, -k * 1000], [k * 1000]])) {
  looked += 1;
  const band = [P(x0, -100_000), P(x0 + W, -100_000), P(x0 + W, 100_000), P(x0, 100_000)];
  const water = { faces: [band], decks: decks.map((y, i) => ({ id: `bridge:${i}`, a: P(x0, y), b: P(x0 + W, y) })) };
  const s = s3Slice(smallSite(seed, { water, tables: EVEN, rings: { walls: 1 } }), { requestedN: 3 });
  if (s.bank !== null) continue;
  crossed += 1;
  if (s.report.gateRungs.length > 0 || s.report.unserved.length > 0 || s.gates.length !== 3) continue;
  const L = unlaid(s);
  const solved = gateRoutes(plazaTree(L), s.picks, { nodeLimit: s.report.routeNodesLimit }).routes;
  const g5 = gatesOnBoundary(solved, s.threshold.t, s.levelSet);
  const wet = g5.filter((g) => g !== null && meetsWater(L, L.points[g.edge[0]], L.points[g.edge[1]]));
  if (wet.length === 0) { none += 1; continue; }
  let sel = 0; for (let i = 0; i < L.points.length; i += 1) if (L.water[i] === 1 && s.pickSet.selected[i] === 1) sel += 1;
  console.log(seed, 'x0', x0, 'decks', decks.join(), wet.map((g) => `${g!.ordinal}:${inWater(L, g!.at) ? 'wet' : 'dry'}:${L.water[g!.edge[0]]}${L.water[g!.edge[1]]}@${g!.at.x},${g!.at.y}`).join(' '), 'same', JSON.stringify(s.solvedRoutes) === JSON.stringify(solved), 'moved', s.gates.filter((g, i) => g.edge.join() !== g5[i]?.edge.join()).length, 'wetsel', sel, 'cross', s.pickSet.contourEdges.some(([u]) => L.water[u] === 1), 'role', s.report.river?.rivers.map((r) => r.role).join());
}
console.log('looked', looked, 'crossed', crossed, 'no gate at a deck', none);
