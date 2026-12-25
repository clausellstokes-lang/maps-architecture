// check/M0-c-01-close-s9's own town probe: town.mts <plat dir> <store> <until S3|S5> <family> <seed>...   one JSON a town, resumable.
// The plat dir is the probe mirror m3, whose pipeline/base.ts keeps the slice in globalThis.__slice (siting untouched), so a
// town S3 refuses still shows the edge the slice hands on.
import { existsSync, mkdirSync, writeFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [plat, store, until, family, ...seeds] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const S: any = await import(`${plat}/packages/site/src/index.ts`);
const T: any = await import(`${plat}/packages/tables/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const V: any = await import(`${plat}/packages/layout/src/siting/levelset.ts`);
const river = L.RIVER_BLUEPRINT;
const flat = L.FLAT_BLUEPRINT;
const relief60 = { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' };
const relief3000 = { ...river, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: 3000 }], river: river.site.river ?? null }, terrain: 'base' };
const sized = (b: any, areaHa: number, walledHa: number) => ({ ...b, size: { ...b.size, areaHa }, walledHa });
const FAM: Record<string, any> = {
  flat, river, relief60, relief3000, relief60c: { ...relief60, river: 'coarse' },
  relief60t: sized(relief60, 900, 30), rivert: sized(river, 900, 30),
  flat240: sized(flat, 240, 220), flat300: sized(flat, 300, 220), flat400: sized(flat, 400, 220),
  smallriver: sized(river, 30, 6), flatt: sized(flat, 900, 30),
};
const bp = FAM[family];
if (bp === undefined) throw new Error(`no family ${family}`);
const wl = T.loadWorkLimits();
const coarse = Object.freeze({ rivers(b: any, terrain: any, water: any, ctx: any, k: any) { return S.riverStrategy({ hydroCoarsen: true, hydroCellsLimit: L.hydroCellsLimit(terrain, ctx.tables, ctx.rung.rung, wl) }).rivers(b, terrain, water, ctx, k); } });

/** My measure of the sharpest outward (left-to-right on a CCW ring: a turn to the left is inward-convex... ) turn: the ring walked every 2.5 m, chords of 25 m back and ahead. */
function corner(ring: { x: number; y: number }[]): { over60: number; worst: number; at: number[] } {
  const m = ring.length;
  if (m < 3) return { over60: 0, worst: 0, at: [] };
  const cum = [0];
  for (let i = 0; i < m; i += 1) { const a = ring[i]; const b = ring[(i + 1) % m]; cum.push(cum[i] + Math.hypot(b.x - a.x, b.y - a.y)); }
  const len = cum[m];
  const at = (t: number) => { let u = t % len; if (u < 0) u += len; let lo = 0; let hi = m; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= u) lo = mid; else hi = mid; } const a = ring[lo]; const b = ring[(lo + 1) % m]; const d = cum[lo + 1] - cum[lo]; const f = d === 0 ? 0 : (u - cum[lo]) / d; return { x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y) }; };
  // sample points: every vertex and every 250 cm
  const ts: number[] = cum.slice(0, m);
  for (let t = 0; t < len; t += 250) ts.push(t);
  let worst = 0; let where = [0, 0]; let over = 0; let lastOverT = -1e9;
  ts.sort((a, b) => a - b);
  for (const t of ts) {
    const a = at(t - 2500); const p = at(t); const b = at(t + 2500);
    // a CCW ring turns left (positive cross) at a convex, outward-pointing corner
    const cross = (p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x);
    const dot = (p.x - a.x) * (b.x - p.x) + (p.y - a.y) * (b.y - p.y);
    const turn = Math.atan2(cross, dot) * 180 / Math.PI;
    if (turn > worst) { worst = turn; where = [Math.round(p.x), Math.round(p.y)]; }
    if (turn > 60 && t - lastOverT > 5000) { over += 1; lastOverT = t; }
  }
  return { over60: over, worst: Math.round(worst * 10) / 10, at: where };
}
const idx = (ring: any[], p: any) => ring.findIndex((q) => q.x === p.x && q.y === p.y);

function readSlice(s: any): any {
  const l = s.levelSet; const lat = s.lattice;
  let land = 0; for (let i = 0; i < l.selected.length; i += 1) if (lat.water[i] === 0) land += l.selected[i];
  let wantT = 0; for (let i = 0; i < l.selected.length; i += 1) if (lat.interior[i] === 1 && lat.water[i] === 0 && s.field.T[i] <= s.threshold.t) wantT += 1;
  const gates = s.gates.map((g: any) => {
    const r = s.routes.find((q: any) => q.ordinal === g.ordinal);
    const firstOut = r === undefined ? -2 : r.nodes.findIndex((v: number) => l.selected[v] === 0);
    const again = r === undefined ? false : r.nodes.slice(g.routeIndex + 1).some((v: number) => l.selected[v] === 1);
    const cp = V.crossingPoint(lat.points, g.edge[0], g.edge[1], l.rounded);
    return { o: g.ordinal, at: [g.at.x, g.at.y], onContour: idx(l.contour, g.at) >= 0, onOutline: idx(l.outline, g.at) >= 0, atCrossing: cp.x === g.at.x && cp.y === g.at.y, firstExit: firstOut === g.routeIndex + 1, reenters: again, wet: lat.water[g.edge[0]] === 1 || lat.water[g.edge[1]] === 1 };
  });
  const plazaIn = s.plaza.ring.every((q: any) => L.insideRing(l.outline, q));
  return {
    n: s.n, gates, nGates: s.gates.length, rungs: s.report.gateRungs.map((r: any) => r.rung), unserved: s.report.unserved.length, dropped: s.report.gatesDropped, capped: s.threshold.capped,
    landCells: land, thresholdCells: Math.round(s.threshold.landCm2 / lat.cellAreaCm2), dryTleT: wantT, rings: l.rings, simple: L.ringIsSimple(l.outline), ccw: true,
    passes: l.smoothPasses, rounded: l.rounded !== undefined, level: l.rounded?.level ?? null, plazaIn, plazaClear: V.keepsClear(l.outline, [s.plaza.ring]),
    outlineN: l.outline.length, corner: corner(l.outline), contourCorner: corner(l.contour),
    sites: s.gateSites.every((q: any, i: number) => q.at.x === s.gates[i].at.x && q.at.y === s.gates[i].at.y),
    dests: s.gates.every((g: any) => { const d = s.destinations.find((q: any) => q.id === `gate:${g.ordinal}`); return d !== undefined && d.at.x === g.at.x && d.at.y === g.at.y; }),
  };
}

mkdirSync(`${store}/${family}`, { recursive: true });
for (const seedText of seeds) {
  const out = `${store}/${family}/${seedText}.json`;
  if (existsSync(out)) continue;
  const reg = L.createRegistry(); L.registerBase(reg); reg.river.set('coarse', coarse);
  const details: string[] = [];
  const product = reg.products.get('base');
  const keep = until === 'S3' ? ['S1', 'S3'] : ['S1', 'S3', 'S4', 'S5'];
  const kept = product.stages.map((s: any) => (keep.includes(K.stageText(s.id)) ? Object.freeze({ ...s, run: (...a: any[]) => { const q = s.run(...a); if (!q.ok) details.push(`${K.stageText(s.id)} ${q.code} ${q.detail}`); return q; } }) : Object.freeze({ ...s, run: () => K.ok({}) })));
  product.stages.splice(0, product.stages.length, ...kept);
  const rec: any = { family, seed: Number(seedText), until };
  (globalThis as any).__slice = undefined;
  const t0 = performance.now();
  try {
    const r = L.run(reg, { ...bp, seed: Number(seedText) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
    rec.bugs = r.report.bugs.map((b: any) => `${b.stage} ${b.cls}`);
    rec.details = details.map((d) => d.slice(0, 300));
    const committed = r.model.data.get('s3.slice') ?? null;
    const s = (globalThis as any).__slice ?? null;
    rec.committed = committed !== null;
    if (s !== null) {
      rec.slice = readSlice(s);
      const l = s.levelSet;
      rec.digest = createHash('sha256').update(JSON.stringify([s.picks, s.routes.map((q: any) => q.nodes), [...l.selected].join(''), l.contour, l.outline, s.gates, s.gateSites, s.destinations])).digest('hex').slice(0, 16);
    }
    const g = r.model.data.get('s5.growth') ?? null;
    if (g !== null) rec.s5 = g.stages.map((st: any) => ({ k: st.k, wall: st.wall === null ? null : st.wall.length }));
  } catch (e: any) { rec.threw = String(e?.stack ?? e).slice(0, 800); }
  rec.ms = Math.round(performance.now() - t0);
  writeFileSync(out + '.tmp', JSON.stringify(rec)); renameSync(out + '.tmp', out);
}
