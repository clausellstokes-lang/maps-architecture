// alone.mjs <secs> stress <seed> <draws> [lo hi] | files <f…> | corpus: the fine reading ALONE (no earlier reading): bare, with the clearing pass, failing
import { kernelAt, readings, facesOf } from './lib.mjs';
import { stress } from './stress.mjs';
const B = await kernelAt(process.env.KDIR);
const { uncross } = await import(process.env.KDIR + '/uncross.ts');
const [secs, kind, ...rest] = process.argv.slice(2);
let src;
if (kind === 'stress') src = stress(...rest.map(Number));
else if (kind === 'corpus') { const { generateCorpus } = await import('../bench/src/skeleton/corpus.ts'); src = generateCorpus().faces.map((f, i) => ({ id: `corpus#${i}`, rings: f.rings })); }
else if (kind === 'fixtures') { const s = await import('../packages/kernel/test/skeleton/support.ts'); src = [...s.holedPolygons(Number(rest[0]), 1000).map((rings, i) => ({ id: `holed#${i}`, rings })), ...s.rotatedSquares(Number(rest[0]), 1000).map((r, i) => ({ id: `square#${i}`, rings: [r] }))]; }
else if (kind === 'faceset') { const { faceAt } = await import('../bench/src/bentcut/faces.ts'); src = []; for (const k of ['curved', 'round-joined', 'triangular', 'C-shaped', 'holed', 'concave']) for (const sc of ['block', 'plot']) for (let i = 0; i < Number(rest[1]); i += 1) src.push({ id: `${k}/${sc}#${i}`, rings: faceAt(k, i, Number(rest[0]), sc).polygon }); }
else src = facesOf(rest);
const t = { n: 0, bare: 0, cleared: 0, refused: 0, bad: {} }; const T = performance.now(); const ids = [];
for (const f of src) {
  if (performance.now() - T > secs * 1000) { t.cut = true; break; }
  const r = readings(B, f.rings, 'spine', ['fine']);
  if (r.refusal) { t.refused += 1; continue; }
  t.n += 1;
  const q = r.fine; if (q.ok) { t.bare += 1; continue; }
  if (q.status === 'ok') {
    const raw = { nodes: q.run.nodes, arcs: q.run.arcs }; const m = B.coalesce(raw, q.n, q.L);
    if ((m === null ? [raw] : [m, raw]).some((g) => { const z = uncross(g, q.n, q.input.ringStart); return z !== null && B.validateSkeleton(q.graphOf(z)).ok; })) { t.cleared += 1; continue; }
  }
  const k = `${q.status} ${(q.check ?? '').split(':')[0]}`; t.bad[k] = (t.bad[k] ?? 0) + 1; ids.push(`${f.id} ${q.status} ${q.check}`);
}
console.log(kind, rest.slice(0, 4).join(' '), JSON.stringify(t)); console.log(ids.slice(0, 8).join('\n'));
