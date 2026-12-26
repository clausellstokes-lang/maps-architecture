// S1 of whole towns, one JSON line each: node s1-<tag>.mjs <out.jsonl> <part> <parts> <list of "kind seed">
import { baseArena, createRegistry, registerBase, run, RIVER_BLUEPRINT } from '@plat/layout';
import { stageText } from '@plat/kernel';
import { s1Stage, waterPolygons, reachOf } from '@plat/site';
import { riverStrategy } from '/home/user/maps-scratch/waves/build-M0-e-02-s7/mB/plat/packages/site/src/hydro/index.ts';
import { RELIEF_60, RELIEF_3000, riverOn } from '/home/user/maps-scratch/waves/build-M0-e-02-s7/mB/plat/bench/src/site/fixtures.ts';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [out, partS, partsS, list] = process.argv.slice(2);
const sha = (x: unknown): string => createHash('sha256').update(JSON.stringify(x, (_k, v) => (ArrayBuffer.isView(v) ? Array.from(v as never) : v))).digest('hex').slice(0, 16);
const ids = readFileSync(list, 'utf8').trim().split('\n').map((l) => l.trim().split(/\s+/));
const done = new Set<string>(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter((l) => l.endsWith('}')).map((l) => JSON.parse(l).id) : []);
ids.forEach(([kind, seed], i) => {
  if (i % Number(partsS) !== Number(partS)) return;
  const id = `${kind}-${seed}`;
  if (done.has(id)) return;
  const base: any = kind === 'river' ? RIVER_BLUEPRINT : riverOn(kind.startsWith('relief-60') ? RELIEF_60 : RELIEF_3000);
  const registry = createRegistry(); registerBase(registry);
  let report: any = null;
  const strat: any = riverStrategy({ ...(kind.endsWith('c') ? { hydroCoarsen: true } : {}), onReport: (r: any) => { report = r; } } as never);
  const stages = registry.products.get('base')!.stages as any[];
  const rec: any = { id, kind, seed: Number(seed) };
  stages.forEach((s, k) => {
    if (stageText(s.id) !== 'S1') { stages[k] = { ...s, inputsOf: () => null }; return; }
    stages[k] = { ...s, run: (inp: any, ctx: any) => {
      const bp = inp.bp; const K = ctx.kernel; const item = s1Stage();
      const terrain = registry.terrain.get(bp.terrain ?? 'base')!.terrain({ size: bp.size, site: bp.site }, ctx, K); if (!terrain.ok) { rec.refused = [terrain.code, terrain.detail]; return terrain; }
      const t0 = performance.now();
      const water: any = strat.rivers({ size: bp.size, site: { river: bp.site.river } }, terrain.value, { bodies: [], bridges: [] }, ctx, K); if (!water.ok) { rec.refused = [water.code, water.detail]; return water; }
      rec.ms = +(performance.now() - t0).toFixed(1);
      rec.dT = sha([terrain.value.heightCm, terrain.value.flowDir, terrain.value.flatRank, terrain.value.flowAccum]);
      const src = water.value.bodies; rec.dB = sha(src);
      rec.course = src.map((b: any) => b.course.map((q: any) => [q.x, q.y])); rec.widths = src.map((b: any) => Array.from(b.widthProfile)); rec.knots = src.map((b: any) => b.controls.map((q: any) => [q.at.x, q.at.y]));
      rec.uses = report.ladderUses.map((u: any) => [u.name, u.value]); rec.rivers = report.rivers; rec.req = report.requested; rec.warnings = report.warnings.length;
      const s1 = item.run(item.inputsOf({ terrain: terrain.value, water: water.value, mouth: 'none', kernel: K } as never, { kind: 'all' } as never), ctx) as any;
      const plat = K.plat({ layer: 'ground', part: 0 }); const reach = reachOf(plat.frame); rec.reach = [reach.x, reach.y]; rec.frame = [plat.frame.widthCm / 2, plat.frame.heightCm / 2];
      if (!s1.ok) rec.refused = [s1.code, s1.detail];
      else { const o = s1.value; rec.dropped = o.report.dropped; rec.fallbacks = o.report.fallbacks; rec.retried = o.report.retried; rec.sites = o.sites.length; rec.outfalls = o.terrain.outfalls.length; rec.dOut = sha([o.water, o.land.length, o.sites, o.terrain.outfalls]); }
      const p = waterPolygons(src, reach, { slowOnly: rec.retried === true, mouth: 'none' } as never) as any;
      if (p.ok) rec.water = p.value.reaches.flatMap((r: any) => r.parts.map((x: any) => x.rings.map((g: any) => g.map((q: any) => [q.x, q.y]))));
      return { ok: false, code: 'E_OUT_OF_RANGE', detail: 'S1 read', warnings: [] };
    } };
  });
  try { run(registry, { ...base, seed: Number(seed) } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] }); } catch (e) { if (rec.water === undefined && rec.refused === undefined) rec.thrown = String((e as Error).stack).slice(0, 600); }
  appendFileSync(out, JSON.stringify(rec) + '\n');
});
