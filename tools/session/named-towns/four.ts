import { astar } from '@@/packages/kernel/src/index.ts';
import { flatFixture, gateRoutes, plazaTree, s3Slice, levelSet, selectNodes } from '@@/packages/layout/src/index.ts';
import { edgeCost } from '@@/packages/layout/src/siting/lattice.ts';
import { resolveOffDecks } from '@@/packages/layout/src/siting/routes.ts';
import { landShare, spannedWater } from '@@/packages/layout/src/siting/rounded.ts';
import { digestOf, EVEN, P, sliceOf, smallSite, solvedField, twelve, unlaid } from '@@/packages/layout/test/siting/support.ts';
console.log('-- middles of the first route of smallSite(k)');
for (let k = 1; k <= 12; k += 1) { const s = s3Slice(smallSite(k)); console.log(k, s.site.land.stagesHa[0], s.solvedRoutes[0].middles.length, 'off', resolveOffDecks(unlaid(s), s.picks[0], new Uint8Array(s.lattice.points.length)).routes[0].middles.length); }
console.log('-- middle nodes that stay');
const crossed = (L: any, sel: any, v: number) => [0, 1, 2, 3, 4, 5].some((d) => L.adjacency[6 * v + d] !== -1 && sel[L.adjacency[6 * v + d]] !== sel[v]);
const sites: [string, any][] = [...Array.from({ length: 16 }, (_, i) => [`small ${i + 1}`, smallSite(i + 1)]), ['flat 3', flatFixture(3)], ['flat 4 rings 3', flatFixture(4, { rings: { walls: 2, growth: 3 } })]] as any;
for (const [name, site] of sites) {
  const s = s3Slice(site); const before = unlaid(s); const [L, sel] = [s.lattice, s.levelSet.selected];
  const ways = new Map<number, Set<string>>();
  for (const { nodes } of s.routes) nodes.forEach((v, i) => ways.set(v, (ways.get(v) ?? new Set()).add([nodes[i - 1] ?? -1, nodes[i + 1] ?? -1].sort((a, b) => a - b).join())));
  const may = new Map<number, [number, number]>(); let shared = 0, edge = 0;
  for (const { nodes, middles } of s.routes) for (const v of middles) { const i = nodes.indexOf(v); if ((ways.get(v)?.size ?? 0) > 1) shared += 1; else if (crossed(L, sel, v) || [0, 1, 2, 3, 4, 5].some((d) => crossed(L, sel, L.adjacency[6 * v + d]))) edge += 1; else may.set(v, [nodes[i - 1], nodes[i + 1]]); }
  let moved = 0; const stay: string[] = [];
  for (const [v, ends] of may) {
    if (L.interior[v] !== 1 || [0, 1, 2, 3, 4, 5].some((d) => L.adjacency[6 * v + d] === -1)) { stay.push(`${v} at the rim`); continue; }
    const [a, b] = ends.map((u) => L.points[u]); const p = L.points[v];
    if (Math.hypot(p.x - (a.x + b.x) / 2, p.y - (a.y + b.y) / 2) < 0.8) { moved += 1; continue; }
    const at = P(Math.round((a.x + b.x) / 2), Math.round((a.y + b.y) / 2));
    const tri = [0, 1, 2, 3, 4, 5].map((d) => { const x = L.points[L.adjacency[6 * v + d]], y = L.points[L.adjacency[6 * v + ((d + 1) % 6)]]; return ((x.x - at.x) * (y.y - at.y) - (x.y - at.y) * (y.x - at.x)) / 2 / 1e4; });
    const shut = [0, 1, 2, 3, 4, 5].filter((d) => L.graph.weights[L.slot[6 * v + d]] < Infinity && edgeCost(L.costs, at, L.points[L.adjacency[6 * v + d]], 0, 0, L.spacingCm) === Infinity);
    stay.push(`${v}@${before.points[v].x},${before.points[v].y} least triangle ${Math.min(...tri).toFixed(0)} m2, edges that would meet the plaza ${shut.length}`);
  }
  console.log(name, 'may', may.size, 'moved', moved, 'shared', shared, 'edge', edge, 'stay', stay.join('; '));
}
console.log('-- moved gates'); console.log(sliceOf(1).gates.length);
console.log('-- work cut: flat seeds, first search and spur');
for (const seed of [1, 2, 3, 4, 5]) { const s = sliceOf(seed); const L = unlaid(s); const tree = plazaTree(L); const { frame, points, rimInsetCm, rim } = L; const perCm = Math.min(L.minCostPerCm, L.long?.minCostPerCm ?? Infinity); const graph = twelve(L); const targets = points.map((_, i) => i).filter((i) => rim[i] === 1);
  const res = s.picks.map((p) => { let n = 0; const o = astar(graph, p.node, targets, (v) => { n += 1; const q = points[v]; return perCm * Math.max(0, Math.min(q.x - frame.minX, frame.maxX - q.x, q.y - frame.minY, frame.maxY - q.y) - rimInsetCm); }); const r = gateRoutes(tree, [p]).routes[0]; const inn = new Set(r.nodes.slice(0, r.pickAt)); return { n, spur: o.ok && o.value.nodes.slice(1).some((v) => inn.has(v)) }; });
  const most = Math.max(...res.map((r) => r.n));
  console.log(seed, res.map((r) => `${r.n}${r.spur ? ' SPUR' : ''}`).join(', '), 'most+1 unserved', gateRoutes(tree, s.picks, { nodeLimit: most + 1 }).unserved.map((u) => u.ordinal).join(), 'most', gateRoutes(tree, s.picks, { nodeLimit: most }).unserved.length);
}
console.log('-- land digests', digestOf(s3Slice(smallSite(3, { tables: EVEN }))), digestOf(s3Slice(flatFixture(2, { tables: EVEN }))));
