// town.mts <plat dir> <store dir> <until: S3|S5> <family> <seed>... : one JSON a town, resumable (the checker's own; the families and
// the digest are those of the builder's store, so that a record can be compared with it; the invariants are the checker's).
import { existsSync, mkdirSync, writeFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [plat, store, until, family, ...seeds] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const S: any = await import(`${plat}/packages/site/src/index.ts`);
const T: any = await import(`${plat}/packages/tables/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const RD: any = await import(`${plat}/packages/layout/src/siting/rounded.ts`);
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

const orient = (a: any, b: any, c: any): number => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
/** do the open segments ab and cd cross at a point inside both (no shared end is handed in) */
const cross = (a: any, b: any, c: any, d: any): boolean => {
  const o1 = orient(a, b, c), o2 = orient(a, b, d), o3 = orient(c, d, a), o4 = orient(c, d, b);
  if (((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0)) && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))) return true;
  const on = (p: any, q: any, r: any, o: number) => o === 0 && Math.min(p.x, q.x) <= r.x && r.x <= Math.max(p.x, q.x) && Math.min(p.y, q.y) <= r.y && r.y <= Math.max(p.y, q.y);
  return on(a, b, c, o1) || on(a, b, d, o2) || on(c, d, a, o3) || on(c, d, b, o4);
};

function invariants(s: any, site: any): Record<string, any> {
  const lat = s.lattice; const { points, adjacency, slot, graph, length } = lat; const n = points.length;
  const bad: string[] = []; const add = (t: string) => { if (bad.length < 12) bad.push(t); };
  const out: Record<string, any> = {};
  if (!(s.field.lattice === lat && s.levelSet.field.lattice === lat && s.pickSet.field.lattice === lat && s.levelSet.field === s.field)) add('the slice holds more than one lattice or field');
  const dirOf = (u: number, v: number) => { for (let d = 0; d < 6; d++) if (adjacency[6 * u + d] === v) return d; return -1; };
  const sel = s.levelSet.selected;
  // routes
  let middles = 0; let onLine = 0;
  for (const r of s.routes) {
    if (new Set(r.nodes).size !== r.nodes.length) add(`route ${r.ordinal} comes to a node twice`);
    let c = 0;
    for (let k = 1; k < r.nodes.length; k++) {
      const d = dirOf(r.nodes[k - 1], r.nodes[k]);
      if (d === -1) { add(`route ${r.ordinal}: nodes ${k - 1}, ${k} are no neighbours`); continue; }
      const w = graph.weights[slot[6 * r.nodes[k - 1] + d]];
      if (!(w < Infinity)) add(`route ${r.ordinal}: a closed edge at ${k}`);
      c += w;
    }
    if (Math.abs(c - r.cost) > 1e-6 * Math.max(1, c)) add(`route ${r.ordinal}: cost ${r.cost} is not that of its edges ${c}`);
    if (r.nodes[0] !== lat.attachNodes[0][r.attachIndex]) add(`route ${r.ordinal}: it does not start at its attach node`);
    if (lat.rim[r.nodes[r.nodes.length - 1]] !== 1) add(`route ${r.ordinal}: it does not end on the rim`);
    const g = s.gates.find((q: any) => q.ordinal === r.ordinal);
    if (g === undefined) { add(`route ${r.ordinal} has no gate`); continue; }
    if (r.nodes[g.routeIndex] !== g.edge[0] || r.nodes[g.routeIndex + 1] !== g.edge[1]) add(`gate ${g.ordinal}: its edge is not at routeIndex of its route`);
    r.nodes.forEach((v: number, k: number) => { if ((sel[v] === 1) !== (k <= g.routeIndex)) add(`route ${r.ordinal}: node ${k} on the wrong side of the edge (gate at ${g.routeIndex})`); });
    if (!(r.pickAt >= 0 && r.pickAt < r.nodes.length)) add(`route ${r.ordinal}: pickAt ${r.pickAt}`);
    for (const m of r.middles) {
      const i = r.nodes.indexOf(m); middles += 1;
      if (i <= 0 || i >= r.nodes.length - 1) { add(`route ${r.ordinal}: middle ${m} is not inside its course`); continue; }
      const a = points[r.nodes[i - 1]], b = points[r.nodes[i + 1]], p = points[m];
      if (Math.abs(p.x - (a.x + b.x) / 2) <= 1 && Math.abs(p.y - (a.y + b.y) / 2) <= 1) onLine += 1;
    }
  }
  out.middles = middles; out.onLine = onLine;
  // the lattice as it lies
  let lenBad = 0, boundBad = 0, longBad = 0, folds = 0, least = Infinity;
  for (let u = 0; u < n; u++) {
    for (let d = 0; d < 6; d++) {
      const v = adjacency[6 * u + d]; if (v === -1) continue;
      const e = slot[6 * u + d];
      const dist = Math.sqrt((points[v].x - points[u].x) ** 2 + (points[v].y - points[u].y) ** 2);
      if (length[e] !== dist) lenBad += 1;
      if (graph.weights[e] < Infinity && graph.weights[e] < lat.minCostPerCm * length[e] * (1 - 1e-12)) boundBad += 1;
      const w = adjacency[6 * u + (d === 5 ? 0 : d + 1)];
      if (w !== -1) { const a2 = orient(points[u], points[v], points[w]); if (a2 <= 0) folds += 1; if (a2 < least) least = a2; }
      if (lat.long !== undefined) {
        const z = lat.long.to[6 * u + d];
        if (z !== -1) {
          const dz = Math.sqrt((points[z].x - points[u].x) ** 2 + (points[z].y - points[u].y) ** 2);
          if (lat.long.weight[6 * u + d] < lat.long.minCostPerCm * dz * (1 - 1e-12)) longBad += 1;
        }
      }
    }
    if (graph.xy !== undefined && (graph.xy[2 * u] !== points[u].x || graph.xy[2 * u + 1] !== points[u].y)) add(`graph.xy of node ${u} is not its point`);
  }
  out.lenBad = lenBad; out.boundBad = boundBad; out.longBad = longBad; out.folds = folds; out.leastTriangleM2 = Math.round(least / 2 / 1e4);
  if (lenBad > 0) add(`${lenBad} edge lengths are not the distance of their points`);
  if (boundBad > 0) add(`${boundBad} edges cost less than minCostPerCm times their length`);
  if (longBad > 0) add(`${longBad} long steps cost less than their bound`);
  if (folds > 0) add(`${folds} triangles folded`);
  // after the move: an open edge at a moved node that the lattice's own cost rule would now close (it meets water off a deck, or a reservation)
  let shutNow = 0; const shutAt: number[][] = [];
  const mids = new Set<number>(); for (const r of s.routes) for (const m of r.middles) mids.add(m);
  for (const u of mids) for (let d = 0; d < 6; d++) {
    const v = adjacency[6 * u + d]; if (v === -1) continue;
    if (graph.weights[slot[6 * u + d]] < Infinity && !(L.edgeCost(lat.costs, points[u], points[v], 0, 0, lat.spacingCm) < Infinity)) { shutNow += 1; if (shutAt.length < 4) shutAt.push([u, v, points[u].x, points[u].y, points[v].x, points[v].y]); }
  }
  out.openOverWater = shutNow; if (shutNow > 0) { out.openOverWaterAt = shutAt; out.routeOnIt = s.routes.some((r: any) => r.nodes.some((x: number, k: number) => k > 0 && !(L.edgeCost(lat.costs, points[r.nodes[k - 1]], points[x], 0, 0, lat.spacingCm) < Infinity))); }
  // no two routes across one another but at a node; none meets, parts and meets again inside
  let crossings = 0, again = 0, againOut = 0;
  for (let j = 1; j < s.routes.length; j++) {
    for (let i = 0; i < j; i++) {
      const A = s.routes[i].nodes, B = s.routes[j].nodes;
      for (let p = 1; p < A.length; p++) for (let q = 1; q < B.length; q++) {
        const a = A[p - 1], b = A[p], c = B[q - 1], d = B[q];
        if (a === c || a === d || b === c || b === d) continue;
        const P = points[a], Q = points[b], U = points[c], V = points[d];
        if (Math.max(P.x, Q.x) < Math.min(U.x, V.x) || Math.max(U.x, V.x) < Math.min(P.x, Q.x) || Math.max(P.y, Q.y) < Math.min(U.y, V.y) || Math.max(U.y, V.y) < Math.min(P.y, Q.y)) continue;
        if (cross(P, Q, U, V)) crossings += 1;
      }
      const gi = s.gates.find((g: any) => g.ordinal === s.routes[i].ordinal), gj = s.gates.find((g: any) => g.ordinal === s.routes[j].ordinal);
      if (gi === undefined || gj === undefined) continue;
      const place = new Map<number, number>(B.slice(0, gj.routeIndex + 1).map((x: number, k: number) => [x, k]));
      let runs = 0; let last: number | undefined;
      for (const x of A.slice(0, gi.routeIndex + 1)) { const k = place.get(x); if (k !== undefined && (last === undefined || Math.abs(k - last) !== 1)) runs += 1; last = k; }
      if (runs >= 2) again += 1;
      { const placeO = new Map<number, number>(B.slice(gj.routeIndex + 1).map((x: number, k: number) => [x, k])); let ro = 0; let lo: number | undefined;
        for (const x of A.slice(gi.routeIndex + 1)) { const k = placeO.get(x); if (k !== undefined && (lo === undefined || Math.abs(k - lo) !== 1)) ro += 1; lo = k; }
        if (ro >= 2) againOut += 1; }
    }
  }
  out.crossings = crossings; out.againInside = again; out.againOutside = againOut;
  if (crossings > 0) add(`${crossings} pairs of route edges cross away from a node`);
  if (again > 0) add(`${again} pairs of streets meet, part and meet again inside`);
  // LINE 5: water between two banks of the town is the town's
  if (s.levelSet.rounded !== undefined) {
    const reach = site.tables.table('walls').num('trace', 'edgeReachM') * 100;
    const sp = RD.spannedWater(s.field, sel, reach);
    let outside = 0; for (let i = 0; i < n; i++) if (sp[i] === 1 && sel[i] === 0) outside += 1;
    out.spannedOutside = outside;
    if (outside > 0) add(`${outside} water nodes between two banks of the town are not the town's`);
  }
  out.bad = bad;
  return out;
}

