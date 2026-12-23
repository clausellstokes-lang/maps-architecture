// dump-stages.mjs <out.jsonl> <fixture> <config> <seed>: the water face's rings after each stage of the full derivation
import { writeFileSync, appendFileSync } from 'node:fs';
import { run, baseArena } from '../packages/layout/src/index.ts';
import { stageText } from '../packages/kernel/src/index.ts';
import { spikeRegistry } from '../bench/src/site/compose.ts';
import { fixtureNamed, sized } from '../bench/src/site/fixtures.ts';
import { spikeFaces } from '../bench/src/site/receipts.ts';
const [out, fixture, config, s, last] = process.argv.slice(2);
const seed = Number(s);
writeFileSync(out, '');
const cap = { preHeights: null, terrainWarnings: [], river: null, stageMs: new Map(), batches: [], s6Faces: 0, commits: new Map() };
const bp0 = sized(fixtureNamed(fixture).blueprint, 'city');
const bp = config === 'coarse' ? { ...bp0, river: 'coarse' } : bp0;
const reg = spikeRegistry({ config }, cap);
const st = reg.products.get('base').stages;
let water = null;
const all = st.splice(0, st.length);
for (const x of all) {
  const name = stageText(x.id);
  if (last !== undefined && name > last) { st.push({ ...x, run() { process.exit(0); } }); continue; }
  st.push({ ...x, run(input, ctx) {
    const t0 = performance.now();
    const r = x.run(input, ctx);
    const ms = Math.round(performance.now() - t0);
    if (name === 'S1' && r.ok) water = r.value.water;
    const p = ctx.kernel.plat({ layer: 'ground', part: 0 });
    const f = water === null ? [] : spikeFaces(p, null, water).water;
    appendFileSync(out, JSON.stringify({ id: `${fixture}/${config}/${seed}/${name}`, ok: r.ok, ms, faces: f.map((rs) => rs.map((q) => q.map((z) => [z.x, z.y]))) }) + '\n');
    return r;
  } });
}
const d = run(reg, { ...bp, seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
const w = d.model.data.get('water');
if (water === null) console.log('no water from S1 value; keys', [...d.model.data.keys()].join(' '));
const f = spikeFaces(d.model.plats.get('ground/0'), null, w).water;
appendFileSync(out, JSON.stringify({ id: `${fixture}/${config}/${seed}/end`, bugs: d.report.bugs.length, faces: f.map((rs) => rs.map((q) => q.map((z) => [z.x, z.y]))) }) + '\n');
