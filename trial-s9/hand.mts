import { waterPolygons } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/index.ts';
import { area2 } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/geometry.ts';
const pt = (x: number, y: number): any => ({ x, y }); const R = { x: 80000, y: 80000 };
const wb = (id: string, kind: any, c: any[], w: number, e: any = {}): any => ({ id, kind, course: c, widthProfile: Int32Array.from(c.map(() => w)), ...e });
const river = wb('water:river:0', 'river', [pt(-80000, 0), pt(80000, 0)], 2000);
let q = 7; const rnd = (n: number): number => { q = (q * 48271) % 2147483647; return q % n; }; let hits = 0; const t0 = Date.now();
for (let k = 0; k < 200000 && hits < 6 && Date.now() - t0 < 60000; k += 1) {
  const c = Array.from({ length: 2 + rnd(3) }, (_, i) => pt(100 * (rnd(120) - 60), i === 0 ? 100 * (12 + rnd(40)) : 100 * (rnd(80) - 40)));
  const w = 1000 + 500 * rnd(5); const p = waterPolygons([river, wb('water:tributary:0', 'tributary', c, w)], R) as any; if (!p.ok) continue;
  if (p.value.fallbacks.some((f: any) => f.why.includes('dry land') || f.why.includes('no sound part'))) { hits += 1; console.log(k, w, JSON.stringify(c.map((z) => [z.x, z.y])), JSON.stringify(p.value.fallbacks), JSON.stringify(p.value.dropped)); } }