mkdirSync(`${store}/${family}`, { recursive: true });
for (const seedText of seeds) {
  const file = `${store}/${family}/${seedText}.json`;
  if (existsSync(file)) continue;
  const once = (): any => {
    const reg = L.createRegistry(); L.registerBase(reg); reg.river.set('coarse', coarse);
    const details: string[] = []; const stageMs: Record<string, number> = {};
    const product = reg.products.get('base');
    const keep = until === 'S3' ? ['S1', 'S3'] : ['S1', 'S3', 'S4', 'S5'];
    const kept = product.stages.map((s: any) => (keep.includes(K.stageText(s.id)) ? Object.freeze({ ...s, run: (...a: any[]) => { const t1 = performance.now(); const q = s.run(...a); stageMs[K.stageText(s.id)] = Math.round(performance.now() - t1); if (!q.ok) details.push(`${K.stageText(s.id)} ${q.code} ${q.detail}`); return q; } }) : Object.freeze({ ...s, run: () => K.ok({}) })));
    product.stages.splice(0, product.stages.length, ...kept);
    const rec: any = { family, seed: Number(seedText), until };
    try {
      const r = L.run(reg, { ...bp, seed: Number(seedText) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
      rec.bugs = r.report.bugs.map((b: any) => ({ stage: b.stage, cls: b.cls, all: JSON.stringify(b).slice(0, 600) }));
      rec.details = details;
      const s = r.model.data.get('s3.slice') ?? null;
      if (s !== null) {
        const l = s.levelSet;
        rec.slice = { n: s.n, gates: s.gates.length, rungs: s.report.gateRungs.map((g: any) => g.rung), unserved: s.report.unserved.length, dropped: s.report.gatesDropped, nearCm: s.report.nearCm, meet: s.report.meetAgain,
          minGateM: Math.round(Math.min(...s.gates.flatMap((g: any, i: number) => s.gates.slice(0, i).map((h: any) => Math.hypot(g.at.x - h.at.x, g.at.y - h.at.y)))) / 100) };
        rec.digest = createHash('sha256').update(JSON.stringify([s.picks, s.routes.map((q: any) => q.nodes), [...l.selected].join(''), l.contour, l.outline, s.gates])).digest('hex').slice(0, 16);
        rec.whole = createHash('sha256').update(JSON.stringify([s.routes, s.gates, s.lattice.points, [...s.lattice.length], s.lattice.minCostPerCm, s.lattice.long?.minCostPerCm ?? null, s.report])).digest('hex').slice(0, 16);
        rec.inv = invariants(s, s.site);
      }
      const g = r.model.data.get('s5.growth') ?? null;
      if (g !== null) rec.s5 = g.stages.map((st: any) => ({ k: st.k, wall: st.wall === null ? null : st.wall.length, unserved: (st.unserved ?? []).length }));
    } catch (e: any) { rec.threw = String(e?.stack ?? e).slice(0, 800); }
    rec.stageMs = stageMs;
    return rec;
  };
  const rec = once();
  if (until === "S3" && process.env.TWICE === "1") { const b = once(); rec.twice = b.digest === rec.digest && b.whole === rec.whole && JSON.stringify(b.details) === JSON.stringify(rec.details) ? 'same' : 'DIFFERS'; }
  writeFileSync(file + '.tmp', JSON.stringify(rec)); renameSync(file + '.tmp', file);
}
