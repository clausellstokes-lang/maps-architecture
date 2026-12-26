import * as P from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/polygons.ts';
import { area2 } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/index.ts';
const R = { x: 80000, y: 80000 }; const p = (a: number[][]) => a.map(([x, y]) => ({ x, y })) as any;
const cov = [p([[-40000, -2000], [40000, -2000], [40000, 0], [-40000, 0]]), p([[-40000, 4000], [40000, 4000], [40000, 6000], [-40000, 6000]])];
for (const deg of [20, 25, 29, 31, 40]) { const dx = Math.round(4000 / Math.tan((deg * Math.PI) / 180)); const w = Math.round(1000 / Math.sin((deg * Math.PI) / 180)); const r = p([[0, 0], [w, 0], [w + dx, 4000], [dx, 4000]]);
  const m = P.mendStep([r], R, cov); const pr = P.provedRings([r], R, cov); console.log(deg, 'area', area2(r) / 20000, 'mended', m.rings.map((q) => area2(q) / 20000), m.how, m.left, 'proved without the mend:', typeof pr === 'string' ? pr : 'yes'); }
