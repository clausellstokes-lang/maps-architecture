import { appendFileSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { runRivers } from '../../src/hydro/index.js';
import { waterPolygons } from '../../src/water/polygons.js';
import * as F from './fixtures.js';
import { courseOf, frameOf, riverBp, siteContext, terrainFrom, terrainOf, RELIEF_60, RELIEF_3000 } from './support.js';
const out = process.env.OUT!, part = Number(process.env.PART ?? 0), parts = Number(process.env.PARTS ?? 1); writeFileSync(out, '');
const fx: any = { valley: F.valley, sink: F.valleyWithSink, crater: F.valleyWithCrater, ridge: F.valleyWithRidge, fall: F.valleyFallingEast, east: F.eastward, side: F.valleyWithSide, gully: F.gully, basin: F.basin, vgully: F.valleyWithGully };
let n0 = 0;
function rec(id: string, size: any, make: () => any, river: any, seed: number, rung: any, coarse: boolean): void {
  if (n0++ % parts !== part) return;
  const t = make(); const before = Int32Array.from(t.heightCm); const line: any = { id };
  try {
    const t0 = performance.now(); const r = runRivers(riverBp(size, river), t, { bodies: [], bridges: [] } as never, siteContext(seed, rung), { hydroCoarsen: coarse }); line.ms = performance.now() - t0;
    if (!r.ok) line.err = r.detail; else {
      const f = frameOf(size, rung); const half = [f.widthCm / 2, f.heightCm / 2]; line.half = half; const reach = { x: half[0] + (f as any).marginCm, y: half[1] + (f as any).marginCm };
      if (!Number.isFinite(reach.x)) { reach.x = Math.max(...r.value.water.bodies.flatMap((b: any) => courseOf(b).map((q: any) => Math.abs(q.x)))); reach.y = Math.max(...r.value.water.bodies.flatMap((b: any) => courseOf(b).map((q: any) => Math.abs(q.y)))); }
      line.reach = [reach.x, reach.y]; let deep = 0; for (let c = 0; c < before.length; c++) deep = Math.max(deep, before[c] - t.heightCm[c]); line.deep = deep;
      line.b = r.value.water.bodies.map((b: any, k: number) => { const o: any = r.value.report.rivers[k]; return { id: b.id, course: courseOf(b).map((q: any) => [q.x, q.y]), w: [...b.widthProfile], knots: b.controls.length, fits: o.fits, core: o.reachesCore, outf: o.outfall, flow: b.flowTo }; });
      const p: any = waterPolygons(r.value.water.bodies as never, reach as never, { mouth: 'none' } as never);
      if (!p.ok) line.poly = p.detail; else { line.rings = p.value.reaches.map((x: any) => ({ id: x.body.id, parts: x.parts.map((y: any) => y.rings.map((g: any) => g.map((q: any) => [q.x, q.y]))) })); line.dropped = p.value.dropped; line.fall = p.value.fallbacks; }
    }
  } catch (e) { line.thrown = String((e as Error).stack).slice(0, 300); }
  appendFileSync(out, JSON.stringify(line) + '\n');
}
it('s8', () => {
  const two = (br: number) => [{ inflowBearingCdeg: (br + 9000) % 36000 }, { inflowBearingCdeg: (br + 27000) % 36000 }];
  if (process.env.SMALL) for (const [n, h] of Object.entries(fx)) for (const rung of ['TOWN', 'CITY', 'METROPOLIS']) for (const coarse of [false, true]) for (const br of [0, 9000, 18000, 27000]) for (let s = 1; s <= 2; s++)
    rec([n, rung, coarse, br, s].join('/'), F.SMALL, () => terrainFrom(F.SMALL, h as any, rung as any), { inflowBearingCdeg: br, tributaries: two(br) }, s, rung, coarse);
  if (process.env.BIG) for (let s = 1; s <= Number(process.env.BIG); s++) for (const [k, rel] of [['r60', RELIEF_60], ['r3000', RELIEF_3000]] as const)
    rec([k, s].join('/'), {}, () => terrainOf('CITY', rel, s), { inflowBearingCdeg: 27000, tributaries: two(27000) }, s, 'CITY', false);
}, 1e6);
