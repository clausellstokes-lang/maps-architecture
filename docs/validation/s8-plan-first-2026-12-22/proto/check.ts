// The brief's check of a plan before its speed is believed: every face the plan made is a plain outline, the faces of a district tile its
// cells exactly (integers), every face belongs to one block.
import type { DistrictPlan } from './plan1.js';
import type { World } from './world.js';
export function planProblems(w: World, plan: DistrictPlan): string[] {
  const out: string[] = []; const X = w.vx; const Y = w.vy; const O = w.org; const inD = new Set<number>(); let sum = 0; const rings: number[][] = [];
  w.faces.forEach((f, i) => { [f.outer, ...f.holes].forEach((s, q) => { const r = w.walk(s); rings.push(r); let a = 0; for (const h of r) { if (inD.has(h)) out.push(`half-edge ${h} on two rings`); inD.add(h); const p = O[h]; const z = O[h ^ 1]; a += X[p] * Y[z] - X[z] * Y[p]; } if (q === 0 ? !(a > 0) : !(a <= 0)) out.push(`face ${i} ring ${q}: area ${a}`); sum += a; }); });
  let bound = 0; for (const h of inD) if (!inD.has(h ^ 1)) { const p = O[h]; const z = O[h ^ 1]; bound += X[p] * Y[z] - X[z] * Y[p]; } if (bound !== sum) out.push(`area: faces ${sum}, outline ${bound}`);
  // no two edges of the district cross or touch but at a shared vertex
  const es: number[] = []; for (const h of inD) if ((h & 1) === 0 || !inD.has(h ^ 1)) es.push(h & ~1); es.sort((a, b) => Math.min(X[O[a]], X[O[a + 1]]) - Math.min(X[O[b]], X[O[b + 1]]));
  for (let i = 0; i < es.length; i += 1) { const a = O[es[i]]; const b = O[es[i] + 1]; const mx = Math.max(X[a], X[b]); for (let j = i + 1; j < es.length; j += 1) { const c = O[es[j]]; const d = O[es[j] + 1]; if (Math.min(X[c], X[d]) > mx) break; if (Math.max(Y[a], Y[b]) < Math.min(Y[c], Y[d]) || Math.max(Y[c], Y[d]) < Math.min(Y[a], Y[b])) continue; const o = (p: number, q: number, r: number): number => (X[q] - X[p]) * (Y[r] - Y[p]) - (Y[q] - Y[p]) * (X[r] - X[p]); const s1 = o(a, b, c); const s2 = o(a, b, d); const s3 = o(c, d, a); const s4 = o(c, d, b); const share = a === c || a === d || b === c || b === d; if (share) { if (s1 === 0 && s2 === 0) { const v = a === c || a === d ? a : b; const p = v === a ? b : a; const q = v === c ? d : c; if ((X[p] - X[v]) * (X[q] - X[v]) + (Y[p] - Y[v]) * (Y[q] - Y[v]) > 0) out.push('two edges overlap'); } continue; } if (Math.sign(s1) * Math.sign(s2) <= 0 && Math.sign(s3) * Math.sign(s4) <= 0) out.push(`edges meet at ${X[a]},${Y[a]}`); } }
  const seen = new Int32Array(w.faces.length); for (const b of plan.blocks) for (const f of b.faces) seen[f] += 1; seen.forEach((n, i) => { if (n !== 1) out.push(`face ${i} in ${n} blocks`); });
  return out;
}
