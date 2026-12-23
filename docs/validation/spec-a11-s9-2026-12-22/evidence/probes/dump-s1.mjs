// dump-s1.mjs <out.jsonl> <fixture> <config> <from> <to>: S1 only; the water face's rings
import { writeFileSync, appendFileSync } from 'node:fs';
import { run, baseArena, RIVER_BLUEPRINT } from '../packages/layout/src/index.ts';
import { stageText } from '../packages/kernel/src/index.ts';
import { spikeRegistry } from '../bench/src/site/compose.ts';
import { fixtureNamed, sized } from '../bench/src/site/fixtures.ts';
import { spikeFaces } from '../bench/src/site/receipts.ts';
const [out, fixture, config, a, b, size = 'city'] = process.argv.slice(2);
writeFileSync(out, '');
// `river`: the base's RIVER_BLUEPRINT, the fusion harness's river town (runs.ts, `river: true`)
const fx = fixture === 'river' ? { blueprint: RIVER_BLUEPRINT } : fixtureNamed(fixture);
for (let seed = Number(a); seed <= Number(b); seed += 1) {
  const cap = { preHeights: null, terrainWarnings: [], river: null, stageMs: new Map(), batches: [], s6Faces: 0, commits: new Map() };
  const bp0 = sized(fx.blueprint, size);
  const bp = config === 'coarse' ? { ...bp0, river: 'coarse' } : bp0;
  const reg = spikeRegistry({ config }, cap);
  const st = reg.products.get('base').stages;
  st.splice(0, st.length, ...st.filter((s) => stageText(s.id) === 'S1'));
  const t0 = performance.now();
  let rec;
  try {
    const d = run(reg, { ...bp, seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
    const p = d.model.plats.get('ground/0');
    const water = d.model.data.get('water') ?? { bodies: [], bridges: [] };
    const f = p === undefined ? { water: [] } : spikeFaces(p, null, water);
    rec = { id: `${fixture}/${config}/${size === 'city' ? '' : size}${seed}`, bugs: d.report.bugs.length, faces: f.water.map((rs) => rs.map((r) => r.map((q) => [q.x, q.y]))) };
  } catch (e) { rec = { id: `${fixture}/${config}/${size === 'city' ? '' : size}${seed}`, threw: String(e && e.message).slice(0, 200), faces: [] }; }
  rec.ms = Math.round(performance.now() - t0);
  appendFileSync(out, JSON.stringify(rec) + '\n');
}
