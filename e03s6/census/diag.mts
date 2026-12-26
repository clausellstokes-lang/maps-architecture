import { runRivers } from '/home/user/maps-architecture/plat/packages/site/src/hydro/index.ts';
import { waterPolygons, insideRings, area2 } from '/home/user/maps-architecture/plat/packages/site/src/water/index.ts';
import * as P from '/home/user/maps-architecture/plat/packages/site/src/water/polygons.ts';
import { terrainFrom } from '/home/user/maps-architecture/plat/packages/site/test/hydro/support.ts';
import * as F from '/home/user/maps-architecture/plat/packages/site/test/hydro/fixtures.ts';
import { buffer, booleans } from '@plat/kernel';
import { siteContext } from '/home/user/maps-scratch/waves/e03s6/census/support-after.ts';
const H = (x: number, y: number) => 30 + 0.05 * (Math.hypot(x, y) / 100);
const REACH = { x: 80_000, y: 80_000 }; const b = 200;
const at = (d: number) => ({ inflowBearingCdeg: ((b + d + 360) % 360) * 100 });
const terrain = terrainFrom(F.SMALL, H); 
const w = runRivers({ size: F.SMALL, site: { river: { inflowBearingCdeg: b * 100, tributaries: [at(90), at(-90), at(180)] } } }, terrain, { bodies: [], bridges: [] }, siteContext(2), {}) as any;
const bodies = w.value.water.bodies;
const p2 = waterPolygons(bodies.slice(0, 3), REACH, { mouth: 'none' }) as any;
const cov = p2.value.reaches.flatMap((r: any) => r.parts.flatMap((q: any) => q.rings));
const ch = P.chainOf(bodies[3], REACH, bodies.slice(0, 3))!; const s = P.simplifyChain(ch.pts, ch.half);
const buf = buffer([s.pts], s.half, 'round', 'round') as any;
const clip = booleans('intersection', buf.value, [[{ x: -80000, y: -80000 }, { x: 80000, y: -80000 }, { x: 80000, y: 80000 }, { x: -80000, y: 80000 }]] as any, 'nonzero') as any;
const diff = booleans('difference', clip.value, cov, 'nonzero') as any;
const show = (n: string, rs: any[]) => console.log(n, rs.map((r) => `${(area2(r) / 20000).toFixed(1)}m2/${r.length}@(${Math.min(...r.map((q: any) => q.x))},${r[0].y})`).join(' '));
show('diff', diff.value); const m = P.mendStep(diff.value, REACH, cov); show('mend', m.rings); console.log(m.how, m.left);
const full = waterPolygons(bodies, REACH, { mouth: 'none' }) as any; show('kept', full.value.reaches.filter((r: any) => r.body.id === bodies[3].id).flatMap((r: any) => r.parts.flatMap((q: any) => q.rings))); console.log(full.value.fallbacks.map((f: any) => f.why));
// the course's metres by what holds them
const c = bodies[3].course; let seq = ''; let last = ''; let run = 0; let from: any = null;
for (let k = 1; k < c.length; k += 1) { const l = Math.hypot(c[k].x - c[k - 1].x, c[k].y - c[k - 1].y); for (let q = 0; q < l; q += 100) { const z = { x: c[k - 1].x + (q / l) * (c[k].x - c[k - 1].x), y: c[k - 1].y + (q / l) * (c[k].y - c[k - 1].y) }; const t = insideRings(diff.value, z) ? 'diff' : insideRings(cov, z) ? 'other' : 'NONE'; if (t !== last) { seq += `${last}${run}@${from ? Math.round(from.x) + ',' + Math.round(from.y) : ''} `; last = t; run = 0; from = z; } run += 1; } }
console.log(seq + last + run);
