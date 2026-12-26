import { runS1, waterPolygons, insideRings } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/index.ts';
import * as P from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/polygons.ts';
import { buffer, booleans } from '@plat/kernel';
import { area2, onRing } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/geometry.ts';
import * as F from '/home/user/maps-scratch/s9-wt/plat/packages/site/test/hydro/fixtures.ts';
import { terrainFrom } from '/home/user/maps-scratch/s9-wt/plat/packages/site/test/hydro/support.ts';
import { runRivers } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/hydro/index.ts';
import { ground, siteContext, frameOf } from '../support.ts';
const pt = (x: number, y: number): any => ({ x: Math.round(x), y: Math.round(y) }); const R = { x: 80000, y: 80000 };
const wb = (id: string, kind: any, c: any[], w: number, e: any = {}): any => ({ id, kind, face: { owner: id, level: 0 }, shore: { role: 'shore', entity: id }, course: c.map((q) => pt(q[0], q[1])), widthProfile: Int32Array.from(c.map(() => w)), lifecycle: { existence: 'generated', flags: { locked: false, pinned: false, edited: false, assigned: false }, since: { epoch: 0, seq: 0 } }, ...e });
const FR = frameOf(F.SMALL);
const s1 = (bodies: any[], mouth?: any): any => { const terrain = terrainFrom(F.SMALL, (x: number) => 50 - 0.001 * (x / 100)); const ctx = siteContext(1); runRivers({ size: F.SMALL, site: { river: null } }, terrain, { bodies: [], bridges: [] }, ctx); const { plat, kernel } = ground(FR); return runS1({ terrain, water: { bodies: bodies.slice(), bridges: [] }, kernel, ...(mouth ? { mouth } : {}) }, ctx); };
const river = wb('water:river:0', 'river', [[-80000, 0], [80000, 0]], 2000);
const show = (n: string, p: any): void => { if (!p.ok) { console.log(n, p.code, p.detail); return; } for (const r of p.value.reaches) console.log(n, r.body.id, JSON.stringify(r.body.course.map((q: any) => [q.x, q.y])), 'flowTo', r.body.flowTo, 'm2', Math.round(r.parts.flatMap((q: any) => q.rings).reduce((s: number, q: any) => s + area2(q), 0) / 20000)); console.log(n, JSON.stringify(p.value.dropped), JSON.stringify(p.value.fallbacks)); };
const mode = process.argv[2];
if (mode === 'hand') {
  const T0 = (c: any, e: any = {}): any => wb('water:tributary:0', 'tributary', c, 600, { flowTo: 'water:river:0', ...e }); const T1 = (c: any, e: any = {}): any => wb('water:tributary:1', 'tributary', c, 600, { flowTo: 'water:tributary:0', ...e });
  show('A8m', waterPolygons([river, T0([[0, 30000], [0, -3000]]), T1([[30000, -20000], [800, -3000]])], R));
  show('A300', waterPolygons([river, T0([[0, 30000], [0, -30000]]), T1([[30000, -25000], [800, -25000]])], R));
  // an earlier body dropped (all its water inside the river), a later one that joins it
  show('Drop', waterPolygons([river, T0([[-20000, 300], [-5000, 300]]), T1([[0, 30000], [-4000, 1500]], { flowTo: 'water:tributary:0' })], R));
  // a mouth: enters the river, runs down it across the river's estuary cut to the end
  const rv = wb('water:river:0', 'river', [[-80000, 0], [80000, 0]], 2000);
  const e = waterPolygons([wb('water:river:0', 'river', [[-80000, 0], [0, 0], [80000, 0]], 2000)], R, { mouth: 'estuary' }) as any; console.log(JSON.stringify(e.value?.fallbacks)); const cut = e.value.reaches[1]?.body.course[0] ?? pt(60000, 0); console.log('estuary cut', JSON.stringify(cut));
  for (const off of [0, 50]) show('Est' + off, waterPolygons([rv, wb('water:tributary:0', 'tributary', [[cut.x - 10000 + off, 30000 + 0], [cut.x - 10000 + off, 500], [cut.x + 5000, 500]], 600, { flowTo: 'water:river:0' })], R, { mouth: 'estuary' }));
} else {
  let q = Number(process.argv[3]); const rnd = (n: number): number => { q = (q * 48271) % 2147483647; return q % n; }; const N = Number(process.argv[4]);
  for (let k = 0; k < N; k += 1) {
    const g = 1500 + rnd(6000), deg = 2 + rnd(28), a = (deg * Math.PI) / 180, w = 400 + 100 * rnd(16), w2 = 400 + 100 * rnd(16), over = rnd(2) === 0;
    const sl = (rnd(41) - 20) / 200; // the brook's slope
    const brook = wb('water:tributary:0', 'tributary', [[-79999, 2000 + g - sl * 60000], [70000, 2000 + g + sl * 60000], [70000, 0]], w2, { flowTo: 'water:river:0' });
    const x0 = -20000 + rnd(9000), L = (over ? 2000 + g + 9000 : 2000 + g + 5000);
    const c: any[] = [[x0, L], [x0 + (L - 0.4 * g) / Math.tan(a) + 0, 0.4 * g], [x0 + (L + 0) / Math.tan(a), 0]].map((z) => [Math.min(z[0], 60000), z[1]]);
    if (rnd(3) === 0) c.splice(1, 0, [c[0][0] + rnd(4000), c[0][1] - rnd(3000)]);
    const T = wb('water:tributary:1', 'tributary', c, w, { flowTo: 'water:river:0' }); const bodies = [river, brook, T];
    let rec: any; try { const p = waterPolygons(bodies, R) as any; if (!p.ok) { rec = p.code; } else {
      const m = p.value.fallbacks.filter((f: any) => f.id === T.id).map((f: any) => f.why); if (!m.some((z: string) => z.includes('mended'))) { if (process.argv[5] !== 'all') continue; }
      const tr = p.value.reaches.find((r: any) => r.body.id === T.id); let min = 180; if (tr) for (const ring of tr.parts.flatMap((z: any) => z.rings)) ring.forEach((v: any, i: number) => { if (onRing(R, v)) return; const b = ring[(i + 1) % ring.length], d = ring[(i + ring.length - 1) % ring.length]; const t = Math.abs(Math.atan2((b.x - v.x) * (d.y - v.y) - (b.y - v.y) * (d.x - v.x), (b.x - v.x) * (d.x - v.x) + (b.y - v.y) * (d.y - v.y))) * 57.29578; if (t < min) min = t; });
      const cov = p.value.reaches.filter((r: any) => r.body.id !== T.id).flatMap((r: any) => r.parts.flatMap((z: any) => z.rings)); const ch = P.chainOf(T, R, [river, brook])!; const sm = P.simplifyChain(ch.pts, ch.half); const BOX = [[pt(-80000, -80000), pt(80000, -80000), pt(80000, 80000), pt(-80000, 80000)]]; const df = booleans('difference', (booleans('intersection', (buffer([sm.pts], sm.half, 'round', 'round') as any).value, BOX as any, 'nonzero') as any).value, cov, 'nonzero') as any; const pe = P.provedOnEdge(df.value, R, cov) as any; let alt: any = null; const ar = (z: any): number => Math.round(z.reduce((s: number, y: any) => s + area2(y), 0) / 20000); if (pe.tries) { const z = P.mendedRings(pe.tries.map((y: any) => ({ rings: y.rings, cause: 'x' })), sm, BOX as any, R, cov) as any; alt = z !== null && typeof z !== 'string' ? [ar(z.rings), z.how.join(', ')] : z; }
      const co = T.course; const own = tr ? tr.parts.flatMap((z: any) => z.rings) : []; let last = -1, L = 0; const seq: string[] = []; for (let i = 1; i < co.length; i += 1) { const dx = co[i].x - co[i - 1].x, dy = co[i].y - co[i - 1].y, l = Math.hypot(dx, dy); for (let z = 0; z < l; z += 100) { const p0 = { x: co[i - 1].x + dx * z / l, y: co[i - 1].y + dy * z / l }; const kd = insideRings(own, p0) ? 'own' : insideRings(cov, p0) ? 'water' : 'land'; const e0 = seq[seq.length - 1]; if (e0?.startsWith(kd)) seq[seq.length - 1] = kd + ' ' + (Number(e0.split(' ')[1]) + 1); else seq.push(kd + ' 1'); } }
      const o = s1(bodies); rec = { seq, made0: 0, made: ar(df.value), alt, m: m.join(' | '), min: Math.round(min * 100) / 100, d: p.value.dropped.map((z: any) => z.id + z.reason), m2: tr ? Math.round(tr.parts.flatMap((z: any) => z.rings).reduce((s: number, z: any) => s + area2(z), 0) / 20000) : 0, s1: o.ok ? { d: o.value.report.dropped.map((z: any) => z.id + ' ' + z.reason), r: o.value.report.retried } : o.code + ' ' + o.detail }; } } catch (e) { rec = String(e); }
    console.log(JSON.stringify({ k, g, deg, w, w2, c, sl, rec }));
  }
}
