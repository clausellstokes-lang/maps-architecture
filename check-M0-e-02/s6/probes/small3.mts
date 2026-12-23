// small.mts <out.jsonl> [part k of n] — check/M0-e-02-close-s6's own census of the item's ten small fixtures, through
// runRivers and then S1's L0 batch (runS1) over a fresh ground arena: fixtures x 8 bearings x {no tributary, one at +90°,
// two at +90° and −90°} x {no mouth, estuary} x both cells x seeds 1-3. One JSON line a run. Its harness (context,
// terrain, arena) is written here on the packages' public functions; the height functions are the item's fixtures.ts.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { attachIndex, createKernel, createPlat, createRng, entityKey, seedKey, STAGES } from 'TREE/packages/kernel/src/index.ts';
import { rungProfile, tableView } from 'TREE/packages/tables/src/index.ts';
import { flatTerrain, GROUND_KEY, siteFrame, terrainParams, TOWN_ROOT } from 'TREE/packages/site/src/terrain/index.ts';
import { runRivers } from 'TREE/packages/site/src/hydro/index.ts';
import { runS1 } from 'TREE/packages/site/src/water/index.ts';
import * as FX from 'TREE/packages/site/test/hydro/fixtures.ts';

const [out, partArg] = process.argv.slice(2);
const [part, parts] = (partArg ?? '0/1').split('/').map(Number);
const TABLES = tableView();
const SMALL = { areaHa: 100 };
// the pattern's two further terrains (M0-e-03 S7's tributary census: a dome and a round bowl), with PATTERN=1
const dome = (x: number, y: number): number => 60 - 0.00005 * ((x / 100) ** 2 + (y / 100) ** 2);
const bowlR = (x: number, y: number): number => 30 + 0.05 * Math.sqrt((x / 100) ** 2 + (y / 100) ** 2);
const EXTRA: Record<string, (x: number, y: number) => number> = { dome, bowlR };
const names: string[] = ['valley', 'valleyWithSink', 'valleyWithCrater', 'valleyWithRidge', 'valleyFallingEast', 'eastward', 'valleyWithSide', 'gully', 'basin', 'valleyWithGully', ...(process.env.PATTERN === '1' ? ['dome', 'bowlR'] : [])];
const sha = (a: ArrayLike<number>): string => createHash('sha256').update(Buffer.from(Int32Array.from(a as number[]).buffer)).digest('hex').slice(0, 16);
const shaS = (s: string): string => createHash('sha256').update(s).digest('hex').slice(0, 16);

