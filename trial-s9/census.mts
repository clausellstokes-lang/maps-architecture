// S1 census of the 4 000 rivers. usage: node census-<tag>.mjs <out.jsonl> <part> <parts> <list|all> [bodies dir]
import { baseArena, createRegistry, registerBase, run } from '@plat/layout';
import { stageText, levelDigest, booleans, buffer } from '@plat/kernel';
import { s1Stage, waterPolygons, reachOf, outerRing } from '@plat/site';
import { chainOf, simplifyChain, fastRings } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/polygons.ts';
import { coarseRiverStrategy } from '/home/user/maps-scratch/s9-wt/plat/bench/src/site/compose.ts';
import { RELIEF_60, RELIEF_3000, riverOn } from '/home/user/maps-scratch/s9-wt/plat/bench/src/site/fixtures.ts';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [out, partS, partsS, list, bodiesOut] = process.argv.slice(2);
const part = Number(partS), parts = Number(partsS);
const KEY = { layer: 'ground', part: 0 } as const;
const sha = (x: unknown): string => createHash('sha256').update(typeof x === 'string' ? x : JSON.stringify(x, (_k, v) => (ArrayBuffer.isView(v) ? Array.from(v as never) : v))).digest('hex').slice(0, 16);
type Q = { x: number; y: number };
const area = (rs: readonly (readonly Q[])[]): number => { let s = 0; for (const r of rs) for (let i = 0; i < r.length; i += 1) { const b = r[(i + 1) % r.length]; s += r[i].x * b.y - b.x * r[i].y; } return Math.round(s / 2000) / 10; };
const psd = (p: Q, a: Q, b: Q): number => { const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2; const u = l2 === 0 ? 0 : Math.min(1, Math.max(0, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l2)); return Math.hypot(a.x + (b.x - a.x) * u - p.x, a.y + (b.y - a.y) * u - p.y); };
/** What the rings show at the map's edge and at their corners. */
export function look(rings: readonly (readonly Q[])[], course: readonly Q[], reach: Q) {
  const R = reach.x;
  const ends: any[] = [];
  for (const [nm, e] of [['in', course[0]], ['out', course[course.length - 1]]] as const) {
    for (const ax of ['x', 'y'] as const) {
      if (Math.abs(e[ax]) !== reach[ax]) continue;
      const al = ax === 'x' ? 'y' : 'x';
      let held = 0;
      for (const r of rings) for (let i = 0; i < r.length; i += 1) { const a = r[i], b = r[(i + 1) % r.length]; if (a[ax] !== e[ax] || b[ax] !== e[ax]) continue; if (Math.min(a[al], b[al]) - 1 <= e[al] && e[al] <= Math.max(a[al], b[al]) + 1) held = Math.max(held, Math.abs(a[al] - b[al])); }
      ends.push([nm, ax, held]);
    }
  }
  // a segment beside a side, not on it: both ends within 1 m of the side, one at least off it, over 10 m long
  const beside: any[] = [];
  const pairs: any[] = [];
  let near = 0;
  for (const r of rings) {
    const n = r.length;
    for (let i = 0; i < n; i += 1) {
      const a = r[i], b = r[(i + 1) % n];
      for (const ax of ['x', 'y'] as const) {
        const ga = reach[ax] - Math.abs(a[ax]), gb = reach[ax] - Math.abs(b[ax]);
        if (ga > 0 && ga < 60) near += 1;
        if (Math.sign(a[ax]) === Math.sign(b[ax]) && ga < 100 && gb < 100 && ga + gb > 0 && Math.hypot(a.x - b.x, a.y - b.y) > 1000) beside.push([ax, ga, gb, Math.round(Math.hypot(a.x - b.x, a.y - b.y)), a.x, a.y]);
      }
      const len = Math.hypot(a.x - b.x, a.y - b.y);
      if (len >= 60) continue;
      // the short edge ab at the corner b (next c) and at the corner a (before z)
      for (const [v, w, z] of [[a, b, r[(i + 2) % n]], [b, a, r[(i + n - 1) % n]]] as const) {
        const ux = v.x - w.x, uy = v.y - w.y, wx = z.x - w.x, wy = z.y - w.y;
        const ang = (Math.atan2(Math.abs(ux * wy - uy * wx), ux * wx + uy * wy) * 180) / Math.PI;
        if (ang < 60) pairs.push([+len.toFixed(1), +ang.toFixed(1), +psd(v, w, z).toFixed(1), w.x, w.y]);
      }
    }
  }
  void R;
  return { ends, beside, near, pairs };
}
const ids: { kind: string; cfg: string; seed: number }[] = [];
if (list === 'all') { for (let s = 0; s < 1000; s += 1) for (const kind of ['relief-60', 'relief-3000']) for (const cfg of ['default', 'coarse']) ids.push({ kind, cfg, seed: s }); } else for (const x of readFileSync(list, 'utf8').trim().split('\n')) { const [kind, cfg, s] = x.trim().split(/\s+/); ids.push({ kind, cfg, seed: Number(s) }); }
const done = new Set<string>(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter((l) => l.endsWith('}')).map((l) => JSON.parse(l).id) : []);
ids.forEach((q, i) => {
  if (i % parts !== part) return;
  const id = `${q.kind} ${q.cfg} ${q.seed}`;
  if (done.has(id)) return;
  const base = { ...riverOn(q.kind === 'relief-60' ? RELIEF_60 : RELIEF_3000), ...(q.cfg === 'coarse' ? { river: 'coarse' } : {}) };
  const registry = createRegistry(); registerBase(registry); if (q.cfg === 'coarse') registry.river.set('coarse', coarseRiverStrategy({} as never));
  const stages = registry.products.get('base')!.stages as any[];
  const rec: any = { id };
  let bodies: any = null;
  stages.forEach((s, k) => {
    if (stageText(s.id) !== 'S1') { stages[k] = { ...s, inputsOf: () => null }; return; }
    stages[k] = { ...s, run: (inp: any, ctx: any) => {
      const bp = inp.bp; const K = ctx.kernel; const item = s1Stage(); (globalThis as any).__folds = 0; let t = performance.now(); const lap = (): number => { const u = performance.now(); const d = Math.round(u - t); t = u; return d; };
      const terrain = registry.terrain.get(bp.terrain ?? 'base')!.terrain({ size: bp.size, site: bp.site }, ctx, K); if (!terrain.ok) { rec.refused = [terrain.code, terrain.detail]; return terrain; }
      rec.msT = lap();
      const river = bp.site.river ?? null;
      const water = registry.river.get(bp.river ?? 'base')!.rivers({ size: bp.size, site: { river } }, terrain.value, { bodies: [], bridges: [] }, ctx, K); if (!water.ok) { rec.refused = [water.code, water.detail]; return water; }
      rec.msH = lap();
      bodies = water.value.bodies.map((b: any) => ({ ...b, widthProfile: Array.from(b.widthProfile) }));
      const s1 = item.run(item.inputsOf({ terrain: terrain.value, water: water.value, ...(river?.mouth === undefined ? {} : { mouth: river.mouth }), kernel: K } as never, { kind: 'all' } as never), ctx) as any;
      rec.msS1 = lap();
      rec.folds = (globalThis as any).__folds; rec.nBodies = water.value.bodies.length; rec.mouth = river?.mouth ?? null;
      const plat = K.plat(KEY); const reach = reachOf(plat.frame);
      const src = water.value.bodies;
      if (!s1.ok) { rec.refused = [s1.code, s1.detail]; }
      else {
        const o = s1.value; rec.dropped = o.report.dropped; rec.fallbacks = o.report.fallbacks; rec.retried = o.report.retried; rec.warn = o.report.warnings; rec.stageEnd = o.report.stageEnd.filter((x: any) => !x.holds).length;
        rec.dL0 = levelDigest(plat, 0); 
        rec.dOut = sha([o.water, o.land.map((c: any) => [c.id, c.face]), o.sites, o.terrain.outfalls, o.report]);
        rec.nOut = o.terrain.outfalls.length; rec.nSites = o.sites.length;
      }
      const p = waterPolygons(src, reach, { slowOnly: rec.retried === true, mouth: 'none' }) as any;
      if (p.ok) {
        const rings = p.value.reaches.flatMap((r: any) => r.parts.flatMap((x: any) => x.rings));
        rec.dR = sha(rings); rec.nR = rings.map((r: any) => r.length); rec.area = area(rings);
        Object.assign(rec, look(rings, src[0].course, reach));
        const slow = p.value.fallbacks.length > 0;
        rec.rung = rec.refused ? 'refused' : rec.retried ? 'retried' : !slow ? 'fast' : p.value.fallbacks.some((f: any) => f.why.startsWith('mended')) ? 'mended' : 'kernel';
        // the wedge: against the kernel's own clip where the river left the fast ring, or an end is not held
        const ch = chainOf(src[0], reach, [])!; const sm = simplifyChain(ch.pts, ch.half);
        const fast = fastRings(src[0], sm, ch, src, reach, []); if (typeof fast === 'string') rec.fast = fast; else { const l = look(fast, src[0].course, reach); rec.fastPairs = l.pairs; }
        if (rec.rung !== 'fast' || rec.ends.some((e: any) => e[2] === 0)) { const b = buffer([sm.pts], sm.half, 'round', 'round') as any; const c = b.ok ? (booleans('intersection', b.value, [outerRing(reach)], 'nonzero') as any) : b; rec.clip = c.ok ? area(c.value) : c.code; }
      }
      rec.msL = lap();
      return { ok: false, code: 'E_OUT_OF_RANGE', detail: 'census: S1 read', warnings: [] };
    } };
  });
  try { run(registry, { ...base, seed: q.seed } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] }); } catch (e) { if (rec.msL === undefined && rec.refused === undefined) rec.thrown = String((e as Error).stack).slice(0, 600); }
  if (bodiesOut) appendFileSync(bodiesOut, JSON.stringify({ id, bodies }) + '\n');
  appendFileSync(out, JSON.stringify(rec) + '\n');
});
