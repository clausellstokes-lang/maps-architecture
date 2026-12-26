// The small fixtures through S1 (3) and S1 (8): node small-<tag>.mjs <out.jsonl> <part> <parts>
import { attachIndex, createKernel, createPlat, createRng, entityKey, seedKey, STAGES } from '@plat/kernel';
import { rungProfile, tableView } from '@plat/tables';
import { flatTerrain, GROUND_KEY, siteFrame, terrainParams, TOWN_ROOT } from '/home/user/maps-scratch/waves/build-M0-e-02-s7/mB/plat/packages/site/src/terrain/index.ts';
import { runRivers } from '/home/user/maps-scratch/waves/build-M0-e-02-s7/mB/plat/packages/site/src/hydro/index.ts';
import { runS1 } from '/home/user/maps-scratch/waves/build-M0-e-02-s7/mB/plat/packages/site/src/water/index.ts';
import * as F from '/home/user/maps-architecture/plat/packages/site/test/hydro/fixtures.ts';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [out, part, parts] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4])];
const sha = (x: unknown): string => createHash('sha256').update(JSON.stringify(x, (_k, v) => (ArrayBuffer.isView(v) ? Array.from(v as never) : v))).digest('hex').slice(0, 16);
const done = new Set<string>(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter((l) => l.endsWith('}')).map((l) => JSON.parse(l).id) : []);
const T = tableView(), rung = rungProfile('CITY');
const f = siteFrame(F.SMALL, rung, T) as any; const frame = f.value;
const names = ['valley', 'valleyWithSink', 'valleyWithCrater', 'valleyWithRidge', 'valleyFallingEast', 'eastward', 'valleyWithSide', 'gully', 'basin', 'valleyWithGully'];
let n = 0;
for (const name of names) for (const coarse of [false, true]) for (let b = 0; b < 360; b += 40) for (const tribs of [0, 2]) for (const mouth of ['none', 'estuary'] as const) for (const seed of [1, 2, 3]) {
  n += 1; if (n % parts !== part) continue;
  const id = `${name} ${coarse ? 'coarse' : 'default'} ${b} t${tribs} ${mouth} ${seed}`; if (done.has(id)) continue;
  const rec: any = { id };
  try {
    const t = (flatTerrain({ id: 'terrain:test', key: GROUND_KEY, frame, params: terrainParams(T, 'CITY'), epoch: 0 } as never, 0, 0) as any).value;
    for (let j = 0; j < t.rows; j += 1) for (let i = 0; i < t.cols; i += 1) t.heightCm[j * t.cols + i] = Math.round((F as any)[name](t.originX + (i + 0.5) * t.cellCm, t.originY + (j + 0.5) * t.cellCm) * 100);
    const rng = createRng(); const key = entityKey(seedKey(seed), [0, 0], { layer: 'ground', part: 0 });
    const ctx: any = { doc: undefined, plats: {}, tables: T, rung, report: undefined, epoch: 0, stream: (c: any, e: any, o: any) => { if (e !== TOWN_ROOT) throw new Error('handle'); return rng.stream(key, STAGES.S1, c, o); }, streamOpts: (_c: any, _e: any, attempt = 0) => ({ reroll: 0, attempt, epoch: 0, salt: 0 }) };
    const at = (d: number) => ({ inflowBearingCdeg: ((b + d + 360) % 360) * 100 });
    const w = runRivers({ size: F.SMALL, site: { river: { ...at(0), mouth, ...(tribs ? { tributaries: [at(90), at(-90)] } : {}) } } } as never, t, { bodies: [], bridges: [] }, ctx, coarse ? { hydroCoarsen: true } : {}) as any;
    if (!w.ok) rec.refused = ['rivers', w.code, w.detail];
    else {
      rec.dB = sha(w.value.water.bodies); rec.rivers = w.value.report.rivers; rec.req = w.value.report.requested; rec.undef = w.value.report.hydrology.d8Undefined; rec.warn = w.value.report.warnings.length;
      rec.each = w.value.water.bodies.map((x: any) => sha([x.course, x.widthProfile]));
      rec.course = w.value.water.bodies.map((x: any) => x.course.map((q: any) => [q.x, q.y])); rec.widths = w.value.water.bodies.map((x: any) => Array.from(x.widthProfile));
      const plat = createPlat(GROUND_KEY, frame, { vertices: 4096, edgePairs: 4096, roleRows: 8192 } as never); attachIndex(plat, { gridCellCm: [10000, 5000, 2500, 1200, 600] } as never);
      const r = runS1({ terrain: t, water: w.value.water, kernel: createKernel(new Map([[GROUND_KEY, plat]]) as never), mouth } as never, ctx) as any;
      if (!r.ok) rec.refused = ['S1', r.code, r.detail]; else { rec.dropped = r.value.report.dropped; rec.fallbacks = r.value.report.fallbacks; rec.retried = r.value.report.retried; rec.sites = r.value.sites.length; }
    }
  } catch (e) { rec.thrown = String((e as Error).stack).slice(0, 400); }
  appendFileSync(out, JSON.stringify(rec) + '\n');
}