function context(seed: number): any {
  const rng = createRng();
  const key = entityKey(seedKey(seed), [0, 0], { layer: 'ground', part: 0 });
  return {
    doc: undefined, plats: {}, tables: TABLES, rung: rungProfile('CITY'), report: undefined, epoch: 0,
    stream(concern: number, entity: number, opts: any) { if (entity !== TOWN_ROOT) throw new Error('no key'); return rng.stream(key, STAGES.S1, concern, opts); },
    streamOpts(_c: number, _e: number, attempt = 0) { return { reroll: 0, attempt, epoch: 0, salt: 0 }; },
  };
}
function frame(): any { const f = siteFrame(SMALL, rungProfile('CITY'), TABLES); if (!f.ok) throw new Error(f.detail); return f.value; }
function terrainFrom(h: (x: number, y: number) => number): any {
  const made = flatTerrain({ id: 'terrain:test', key: GROUND_KEY, frame: frame(), params: terrainParams(TABLES, 'CITY'), epoch: 0 }, 0, 0);
  if (!made.ok) throw new Error(made.detail);
  const t = made.value;
  for (let j = 0; j < t.rows; j += 1) for (let i = 0; i < t.cols; i += 1) t.heightCm[j * t.cols + i] = Math.round(h(t.originX + (i + 0.5) * t.cellCm, t.originY + (j + 0.5) * t.cellCm) * 100);
  return t;
}
const done = new Set<string>(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter((l) => l.length > 0).map((l) => JSON.parse(l).id) : []);
let n = -1;
const SEEDS = (process.env.SEEDS ?? '1,2,3').split(',').map(Number);
const TRIBS = (process.env.TRIBS ?? '0,1,2').split(',').map(Number);
const BSTEP = Number(process.env.BSTEP ?? '4500');
for (const name of names) for (const coarse of [false, true]) for (let b = 0; b * BSTEP < 36_000; b += 1) for (const tr of TRIBS) for (const mouth of ['none', 'estuary'] as const) for (const seed of SEEDS) {
  n += 1;
  if (n % parts !== part) continue;
  const bearing = b * BSTEP;
  const id = `${name} ${coarse ? 'coarse' : 'default'} ${String(bearing)} t${String(tr)} ${mouth} ${String(seed)}`;
  if (done.has(id)) continue;
  const rec: any = { id };
  try {
    const terrain = terrainFrom(EXTRA[name] ?? (FX as any)[name]);
    const tribs = tr === 0 ? [] : tr === 1 ? [{ inflowBearingCdeg: (bearing + 9000) % 36_000 }] : [{ inflowBearingCdeg: (bearing + 9000) % 36_000 }, { inflowBearingCdeg: (bearing + 27_000) % 36_000 }];
    const river: any = { inflowBearingCdeg: bearing, ...(tribs.length > 0 ? { tributaries: tribs } : {}), ...(mouth === 'estuary' ? { mouth } : {}) };
    const ctx = context(seed);
    const r = runRivers({ size: SMALL, site: { river } } as any, terrain, { bodies: [], bridges: [] }, ctx, { hydroCoarsen: coarse });
    if (!r.ok) { rec.rivers = { ok: false, code: r.code, detail: String(r.detail).slice(0, 200) }; appendFileSync(out, JSON.stringify(rec) + '\n'); continue; }
    const rep = r.value.report;
    rec.rivers = { ok: true, outcomes: rep.rivers, requested: rep.requested, ladder: shaS(JSON.stringify(rep.ladderUses)), nLadder: rep.ladderUses.length, warnings: rep.warnings, runWarnings: r.warnings.map((w: any) => w.code) };
    rec.heights = sha(terrain.heightCm);
    rec.accum = sha(terrain.flowAccum);
    rec.bodies = r.value.water.bodies.map((q: any) => ({ id: q.id, kind: q.kind, flowTo: q.flowTo ?? null, course: q.course.map((p: any) => [p.x, p.y]), controls: shaS(JSON.stringify(q.controls)), w: Array.from(q.widthProfile ?? []) }));
    const plat = createPlat(GROUND_KEY, frame(), { vertices: 4096, edgePairs: 4096, roleRows: 8192 });
    attachIndex(plat, { gridCellCm: [10_000, 5_000, 2_500, 1_200, 600] });
    const kernel = createKernel(new Map([[GROUND_KEY, plat]]));
    try {
      const s = runS1({ terrain, water: r.value.water, kernel, ...(mouth === 'estuary' ? { mouth } : {}) } as any, ctx);
      if (!s.ok) rec.s1 = { ok: false, code: s.code, detail: String(s.detail).slice(0, 200) };
      else rec.s1 = { ok: true, dropped: s.value.report.dropped, fallbacks: s.value.report.fallbacks, retried: s.value.report.retried, stageEndBad: s.value.report.stageEnd.filter((q: any) => !q.holds).map((q: any) => q.name), warnings: s.value.report.warnings.map((w: any) => w.code), sites: s.value.sites.map((q: any) => [q.water, q.type, q.spanCm, q.arcCm]), bodies: s.value.water.bodies.map((q: any) => q.id), land: s.value.land.length };
    } catch (e) { rec.s1 = { ok: false, threw: String((e as Error).stack ?? e).slice(0, 300) }; }
  } catch (e) { rec.threw = String((e as Error).stack ?? e).slice(0, 300); }
  appendFileSync(out, JSON.stringify(rec) + '\n');
}
