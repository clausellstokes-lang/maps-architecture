// open.mts <plat> <family> <seed> : the second seat's look at (a) open edges at moved nodes that the cost rule would now close,
// (b) a route that comes back into the stage after its gate. S1 to S5, one town a process.
const [plat, family, seedText] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const S: any = await import(`${plat}/packages/site/src/index.ts`);
const T: any = await import(`${plat}/packages/tables/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const G: any = await import(`${plat}/packages/layout/src/siting/geom.ts`);
const river = L.RIVER_BLUEPRINT;
const relief60 = { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' };
const test = (b: any) => ({ ...b, size: { ...b.size, areaHa: 900 }, walledHa: 30 });
const FAM: Record<string, any> = { river, relief60, relief60t: test(relief60), rivert: test(river), smallriver: { ...river, size: { ...river.size, areaHa: 30 }, walledHa: 6 } };
const bp = FAM[family];
const reg = L.createRegistry(); L.registerBase(reg);
const details: string[] = [];
const product = reg.products.get('base');
const keep = ['S1', 'S3', 'S4', 'S5'];
const kept = product.stages.map((s: any) => (keep.includes(K.stageText(s.id)) ? Object.freeze({ ...s, run: (...a: any[]) => { const q = s.run(...a); if (!q.ok) details.push(`${K.stageText(s.id)} ${q.code} ${q.detail}`); return q; } }) : Object.freeze({ ...s, run: () => K.ok({}) })));
product.stages.splice(0, product.stages.length, ...kept);
const r = L.run(reg, { ...bp, seed: Number(seedText) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
const out: any = { family, seed: Number(seedText), details, bugs: r.report.bugs.map((b: any) => JSON.stringify(b).slice(0, 300)), keys: [...r.model.data.keys()] };
const s = r.model.data.get('s3.slice');
const lat = s.lattice; const { points, adjacency, slot, graph } = lat;
const inRing = (ring: any[], p: any): boolean => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; };
const dseg = (p: any, a: any, b: any): number => { const dx = b.x - a.x, dy = b.y - a.y; const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
// every polyline of the model after S5 (ways, spines, growth): arrays of {x, y} or {at: {x, y}}
const lines: any[][] = []; const seen = new Set<any>();
const walk = (o: any, depth: number): void => {
  if (o === null || typeof o !== 'object' || seen.has(o) || depth > 9 || ArrayBuffer.isView(o)) return; seen.add(o);
  if (Array.isArray(o)) {
    if (o.length >= 2 && o.every((p) => p !== null && typeof p === 'object' && ((typeof p.x === 'number' && typeof p.y === 'number') || (p.at && typeof p.at.x === 'number')))) { lines.push(o.map((p) => (typeof p.x === 'number' ? p : p.at))); return; }
    for (const x of o) walk(x, depth + 1); return;
  }
  if (o instanceof Map) { for (const x of o.values()) walk(x, depth + 1); return; }
  for (const k of Object.keys(o)) { if (k === 'lattice' || k === 'site' || k === 'field' || k === 'costs' || k === 'water' || k === 'terrain') continue; walk(o[k], depth + 1); }
};
for (const key of r.model.data.keys()) { if (['ways', 'junctions', 'bridges', 's4', 's5.growth', 'main_roads'].includes(key) || /^s[45]/.test(key) || key === 'ways') walk(r.model.data.get(key), 0); }
out.lines = lines.length;
const mids = new Set<number>(); for (const q of s.routes) for (const m of q.middles) mids.add(m);
out.edges = [];
for (const u of mids) for (let d = 0; d < 6; d++) {
  const v = adjacency[6 * u + d]; if (v === -1) continue;
  if (!(graph.weights[slot[6 * u + d]] < Infinity) || L.edgeCost(lat.costs, points[u], points[v], 0, 0, lat.spacingCm) < Infinity) continue;
  const a = points[u], b = points[v];
  const res = lat.costs.reservations.some((q: any) => G.segmentMeetsRing(q.ring, a, b));
  const faces = lat.costs.water.faces.filter((f: any) => G.segmentMeetsRing(f, a, b));
  let wetSamples = 0; let first = -1; const N = 2000;
  for (let k = 0; k <= N; k++) { const p = { x: a.x + ((b.x - a.x) * k) / N, y: a.y + ((b.y - a.y) * k) / N }; if (faces.some((f: any) => inRing(f, p))) { wetSamples += 1; if (first === -1) first = k; } }
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  // how deep: the farthest a wet sample lies from the bank (its distance to the face's nearest side)
  let deep = 0; let deepAt: any = null;
  for (let k = 0; k <= N; k++) { const p = { x: a.x + ((b.x - a.x) * k) / N, y: a.y + ((b.y - a.y) * k) / N }; for (const f of faces) if (inRing(f, p)) { let m = Infinity; for (let i = 0; i < f.length; i++) m = Math.min(m, dseg(p, f[i], f[(i + 1) % f.length])); if (m > deep) { deep = m; deepAt = p; } } }
  const nearDeck = lat.costs.water.decks.some((dk: any) => dseg(a, dk.a, dk.b) <= lat.spacingCm && dseg(b, dk.a, dk.b) <= lat.spacingCm);
  // a way of the built town within 3 m of the deepest wet point, or of the edge's middle?
  const probeAt = deepAt ?? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  let nearest = Infinity; for (const ln of lines) for (let i = 0; i + 1 < ln.length; i++) nearest = Math.min(nearest, dseg(probeAt, ln[i], ln[i + 1]));
  out.edges.push({ u, v, a, b, lenM: +(len / 100).toFixed(1), weightPerCm: +(graph.weights[slot[6 * u + d]] / len).toFixed(3), reservation: res, waterFaces: faces.length, wetM: +((wetSamples / N) * len / 100).toFixed(2), deepestM: +(deep / 100).toFixed(2), nearDeck, uSelected: s.levelSet.selected[u], vSelected: s.levelSet.selected[v], nearestBuiltLineM: +(nearest / 100).toFixed(1) });
}
// (b) routes that come back into the stage after their gate
out.back = [];
for (const q of s.routes) {
  const g = s.gates.find((x: any) => x.ordinal === q.ordinal); if (g === undefined) continue;
  const sel = s.levelSet.selected;
  const backAt = q.nodes.map((v: number, k: number) => (k > g.routeIndex && sel[v] === 1 ? k : -1)).filter((k: number) => k !== -1);
  if (backAt.length === 0) continue;
  const wetNode = (v: number) => lat.costs.water.faces.some((f: any) => inRing(f, points[v]));
  out.back.push({ ordinal: q.ordinal, routeIndex: g.routeIndex, len: q.nodes.length, gateAt: g.at, backAt, head: q.nodes.slice(0, Math.min(q.nodes.length, backAt[backAt.length - 1] + 3)).map((v: number, k: number) => ({ k, v, x: points[v].x, y: points[v].y, sel: sel[v], wet: wetNode(v) })), rungs: s.report.gateRungs });
}
const g5 = r.model.data.get('s5.growth') ?? null;
out.s5 = g5 === null ? null : g5.stages.map((st: any) => ({ k: st.k, wall: st.wall === null ? null : st.wall.length, unserved: (st.unserved ?? []).length }));
console.log(JSON.stringify(out));
