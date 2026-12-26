// tsx fn-s9.ts <out.json> <site fixture> <seed> : the blocks where S9's committed outline leaves S8's by more than the bound, with both outlines
import { writeFileSync } from 'node:fs';
import { faceRings, pointLocate, isFaceLive } from '@plat/kernel';
import { baseArena, run, type S8Output } from '@plat/layout';
import { instrument, measure, newInstruments, runRegistry } from './src/fusion/index.js';
import { GROUND, ownedFaces } from './src/fusion/runs.js';
import { fixtureNamed, sized } from './src/site/fixtures.js';
const [out, name, seedS] = process.argv.slice(2); const seed = Number(seedS); const bp = { ...sized((fixtureNamed(name) as { blueprint: never }).blueprint, 'city'), seed } as never;
const ins = newInstruments(); const reg = runRegistry('integrated', ins, {});
instrument(reg, ins, (n, v, ctx) => { if (n === 'S6') { const p = ctx.kernel.plat(GROUND); ins.districtFaces = ((v as { districts?: { id: never }[] }).districts ?? []).flatMap((d) => ownedFaces(p, d.id)); } });
const { model, report } = run(reg, bp, { kind: 'all' }, { arenas: () => [baseArena(bp)] }); const d = { kind: 'integrated', seed, model, report, ins, registered: ['S1', 'S3', 'S4', 'S5', 'S6', 'S8'] } as never; const r = measure(d); const p = (model as never as { kernel: { plat(k: unknown): never } }).kernel.plat(GROUND); const inf = model.data.get('infill') as S8Output['infill'];
const blocks = model.data.get('blocks') as { id: string; district: string; interior: string }[];
const rows = r.hausdorff.misses.filter((m) => m.beyond).map((m) => { const i = blocks.findIndex((b) => b.id === m.block); const bf = inf.blockFaces[i]; return { ...m, district: blocks[i]?.district, interior: blocks[i]?.interior, how: bf.how, kerb: bf.kerb.map((q) => [q.x, q.y]), s9: bf.seeds.map((s) => { const at = pointLocate(p, GROUND, 2, s); return at.on === 'face' ? { level: at.level, rings: faceRings(p, at.level, at.face).map((g) => g.map((q) => [q.x, q.y])) } : null; }), l1: bf.seeds.map((s) => { const at = pointLocate(p, GROUND, 1, s); return at.on === 'face' && isFaceLive(p, 1, at.face) ? faceRings(p, 1, at.face).map((g) => g.map((q) => [q.x, q.y])) : null; }) }; });
writeFileSync(out, JSON.stringify({ beyond: r.hausdorff.beyond, driftBeyond: r.hausdorff.driftBeyond, rootS5: r.rootS5, rows })); console.log('beyond', r.hausdorff.beyond, 'drift', r.hausdorff.driftBeyond, JSON.stringify(rows.map((x) => [x.district, x.block, x.cm])));
