// census.ts <out dir> <family> <config> <seed...>: S1, then the S3 slice and its commits; one JSON a town.
import { existsSync, writeFileSync } from 'node:fs';
const R = '/home/user/maps-architecture/plat/packages/';
const L = await import(R + 'layout/src/index.ts') as any;
const { stageText, ok, err } = await import(R + 'kernel/src/index.ts') as any;
const { riverStrategy } = await import(R + 'site/src/index.ts') as any;
const { loadWorkLimits } = await import(R + 'tables/src/index.ts') as any;
const B = await import(R + 'layout/src/pipeline/base.ts') as any;
const C = await import(R + 'layout/src/enceinte/commit.ts') as any;
const { layCourse } = await import(R + 'layout/src/enceinte/course.ts') as any;
const { SMALL_RIVER } = await import(R + 'testkit/src/edge/chain.ts') as any;
const RB = L.RIVER_BLUEPRINT;
const BP: Record<string, any> = {
  flat: L.FLAT_BLUEPRINT, river: RB,
  'relief-60': { ...RB, site: { relief: 'rolling', river: RB.site.river ?? null }, terrain: 'base' },
  'relief-3000': { ...RB, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: 3000 }], river: RB.site.river ?? null }, terrain: 'base' },
  smallriver: SMALL_RIVER, ep20: { size: { rung: 'CITY', aspect: 1, areaHa: 12 }, site: { relief: 'plain', river: null }, terrain: 'flat', walledHa: 220 },
  river900: { ...RB, size: { ...RB.size, areaHa: 900 }, walledHa: 30 },
  riverN: { ...RB, size: { ...RB.size, areaHa: 900 }, walledHa: 30, site: { ...RB.site, river: { inflowBearingCdeg: 0, mouth: 'none' } } },
};
const G = { layer: 'ground', part: 0 };
type P = { x: number; y: number };
const D = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const seg = (p: P, a: P, b: P) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy; const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)); return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y); };
const toRing = (p: P, r: P[]) => { let m = Infinity; for (let i = 0; i < r.length; i += 1) m = Math.min(m, seg(p, r[i], r[(i + 1) % r.length])); return m; };
const turn = (a: P, b: P, c: P, d: P) => { const ux = b.x - a.x, uy = b.y - a.y, vx = d.x - c.x, vy = d.y - c.y; return Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) * 180 / Math.PI; };
function walk(line: P[], i: number, step: number, far: number): P { let left = far; let k = i; const n = line.length; for (;;) { const j = (k + step + n) % n; const l = D(line[k], line[j]); if (l >= left) return { x: line[k].x + (line[j].x - line[k].x) * left / l, y: line[k].y + (line[j].y - line[k].y) * left / l }; left -= l; k = j; if (k === i) return line[i]; } }
function mul(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const [out, fam, config, ...seeds] = process.argv.slice(2);
const NUDGE = process.env.NUDGE === '1';
for (const s of seeds) {
  const seed = Number(s); const file = `${out}/${fam}-${config}-${s}.json`;
  if (existsSync(file)) continue;
  const reg = L.createRegistry(); L.registerBase(reg);
  let bp = BP[fam];
  if (config === 'coarse') { const wl = loadWorkLimits(); reg.river.set('coarse', Object.freeze({ rivers(b: any, t: any, w: any, ctx: any, k: any) { return riverStrategy({ hydroCoarsen: true, hydroCellsLimit: B.hydroCellsLimit(t, ctx.tables, ctx.rung.rung, wl) }).rivers(b, t, w, ctx, k); } })); bp = { ...bp, river: 'coarse' }; }
  const rec: any = { fam, config, seed, refused: {} };
  const pr = reg.products.get('base');
  const kept = pr.stages.map((x: any) => ['S1', 'S2', 'S3', 'S4', 'S5'].includes(stageText(x.id)) ? Object.freeze({ ...x, inputsOf: (m: any, sc: any) => x.inputsOf(m, sc), run(i: any, ctx: any) { const r = x.run(i, ctx); if (!r.ok) rec.refused[stageText(x.id)] = `${r.code} ${r.detail}`; return r; } }) : Object.freeze({ ...x, run: () => ok({}) }));
  pr.stages.splice(0, pr.stages.length, ...kept);
  const o = L.run(reg, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
  rec.bugs = o.report.bugs.map((b: any) => JSON.stringify(b).slice(0, 300));
  const st = o.model.data.get('s5.growth'); rec.walls = st?.stages?.map((q: any) => q.trace === null || q.trace === undefined ? null : q.trace.traced.report.rungs);
  rec.course = o.model.data.get('s3.commit')?.traced.report.course;
  writeFileSync(file, JSON.stringify(rec));
}
