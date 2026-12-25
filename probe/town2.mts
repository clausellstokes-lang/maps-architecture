// town.mts <plat dir> <store dir> <until: S3|S4|S5> <family> <seed>...  : one JSON a town, resumable
import { existsSync, mkdirSync, writeFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [plat, store, until, family, ...seeds] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const S: any = await import(`${plat}/packages/site/src/index.ts`);
const T: any = await import(`${plat}/packages/tables/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const river = L.RIVER_BLUEPRINT;
const relief60 = { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' };
const relief3000 = { ...river, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: 3000 }], river: river.site.river ?? null }, terrain: 'base' };
const flat = L.FLAT_BLUEPRINT;
const test = (b: any) => ({ ...b, size: { ...b.size, areaHa: 900 }, walledHa: 30 });
const FAM: Record<string, any> = {
  flat, river, relief60, relief3000,
  relief60c: { ...relief60, river: 'coarse' }, relief3000c: { ...relief3000, river: 'coarse' },
  relief60t: test(relief60), rivert: test(river),
  flat240: { ...flat, size: { ...flat.size, areaHa: 240 }, walledHa: 220 },
  flat300: { ...flat, size: { ...flat.size, areaHa: 300 }, walledHa: 220 },
  flat400: { ...flat, size: { ...flat.size, areaHa: 400 }, walledHa: 220 },
  smallriver: { ...river, size: { ...river.size, areaHa: 30 }, walledHa: 6 },
};
const bp = FAM[family];
if (bp === undefined) throw new Error(family);
const wl = T.loadWorkLimits();
const coarse = Object.freeze({ rivers(b: any, terrain: any, water: any, ctx: any, k: any) { return S.riverStrategy({ hydroCoarsen: true, hydroCellsLimit: L.hydroCellsLimit(terrain, ctx.tables, ctx.rung.rung, wl) }).rivers(b, terrain, water, ctx, k); } });
const R = 180 / Math.PI;
/** the outward turns over 60 deg along a CCW ring, arms of 25 m, sampled at the vertices */
function corners(ring: any[], arm = 2500): { n: number; worst: number; at: number[] } {
  const m = ring.length; if (m < 3) return { n: 0, worst: 0, at: [] };
  const walk = (i: number, dir: number) => { let left = arm; let p = ring[i]; let j = i; for (let s = 0; s < 2 * m; s++) { const q = ring[(j + dir + m) % m]; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d >= left) return { x: p.x + (q.x - p.x) * left / d, y: p.y + (q.y - p.y) * left / d }; left -= d; p = q; j = (j + dir + m) % m; } return p; };
  let n = 0; let worst = 0; let at = [0, 0];
  for (let i = 0; i < m; i++) { const a = walk(i, -1); const b = walk(i, 1); const p = ring[i]; const t = Math.atan2((p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x), (p.x - a.x) * (b.x - p.x) + (p.y - a.y) * (b.y - p.y)) * R; if (t > 60) n++; if (t > worst) { worst = t; at = [p.x, p.y]; } }
  return { n, worst: Math.round(worst * 10) / 10, at };
}
mkdirSync(`${store}/${family}`, { recursive: true });
for (const seedText of seeds) {
  const out = `${store}/${family}/${seedText}.json`;
  if (existsSync(out)) continue;
  const reg = L.createRegistry(); L.registerBase(reg); reg.river.set('coarse', coarse);
  const details: string[] = []; const stageMs: Record<string, number> = {};
  const product = reg.products.get('base');
  const keep = until === 'S3' ? ['S1', 'S3'] : until === 'S4' ? ['S1', 'S3', 'S4'] : ['S1', 'S3', 'S4', 'S5'];
  const kept = product.stages.map((s: any) => (keep.includes(K.stageText(s.id)) ? Object.freeze({ ...s, run: (...a: any[]) => { const t1 = performance.now(); const q = s.run(...a); stageMs[K.stageText(s.id)] = Math.round(performance.now() - t1); if (!q.ok) details.push(`${K.stageText(s.id)} ${q.code} ${q.detail}`); return q; } }) : Object.freeze({ ...s, run: () => K.ok({}) })));
  product.stages.splice(0, product.stages.length, ...kept);
  let rec: any = { family, seed: Number(seedText), until };
  const t0 = performance.now();
  try {
    const r = L.run(reg, { ...bp, seed: Number(seedText) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
    rec.bugs = r.report.bugs.map((b: any) => ({ stage: b.stage, cls: b.cls, detail: b.detail ?? b.message ?? b.text ?? null, all: JSON.stringify(b).slice(0, 600) }));
    rec.details = details;
    const s = r.model.data.get('s3.slice') ?? null;
    if (s !== null) {
      const l = s.levelSet;
      rec.slice = { n: s.n, gates: s.gates.map((g: any) => [g.ordinal, g.at.x, g.at.y, g.bearingCdeg, g.routeIndex]), rungs: s.report.gateRungs, unserved: s.report.unserved.length, dropped: s.report.gatesDropped, capped: s.threshold.capped, landCells: Math.round(l.landCm2 / s.lattice.cellAreaCm2), askedCells: Math.round(s.threshold.landCm2 / s.lattice.cellAreaCm2), rings: l.rings, passes: l.smoothPasses, corners: corners(l.outline), contourCorners: corners(l.contour), level: l.rounded?.level ?? null };
      rec.slice.nearCm = s.report.nearCm ?? null; rec.slice.meet = s.report.meetAgain ?? null; rec.slice.minGate = Math.round(Math.min(...s.gates.flatMap((g: any, i: number) => s.gates.slice(0, i).map((h: any) => Math.hypot(g.at.x - h.at.x, g.at.y - h.at.y)))) / 100);
      rec.digest = createHash('sha256').update(JSON.stringify([s.picks, s.routes.map((q: any) => q.nodes), [...l.selected].join(''), l.contour, l.outline, s.gates])).digest('hex').slice(0, 16);
    }
    const g = r.model.data.get('s5.growth') ?? null;
    if (g !== null) rec.s5 = g.stages.map((st: any) => ({ k: st.k, wall: st.wall === null ? null : st.wall.length, corners: st.boundary === null ? null : corners(st.boundary.set.outline), unserved: (st.unserved ?? []).length }));
  } catch (e: any) { rec.threw = String(e?.stack ?? e).slice(0, 800); }
  rec.stageMs = stageMs; rec.ms = Math.round(performance.now() - t0);
  writeFileSync(out + '.tmp', JSON.stringify(rec)); renameSync(out + '.tmp', out);
}
