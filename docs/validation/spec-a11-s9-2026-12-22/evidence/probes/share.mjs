// share.mjs <files…>: each reading's events ÷ (n + r + 16), the quarter kept for the last; the reading that validates today
import { kernelAt, facesOf, readings } from './lib.mjs';
const K = await kernelAt(process.env.KDIR); const m = {}; let n = 0, loops = 0;
for (const f of facesOf(process.argv.slice(2))) { const r = readings(K, f.rings, 'spine', ['strict', 'tolerant', 'coalescing', 'fine']); if (r.refusal) continue; n += 1; const q = r.strict.limit / 4; let sp = 0, done = false;
  for (const k of ['strict', 'tolerant', 'coalescing', 'fine']) { const e = r[k].events / q; if (r[k].status === 'workLimit') { loops += 1; console.log('loops', f.id, k); } else m[`${k} max`] = Math.max(m[`${k} max`] ?? 0, e); if (!done && k !== 'fine') { sp += e; if (r[k].ok) { done = true; m[`spent when ${k} validates`] = Math.max(m[`spent when ${k} validates`] ?? 0, sp); } } } }
console.log(n, 'loops', loops, JSON.stringify(m));
