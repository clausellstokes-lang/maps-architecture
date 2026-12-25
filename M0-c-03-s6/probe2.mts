// Random streets handed to commitRoutes: how many first batches the kernel refuses, how many towns.
import { STAGES, type Kernel } from '@plat/kernel';
import { commitOuterRing, commitRoutes } from '../../src/index.js';
import { kernelFor, smallSite, P } from './support.js';
import { tableView } from '@plat/tables';
import { appendFileSync } from 'node:fs';
const [from, to, out] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4]];
const rng = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
(globalThis as any).DBG = process.argv[5]; const N = 9; const steps = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
for (let seed = from; seed < to; seed += 1) {
  const r = rng(seed * 7919 + 13); const int = (n: number) => Math.floor(r() * n);
  const jit = Array.from({ length: N * N }, () => [int(1201) - 600, int(1201) - 600]);
  const node = (q: number, s: number) => P(2500 * (q - 4) + 1250 * (s - 4) + jit[s * N + q][0], 2165 * (s - 4) + jit[s * N + q][1]);
  const walk = (q: number, s: number, n: number) => { const seen = new Set([s * N + q]); const o = [node(q, s)];
    for (let m = 0; m < n; m += 1) { const b = int(6); for (let t = 0; t < 6; t += 1) { const [dq, ds] = steps[(b + t) % 6]; const k = (s + ds) * N + q + dq; if (q + dq < 0 || q + dq >= N || s + ds < 0 || s + ds >= N || seen.has(k)) continue; q += dq; s += ds; seen.add(k); o.push(node(q, s)); break; } } return o; };
  const fam = seed % 2; // 0: plain streets; 1: the first comes back beside a point of its own
  const count = 2 + int(2);
  const routes: any[] = []; const used = new Set<string>();
  const key = (p: any) => `${p.x},${p.y}`;
  for (let i = 0; i < count; i += 1) {
    let pts: any[] = walk(i === 0 ? 4 : int(N), i === 0 ? 4 : int(N), 6 + int(14)).map((at) => ({ at }));
    if (used.has(key(pts[pts.length - 1].at)) || used.has(key(pts[0].at))) continue;
    for (let h = 0; h < 2; h += 1) { const x = 1 + int(pts.length - 2); if (r() < 0.6 && x < pts.length - 1) pts[x] = { ...pts[x], held: true }; }
    if (fam === 1 && i === 0 && pts.length > 7) {
      const a = 1 + int(pts.length - 6); const at = a + 3 + int(pts.length - a - 4); const ang = r() * 6.283; const d = 20 + r() * 25;
      const p = P(Math.round(pts[a].at.x + d * Math.cos(ang)), Math.round(pts[a].at.y + d * Math.sin(ang)));
      pts = [...pts.slice(0, at), { at: p, held: true }, ...pts.slice(at)];
      (routes as any).joint = pts[a].at;
    }
    if (fam === 1 && i > 0 && (routes as any).joint !== undefined) { const j = (routes as any).joint; pts = pts.filter((p) => key(p.at) !== key(j)); pts.push({ at: j }); pts = pts.reverse(); if (pts.length < 3) continue; 
      const g = pts[pts.length - 1]; if (used.has(key(g.at))) continue; }
    used.add(key(pts[0].at)); used.add(key(pts[pts.length - 1].at));
    const id = `gate:${i}`;
    if (fam === 1 && i > 0) { pts[pts.length - 1] = { at: pts[pts.length - 1].at, pin: 'gate', pinId: id }; }
    else { pts[0] = { at: pts[0].at, pin: 'attach', pinId: 'plaza:0' }; pts[pts.length - 1] = { at: pts[pts.length - 1].at, pin: 'gate', pinId: id }; }
    routes.push({ id: `${id}/in`, order: i, part: 'inward', class: 'primary', points: pts, spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id } });
  }
  const site = smallSite(1); const { k } = kernelFor(site); commitOuterRing(site, k); let batches = 0;
  const counted = { ...k, tx: (t: any, fn: any) => { if (t.stage === STAGES.S4) batches += 1; return k.tx(t, fn); } } as Kernel;
  if (process.argv[5]) for (const q of routes) console.log(q.id, JSON.stringify(q.points.map((p: any) => [p.at.x, p.at.y, (p.held ? 'H' : '') + (p.pin ?? '')])));
  let line: any;
  try { const c = commitRoutes(routes, counted, { tables: tableView(), rung: 'CITY', spacingCm: 2500 }); line = { seed, fam, n: routes.length, batches, ok: c.ok, detail: c.ok ? '' : c.detail.slice(0, 160), un: c.ok ? c.value.report.unsmoothed : -1 }; if (process.argv[5] && c.ok) c.value.spines.forEach((q, i) => console.log(c.value.chainWay[i], JSON.stringify(q.map((p) => [p.x, p.y])))); if (process.argv[5] && c.ok) console.log(JSON.stringify(c.value.graph.routes.map((q) => q.points.map((p) => [p.at.x, p.at.y])))); }
  catch (e) { line = { seed, fam, n: routes.length, batches, ok: false, threw: String(e).slice(0, 200) }; }
  appendFileSync(out, JSON.stringify(line) + '\n');
}
