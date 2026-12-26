// draws a town's S5: tsx pic.mts out.svg '<job>' [cx cy half]
import { writeFileSync } from 'node:fs';
import { town } from './town.mts';
const ROOT = process.env.ROOT ?? '/home/user/maps-architecture/plat';
const S: any = await import(`${ROOT}/packages/layout/src/growth/shared.ts`).catch(() => null);
const Bd: any = await import(`${ROOT}/packages/layout/src/growth/boundary.ts`);
const [,, out, job, cx, cy, half] = process.argv; const o = JSON.parse(job);
const t = town({ upTo: 'S5', ...o }); console.log(t.bugs.join('|')); const g = t.out.model.data.get('s5.growth'); const c = g.slice.site.centre;
const X = cx ? Number(cx) * 100 : c.x; const Y = cy ? Number(cy) * 100 : c.y; const H = half ? Number(half) * 100 : 130000;
const p = (q: any) => `${((q.x - X) / H * 500 + 500).toFixed(1)},${(500 - (q.y - Y) / H * 500).toFixed(1)}`;
const poly = (r: any[], st: string, close = true) => `<poly${close ? 'gon' : 'line'} points="${r.map(p).join(' ')}" style="${st}"/>`;
const e: string[] = [];
for (const f of g.slice.lattice.costs.water.faces) e.push(poly(f, 'fill:#bcd7f0;stroke:none'));
for (const w of Bd.wayLines(g.kernel, g.ways.map((x: any) => x.id), g.key)) for (const r of w.runs) e.push(poly(r.points, 'fill:none;stroke:#a86;stroke-width:1.5', false));
g.stages.forEach((s: any, i: number) => { if (!s.walled) return; e.push(poly(s.boundary.set.outline, `fill:none;stroke:${['#bbb', '#7c7'][i]};stroke-width:1.5`)); });
const pl = g.kernel.plat(g.key);
for (const k of [1, 2]) { const r = g.kernel.resolve({ role: 'setback', entity: `enceinte:${k}` }, g.key); if (r.view === 'edges') for (const run of r.runs) for (const h of run) { const a = { x: pl.vertices.x[pl.halfEdges.origin[h]], y: pl.vertices.y[pl.halfEdges.origin[h]] }; const b = { x: pl.vertices.x[pl.halfEdges.origin[h ^ 1]], y: pl.vertices.y[pl.halfEdges.origin[h ^ 1]] }; e.push(poly([a, b], `fill:none;stroke:${k === 1 ? '#99f' : '#f9f'};stroke-width:1`, false)); } }
g.stages.forEach((s: any, i: number) => { if (s.wall) e.push(poly(s.wall, `fill:none;stroke:${['#00c', '#c00'][i]};stroke-width:${3 - i}`)); });
for (const s of g.stages) for (const q of s.gates) { const r = g.kernel.resolve({ role: 'gate', entity: q.id }, g.key); if (r.view === 'vertices') for (const v of r.vertices) { const [a, b] = p({ x: pl.vertices.x[v], y: pl.vertices.y[v] }).split(','); e.push(`<circle cx="${a}" cy="${b}" r="5" fill="${s.k === 1 ? '#00c' : '#c00'}"/>`); } }
writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000"><rect width="1000" height="1000" fill="#fff"/>${e.join('')}</svg>`);
console.log(JSON.stringify(g.stages[1].shared), g.slice.site.land.stagesHa, c);
