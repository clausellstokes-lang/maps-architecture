// decks: per town, how many decks the lattice has a way over; and for towns with no bridge the distance of the pick contour from the decks' ends
import { s3Slice, buildLattice } from '@plat/layout'; import { town } from './lib.mts'; import { made } from './made.mts';
import { crossingsOf, routeGraph, insideTurningCircles } from '../../packages/layout/src/backbone/route.ts';
import { readFileSync, appendFileSync } from 'node:fs';
const [jobs, out, me, of] = process.argv.slice(2); const L = readFileSync(jobs, 'utf8').trim().split('\n');
for (let j = Number(me); j < L.length; j += Number(of)) { const [k, s, h] = L[j].split(/\s+/); if (k === 'flat') continue; const sl = k === 'made' ? s3Slice(made(Number(s), Number(h))) : town(k, Number(s), h, 'S3').slice; if (!sl) continue;
  const l = sl.lattice; const rg = routeGraph(l); let threaded = 0; const g = l.graph; const D = l.costs.water.decks; const res: any[] = [];
  D.forEach((d: any, i: number) => { // a way over the deck by its own edges alone: from a dry node to a dry node, the deck's middle between them
    const adj = new Map<number, number[]>(); const src: number[] = []; for (let u = 0; u < g.n; u += 1) for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) if (rg.deckOf[e] === i) { (adj.get(u) ?? adj.set(u, []).get(u)!).push(g.targets[e]); }
    const side = (v: number): number => { const p = l.points[v]; const t = (p.x - d.a.x) * (d.b.x - d.a.x) + (p.y - d.a.y) * (d.b.y - d.a.y); return t / ((d.b.x - d.a.x) ** 2 + (d.b.y - d.a.y) ** 2); };
    for (const u of adj.keys()) if (l.water[u] === 0 && side(u) < 0.5) src.push(u); const seen = new Set(src); const st = [...src]; let ok = false; while (st.length) { const u = st.pop()!; if (l.water[u] === 0 && side(u) > 0.5) { ok = true; break; } for (const v of adj.get(u) ?? []) if (!seen.has(v)) { seen.add(v); st.push(v); } }
    if (ok) threaded += 1; const m = { x: (d.a.x + d.b.x) / 2, y: (d.a.y + d.b.y) / 2 }; let near = Infinity; for (const [u] of sl.pickSet.contourEdges) for (const q of [d.a, d.b]) near = Math.min(near, Math.hypot(l.points[u].x - q.x, l.points[u].y - q.y)); res.push([d.id, ok ? 1 : 0, Math.round(near / 100)]); });
  appendFileSync(out, JSON.stringify({ t: L[j], decks: D.length, threaded, bridge: sl.report.river?.gates?.bridge ?? null, bounded: sl.bank !== null, near: res.sort((a, b) => a[2] - b[2]).slice(0, 5) }) + '\n'); }
