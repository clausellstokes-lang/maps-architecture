import { waterPolygons, insideRings } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/index.ts';
import { area2, ringsDist2 } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/geometry.ts';
import * as P from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/polygons.ts';
import { arcLengths, pointAtArc } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/hydro/course.ts';
const pt = (x: number, y: number): any => ({ x, y }); const R = { x: 80000, y: 80000 };
const wb = (id: string, kind: any, c: any[], w: number, e: any = {}): any => ({ id, kind, course: c, widthProfile: Int32Array.from(c.map(() => w)), ...e });
// LINE 1: a part 10 m wide crossing at 20 deg a shore whose vertices stand d cm apart
for (const d of [40000, 300, 150, 110, 100, 90, 60, 35]) { const n = Math.min(400, Math.ceil(30000 / d)); const sh = [pt(-40000, -2000), pt(40000, -2000), pt(40000, 0), ...Array.from({ length: n }, (_, i) => pt((n - i) * d, i % 2 === 0 ? 0 : 0)), pt(-40000, 0)];
  const far = [pt(-40000, 4000), pt(40000, 4000), pt(40000, 6000), pt(-40000, 6000)]; const w = 2924, dx = 10990;
  const ring = [pt(0, 0), ...Array.from({ length: Math.ceil(w / d) - 1 }, (_, i) => pt((i + 1) * d, 0)), pt(w, 0), pt(w + dx, 4000), pt(dx, 4000)];
  const m = P.mendStep([ring], R, [sh, far] as any); console.log('shore vertices', d, 'cm apart: made', area2(ring) / 20000, 'left', m.rings.map((q) => area2(q) / 20000), m.how, m.left); }
// LINE 2: random courses about a river and a brook
let q = 11; const rnd = (n: number): number => { q = (q * 48271) % 2147483647; return q % n; }; const t0 = Date.now(); const c: any = { runs: 0, bodies: 0, cut: 0, kept: 0, endOff: 0, notInto: 0, ownBeyond: 0, landEndNear: 0 }; const odd: any[] = [];
while (Date.now() - t0 < 60000) { const nT = 2; const river = wb('water:river:0', 'river', [pt(-80000, 0), pt(80000, 0)], 2000);
  const ts = Array.from({ length: nT }, (_, i) => wb('water:tributary:' + i, 'tributary', Array.from({ length: 2 + rnd(5) }, (_x, j) => pt(100 * (rnd(300) - 150), j === 0 ? 100 * (40 + rnd(200)) : 100 * (rnd(200) - 100))), 300 + 100 * rnd(20), rnd(2) ? { flowTo: 'water:river:0' } : {}));
  const p = waterPolygons([river, ...ts], R) as any; if (!p.ok) continue; c.runs += 1;
  p.value.reaches.forEach((r: any, k: number) => { if (k === 0) return; c.bodies += 1; const o = ts.find((t) => t.id === r.body.id); if (r.body === o) { c.kept += 1; return; } c.cut += 1;
    const e = r.body.course.at(-1); const into = p.value.reaches.find((z: any) => z.body.id === r.body.flowTo); const ir = into.parts.flatMap((z: any) => z.rings); const own = r.parts.flatMap((z: any) => z.rings);
    if (Math.sqrt(ringsDist2(ir, e)) > 101) { c.endOff += 1; const L0 = arcLengths(r.body.course).at(-1)!, oa0 = arcLengths(o.course); console.log(JSON.stringify([river, ...ts].map((t: any) => [t.course.map((z: any) => [z.x, z.y]), t.widthProfile[0], t.flowTo])), k, JSON.stringify(e), Math.sqrt(ringsDist2(ir, e)), r.body.flowTo, [-3, -2, -1, 0, 1].map((d) => p.value.reaches.map((z: any) => (insideRings(z.parts.flatMap((y: any) => y.rings), pointAtArc(o.course, oa0, L0 + d)) ? 1 : 0)).join("")).join(" "), Math.round(Math.sqrt(ringsDist2(own, e)))); } if (!insideRings(ir, e) && ringsDist2(ir, e) > 2) c.notInto += 1; if (p.value.reaches.indexOf(into) >= k) c.notInto += 1;
    const oa = arcLengths(o.course), L = arcLengths(r.body.course).at(-1)!; for (let s = L + 5; s < oa.at(-1)!; s += 50) if (insideRings(own, pointAtArc(o.course, oa, s))) { c.ownBeyond += 1; odd.push([o.course.map((z: any) => [z.x, z.y]), ts.indexOf(o)]); break; }
    if (r.body.course.length !== r.body.widthProfile.length || r.body.course.length < 2) c.endOff += 1000; }); }
console.log(JSON.stringify(c), JSON.stringify(odd.slice(0, 2)));
