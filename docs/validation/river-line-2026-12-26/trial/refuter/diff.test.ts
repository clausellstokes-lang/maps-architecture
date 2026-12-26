import { appendFileSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { runRivers, arcLengths, firstSelfTouch } from '../../src/hydro/index.js';
import * as F from './fixtures.js';
import { bedAlong, courseOf, heightsOf, nonIncreasing, riverBp, siteContext, terrainFrom, terrainOf, RELIEF_60, frameOf, drainPath } from './support.js';
const out = process.env.OUT!; writeFileSync(out, '');
const fx: any = { valley: F.valley, sink: F.valleyWithSink, crater: F.valleyWithCrater, ridge: F.valleyWithRidge, fall: F.valleyFallingEast, east: F.eastward, side: F.valleyWithSide, gully: F.gully, basin: F.basin, vgully: F.valleyWithGully };
function rec(id: string, size: any, t: any, river: any, seed: number, rung: any, coarse: boolean): void {
  const before = heightsOf(t); let line: any = { id };
  try {
    const t0 = performance.now();
    const r = runRivers(riverBp(size, river), t, { bodies: [], bridges: [] } as never, siteContext(seed, rung), { hydroCoarsen: coarse });
    line.ms = Math.round(performance.now() - t0);
    if (!r.ok) line.err = r.detail; else {
      const f = frameOf(size, rung);
      line.b = r.value.water.bodies.map((b: any, k: number) => { const c = courseOf(b); const w = [...b.widthProfile]; const a = arcLengths(c); let g = 1, gi = 0;
        const on = (q: any) => Math.abs(q.x) <= f.widthCm / 2 && Math.abs(q.y) <= f.heightCm / 2;
        let j = 0; for (let v = 0; v < c.length; v++) { while (j + 1 < c.length && a[j + 1] - a[v] <= 6000) j++; if (on(c[v]) && w[j] / w[v] > g) { g = w[j] / w[v]; gi = v; } }
        let fall = 0; for (let v = 1; v < w.length; v++) if (w[v] < w[v - 1]) fall = Math.max(fall, w[v - 1] - w[v]);
        let rise = true; try { rise = nonIncreasing(bedAlong(t, c)); } catch {}
        const o = r.value.report.rivers[k]; const lt = r.value.report.ladderUses.filter((u: any) => u.entity === b.id && u.name === 'retrace').length;
        return { n: c.length, h: JSON.stringify(c).length + ':' + c.reduce((s, q) => (s * 31 + q.x * 7 + q.y) % 1000003, 7), g: +g.toFixed(3), fall, bedok: rise, fits: o.fits, core: o.reachesCore, outf: o.outfall, cut: o.maxCarveCm, at: o.attempt, corr: o.corridor, flow: b.flowTo, lt, end: c[c.length - 1] }; });
      let cyc = 0; for (let c = 0; c < t.flowDir.length; c += 7) if (drainPath({ grid: t.hydro, flowDir: t.flowDir }, c) === null) cyc++; line.cyc = cyc;
      let deep = 0, up = 0; for (let c = 0; c < before.length; c++) { deep = Math.max(deep, before[c] - t.heightCm[c]); up = Math.max(up, t.heightCm[c] - before[c]); } line.deep = deep; line.up = up;
    }
  } catch (e) { line.thrown = String((e as Error).message).slice(0, 200); }
  appendFileSync(out, JSON.stringify(line) + '\n');
}
it('small', () => {
  const seeds = Number(process.env.SEEDS ?? 3);
  for (const [n, h] of Object.entries(fx)) for (const rung of ['TOWN', 'CITY', 'METROPOLIS']) for (const coarse of [false, true]) for (const br of [0, 9000, 18000, 27000]) for (const mouth of ['none', 'estuary']) for (let s = 1; s <= seeds; s++)
    rec([n, rung, coarse, br, mouth, s].join('/'), F.SMALL, terrainFrom(F.SMALL, h as any, rung as any), { inflowBearingCdeg: br, mouth, tributaries: [{ inflowBearingCdeg: (br + 9000) % 36000 }, { inflowBearingCdeg: (br + 27000) % 36000 }] }, s, rung, coarse);
}, 1e6);
if (process.env.BIG) it('big', () => {
  for (let s = 1; s <= Number(process.env.BIG); s++) for (const rung of ['TOWN', 'CITY']) for (const mouth of ['none', 'estuary'])
    rec(['r60', rung, mouth, s].join('/'), {}, terrainOf(rung as any, RELIEF_60, s), { inflowBearingCdeg: 27000, mouth, tributaries: [{ inflowBearingCdeg: 0 }, { inflowBearingCdeg: 18000 }] }, s, rung, false);
}, 1e6);
