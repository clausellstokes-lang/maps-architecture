// cmp.mjs <out.json> <uses> stress <seed> <draws> [lo hi] | files <f…>: head against the prototype (KDIR), per face and use:
// a validated result that moves (whole value, digest), a downgrade that is cured, one that is left, the events and times
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { kernelAt, SRC, facesOf } from './lib.mjs';
import { stress } from './stress.mjs';
import { rivers } from './rivers.mjs';
const [out, usesArg, kind, ...rest] = process.argv.slice(2);
const A = await kernelAt(SRC), B = await kernelAt(process.env.KDIR);
async function* fam() {
  const u = await import('../packages/kernel/test/skeleton/support.ts');
  if (kind === 'corpus') { const { generateCorpus } = await import('../bench/src/skeleton/corpus.ts'); let i = 0; for (const f of generateCorpus().faces) yield { id: `corpus#${i++}`, rings: f.rings }; }
  if (kind === 'fixtures') for (const s of [1, 2, 3]) { let i = 0; for (const r of u.holedPolygons(s, 1000)) yield { id: `holed-${s}#${i++}`, rings: r }; for (const r of u.rotatedSquares(s, 1000)) yield { id: `square-${s}#${i++}`, rings: [r] }; }
  if (kind === 'faceset') { const { faceAt } = await import('../bench/src/bentcut/faces.ts'); for (const k of ['curved', 'round-joined', 'triangular', 'C-shaped', 'holed', 'concave']) for (const sc of ['block', 'plot']) for (let i = 0; i < Number(rest[1]); i += 1) yield { id: `${k}/${sc}#${i}`, rings: faceAt(k, i, Number(rest[0]), sc).polygon }; }
}
const src = ['corpus', 'fixtures', 'faceset'].includes(kind) ? fam() : kind === 'stress' ? stress(...rest.map(Number)) : kind === 'rivers' ? rivers(...rest) : facesOf(rest);
const dig = (v) => createHash('sha256').update(JSON.stringify(v, (_k, x) => (Object.is(x, -0) ? '-0' : x))).digest('hex');
const cls = (r) => (!r.ok ? `ERROR ${r.code}` : r.value.kind === 'skeleton' ? 'validated' : r.value.cause.code === 'validator' ? `validator.${r.value.cause.check}` : r.value.cause.code === 'contract' ? `contract.${r.value.cause.refusal}` : r.value.cause.code);
const t = { faces: 0, before: {}, after: {}, moved: 0, cured: [], left: [], worse: 0, msA: 0, msB: 0, maxLaw: 0 };
const bump = (o, k) => { o[k] = (o[k] ?? 0) + 1; };
for await (const f of src) {
  t.faces += 1;
  for (const use of usesArg.split(',')) {
    const t0 = performance.now(); const a = A.skeleton(f.rings, use); const t1 = performance.now(); const ca = cls(a);
    bump(t.before, `${use} ${ca}`);
    const b = B.skeleton(f.rings, use); const t2 = performance.now(); const cb = cls(b);
    t.msA += t1 - t0; t.msB += t2 - t1;
    bump(t.after, `${use} ${cb}`);
    if (ca === 'validated' || ca.startsWith('contract')) { if (dig(a) !== dig(b)) t.moved += 1; }
    else if (cb === 'validated') {
      const v = B.validateSkeleton(b.value); if (!v.ok || b.warnings.length !== 0) t.worse += 1;
      t.cured.push({ id: f.id, use, cause: a.value.cause, rings: f.rings.map((r) => r.map((p) => [p.x, p.y])) });
    } else t.left.push({ id: f.id, use, cause: b.value.cause, events: b.value.events, rings: f.rings.map((r) => r.map((p) => [p.x, p.y])) });
    if (ca.startsWith('validator')) {
      const p = B.prepareRings(f.rings, use).value; const e = b.value.events / B.skeletonEventLimit(p.n, p.r); if (e > t.maxLaw) t.maxLaw = e;
    }
  }
}
writeFileSync(out, JSON.stringify(t));
console.log(rest.slice(0, 4).join(' '), JSON.stringify({ ...t, cured: t.cured.length, left: t.left.map((x) => `${x.id} ${x.use} ${x.cause.detail ?? x.cause.code}`) }));
