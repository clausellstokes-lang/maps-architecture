// node regioneq.mjs : the banded, gridded region cut gives what EY's scan gives, on random strokes, closed lines and closings
import { bufferParts, ok, createRng } from '@plat/kernel';
import { plainRegion as fast } from 'PLAT/packages/kernel/src/arr/plain.ts';
import { plainRegion as scan } from '../plain0-in-tree.ts';
let s = 12345; const rnd = (): number => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
let n = 0; let bad = 0;
for (let r = 0; r < 1500; r += 1) { const m = 3 + Math.floor(rnd() * 40); const R = 500 + rnd() * 60000; const c: any[] = []; for (let i = 0; i < m; i += 1) { const t = (2 * 3.14159 * i) / m; const q = R * (0.6 + 0.4 * rnd()); c.push(rnd() < 0.2 ? { x: Math.round((rnd() - 0.5) * R), y: Math.round((rnd() - 0.5) * R) } : { x: Math.round(q * Math.cos(t)), y: Math.round(q * Math.sin(t)) }); }
  const p = bufferParts([rnd() < 0.5 ? [...c, c[0]] : c], Math.round(50 + rnd() * rnd() * 4000), 'round', rnd() < 0.5 ? 'round' : 'flat'); if (!p.ok) continue; const a = JSON.stringify(fast(p.value)); const b = JSON.stringify(scan(p.value)); n += 1; if (a !== b) bad += 1;
  if (r % 3 === 0) { const u = fast(p.value); const z = bufferParts(u.map((q) => [...q, q[0]]), 700, 'round', 'round'); if (z.ok) { n += 1; if (JSON.stringify(fast(u, z.value)) !== JSON.stringify(scan(u, z.value))) bad += 1; } } }
console.log(n, 'regions,', bad, 'differ');
