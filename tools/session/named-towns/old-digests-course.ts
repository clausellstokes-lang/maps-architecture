// Are the recorded digests of course.test.ts those of the towns with the old split of the walled land (two walls, 1.6)?
import { flatFixture, s3Slice, type S3Slice, type Site } from '@@/packages/layout/src/index.ts';
import { digestOf, EVEN, onGround, smallSite } from '@@/packages/layout/test/siting/support.ts';
const old = { rings: { walls: 2, growth: 1.6 } } as const;
const cone = (seed: number, grade: number, opts = {}): Site => onGround(smallSite(seed, { tables: EVEN, ...opts }), (x, y) => 500_000 - grade * Math.hypot(x, y));
for (const [g, s, d] of [[0.3, 2, 'b97d73e814379b79'], [0.3, 7, 'c26681de23437517'], [0.6, 6, 'dad8020af1ef4b3f']] as const) {
  console.log(g, s, 'recorded', d, 'old split', digestOf(s3Slice(cone(s, g, old))), 'now', digestOf(s3Slice(cone(s, g))));
}
const beside = (s: S3Slice, u: number): boolean => [0, 1, 2, 3, 4, 5].some((d) => s.lattice.adjacency[6 * u + d] !== -1 && s.levelSet.selected[s.lattice.adjacency[6 * u + d]] !== s.levelSet.selected[u]);
const leaves = (s: S3Slice, r: any): number => r.nodes.findIndex((v: number) => s.levelSet.selected[v] === 0) - 1;
for (const o of [old, {}]) for (const seed of [2, 6, 13, 32, 33]) {
  const s = s3Slice(flatFixture(seed, o));
  const far = (nodes: readonly number[], at: number): number => [...nodes.slice(0, Math.max(0, at - 4)), ...nodes.slice(at + 6)].filter((v) => beside(s, v)).length;
  console.log(seed, s.site.land.stagesHa.join('/'), s.solvedRoutes.map((r) => far(r.nodes, leaves(s, r))).join(), '|', s.gates.map((g, i) => far(s.routes[i].nodes, g.routeIndex)).join());
}
