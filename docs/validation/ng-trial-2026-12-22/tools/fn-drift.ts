// tsx fn-drift.ts <out.json> <seed> [fusion|integrated] : river town at the test size; the blocks beyond the bound, with the kerb at the stop, S9's outline and the L1 face
import { writeFileSync } from 'node:fs';
import { faceRings, pointLocate, isFaceLive } from '@plat/kernel';
import { type S8Output } from '@plat/layout';
import { derive, measure } from './src/fusion/index.js';
import { GROUND } from './src/fusion/runs.js';
const [out, seedS, kind] = process.argv.slice(2); const seed = Number(seedS);
const d = derive((kind ?? 'fusion') as 'fusion', seed, { frameHa: 900, walledHa: 30, river: true } as never); const { model } = d;

const r = measure(d); const p = (model as never as { kernel: { plat(k: unknown): never } }).kernel.plat(GROUND); const inf = model.data.get('infill') as S8Output['infill'];
const blocks = model.data.get('blocks') as { id: string; district: string; interior: string }[];
const rows = r.hausdorff.misses.filter((m) => m.beyond).map((m) => { const i = blocks.findIndex((b) => b.id === m.block); const bf = inf.blockFaces[i]; return { ...m, district: blocks[i]?.district, interior: blocks[i]?.interior, how: bf.how, kerb: bf.kerb.map((q) => [q.x, q.y]), s9: bf.seeds.map((s) => { const at = pointLocate(p, GROUND, 2, s); return at.on === 'face' ? { level: at.level, rings: faceRings(p, at.level, at.face).map((g) => g.map((q) => [q.x, q.y])) } : null; }), l1: bf.seeds.map((s) => { const at = pointLocate(p, GROUND, 1, s); return at.on === 'face' && isFaceLive(p, 1, at.face) ? faceRings(p, 1, at.face).map((g) => g.map((q) => [q.x, q.y])) : null; }) }; });
writeFileSync(out, JSON.stringify({ beyond: r.hausdorff.beyond, driftBeyond: r.hausdorff.driftBeyond, rootS5: r.rootS5, rows })); console.log('beyond', r.hausdorff.beyond, 'drift', r.hausdorff.driftBeyond, JSON.stringify(rows.map((x) => [x.district, x.block, x.cm])));
