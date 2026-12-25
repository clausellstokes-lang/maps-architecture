import { load } from './lib.mts';
const [plat] = process.argv.slice(2);
const { L } = await load(plat);
const tilted = (seed: number, ex: number, ey: number) => { const site = L.flatFixture(seed); const t = site.terrain; for (let j = 0; j < t.rows; j++) for (let i = 0; i < t.cols; i++) t.heightCm[j * t.cols + i] = Math.round(ex * (t.originX + (i + 0.5) * t.cellCm) + ey * (t.originY + (j + 0.5) * t.cellCm)); return site; };
for (const [seed, ex, ey] of [[3, .08, .03], [8, .08, .03], [9, .08, .03], [11, .08, .03], [4, .12, .05], [12, .12, .05], [17, .12, .05], [11, .2, .05], [13, .2, .05], [5, .08, .03], [6, .08, .03]]) {
  const free = L.s3Slice(tilted(seed, ex, ey));
  const picks = free.picks.map((p: any) => ({ ...p, requestedBearingCdeg: free.routes.find((r: any) => r.ordinal === p.ordinal)?.bearingCdeg ?? 0 }));
  const un = L.s3Slice(tilted(seed, ex, ey), { picks });
  const first = L.gateRoutes(L.plazaTree(un.lattice), picks);
  const most = Math.max(...first.routes.map((r: any) => r.charged));
  const charge = un.report.gateRungs.map((r: any) => { const a = un.routes.find((q: any) => q.ordinal === r.ordinal).charged; const b = first.routes.find((q: any) => q.ordinal === r.ordinal).charged; return [r.rung, r.ordinal, r.from, r.to, a - b]; });
  console.log(seed, ex, ey, 'most', most, JSON.stringify(charge));
}
