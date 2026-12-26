import { gateRoutes, gatesOnBoundary, plazaTree, s3Slice } from '@@/packages/layout/src/index.ts';
import { resolveOffDecks } from '@@/packages/layout/src/siting/routes.ts';
import { meetsWater } from '@@/packages/layout/src/siting/lattice.ts';
import { EVEN, P, smallSite, unlaid } from '@@/packages/layout/test/siting/support.ts';
import { readFileSync } from 'node:fs';
// The arguments are the logs of picks-river.ts; its lines with a wet gate at a far bridgehead are read.
const lines = process.argv.slice(2).flatMap((f) => readFileSync(f, 'utf8').split('\n')).filter((l) => l.includes(':wet:10'));
for (const l of lines) { const m = /^(\d+) x0 (\d+) decks (\S+) /.exec(l)!; const [seed, x0, ys] = [+m[1], +m[2], m[3].split(',').map(Number)];
  const band = [P(x0, -100_000), P(x0 + 4_000, -100_000), P(x0 + 4_000, 100_000), P(x0, 100_000)];
  const s = s3Slice(smallSite(seed, { water: { faces: [band], decks: ys.map((y, i) => ({ id: `bridge:${i}`, a: P(x0, y), b: P(x0 + 4000, y) })) }, tables: EVEN, rings: { walls: 1 } }), { requestedN: 3 });
  const L = unlaid(s); const tree = plazaTree(L); const first = gateRoutes(tree, s.picks, { nodeLimit: s.report.routeNodesLimit });
  const g5 = gatesOnBoundary(first.routes, s.threshold.t, s.levelSet); const wet = g5.filter((g) => g && meetsWater(L, L.points[g.edge[0]], L.points[g.edge[1]]))!;
  const re = resolveOffDecks(L, s.picks.find((p) => p.ordinal === wet[0]!.ordinal)!, s.levelSet.selected, s.report.routeNodesLimit);
  const pre = first.routes.map((r) => (r.ordinal === wet[0]!.ordinal ? re.routes[0] : r));
  console.log(seed, x0, ys.join(), 'work', s.report.work['route.nodes'], 'tree+first+re', tree.settled + first.charged + re.charged, 'laid again', s.routes.filter((r, i) => r.charged !== pre[i].charged).map((r) => r.ordinal).join() || 'none', 'extra', s.report.work['route.nodes'] - tree.settled - first.charged - re.charged);
}
