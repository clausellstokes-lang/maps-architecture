import { RIVER_BLUEPRINT, runBase } from '@plat/layout';
const R: any = { ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, areaHa: 900 }, walledHa: 45, rings: { walls: 2, growth: 1.6, riverLimitM: 1_000 } };
const r: any = runBase(R, 2, { kind: 'all' }); const s: any = r.model.data.get('s3.slice');
const seg = (p: any, a: any, b: any) => { const dx = b.x - a.x, dy = b.y - a.y; let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1); t = Math.max(0, Math.min(1, t)); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
let least = Infinity; for (const f of s.lattice.costs.water.faces) f.forEach((a: any, i: number) => { for (const p of s.plaza.ring) least = Math.min(least, seg(p, a, f[(i + 1) % f.length])); });
console.log(JSON.stringify({ bugs: r.report.bugs, square: s.plaza.ring[0], toWaterM: Math.round(least) / 100, n: s.n, s3: s.gates.map((g: any) => [g.ordinal, Math.round(g.at.x / 100), Math.round(g.at.y / 100)]), river: s.report.river, rungs: s.report.gateRungs.length, gates: r.model.data.get('gates').map((g: any) => `${g.id} ${g.kind} ${g.enceinte}`), unserved: r.model.data.get('s4').report.unserved }));
