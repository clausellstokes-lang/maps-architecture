import { runRivers } from '/home/user/maps-architecture/plat/packages/site/src/hydro/index.ts';
import { waterPolygons, area2 } from '/home/user/maps-architecture/plat/packages/site/src/water/index.ts';
import * as P from '/home/user/maps-architecture/plat/packages/site/src/water/polygons.ts';
import { terrainFrom } from '/home/user/maps-architecture/plat/packages/site/test/hydro/support.ts';
import * as F from '/home/user/maps-architecture/plat/packages/site/test/hydro/fixtures.ts';
import { buffer, booleans } from '@plat/kernel';
import { siteContext } from '/home/user/maps-scratch/waves/e03s6/census/support-after.ts';
import { readFileSync } from 'node:fs';
const REACH = { x: 80_000, y: 80_000 }; const FR = [[{ x: -80000, y: -80000 }, { x: 80000, y: -80000 }, { x: 80000, y: 80000 }, { x: -80000, y: 80000 }]] as any;
const H: any = { ...F, dome: (x: number, y: number) => 50 - 0.03 * (Math.hypot(x, y) / 100), bowlR: (x: number, y: number) => 30 + 0.05 * (Math.hypot(x, y) / 100) };
const ar = (rs: any[]) => rs.reduce((s, r) => s + area2(r), 0) / 20000;
for (const l of readFileSync(process.argv[2], 'utf8').trim().split('\n')) {
  const [id, bid] = l.split('\t'); const [h, c, bS, tn, mouth, sS] = id.split(' '); const b = Number(bS);
  const at = (d: number) => ({ inflowBearingCdeg: ((b + d + 360) % 360) * 100 });
  const terrain = terrainFrom(F.SMALL, H[h]);
  const tr = tn === 't1' ? [at(90)] : tn === 't2' ? [at(90), at(-90)] : [at(90), at(-90), at(180)];
  const w = runRivers({ size: F.SMALL, site: { river: { inflowBearingCdeg: b * 100, tributaries: tr, ...(mouth === 'none' ? {} : { mouth }) } } } as any, terrain, { bodies: [], bridges: [] }, siteContext(Number(sS)), c === 'coarse' ? { hydroCoarsen: true } : {}) as any;
  const bodies = w.value.water.bodies; const full = waterPolygons(bodies, REACH, { mouth: mouth as any }) as any;
  const R = full.value.reaches; const i = R.findIndex((r: any) => r.body.id === bid); if (i < 0) { console.log(id, bid, 'absent'); continue; }
  const cov = R.slice(0, i).flatMap((r: any) => r.parts.flatMap((q: any) => q.rings)); const body = R[i].body;
  const ch = P.chainOf(body, REACH, R.slice(0, i).map((r: any) => r.body))!; const s = P.simplifyChain(ch.pts, ch.half);
  const buf = buffer([s.pts], s.half, 'round', 'round') as any; const clip = booleans('intersection', buf.value, FR, 'nonzero') as any; const diff = booleans('difference', clip.value, cov, 'nonzero') as any;
  const m = P.mendStep(P.edgeRings(diff.value, REACH), REACH, cov); const kept = R[i].parts.flatMap((q: any) => q.rings);
  // the largest single ring's loss
  console.log([id, bid, ar(diff.value).toFixed(0), ar(m.rings).toFixed(0), ar(kept).toFixed(0), full.value.fallbacks.filter((f: any) => f.id === bid && f.why.startsWith('mended')).map((f: any) => f.why).join('|')].join('\t'));
}
