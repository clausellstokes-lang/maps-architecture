// first.mjs <files…>: per face, the strict reading at the extent's scale (head) against the same at 1e-5 cm: the first event where they part
import { kernelAt, SRC, facesOf, readings } from './lib.mjs';
const A = await kernelAt(SRC), B = await kernelAt(process.env.KDIR);
for (const f of facesOf(process.argv.slice(2))) {
  const la = [], lb = [];
  const a = readings(A, f.rings, 'spine', ['strict'], () => ({ trace: (l) => la.push(l) })).strict;
  const b = readings(B, f.rings, 'spine', ['fine'], () => ({ trace: (l) => lb.push(l) })).fine;
  let i = 0; const num = (l) => (l ?? '').replace(/-?\d+\.\d+(e-?\d+)?/g, '#');
  while (i < la.length && num(la[i]) === num(lb[i])) i += 1;
  const ext = Math.max(...a.input.xs, ...a.input.ys);
  console.log(`\n${f.id} n ${a.n} eps ${(ext * 1e-9).toExponential(2)} strict ${a.status}: ${a.check}; events ${la.filter((l) => l[0] === 'e').length}; fine ${b.status} ${b.check ?? 'validated'}`);
  const j = i - (la[i]?.[0] === ' ' ? 1 : 0);
  console.log('  strict', la.slice(j, j + 2).map((l) => l.slice(0, 420)).join('\n        '));
  console.log('  fine  ', lb.slice(j, j + 4).map((l) => l.slice(0, 420)).join('\n        '));
  if (process.env.K) { const L = a.L; for (const m of (la[i] ?? '').matchAll(/\((\d+),(\d+)\)/g)) { const [p, q] = [+m[1], +m[2]]; const C = L.ex[p] * L.ey[q] - L.ey[p] * L.ex[q], D = L.ex[p] * L.ex[q] + L.ey[p] * L.ey[q]; console.log(`    ${m[0]} turn ${(Math.atan2(C, D) * 57.29578).toFixed(5)}° k ${Math.tan(Math.atan2(C, D) / 2).toFixed(2)}`); } }
}
