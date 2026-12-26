import { writeFileSync } from 'node:fs';
const ROOT = process.env.ROOT ?? '/home/user/maps-architecture/plat';
export const L: any = await import(`${ROOT}/packages/layout/src/index.ts`);
export const B: any = await import(`${ROOT}/packages/layout/test/backbone/support.ts`);
export const Bd: any = await import(`${ROOT}/packages/layout/src/growth/boundary.ts`);
const P = B.P; const HIGH = 152_000;
export function made(o: any = {}): any {
  const { seed = 5, x = 26_000, w = 6_000, between = false, limit = 20, stream, growth = 2.5, ha = 220 } = o;
  const ring = [P(x, -HIGH), P(x + w, -HIGH), P(x + w, HIGH), P(x, HIGH)]; const decks = [{ id: 'bridge:0', a: P(x, 0), b: P(x + w, 0) }];
  const faces = [ring]; const sd: any[] = []; let sr: any = null;
  if (stream) { const [y, cm, x1, dx] = stream; sr = [P(-HIGH, y), P(x1, y), P(x1, y + cm), P(-HIGH, y + cm)]; faces.push(sr); sd.push({ id: 'bridge:1', a: P(dx, y), b: P(dx, y + cm) }); }
  const site = L.flatFixture(seed, { frameAreaHa: 900, walledHa: ha, rings: { walls: 2, growth, riverLimitM: limit, between }, water: { faces, decks: [...decks, ...sd] } });
  const run = B.runSite(site, { prepare: (k: any) => { const a = B.handBuildRiver(k, ring, decks); if (!sr) return a; const b = B.handBuildRiver(k, sr, sd, 'river:2'); return { bodies: [...a.bodies, ...b.bodies], bridges: [...a.bridges, ...b.bridges] }; } });
  return L.growthStart({ slice: run.slice, commit: run.commit, s4: run.s4, kernel: run.k, water: run.water });
}
export function draw(g: any, out: string, X = 0, Y = 0, H = 130000): void {
  const p = (q: any) => `${((q.x - X) / H * 500 + 500).toFixed(1)},${(500 - (q.y - Y) / H * 500).toFixed(1)}`; const e: string[] = [];
  const poly = (r: any[], st: string, close = true) => `<poly${close ? 'gon' : 'line'} points="${r.map(p).join(' ')}" style="${st}"/>`;
  for (const f of g.slice.lattice.costs.water.faces) e.push(poly(f, 'fill:#bcd7f0;stroke:none'));
  for (const w of Bd.wayLines(g.kernel, g.ways.map((x: any) => x.id), g.key)) for (const r of w.runs) e.push(poly(r.points, 'fill:none;stroke:#a86;stroke-width:1.5', false));
  g.stages.forEach((s: any, i: number) => { if (s.boundary) e.push(poly(s.boundary.set.outline, `fill:none;stroke:${['#bbb', '#7c7', '#cc7'][i]};stroke-width:1.5`)); });
  const pl = g.kernel.plat(g.key);
  for (const k of [1, 2]) { const r = g.kernel.resolve({ role: 'setback', entity: `enceinte:${k}` }, g.key); if (r.view === 'edges') for (const run of r.runs) for (const h of run) { const a = { x: pl.vertices.x[pl.halfEdges.origin[h]], y: pl.vertices.y[pl.halfEdges.origin[h]] }; const b = { x: pl.vertices.x[pl.halfEdges.origin[h ^ 1]], y: pl.vertices.y[pl.halfEdges.origin[h ^ 1]] }; e.push(poly([a, b], `fill:none;stroke:${k === 1 ? '#99f' : '#f9f'};stroke-width:1`, false)); } }
  g.stages.forEach((s: any, i: number) => { if (s.wall) e.push(poly(s.wall, `fill:none;stroke:${['#00c', '#c00'][i]};stroke-width:${3 - i}`)); });
  for (const s of g.stages) for (const q of s.gates) { const r = g.kernel.resolve({ role: q.kind === 'main' ? 'gate' : 'gate_end', entity: q.id, ...(q.kind === 'main' ? {} : { ordinal: 0 }) }, g.key); if (r.view === 'vertices') for (const v of r.vertices) { const [a, b] = p({ x: pl.vertices.x[v], y: pl.vertices.y[v] }).split(','); e.push(`<circle cx="${a}" cy="${b}" r="5" fill="${s.k === 1 ? '#00c' : '#c00'}"/>`); } }
  writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000"><rect width="1000" height="1000" fill="#fff"/>${e.join('')}</svg>`);
}
if (process.argv[2]) {
  const o = JSON.parse(process.argv[2]); const g = made(o); const s = L.mainRoadStream(g.slice);
  console.log('gates 1', g.stages[0].gates.map((q: any) => `${q.id} ${q.kind}`).join(), 'river', JSON.stringify(g.slice.report.river)?.slice(0, 300));
  for (const k of [2, 3]) { const m = L.mainRoadsStep(g, k, s); if (!m.ok) { console.log(k, m.code, m.detail); break; } const t = L.traceStep(g, k); if (!t.ok) { console.log(k, t.code, t.detail); break; } const v = t.value; console.log(k, 'n', v.count.n, 'c', v.crossings.length, 'roads', v.roads.length, v.unserved.map((u: any) => u.why), v.gates.map((q: any) => `${q.id} ${q.kind}`).join(), JSON.stringify(v.shared), JSON.stringify(v.trace?.traced.report.course)); }
  if (process.argv[3]) draw(g, process.argv[3]);
}
