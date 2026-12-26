// usage: tsx --conditions=plat-source town.mts <plat dir> <store dir> <town> [<town> ...]   town: flat:5 river:31 relief-60:13 coarse:4 relief-3000:11 small:3
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [PLAT, OUT, ...names] = process.argv.slice(2);
const L = await import(`${PLAT}/packages/layout/src/index.ts`);
const K = await import(`${PLAT}/packages/kernel/src/index.ts`);
const F = await import(`${PLAT}/packages/layout/test/growth/s5ab/sitefix.ts`);
const S = await import(`${PLAT}/packages/layout/test/growth/s5ab/support.ts`);
const SITE = await import(`${PLAT}/packages/site/src/index.ts`);
const T = await import(`${PLAT}/packages/tables/src/index.ts`);
const { faceRings, idOf, isFaceLive, stageText } = K;
const bps: Record<string, any> = { flat: L.FLAT_BLUEPRINT, river: L.RIVER_BLUEPRINT, 'relief-60': F.RELIEF_60, coarse: { ...F.RELIEF_60, river: 'coarse' }, 'relief-3000': F.RELIEF_3000, small: { ...L.RIVER_BLUEPRINT, size: { ...L.RIVER_BLUEPRINT.size, areaHa: 30 }, walledHa: 6 }, bend: { ...L.RIVER_BLUEPRINT, size: { ...L.RIVER_BLUEPRINT.size, areaHa: 900 }, walledHa: 45, rings: { walls: 2, growth: 1.6, riverLimitM: 1000 } } };
const sha = (x: unknown): string => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 12);
type Pt = { x: number; y: number };
for (const name of names) {
  const file = `${OUT}/${name.replace(':', '-')}.json`;
  if (existsSync(file)) continue;
  const [fam, sd] = name.split(':');
  const bp = fam === 'bend' ? bps.bend : { ...bps[fam], rings: 'drawn' };
  const registry = L.createRegistry();
  L.registerBase(registry);
  if (fam === 'coarse') {
    const wl = T.loadWorkLimits();
    registry.river.set('coarse', Object.freeze({ rivers: (b: any, terrain: any, water: any, ctx: any, k: any) => SITE.riverStrategy({ hydroCoarsen: true, hydroCellsLimit: L.hydroCellsLimit(terrain, ctx.tables, ctx.rung.rung, wl) }).rivers(b, terrain, water, ctx, k) }));
  }
  const stages = registry.products.get('base').stages;
  stages.splice(stages.findIndex((s: any) => stageText(s.id) === 'S8'), 1);
  const t0 = Date.now();
  const out = L.run(registry, { ...bp, seed: Number(sd) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
  const rec: any = { name, ms: Date.now() - t0, refused: out.report.bugs.map((b: any) => `${b.stage} ${b.cls} ${String(b.detail ?? '').slice(0, 300)}`), warnings: Object.fromEntries(out.report.stages.map((s: any) => [s.name, s.warnings])) };
  const g = out.model.data.get('s5.growth');
  const s6 = out.model.data.get('s6');
  const plat = out.model.plats.get('ground/0');
  if (g !== undefined) {
    const l = g.slice.lattice, bank = g.slice.bankLater, cell = l.cellAreaCm2 / 1e8;
    const last = g.stages[g.stages.length - 1], b = last.boundary;
    rec.stages = g.stages.length;
    rec.bank = bank !== null && bank !== undefined;
    rec.walled = sha(g.stages.filter((s: any) => s.walled).map((s: any) => [s.boundary?.set.outline, s.wall, s.gates, s.roads.map((r: any) => r.points)]));
    rec.lastUnwalled = !last.walled;
    if (!last.walled && b !== null) {
      rec.lastDigest = sha([b.set.outline, last.roads.map((r: any) => r.points)]);
      rec.roads = last.roads.length;
      rec.picks = last.picks.length;
      rec.unserved = last.unserved;
      rec.outside = last.outside?.roads.map((r: any) => [r.place, r.weight, +r.landHa.toFixed(2)]);
      rec.long = last.longBridges;
      const sel = b.set.selected;
      if (bank) rec.farHa = +(sel.reduce((n: number, v: number, i: number) => n + (v === 1 && l.water[i] === 0 && bank.own[i] !== 1 ? 1 : 0), 0) * cell).toFixed(2);
      // parts of the selection
      const seen = new Uint8Array(sel.length); const parts: number[] = [];
      for (let i = 0; i < sel.length; i += 1) if (sel[i] === 1 && seen[i] === 0) { let n = 0; const st = [i]; seen[i] = 1; while (st.length) { const u = st.pop()!; if (l.water[u] === 0) n += 1; for (let d = 0; d < 6; d += 1) { const v = l.adjacency[6 * u + d]; if (v !== -1 && sel[v] === 1 && seen[v] === 0) { seen[v] = 1; st.push(v); } } } parts.push(+(n * cell).toFixed(2)); }
      rec.parts = parts.sort((a, b) => b - a);
      rec.notInOutline = l.points.filter((p: Pt, i: number) => sel[i] === 1 && l.water[i] === 0 && !S.insideRing(b.set.outline, p)).length;
      const wall = g.stages.filter((s: any) => s.wall !== null).at(-1)?.wall;
      if (wall !== undefined) {
        const gates = g.ways.filter((w: any) => w.growthStage < g.stages.length && (w.class === 'primary' || w.class === 'through')).flatMap((w: any) => S.meetings(S.roleEdges(g.kernel.plat(g.key), 'way').get(w.id) ?? [], wall));
        rec.near = last.roads.map((r: any) => { let m = Infinity; for (let i = 1; i < r.points.length; i += 1) { const [p, q] = [r.points[i - 1], r.points[i]]; const n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 500)); for (let j = 0; j <= n; j += 1) { const c = { x: p.x + (j / n) * (q.x - p.x), y: p.y + (j / n) * (q.y - p.y) }; if (gates.every((x: Pt) => Math.hypot(x.x - c.x, x.y - c.y) > 8000)) m = Math.min(m, S.ringDist(c, wall)); } } return Math.round(m / 100); });
      }
    }
    if (s6 !== undefined && plat !== undefined) {
      const lastW = [...g.stages].reverse().find((s: any) => s.wall !== null);
      const commit = out.model.data.get('s3.commit');
      const wg = lastW === undefined ? [] : (lastW.trace ?? commit).waterGates;
      const edges = S.roleEdges(plat, 'wall_gate');
      rec.gates = wg.map((x: any) => (edges.get(x.id) ?? []).length);
      rec.nd = s6.districts.length; rec.quarters = s6.quarters?.length;
      if (lastW !== undefined) {
        const open: Record<string, [number, number]> = {};
        const ds = new Set(s6.districts.map((d: any) => d.id));
        for (let f = 0; f < plat.slots.face[1].top; f += 1) {
          if (!isFaceLive(plat, 1, f)) continue;
          const h = plat.faces[1].owner[f]; const id = h < 0 ? 'none' : idOf(plat, h);
          if (ds.has(id)) continue;
          const rings = faceRings(plat, 1, f); const r = rings[0];
          if (r.length < 3) continue;
          // an inner point: midpoints between rings on a scan line
          const ys = [...new Set(rings.flatMap((q: Pt[]) => q.map((p) => p.y)))].sort((a: any, b: any) => a - b) as number[];
          let best: Pt | null = null, w = 0;
          for (let k = 0; k + 1 < ys.length; k += 1) { const y = (ys[k] + ys[k + 1]) / 2; const xs: number[] = []; for (const q of rings) for (let i = 0; i < q.length; i += 1) { const [a, c] = [q[i], q[(i + 1) % q.length]]; if (a.y < y !== c.y < y) xs.push(a.x + ((y - a.y) / (c.y - a.y)) * (c.x - a.x)); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > w) { w = xs[i + 1] - xs[i]; best = { x: (xs[i] + xs[i + 1]) / 2, y }; } }
          if (best === null || !S.insideRing(lastW.wall, best)) continue;
          const a2 = rings.reduce((s: number, q: Pt[]) => s + q.reduce((t, p, i) => t + p.x * q[(i + 1) % q.length].y - q[(i + 1) % q.length].x * p.y, 0), 0);
          const key = id.replace(/\d+/g, '#'); const o = (open[key] ??= [0, 0]); o[0] += a2 / 2e8; o[1] += 1;
        }
        rec.open = Object.fromEntries(Object.entries(open).map(([k, [a, n]]) => [k, [+a.toFixed(3), n]]));
      }
      rec.s6Digest = sha([s6.districts.map((d: any) => d.id), s6.perimeter ?? s6.report]);
    }
  }
  writeFileSync(file + '.new', JSON.stringify(rec)); renameSync(file + '.new', file);
  console.log(JSON.stringify(rec));
}
