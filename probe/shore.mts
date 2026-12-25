// the dry small sites' gates: where each stands on its edge
import { load } from './lib.mts';
const { L } = await load(process.argv[2]);
for (let seed = 1; seed <= 12; seed++) {
  const s = L.s3Slice(L.flatFixture(seed, { frameAreaHa: 400, walledHa: 30 }));
  console.log(seed, s.gates.map((g: any) => { const [u, v] = g.edge.map((i: number) => s.lattice.points[i]); const l = Math.hypot(v.x - u.x, v.y - u.y); return `${g.ordinal}:${(Math.hypot(g.at.x - u.x, g.at.y - u.y) / l).toFixed(2)}`; }).join(' '), 'passes', s.levelSet.smoothPasses);
}
