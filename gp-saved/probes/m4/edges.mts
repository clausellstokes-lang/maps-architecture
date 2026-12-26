// The closing checker's probe (check/M0-b-03-close-s13): of every piece of land S8 records in a whole town, is the recorded edge
// the part of the exact road edge of its face on the FINISHED map that holds its seed (necks closed as the plan closes them)?
// node --conditions=plat-source --import tsx bench/test/zz/edges.mts <kind> <seeds> <out.jsonl>
import * as L from '@plat/layout';
import { appendFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { coarseRiverStrategy } from '../../src/site/compose.ts';
import { RELIEF_60, RELIEF_3000, riverOn } from '../../src/site/fixtures.ts';
import { instrument, newInstruments, runRegistry } from '../../src/fusion/runs.ts';
import { finishedParts } from '../plan-first/finished.ts';
const [kindAt, seedsText, out] = process.argv.slice(2);
const [kind, small] = kindAt.split('@');
const m2 = (r: any[]): number => Math.abs(r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a.x * b.y - b.x * a.y; }, 0)) / 20000;
for (const seed of seedsText.split(',').map(Number)) {
  let bp: any = kind === 'river' ? L.RIVER_BLUEPRINT : kind === 'flat' || kind === 'fusion' ? L.FLAT_BLUEPRINT : { ...riverOn((kind.startsWith('relief-60') ? RELIEF_60 : RELIEF_3000) as never), ...(kind.endsWith('c') ? { river: 'coarse' } : {}) };
  if (small === 't') bp = { ...bp, size: { ...bp.size, areaHa: 900 }, walledHa: 30 };
  bp = { ...bp, seed };
  const ins = newInstruments();
  const reg = runRegistry(kind === 'fusion' ? 'fusion' : 'integrated', ins, {});
  if (kind.endsWith('c')) reg.river.set('coarse', coarseRiverStrategy({} as never));
  instrument(reg, ins);
  const { model, report } = L.run(reg, bp, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
  const D: any = { kind: kind === 'fusion' ? 'fusion' : 'integrated', seed, model, report, ins, registered: [] };
  const inf: any = model.data.get('infill');
  const finished = finishedParts(D);
  let pieces = 0, equal = 0, noEdge = 0, landless = 0;
  const differ: string[] = [];
  for (const b of inf.blockFaces) {
    if (b.land === undefined) { landless += 1; continue; }
    if (b.kerb.length < 3) { noEdge += 1; continue; }
    const halves = b.land.filter((x: any) => x.kind === 'half'); const further = b.land.filter((x: any) => x.kind === 'further');
    const list = [...b.seeds.map((s: any, i: number) => ({ seed: s, kerb: halves.length > 0 ? (halves[i]?.kerb ?? []) : b.kerb, what: halves.length > 0 ? `half ${i}` : 'block' })), ...further.map((x: any, i: number) => ({ seed: x.seed, kerb: x.kerb, what: `further ${i}` }))];
    for (const x of list) {
      pieces += 1;
      const now = finished(x.seed);
      if (now.length > 0 && isDeepStrictEqual(now[0], x.kerb)) equal += 1;
      else differ.push(`${b.block} ${x.what} seed (${x.seed.x}, ${x.seed.y}): recorded ${x.kerb.length} points ${Math.round(m2(x.kerb))} m2, finished ${now.length === 0 ? 'none' : `${now[0].length} points ${Math.round(m2(now[0] as any[]))} m2`}`);
    }
  }
  const rec = { kind: kindAt, seed, blocks: inf.blockFaces.length, pieces, equal, noEdge, landless, differ, refused: inf.report.refused.length, bugs: report.bugs.length };
  appendFileSync(out, JSON.stringify(rec) + '\n');
  console.log(kindAt, seed, `blocks ${rec.blocks} pieces ${pieces} equal ${equal} differ ${differ.length} noEdge ${noEdge} landless ${landless}`, differ.slice(0, 3).join(' ; '));
}
