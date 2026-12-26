// usage: ROOT=<plat dir>; exports town(). The builder's harness (build-M0-c-04-fix-s16/probe/town.mts) copied by the closing check, with the `coarse` river configuration of test/growth/s5ab/sitefix.ts added (o.river === 'coarse').
import { createHash } from 'node:crypto';
const ROOT = process.env.ROOT ?? '/home/user/maps-architecture/plat';
export const L: any = await import(`${ROOT}/packages/layout/src/index.ts`);
export const K: any = await import(`${ROOT}/packages/kernel/src/index.ts`);
export const Sup: any = await import(`${ROOT}/packages/layout/test/siting/support.ts`);
export const Slice: any = await import(`${ROOT}/packages/layout/src/siting/slice.ts`);
export const Commit: any = await import(`${ROOT}/packages/layout/src/enceinte/commit.ts`);
const Base: any = await import(`${ROOT}/packages/layout/src/pipeline/base.ts`);
const T: any = await import(`${ROOT}/packages/tables/src/index.ts`);
const D: any = await import(`${ROOT}/packages/layout/src/districts/table.ts`);
const S: any = await import(`${ROOT}/packages/site/src/index.ts`);
export function tablesFor(widthM?: number): any {
  const base = T.tableView(T.TABLE_IDS, [D.s6Table()]);
  if (widthM === undefined) return base;
  const t = base.table('terrain'); const rows: any = {};
  for (const [rk, row] of t.rows) { const out: any = {}; for (const [ck, c] of row) out[ck] = { ...c, value: ck === 'widthBandM.river' ? [widthM, widthM] : c.value }; rows[rk] = out; }
  const nt = T.parseTable('terrain', { table: 'terrain', version: t.version, section: t.section, rows });
  return Object.assign(Object.create(base), { table: (id: string) => (id === 'terrain' ? nt : base.table(id)) });
}
export const FIX: any = { flat: L.FLAT_BLUEPRINT, river: L.RIVER_BLUEPRINT, relief: Sup.RELIEF_60 };
export function atRiver(site: any, water: any, seed: number, centre: number[]): any {
  const w = site.frame.widthCm * 0.25;
  const mid = water.decks.filter((d: any) => Math.abs(d.a.x + d.b.x) < 2 * w && Math.abs(d.a.y + d.b.y) < 2 * w).sort((p: any, q: any) => (p.id < q.id ? -1 : 1));
  if (mid.length === 0) return null;
  const u = (k: number): number => { let h = (seed * 2654435761 + k * 40503) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  for (let k = 0; k < 60; k += 1) {
    const d = mid[Math.floor(u(5 * k) * mid.length)]; const [p, q] = u(5 * k + 1) < 0.5 ? [d.a, d.b] : [d.b, d.a];
    const l = Math.hypot(p.x - q.x, p.y - q.y); const ux = (p.x - q.x) / l; const uy = (p.y - q.y) / l;
    const out = (centre[0] + (centre[1] - centre[0]) * u(5 * k + 2)) * 100; const along = (u(5 * k + 3) - 0.5) * 30000;
    const c = { x: Math.round(p.x + ux * out - uy * along), y: Math.round(p.y + uy * out + ux * along) };
    let near = Infinity; let wet = false;
    for (const f of water.faces) f.forEach((a: any, i: number) => { const b = f[i + 1 === f.length ? 0 : i + 1]; const ex = b.x - a.x; const ey = b.y - a.y; const s = Math.max(0, Math.min(1, ((c.x - a.x) * ex + (c.y - a.y) * ey) / (ex * ex + ey * ey || 1))); near = Math.min(near, Math.hypot(c.x - a.x - s * ex, c.y - a.y - s * ey)); if (a.y > c.y !== b.y > c.y && c.x < ((b.x - a.x) * (c.y - a.y)) / (b.y - a.y) + a.x) wet = !wet; });
    if (wet || near < centre[0] * 100 * 0.95) continue;
    return c;
  }
  return null;
}
/** o: { fix, seed, widthM, limitM, between, rings, centre:[lo,hi]|{x,y}, area, walled, upTo } */
export function town(o: any): any {
  const tables = tablesFor(o.widthM);
  const bp = { ...FIX[o.fix], ...(o.area ? { size: { ...FIX[o.fix].size, areaHa: o.area } } : {}), ...(o.walled ? { walledHa: o.walled } : {}), ...(o.rings ? { rings: o.rings } : {}), ...(o.river === 'coarse' ? { river: 'coarse' } : {}), seed: o.seed };
  const registry = L.createRegistry(); L.registerBase(registry);
  if (o.river === 'coarse') { const wl = T.loadWorkLimits(); registry.river.set('coarse', Object.freeze({ rivers(bp0: any, terrain: any, water: any, ctx: any, k: any) { const limit = L.hydroCellsLimit(terrain, ctx.tables, ctx.rung.rung, wl); return S.riverStrategy({ hydroCoarsen: true, hydroCellsLimit: limit }).rivers(bp0, terrain, water, ctx, k); } })); }
  const product = registry.products.get('base');
  const last = o.upTo ?? 'S4'; const keep = ['S1', 'S3', 'S4', 'S5', 'S6', 'S8']; const on = keep.slice(0, keep.indexOf(last) + 1);
  let centre: any = null; let bare: any = null; let ms = 0;
  const stages = product.stages.map((s: any) => {
    const id = K.stageText(s.id);
    if (!on.includes(id)) return Object.freeze({ ...s, run: () => K.ok({}) });
    if (id !== 'S3') return s;
    return Object.freeze({ ...s, run: (input: any, ctx: any) => {
      const plan = Base.waterPlanOf(ctx.kernel, input.water); if (!plan.ok) return plan;
      let site = Base.baseSite(input.bp, input.terrain, plan.value, ctx);
      if (Array.isArray(o.centre)) { centre = atRiver(site, plan.value, o.seed, o.centre); if (centre !== null) site = { ...site, centre }; } else if (o.centre) { centre = o.centre; site = { ...site, centre }; }
      site = { ...site, land: { ...site.land, ...(o.limitM === undefined ? {} : { riverLimitM: o.limitM }), ...(o.between === undefined ? {} : { between: o.between }) } };
      const t0 = Date.now(); const slice = L.s3Slice(site, o.slice ?? {}); ms = Date.now() - t0; bare = slice;
      const c = Commit.commitS3Slice(slice, ctx.kernel, { outerRing: 'present', water: input.water });
      if (!c.ok) return c;
      return K.ok({ s3: { site }, 's3.slice': c.value.slice, 's3.commit': c.value, reservations: [c.value.plaza], enceintes: [c.value.enceinte], gates: c.value.gates.slice() }, c.warnings);
    } });
  });
  product.stages.splice(0, product.stages.length, ...stages);
  const out = L.run(registry, bp, { kind: 'all' }, { arenas: () => [L.baseArena(bp, tables)], tables });
  return { out, bugs: out.report.bugs.map((b: any) => `${b.stage} ${b.cls} ${b.detail ?? b.message ?? ''}`), slice: out.model.data.get('s3.slice'), commit: out.model.data.get('s3.commit'), bare, centre, ms, s4: out.model.data };
}
export function digest(s: any): string {
  const l = s.levelSet; const { river, ...report } = s.report;
  const set = { t: l.t, selected: [...l.selected].join(''), filled: l.filled, landCm2: l.landCm2, contour: l.contour, contourEdges: l.contourEdges, rings: l.rings, outline: l.outline, smoothPasses: l.smoothPasses };
  return createHash('sha256').update(JSON.stringify([s.n, s.picks, s.routes, s.solvedRoutes.map((r: any) => r.nodes), [...s.field.T], s.threshold, set, s.gates, s.gateSites, s.destinations, report])).digest('hex').slice(0, 16);
}
