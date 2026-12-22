// tally.mjs <files…>: per face the head's outcome and the prototype's, S1 rings beside S3 rings of one town
import { kernelAt, SRC, facesOf } from './lib.mjs';
const A = await kernelAt(SRC), B = await kernelAt(process.env.KDIR);
const k = (r) => (r.value.kind === 'skeleton' ? 'validated' : `${r.value.cause.check ?? r.value.cause.refusal ?? r.value.cause.code}`);
const t = {};
for (const f of facesOf(process.argv.slice(2))) { const s = f.id.split('/')[3]; const a = k(A.skeleton(f.rings, 'spine')), b = k(B.skeleton(f.rings, 'spine')); const key = `${s} ${a} -> ${b}`; t[key] = (t[key] ?? 0) + 1; }
console.log(t);
