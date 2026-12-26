// ringprobe.mts <kind> <seed> : the parts of the last stage's selection and how far apart they lie (run in wt-eh/plat/bench)
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena } from '@plat/layout';
import { stageText } from '@plat/kernel';
import { coarseRiverStrategy } from '../src/site/compose.ts';
import { RELIEF_60, RELIEF_3000, riverOn } from '../src/site/fixtures.ts';
import { insideRing } from '../../packages/layout/src/siting/geom.ts';
for (const a of process.argv.slice(2)) {
  const [kind, seed] = a.split(':');
  const base: any = kind === 'river' ? RIVER_BLUEPRINT : kind === 'flat' ? FLAT_BLUEPRINT : riverOn(kind.startsWith('relief-3000') ? RELIEF_3000 : RELIEF_60);
  const registry = createRegistry(); registerBase(registry); if (kind.endsWith('c')) registry.river.set('coarse', coarseRiverStrategy({} as never));
  const stages: any[] = registry.products.get('base')!.stages as any;
  let g: any = null;
  stages.forEach((s: any, i) => { const id = stageText(s.id); if (id === 'S6' || id === 'S8') stages[i] = { ...s, run: () => ({ ok: true, value: new Map(), warnings: [] }) }; });
  const { model } = run(registry, { ...base, seed: Number(seed) } as never, { kind: 'all' } as never, { arenas: () => [baseArena(base)] } as never) as any;
  g = model.data.get('s5.growth'); const st = g.stages.at(-1); const b = st.boundary; const lat = b.source.lattice; const sel = b.set.selected as Uint8Array; const n = sel.length;
  // components over selected nodes
  const comp = new Int32Array(n).fill(-1); const sizes: number[] = []; const dry: number[] = [];
  for (let i = 0; i < n; i += 1) { if (sel[i] !== 1 || comp[i] !== -1) continue; const c = sizes.length; let k = 0, d = 0; const q = [i]; comp[i] = c; while (q.length) { const u = q.pop()!; k += 1; if (lat.water[u] === 0) d += 1; for (let e = 0; e < 6; e += 1) { const v = lat.adjacency[6 * u + e]; if (v !== -1 && sel[v] === 1 && comp[v] === -1) { comp[v] = c; q.push(v); } } } sizes.push(k); dry.push(d); }
  const ha = lat.cellAreaCm2 / 1e8; const order = sizes.map((_, i) => i).sort((x, y) => sizes[y] - sizes[x]);
  const pts = lat.points; let gap = Infinity, at = '';
  if (order.length > 1) { const A: number[] = [], B: number[] = []; for (let i = 0; i < n; i += 1) if (comp[i] === order[0]) A.push(i); else if (comp[i] === order[1]) B.push(i); for (const i of B) for (const j of A) { const q = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y); if (q < gap) { gap = q; at = `${Math.round(pts[i].x / 100)},${Math.round(pts[i].y / 100)} - ${Math.round(pts[j].x / 100)},${Math.round(pts[j].y / 100)}`; } } }
  const decks = g.slice.lattice.decks ?? g.rg?.decks ?? []; const D = (g.rg?.decks ?? []).map((d: any) => ({ id: d.id, m: Math.round(Math.hypot(d.a.x - d.b.x, d.a.y - d.b.y) / 100), a: [Math.round(d.a.x / 100), Math.round(d.a.y / 100)], b: [Math.round(d.b.x / 100), Math.round(d.b.y / 100)] }));
  const used = new Set((g.ways ?? []).filter((w: any) => w.bridge !== undefined).map((w: any) => w.bridge));
  // which parts lie inside the outline
  const inn = order.slice(0, 6).map((c) => { let k = 0, t = 0; for (let i = 0; i < n; i += 1) if (comp[i] === c) { t += 1; if (insideRing(b.set.outline, pts[i])) k += 1; } return `${(sizes[c] * ha).toFixed(2)} ha (${dry[c]} dry of ${sizes[c]}, ${t === 0 ? 0 : Math.round((100 * k) / t)} % in the outline)`; });
  console.log(kind, seed, 'rings', b.set.rings, 'parts', order.length, inn.join('; '), '| least gap of the first two', Math.round(gap / 100), 'm at', at, '| decks used', JSON.stringify(D.filter((d: any) => used.has(d.id))));
}
