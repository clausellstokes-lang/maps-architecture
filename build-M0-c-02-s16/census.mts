// census of first walls: tsx --conditions=plat-source census.mts <plat dir> <out dir> <job,job,...>
import { existsSync, writeFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [, , PLAT, OUT, jobs] = process.argv;
const L: any = await import(`${PLAT}/packages/layout/src/index.ts`);
const K: any = await import(`${PLAT}/packages/kernel/src/index.ts`);
const S: any = await import(`${PLAT}/packages/site/src/index.ts`);
const T: any = await import(`${PLAT}/packages/tables/src/index.ts`);
const B: any = await import(`${PLAT}/packages/layout/src/pipeline/base.ts`);
const GROUND = { layer: 'ground', part: 0 };
const river = L.RIVER_BLUEPRINT.site.river ?? null;
const BP: any = {
  flat: L.FLAT_BLUEPRINT, river: L.RIVER_BLUEPRINT,
  'relief-60': { ...L.RIVER_BLUEPRINT, site: { relief: 'rolling', river }, terrain: 'base' },
  'relief-3000': { ...L.RIVER_BLUEPRINT, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: 3000 }], river }, terrain: 'base' },
};
BP['relief-60c'] = { ...BP['relief-60'], river: 'coarse' };
const small = (b: any) => ({ ...b, size: { ...b.size, areaHa: 900 }, walledHa: 30 });
BP.small = small(BP.river); BP['relief-60s'] = small(BP['relief-60']);
const sha = (x: unknown) => createHash('sha256').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex').slice(0, 16);
const gap = (a: any, b: any) => Math.hypot(b.x - a.x, b.y - a.y);
const along = (l: any[], i: number, arm: number, way: number) => { const n = l.length; let need = arm, j = i; for (;;) { const k = (j + way + n) % n, d = gap(l[j], l[k]); if (d >= need) return { x: l[j].x + (l[k].x - l[j].x) * need / d, y: l[j].y + (l[k].y - l[j].y) * need / d }; need -= d; j = k; } };
const turn = (l: any[], i: number, arm: number) => { const p = along(l, i, arm, -1), q = along(l, i, arm, 1), a = l[i]; const ux = a.x - p.x, uy = a.y - p.y, vx = q.x - a.x, vy = q.y - a.y; return Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) * 180 / Math.PI; };
for (const job of jobs.split(',')) {
  const f = `${OUT}/${job}.json`; if (existsSync(f)) continue;
  const at = job.lastIndexOf(':'); const kind = job.slice(0, at), seed = Number(job.slice(at + 1));
  const bp = BP[kind]; const reg = L.createRegistry(); L.registerBase(reg);
  if (kind === 'relief-60c') { const wl = T.loadWorkLimits(); reg.river.set('coarse', Object.freeze({ rivers(b: any, te: any, w: any, ctx: any, k: any) { return S.riverStrategy({ hydroCoarsen: true, hydroCellsLimit: B.hydroCellsLimit(te, ctx.tables, ctx.rung.rung, wl) }).rivers(b, te, w, ctx, k); } })); }
  const p = reg.products.get('base');
  p.stages.splice(0, p.stages.length, ...p.stages.map((s: any) => (['S1', 'S2', 'S3'].includes(K.stageText(s.id)) ? s : Object.freeze({ ...s, run: () => ({ ok: true, value: {}, warnings: [] }) }))));
  const t0 = Date.now(); let rec: any = { job };
  try {
    const out = L.run(reg, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
    rec.bugs = out.report.bugs; const c = out.model.data.get('s3.commit');
    if (c) {
      const t = c.traced, line = t.line, gates = c.slice.gates.map((g: any) => g.at);
      const held = t.report.course?.held ?? [];
      const told = (i: number) => held.some((h: any) => h.at === 'gate' && h.index === i);
      const g5 = gates.map((g: any) => { const i = line.findIndex((q: any) => q.x === g.x && q.y === g.y); return i < 0 ? null : turn(line, i, 500); });
      rec = { ...rec, course: t.report.course, dep: t.report.departureCm, n: line.length, line, gates, g5, bent: t.report.course?.laid ? g5.flatMap((v: any, i: number) => (v !== null && Math.abs(v) > 1 && !told(i) ? [i] : [])) : [], water: c.waterGates.length, lineSha: sha(line), sliceGates: sha(c.slice.gates), arena: sha([K.levelDigest(out.model.kernel.plat(GROUND), 0), K.levelDigest(out.model.kernel.plat(GROUND), 1)]) };
    }
  } catch (e: any) { rec.threw = String(e?.stack ?? e); }
  rec.ms = Date.now() - t0; writeFileSync(`${f}.tmp`, JSON.stringify(rec)); renameSync(`${f}.tmp`, f);
  console.log(job, rec.threw ?? '', JSON.stringify(rec.bugs), rec.n, rec.course?.laid, rec.course?.why, rec.ms);
}
