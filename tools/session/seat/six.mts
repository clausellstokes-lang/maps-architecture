// six.mts <out.jsonl> kind:seed[:areaHa:walledHa] … : S1 to S6, today's outline (L3=0) and the one with all the land inside the last wall (L3=1); one line a town and form
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena } from '@plat/layout';
import { faceRings, handleOf, idOf, isFaceLive, stageText } from '@plat/kernel';
import { appendFileSync } from 'node:fs';
import { coarseRiverStrategy } from '../src/site/compose.ts';
import { RELIEF_60, RELIEF_3000, riverOn } from '../src/site/fixtures.ts';
import { insideRing } from '../../packages/layout/src/siting/geom.ts';
import { distToRing } from '../../packages/layout/src/enceinte/plane.ts';
const KEY = { layer: 'ground', part: 0 } as const; const [outFile, ...towns] = process.argv.slice(2);
const area2 = (r: any[]): number => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a.x * b.y - b.x * a.y; }, 0);
for (const a of towns) for (const L3 of (process.env.FORMS ?? '0,1').split(',').map(Number)) {
  (globalThis as any).__L3 = L3; const [kind, seed, areaHa, walledHa, growth] = a.split(':'); const t0 = performance.now();
  const b0: any = kind === 'river' ? RIVER_BLUEPRINT : kind === 'flat' ? FLAT_BLUEPRINT : riverOn(kind.startsWith('relief-3000') ? RELIEF_3000 : RELIEF_60);
  const base: any = areaHa === undefined ? b0 : { ...b0, size: { ...b0.size, areaHa: Number(areaHa) }, walledHa: Number(walledHa), ...(growth === undefined ? {} : { rings: { walls: 2, growth: Number(growth) } }) };
  const registry = createRegistry(); registerBase(registry); if (kind.endsWith('c')) registry.river.set('coarse', coarseRiverStrategy({} as never));
  const stages: any[] = registry.products.get('base')!.stages as any; let s6ms = 0; let ref6 = '';
  stages.forEach((s: any, i) => { const id = stageText(s.id); if (id === 'S8') stages[i] = { ...s, run: () => ({ ok: true, value: {}, warnings: [] }) }; if (id === 'S6') { const f = s.run; stages[i] = { ...s, run: (x: any, c: any) => { const q = performance.now(); const o = f(x, c); s6ms = performance.now() - q; if (!o.ok) ref6 = `${o.code} ${String(o.detail).slice(0, 300)}`; return o; } }; } });
  let model: any, report: any;
  try { ({ model, report } = run(registry, { ...base, seed: Number(seed) } as never, { kind: 'all' } as never, { arenas: () => [baseArena(base)] } as never) as any); } catch (e) { const r = { town: a, L3, thrown: String((e as Error).message).slice(0, 300), ref6 }; appendFileSync(outFile, JSON.stringify(r) + '\n'); console.log(JSON.stringify(r)); continue; }
  const p: any = model.kernel.plat(KEY); const g = model.data.get('s5.growth'); const s6 = model.data.get('s6'); if (g === undefined || s6 === undefined) { const r = { town: a, L3, none: true, ref6 }; appendFileSync(outFile, JSON.stringify(r) + '\n'); console.log(JSON.stringify(r)); continue; }
  const st = [...g.stages].reverse().find((s: any) => s.wall !== null); const wall = st.wall; const water = model.data.get('water'); const bodies = new Set(water.bodies.map((b: any) => handleOf(p, b.id)));
  let ha = 0, n = 0, most = 0; const F1 = p.faces[1]; const own: Record<string, number> = {}; const at: number[] = [];
  for (let f = 0; f < p.slots.face[1].top; f += 1) { if (!isFaceLive(p, 1, f)) continue; const h = F1.owner[f]; const par = F1.parent[f]; if (bodies.has(h) || (par >= 0 && bodies.has(p.faces[0].owner[par]))) continue; const id = h < 0 ? '' : String(idOf(p, h)); if (!(id === '' || id.startsWith('land:') || id.startsWith('hinterland'))) continue;
    const rs: any[] = (faceRings as any)(p, 1, f); const rings = Array.isArray(rs) ? rs : [(rs as any).outer, ...(rs as any).holes]; const pts = rings.map((r: any) => (r.points ?? r).map((v: any) => (typeof v === 'number' ? { x: p.vertices.x[v], y: p.vertices.y[v] } : v))); if (pts.length === 0) continue; const A = pts.reduce((s: number, r: any[]) => s + area2(r) / 2, 0); if (!(A > 0)) continue;
    const c = pts[0]; let q: any = null; for (let i = 0; i < c.length && q === null; i += 1) { const u = c[i], v = c[(i + 1) % c.length]; const L = Math.hypot(v.x - u.x, v.y - u.y); if (L < 40) continue; const m = { x: (u.x + v.x) / 2 - ((v.y - u.y) / L) * 8, y: (u.y + v.y) / 2 + ((v.x - u.x) / L) * 8 }; if (insideRing(c, m) && !pts.slice(1).some((h2: any[]) => insideRing(h2, m))) q = m; }
    if (q === null || !insideRing(wall, q)) continue; n += 1; ha += A / 1e8; if (A / 1e8 > most) { most = A / 1e8; at[0] = Math.round(q.x / 100); at[1] = Math.round(q.y / 100); } own[id] = (own[id] ?? 0) + A / 1e8; }
  // is every wall over the water one edge? its banks' two vertices must be neighbours on level 1
  let split = 0, wg = 0; const gates = g.stages.flatMap((s: any) => [...(s.trace === null ? [] : s.trace.waterGates)]).concat(model.data.get('s3.commit')?.waterGates ?? []);
  for (const w of gates) { wg += 1; const vs = (w.banks ?? []).flatMap((r: any) => { const q = model.kernel.resolve(r, KEY); return q.view === 'vertices' ? q.vertices : []; }); if (vs.length !== 2) { split += 100; continue; } let ok = false; for (let h = 0; h < p.halfEdges.origin.length && !ok; h += 1) if (p.halfEdges.origin[h] === vs[0] && p.halfEdges.level[h] >= 0 && p.halfEdges.level[h] <= 1 && p.halfEdges.origin[h ^ 1] === vs[1]) ok = true; if (!ok) split += 1; }
  const r = { town: a, L3, s6ms: Math.round(s6ms), secs: Math.round((performance.now() - t0) / 1000), inWallOpenHa: Math.round(ha * 1000) / 1000, parts: n, most: Math.round(most * 1000) / 1000, at, own: Object.keys(own).map((k) => `${k.slice(0, 12)} ${own[k].toFixed(3)}`).slice(0, 4), waterGates: wg, split, districts: s6.districts.length, nd: s6.report.nd ?? s6.report.count, landHa: s6.report.landHa, left: s6.report.leftOpen, warn: (report.warnings ?? []).map((w: any) => `${w.code} ${w.count}`).slice(0, 8), bugs: (report.failures ?? []).length };
  appendFileSync(outFile, JSON.stringify(r) + '\n'); console.log(JSON.stringify(r).slice(0, 640));
}
