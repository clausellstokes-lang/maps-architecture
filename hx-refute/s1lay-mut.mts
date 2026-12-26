// S1 alone, one JSON line a town: node s1lay-<tag>.mjs <out.jsonl> <part> <parts> <list of "kind seed">
import { baseArena, createRegistry, registerBase, run } from '@plat/layout';
import { stageText } from '@plat/kernel';
import { s1Stage, waterPolygons, reachOf } from '@plat/site';
import { riverStrategy } from '/home/user/maps-scratch/refute-plat/packages/site/src/hydro/index.ts';
import { RELIEF_60, RELIEF_3000, riverOn } from '/home/user/maps-scratch/refute-plat/bench/src/site/fixtures.ts';
import { RIVER_BLUEPRINT } from '@plat/layout';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
(globalThis as any).__M = process.env.M; const [out, partS, partsS, list] = process.argv.slice(2);
const part = Number(partS), parts = Number(partsS);
const KEY = { layer: 'ground', part: 0 } as const;
const sha = (x: unknown): string => createHash('sha256').update(JSON.stringify(x, (_k, v) => (ArrayBuffer.isView(v) ? Array.from(v as never) : v))).digest('hex').slice(0, 16);
const ids = readFileSync(list, 'utf8').trim().split('\n').map((l) => l.trim().split(/\s+/)).filter((q) => q[0] !== 'flat');
const done = new Set<string>(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter((l) => l.endsWith('}')).map((l) => JSON.parse(l).id) : []);
ids.forEach(([kind, seed, ha], i) => {
  if (i % parts !== part) return;
  const id = `${kind}-${seed}${ha ? '-' + ha.replace(':', 'x') : ''}`;
  if (done.has(id)) return;
  const coarse = kind.endsWith('c');
  const base0: any = kind === 'river' ? RIVER_BLUEPRINT : riverOn(kind.startsWith('relief-60') ? RELIEF_60 : RELIEF_3000);
  const HA = (ha ?? '').split(':').map(Number);
  const base: any = HA.length === 2 ? { ...base0, size: { ...base0.size, areaHa: HA[0] }, walledHa: HA[1] } : base0;
  const registry = createRegistry(); registerBase(registry);
  let report: any = null;
  const strat = riverStrategy({ ...(coarse ? { hydroCoarsen: true } : {}), onReport: (r: any) => { report = r; } } as never);
  const stages = registry.products.get('base')!.stages as any[];
  const rec: any = { id, kind, seed: Number(seed) };
  stages.forEach((s, k) => {
    if (stageText(s.id) !== 'S1') { stages[k] = { ...s, inputsOf: () => null }; return; }
    stages[k] = { ...s, run: (inp: any, ctx: any) => {
      const bp = inp.bp; const K = ctx.kernel; const item = s1Stage(); let t = performance.now(); const lap = (): number => { const u = performance.now(); const d = +(u - t).toFixed(1); t = u; return d; };
      const terrain = registry.terrain.get(bp.terrain ?? 'base')!.terrain({ size: bp.size, site: bp.site }, ctx, K); if (!terrain.ok) { rec.refused = [terrain.code, terrain.detail]; return terrain; }
      rec.msT = lap();
      const river = bp.site.river ?? null;
      const water: any = (strat as any).rivers({ size: bp.size, site: { river } }, terrain.value, { bodies: [], bridges: [] }, ctx, K); if (!water.ok) { rec.refused = [water.code, water.detail]; return water; }
      rec.msH = lap();
      rec.dT = sha([terrain.value.heightCm, terrain.value.flowDir, terrain.value.flowAccum]);
      const src = water.value.bodies; rec.dB = sha(src);
      rec.course = src.map((b: any) => b.course.map((q: any) => [q.x, q.y])); rec.widths = src.map((b: any) => Array.from(b.widthProfile)); rec.knots = src.map((b: any) => b.controls.map((q: any) => [q.at.x, q.at.y]));
      rec.uses = report?.ladderUses.filter((u: any) => u.name !== 'carve').map((u: any) => u.name); rec.rivers = report?.rivers; rec.req = report?.requested; rec.ease = (globalThis as any).__EASE; (globalThis as any).__EASE = undefined; rec.T = (globalThis as any).__T; (globalThis as any).__T = []; rec.L = (globalThis as any).__L; (globalThis as any).__L = []; rec.E = (globalThis as any).__E; rec.loose = (globalThis as any).__LOOSE; (globalThis as any).__LOOSE = undefined;
      lap();
      const s1 = process.env.QUICK ? { ok: true, value: null } as any : item.run(item.inputsOf({ terrain: terrain.value, water: water.value, ...(river?.mouth === undefined ? {} : { mouth: river.mouth }), kernel: K } as never, { kind: 'all' } as never), ctx) as any;
      rec.msS1 = lap();
      const plat = K.plat(KEY); const reach = reachOf(plat.frame); rec.reach = [reach.x, reach.y];
      if (!s1.ok) rec.refused = [s1.code, s1.detail];
      else if (s1.value !== null) { const o = s1.value; rec.dropped = o.report.dropped; rec.fallbacks = o.report.fallbacks; rec.retried = o.report.retried; rec.nSites = o.sites.length; rec.dOut = sha([o.water, o.land.length, o.sites, o.terrain.outfalls]); }
      const p = waterPolygons(src, reach, { slowOnly: rec.retried === true, mouth: 'none' } as never) as any;
      if (p.ok) rec.water = p.value.reaches.flatMap((r: any) => r.parts.map((x: any) => x.rings.map((g: any) => g.map((q: any) => [q.x, q.y]))));
      return { ok: false, code: 'E_OUT_OF_RANGE', detail: 'S1 read', warnings: [] };
    } };
  });
  try { run(registry, { ...base, seed: Number(seed) } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] }); } catch (e) { if (rec.water === undefined && rec.refused === undefined) rec.thrown = String((e as Error).stack).slice(0, 600); }
  appendFileSync(out, JSON.stringify(rec) + '\n');
});
