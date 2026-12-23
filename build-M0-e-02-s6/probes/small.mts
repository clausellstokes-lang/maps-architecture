import * as X from 'TREE/packages/site/test/hydro/fixtures.ts';
import { terrainFrom, siteContext, frameOf } from 'TREE/packages/site/test/hydro/support.ts';
import { runRivers } from 'TREE/packages/site/src/hydro/index.ts';
import { runS1 } from 'TREE/packages/site/src/water/stage.ts';
import { waterPolygons } from 'TREE/packages/site/src/water/polygons.ts';
import { area2, reachOf } from 'TREE/packages/site/src/water/geometry.ts';
import { ground, heldRefs, hardFailures } from 'TREE/packages/site/test/water/support.ts';
import { appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [k, m, out, form] = process.argv.slice(2);
const dome = (x: number, y: number) => 60 - 0.00005 * ((x / 100) ** 2 + (y / 100) ** 2);
const bowlR = (x: number, y: number) => 30 + 0.05 * Math.sqrt((x / 100) ** 2 + (y / 100) ** 2);
const fx: Record<string, any> = { valley: X.valley, valleyWithSink: X.valleyWithSink, valleyWithCrater: X.valleyWithCrater, valleyWithRidge: X.valleyWithRidge, valleyFallingEast: X.valleyFallingEast, eastward: X.eastward, valleyWithSide: X.valleyWithSide, gully: X.gully, basin: X.basin, valleyWithGully: X.valleyWithGully, dome, bowlR };
let i = 0;
for (const [name, h] of Object.entries(fx)) for (let b = 0; b < 36000; b += 4000) for (const est of [false, true]) for (const hc of [false, true]) for (const seed of [1, 2, 3]) {
  if (i++ % Number(m) !== Number(k)) continue;
  const at = (d: number) => ({ inflowBearingCdeg: (b + d + 36000) % 36000 });
  const river: any = { inflowBearingCdeg: b, ...(est ? { mouth: 'estuary' } : {}), ...(form === '0' ? {} : { tributaries: form === '3' ? [at(9000), at(-9000), at(18000)] : [at(9000), at(-9000)] }) };
  const id = [name, b / 100, est ? 'est' : 'none', hc ? 'coarse' : 'default', seed].join(' ');
  try {
    const terrain = terrainFrom(X.SMALL, h); const ctx = siteContext(seed);
    const r: any = runRivers({ size: X.SMALL, site: { river } } as any, terrain, { bodies: [], bridges: [] } as any, ctx as any, hc ? { hydroCoarsen: true } : {} as any);
    if (!r.ok) { appendFileSync(out, JSON.stringify({ id, err: r.detail }) + '\n'); continue; }
    const frame = frameOf(X.SMALL); const { kernel, plat } = ground(frame);
    const s: any = runS1({ terrain, water: r.value.water, kernel, ...(est ? { mouth: 'estuary' } : {}) } as any, ctx as any);
    const p: any = waterPolygons(r.value.water.bodies, reachOf(frame), est ? { mouth: 'estuary' } : {});
    const rings = p.ok ? Object.fromEntries(p.value.reaches.map((q: any) => { const g = q.parts.flatMap((z: any) => z.rings); return [q.body.id, createHash('sha256').update(JSON.stringify(g)).digest('hex').slice(0, 12) + ':' + Math.round(g.reduce((t: number, y: any) => t + area2(y), 0) / 2e4)]; })) : p.detail;
    let hard = -1; if (s.ok) { const h2 = heldRefs(terrain.id, s.value); hard = hardFailures(plat, h2.refs, h2.live).length; }
    appendFileSync(out, JSON.stringify({ id, ok: s.ok, hard, bodies: r.value.water.bodies.map((q: any) => [q.id, createHash('sha256').update(JSON.stringify([q.course, q.controls, q.nextControl, q.flowTo])).digest('hex').slice(0, 12), Math.max(...q.widthProfile), Array.from(q.widthProfile)]), rivers: r.value.report.rivers, sites: s.ok ? s.value.sites.map((q: any) => [q.water, q.type, q.arcCm]) : null, rings, ...(s.ok ? { dropped: s.value.report.dropped, fallbacks: s.value.report.fallbacks, retried: s.value.report.retried } : { err: s.detail }) }) + '\n');
  } catch (e) { appendFileSync(out, JSON.stringify({ id, threw: String((e as any).stack).slice(0, 300) }) + '\n'); }
}
appendFileSync(out, JSON.stringify({ end: 1 }) + '\n');
