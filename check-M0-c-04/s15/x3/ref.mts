// ref.mts <plat> <out>: flat CITY on the 240 ha frame, seed 8, walls drawn: where S5 refuses (E_SELF_INTERSECT).
import { writeFileSync } from 'node:fs';
const [plat, file] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
let bp: any = { ...L.FLAT_BLUEPRINT };
bp.rings = 'drawn';
bp = { ...bp, size: { ...bp.size, areaHa: 240 } };
const registry = L.createRegistry();
L.registerBase(registry);
const stages = registry.products.get('base')?.stages ?? [];
const cut = stages.findIndex((s: any) => K.stageText(s.id) === 'S6');
stages.splice(cut, stages.length - cut);
const out = L.run(registry, { ...bp, seed: 8 }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
const seen = new WeakSet();
const txt = JSON.stringify({ bugs: out.report.bugs, stages: out.report.stages, keys: [...out.model.data.keys()], s5: out.model.data.get('s5'), growthStages: (out.model.data.get('s5.growth')?.stages ?? []).map((s: any) => ({ k: s.k, walled: s.walled, wall: s.wall === null ? null : s.wall.length, boundary: s.boundary === null ? null : { capped: s.boundary.capped, ribbon: s.boundary.ribbon } })) }, (k, v) => { if (typeof v === 'object' && v !== null) { if (seen.has(v)) return '[seen]'; seen.add(v); if (ArrayBuffer.isView(v)) return `[typed ${(v as any).length}]`; if (Array.isArray(v) && v.length > 40) return `[array ${v.length}]`; } return v; });
writeFileSync(file, txt.slice(0, 20000));
