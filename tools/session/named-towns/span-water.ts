import { levelSet, ringIsSimple, s3Slice } from '@@/packages/layout/src/index.ts';
import { EVEN, P, smallSite } from '@@/packages/layout/test/siting/support.ts';
const REACH = 15_000;
const halfChosen = (L: any, chosen: any, i: number): boolean => { let all = 0, mine = 0; L.points.forEach((p: any, j: number) => { const w = REACH ** 2 - (p.x - L.points[i].x) ** 2 - (p.y - L.points[i].y) ** 2; if (w <= 0 || L.interior[j] !== 1 || L.water[j] === 1) return; all += w; if (chosen[j] === 1) mine += w; }); return all > 0 && 2 * mine >= all; };
const between = (L: any, chosen: any, i: number): boolean => { const bank = (d: number) => { let v = i; do v = L.adjacency[6 * v + d]; while (v !== -1 && L.water[v] === 1); return v !== -1 && L.interior[v] === 1 && chosen[v] === 1 ? v : -1; }; return [0, 1, 2].some((d) => { const [p, q] = [bank(d), bank(d + 3)]; return p !== -1 && q !== -1 && Math.hypot(L.points[p].x - L.points[q].x, L.points[p].y - L.points[q].y) <= 2 * REACH; }); };
for (const x0 of [14_000, 10_000]) for (let seed = 1; seed <= 20; seed += 1) {
  const water = { faces: [[P(x0, -200_000), P(x0 + 20_000, -200_000), P(x0 + 20_000, 200_000), P(x0, 200_000)]], decks: [{ id: 'bridge:0', a: P(x0, 0), b: P(x0 + 20_000, 0) }] };
  const { field, lattice: L, threshold, report } = s3Slice(smallSite(seed, { frameAreaHa: 900, walledHa: 100, rings: { walls: 1 }, water, tables: EVEN }), { requestedN: 3 });
  const plain = levelSet(field, threshold.t);
  const wet = L.points.map((_: any, i: number) => i).filter((i: number) => L.water[i] === 1 && plain.selected[i] === 1);
  const sp = wet.filter((i: number) => between(L, plain.selected, i)); const want = sp.filter((i: number) => halfChosen(L, plain.selected, i));
  const set = levelSet(field, threshold.t, { spanReachCm: REACH });
  const banks = set.contour.filter((p) => p.x < x0 || p.x > x0 + 20_000).map((p) => p.x < x0); const cr = banks.filter((b, k) => b !== banks[(k + banks.length - 1) % banks.length]).length;
  let far = 0; L.points.forEach((p: any, i: number) => { if (set.selected[i] === 1 && L.water[i] === 0 && p.x > x0 + 20_000) far += 1; });
  console.log(x0, seed, 'wet', wet.length, 'spanned', sp.length, 'want', want.length, 'rings', set.rings, ringIsSimple(set.outline), 'cross', cr, 'far', far, report.river?.rivers.map((r) => r.role).join());
}
