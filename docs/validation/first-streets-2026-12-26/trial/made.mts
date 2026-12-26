// made.mts <from> <to> <out.jsonl>: made towns handed to commitRoutes (row Q324). One simple street on a 25 m lattice, one later inner point of it moved to
// stand 20 to 45 cm beside an earlier one (held in half of the towns), in half a road that ends on that earlier point. One JSON line a town.
import { commitOuterRing, commitRoutes } from '@plat/layout';
import { tableView } from '@plat/tables';
import { STAGES } from '@plat/kernel';
import { appendFileSync } from 'node:fs';
const D = import.meta.resolve('@plat/layout').replace(/src\/index\.ts$/, 'test/backbone/support.ts');
const { smallSite, kernelFor, wayEdges, verticesWith } = await import(D);
const [from, to, out] = process.argv.slice(2);
const site = smallSite(1); const tables = tableView();
const rng = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const k = (p: any): string => `${p.x},${p.y}`;
export function town(seed: number): { routes: any[]; held: boolean; joined: boolean; early: any; late: any } | null {
  const r = rng(seed * 7919 + 17); const S = 2500; const at: [number, number][] = [[0, 0]]; const seen = new Set(['0,0']); const n = 8 + Math.floor(r() * 9);
  for (let guard = 0; at.length < n && guard < 400; guard += 1) { const [x, y] = at[at.length - 1]; const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][Math.floor(r() * 4)]; const q: [number, number] = [x + dx, y + dy]; if (seen.has(q.join())) continue; seen.add(q.join()); at.push(q); }
  if (at.length < 8) return null;
  const pts: any[] = at.map(([x, y]) => ({ at: { x: x * S, y: y * S } }));
  const i = 1 + Math.floor(r() * (pts.length - 5)); const j = i + 2 + Math.floor(r() * (pts.length - 1 - i - 2)); const held = r() < 0.5; const a = r() * 2 * Math.PI; const d = 20 + 25 * r();
  pts[j] = { at: { x: pts[i].at.x + Math.round(d * Math.cos(a)), y: pts[i].at.y + Math.round(d * Math.sin(a)) }, ...(held ? { held: true } : {}) };
  pts[0] = { ...pts[0], pin: 'attach', pinId: 'plaza:9' }; pts[pts.length - 1] = { ...pts[pts.length - 1], pin: 'gate', pinId: 'gate:a' };
  const routes: any[] = [{ id: 'gate:a/in', order: 0, part: 'inward', class: 'primary', points: pts, spans: [], from: { kind: 'plaza', id: 'plaza:9' }, to: { kind: 'gate', id: 'gate:a' } }];
  const joined = r() < 0.5;
  if (joined) { const b = r() * 2 * Math.PI; const e = pts[i].at; const p = (l: number): any => ({ x: Math.round(e.x + l * Math.cos(b)), y: Math.round(e.y + l * Math.sin(b)) }); routes.push({ id: 'gate:c/in', order: 1, part: 'inward', class: 'primary', points: [{ at: p(60000), pin: 'gate', pinId: 'gate:c' }, { at: p(4000) }, { at: { ...e } }], spans: [], from: { kind: 'gate', id: 'gate:c' }, to: { kind: 'junction', id: 'x' } }); }
  return { routes, held, joined, early: pts[i].at, late: pts[j].at };
}
if (from !== undefined) for (let s = Number(from); s <= Number(to); s += 1) {
  const t = town(s); if (t === null) continue;
  const { plat, k: kernel } = kernelFor(site); commitOuterRing(site, kernel);
  let batches = 0; const spy = { ...kernel, tx: (x: any, f: any) => { if (x.stage === STAGES.S4) batches += 1; return kernel.tx(x, f); } };
  const row: any = { s, held: t.held, joined: t.joined };
  try {
    const o: any = commitRoutes(t.routes, spy as never, { tables, rung: 'CITY', spacingCm: 2500 });
    row.ok = o.ok; row.batches = batches; if (!o.ok) row.why = String(o.detail).slice(0, 160);
    else {
      const deg = new Map<string, number>(); for (const [, es] of wayEdges(plat)) for (const [a, b] of es) for (const p of [a, b]) deg.set(k(p), (deg.get(k(p)) ?? 0) + 1);
      row.uns = o.value.report.unsmoothed; row.late = deg.has(k(t.late)); row.early = deg.has(k(t.early));
      row.course = o.value.graph.routes[0].points.map((p: any) => k(p.at));
      // The road ends on the street: a junction with three arms or more.
      row.meets = !t.joined || [...deg].some(([, n]) => n >= 3);
    }
  } catch (e) { row.threw = String((e as Error).message).slice(0, 200); }
  appendFileSync(out, JSON.stringify(row) + '\n');
}
