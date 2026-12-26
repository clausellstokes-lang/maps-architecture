import { runRivers } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/hydro/index.ts';
import { waterPolygons, insideRings } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/index.ts';
import { endedAtWater } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/polygons.ts';
import { onRing } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/geometry.ts';
import * as F from '/home/user/maps-scratch/s9-wt/plat/packages/site/test/hydro/fixtures.ts';
import { terrainFrom } from '/home/user/maps-scratch/s9-wt/plat/packages/site/test/hydro/support.ts';
import { siteContext } from '../support.ts';
import { readFileSync } from 'node:fs';
const R = { x: 80000, y: 80000 }; const pt = (x: number, y: number): any => ({ x, y });
const box = (x: number, y: number, w: number, h: number): any => [pt(x, y), pt(x + w, y), pt(x + w, y + h), pt(x, y + h)];
const wb = (id: string, c: any[], e: any = {}): any => ({ id, kind: 'tributary', course: c, widthProfile: Int32Array.from(c.map(() => 600)), ...e });
const two = [{ body: wb('water:river:0', []), parts: [{ rings: [box(-40000, -1000, 40000, 2000)], seeds: [] }] }, { body: wb('water:estuary:0', []), parts: [{ rings: [box(0, -1000, 40000, 2000)], seeds: [] }] }] as any;
for (const x0 of [-5001, -5050]) for (const xe of [5000]) { const t = wb('water:tributary:0', [pt(x0, 30000), pt(x0, 0), pt(xe, 0)]); console.log('mouth over the cut line x=0, start', x0, JSON.stringify(endedAtWater(t, [box(x0 - 300, 1000, 600, 29000)], two, R).course)); }
{ const t = wb('water:tributary:0', [pt(-5000, 30000), pt(-5000, 0), pt(0, 0)]); console.log('mouth ending on the cut line', JSON.stringify(endedAtWater(t, [box(-5300, 1000, 600, 29000)], two, R).course)); }
if (process.argv[2]) process.exit(0);
const H: any = { ...F, dome: (x: number, y: number) => 50 - 0.03 * (Math.hypot(x, y) / 100), bowlR: (x: number, y: number) => 30 + 0.05 * (Math.hypot(x, y) / 100) };
let out = 0, n = 0, sharp: any[] = [], kn = 0;
for (const id of readFileSync('ids.txt', 'utf8').split(';')) { const [, h, c, bS, tn, mouth, sS] = id.split(' '); const b = Number(bS);
  const terrain = terrainFrom(F.SMALL, H[h]); const at = (d: number) => ({ inflowBearingCdeg: ((b + d + 360) % 360) * 100 }); const tr = tn === 't1' ? [at(90)] : tn === 't2' ? [at(90), at(-90)] : [at(90), at(-90), at(180)];
  const w = runRivers({ size: F.SMALL, site: { river: { inflowBearingCdeg: b * 100, tributaries: tr, ...(mouth === 'none' ? {} : { mouth: mouth as 'estuary' }) } } }, terrain, { bodies: [], bridges: [] }, siteContext(Number(sS)), c === 'coarse' ? { hydroCoarsen: true } : {}) as any;
  const p = waterPolygons(w.value.water.bodies, R, { mouth: mouth as any }) as any;
  for (const r of p.value.reaches) { const o = w.value.water.bodies.find((q: any) => q.id === r.body.id); if (o && r.body.kind === 'tributary' && r.body !== o) { n += 1; const e = p.value.reaches.find((q: any) => q.body.id === r.body.flowTo); if (!insideRings(e.parts.flatMap((q: any) => q.rings), r.body.course.at(-1))) out += 1; }
    if (p.value.fallbacks.some((f: any) => f.id === r.body.id && f.why.includes('mended'))) for (const ring of r.parts.flatMap((q: any) => q.rings)) ring.forEach((v: any, i: number) => { if (onRing(R, v)) return; const a = ring[(i + 1) % ring.length], d = ring[(i + ring.length - 1) % ring.length]; const t = Math.abs(Math.atan2((a.x - v.x) * (d.y - v.y) - (a.y - v.y) * (d.x - v.x), (a.x - v.x) * (d.x - v.x) + (a.y - v.y) * (d.y - v.y))) * 57.29578; if (t < 5) sharp.push([id, r.body.id, Math.round(t * 100) / 100]); }); } }
console.log('ended', n, 'end point not inside flowTo water', out); console.log('corners under 5 deg', sharp.length, JSON.stringify(sharp.sort((a, b) => a[2] - b[2]).slice(0, 6)));
