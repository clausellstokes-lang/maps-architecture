// pic.mts <out.svg> '<job>' [half m]: a town's S5 as the closing check draws it: water, standing roads (brown), later roads by
// stage (stage 2 orange, stage 3 green), walls (1 blue, 2 red), stage edges (grey / light green / dotted), unserved places (X, with why).
import { writeFileSync } from 'node:fs';
import { town } from './town.mts';
const ROOT = process.env.ROOT ?? '/home/user/maps-architecture/plat';
const Bd: any = await import(`${ROOT}/packages/layout/src/growth/boundary.ts`);
const [,, out, job, half] = process.argv; const o = JSON.parse(job);
const t = town({ upTo: 'S5', ...o }); const g = t.out.model.data.get('s5.growth'); const c = g.slice.site.centre;
const fr = g.slice.site.frameRing; const H = half ? Number(half) * 100 : Math.max(...fr.map((q: any) => Math.max(Math.abs(q.x - c.x), Math.abs(q.y - c.y)))) * 1.02;
const p = (q: any) => `${((q.x - c.x) / H * 600 + 600).toFixed(1)},${(600 - (q.y - c.y) / H * 600).toFixed(1)}`;
const poly = (r: any[], st: string, close = true) => `<poly${close ? 'gon' : 'line'} points="${r.map(p).join(' ')}" style="${st}"/>`;
const e: string[] = [];
e.push(poly(fr, 'fill:none;stroke:#000;stroke-width:1'));
for (const f of g.slice.lattice.costs.water.faces) e.push(poly(f, 'fill:#bcd7f0;stroke:none'));
const later = new Map<string, number>(); for (const s of g.stages) for (const r of s.roads) later.set(r.way.id, s.k);
for (const w of Bd.wayLines(g.kernel, g.ways.map((x: any) => x.id), g.key)) for (const r of w.runs) { const k = later.get(w.way); e.push(poly(r.points, `fill:none;stroke:${k === 2 ? '#f80' : k === 3 ? '#0a0' : '#853'};stroke-width:${k ? 1.6 : 1.2}`, false)); }
g.stages.forEach((s: any, i: number) => { if (s.boundary) e.push(poly(s.boundary.set.outline, `fill:none;stroke:${['#bbb', '#7c7', '#999'][i]};stroke-width:1;${i === 2 ? 'stroke-dasharray:4 3' : ''}`)); });
g.stages.forEach((s: any, i: number) => { if (s.wall) e.push(poly(s.wall, `fill:none;stroke:${['#00c', '#c00'][i]};stroke-width:${2.5 - i}`)); });
const pl = g.kernel.plat(g.key);
for (const s of g.stages) for (const q of s.gates) { const r = g.kernel.resolve({ role: 'gate', entity: q.id }, g.key); if (r.view === 'vertices') for (const v of r.vertices) { const [a, b] = p({ x: pl.vertices.x[v], y: pl.vertices.y[v] }).split(','); e.push(`<circle cx="${a}" cy="${b}" r="4" fill="${s.k === 1 ? '#00c' : '#c00'}"/>`); } }
for (const s of g.stages) { const by = new Map(s.picks.map((q: any) => [q.ordinal, q])); for (const r of s.roads) { const [a, b] = p(r.pick.at).split(','); e.push(`<circle cx="${a}" cy="${b}" r="3" fill="none" stroke="#060"/>`); }
  for (const u of s.unserved) { const q: any = by.get(u.pick); const [a, b] = p(q.at).split(',').map(Number); e.push(`<path d="M${a - 6},${b - 6}L${a + 6},${b + 6}M${a - 6},${b + 6}L${a + 6},${b - 6}" stroke="#e0e" stroke-width="2.5"/><text x="${a + 8}" y="${b + 4}" font-size="13" fill="#a0a">${s.k}/${u.pick} ${u.why}${q.outside ? ' (outside)' : ''}</text>`); } }
writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200" width="1200" height="1200"><rect width="1200" height="1200" fill="#fff"/>${e.join('')}</svg>`);
console.log(JSON.stringify(g.stages.map((s: any) => ({ k: s.k, n: s.count.n, c: s.crossings.length, picks: s.picks.length, short: s.short, roads: s.roads.length, unserved: s.unserved.map((u: any) => [u.pick, u.why, u.faults]), shared: s.shared && [s.shared.stretches.map((x: any) => x.lengthCm), s.shared.why] }))));
