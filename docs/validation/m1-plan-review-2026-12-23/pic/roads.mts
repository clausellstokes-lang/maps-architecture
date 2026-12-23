// Angle 1: do the later main roads bunch because of the pick at the town's edge, or because of the way out to the frame? S1, S3, S4, S5 at CITY.
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena, type BaseBlueprint } from '@plat/layout';
import { stageText, pointOf, dest, type Plat } from '@plat/kernel';
const KEY = { layer: 'ground', part: 0 } as const;
const [kind, seedsText] = process.argv.slice(2);
const bear = (x: number, y: number): number => { const a = (Math.atan2(x, y) * 180) / Math.PI; return Math.round(a < 0 ? a + 360 : a); };
for (const seed of seedsText.split(',').map(Number)) {
  const base: BaseBlueprint = kind === 'river' ? RIVER_BLUEPRINT : FLAT_BLUEPRINT;
  const registry = createRegistry(); registerBase(registry);
  const stages = registry.products.get('base')?.stages ?? [];
  for (const s of ['S6', 'S8']) { const i = stages.findIndex((x) => stageText(x.id) === s); if (i >= 0) stages[i] = { ...stages[i], inputsOf: () => null } as never; }
  const { model } = run(registry, { ...base, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] });
  const p: Plat = model.kernel.plat(KEY);
  const g = model.data.get('s5.growth' as never) as any;
  const ways = (model.data.get('ways' as never) as any[]) ?? [];
  const ends = (id: string): { from: number; to: number; len: number } | null => { const w = ways.find((x) => x.id === id); if (!w) return null; const r = model.kernel.resolve(w.spine, KEY) as any; if (r.view !== 'edges' || r.runs.length === 0) return null; const run_ = r.runs[0]; const a = { x: p.vertices.x[p.halfEdges.origin[run_[0]]], y: p.vertices.y[p.halfEdges.origin[run_[0]]] }; const b = pointOf(p, dest(p, run_[run_.length - 1])); return { from: bear(a.x, a.y), to: bear(b.x, b.y), len: run_.length }; };
  console.log(kind, seed, 'stages', g.stages.length, 'keys of a stage', Object.keys(g.stages[g.stages.length - 1]).join(','));
  for (const s of g.stages) {
    const roads = (s.mainRoads ?? s.roads ?? []) as any[];
    console.log(' stage', s.k, 'wanted', JSON.stringify(s.count), 'crossings there before', (s.crossings ?? []).map((c: any) => Math.round(c.bearingCdeg / 100)).sort((a: number, b: number) => a - b).join(' '), '| main roads', roads.length, '| short', s.short);
    for (const q of (s.picks ?? []) as any[]) { const alt = (q.alternatives ?? []).map((a: any) => Math.round(a.bearingCdeg / 100)); const bins = new Array(12).fill(0); for (const b of alt) bins[Math.floor(b / 30) % 12] += 1; console.log('    pick', q.ordinal, 'bearing', Math.round(q.bearingCdeg / 100), '| next best by score', alt.slice(0, 14).join(' '), '| candidates listed per 30 degrees', bins.join(' ')); }
    for (const r of roads) { const e = ends(r.way.id); console.log('   ', r.way.id, r.way.class, 'pick bearing', Math.round(r.pick.bearingCdeg / 100), 'ends at bearings', e?.from, e?.to, 'to', JSON.stringify(r.way.to)); }
  }
}
