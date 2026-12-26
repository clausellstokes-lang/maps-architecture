// reach.mts <plat> <flat|river> <seed> <out>: where a road's land lies beyond its reach (census: beyond reach), what the field says there.
import { writeFileSync } from 'node:fs';
const [plat, name, seedS, file] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
let bp: any = name === 'flat' ? { ...L.FLAT_BLUEPRINT } : { ...L.RIVER_BLUEPRINT };
bp.rings = 'drawn';
const registry = L.createRegistry();
L.registerBase(registry);
const stages = registry.products.get('base')?.stages ?? [];
const cut = stages.findIndex((s: any) => K.stageText(s.id) === 'S6');
stages.splice(cut, stages.length - cut);
const out = L.run(registry, { ...bp, seed: Number(seedS) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
const st = out.model.data.get('s5.growth');
const last = st.stages.at(-1);
const b = last.boundary;
const src = b.source;
const lat = src.lattice;
const rec: any = { bugs: out.report.bugs.length, keys: Object.keys(b), spacing: lat.spacingCm, cell: lat.cellAreaCm2, topUp: out.model.data.get('s5')?.capacity?.at(-1)?.topUp };
const o = last.outside;
rec.roads = o.roads;
const inRing = (ring: any[], p: any): boolean => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) { const [a, q] = [ring[i], ring[j]]; if (a.y > p.y !== q.y > p.y && p.x < ((q.x - a.x) * (p.y - a.y)) / (q.y - a.y) + a.x) c = !c; } return c; };
const g = lat.graph;
rec.per = [];
for (const r of o.roads) {
  if (!(r.farthestCm > r.reachCm)) continue;
  let n = 0, inf = 0, fin = 0, inside = 0, far = 0; const nb: Record<string, number> = {}; const sample: any[] = [];
  src.from.forEach((i: number, u: number) => {
    if (i !== r.place || b.set.selected[u] !== 1 || lat.interior[u] !== 1 || lat.water[u] !== 0) return;
    n += 1;
    if (src.T[u] === Infinity) {
      inf += 1;
      if (inRing(b.set.outline, lat.points[u])) inside += 1;
      for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) { const v = g.targets[e]; const k = b.set.selected[v] !== 1 ? 'unselected' : src.T[v] === Infinity ? `inf:${src.from[v]}` : `fin:${src.from[v]}`; nb[k] = (nb[k] ?? 0) + 1; }
      const wallRing = st.stages.filter((x: any) => x.wall !== null).at(-1).wall;
      let dw = Infinity; for (let i = 0; i < wallRing.length; i += 1) { const [p0, p1] = [wallRing[i], wallRing[(i + 1) % wallRing.length]]; const [dx, dy] = [p1.x - p0.x, p1.y - p0.y]; const t = Math.max(0, Math.min(1, ((lat.points[u].x - p0.x) * dx + (lat.points[u].y - p0.y) * dy) / (dx * dx + dy * dy))); dw = Math.min(dw, Math.hypot(lat.points[u].x - p0.x - t * dx, lat.points[u].y - p0.y - t * dy)); }
      const ns: any[] = []; for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) { const v = g.targets[e]; ns.push([src.from[v], src.T[v], b.field ? b.field.T[v] : null, b.set.selected[v]]); }
      if (sample.length < 6) sample.push({ at: lat.points[u], toWallCm: dw, neighbours: ns, rows: o.rows.rows });
    } else fin += 1;
  });
  rec.per.push({ place: r.place, reachCm: r.reachCm, farthestCm: r.farthestCm, selected: n, selectedAtInfinity: inf, selectedFinite: fin, infinityInsideOutline: inside, neighboursOfInfinity: nb, sample });
}
let allInf = 0; let sel = 0;
for (let u = 0; u < g.n; u += 1) if (b.set.selected[u] === 1 && lat.interior[u] === 1 && lat.water[u] === 0) { sel += 1; if (src.T[u] === Infinity) allInf += 1; }
rec.selected = sel; rec.selectedAtInfinity = allInf; rec.threshold = b.threshold; rec.landCm2 = b.landCm2; rec.addedCm2 = b.addedCm2; rec.askedCm2 = b.askedCm2;
writeFileSync(file, JSON.stringify(rec, null, 1));
