// `guarded`: a writer that proves a plan before it writes it; a plan that fails is refused with the lane named where the proof can name one.
// The brief's check of a plan before its speed is believed: every face the plan made is a plain outline, the faces of a district tile its
// cells exactly (integers), every face belongs to one block.
import type { DistrictPlan } from './plan1.js';
import { segmentCloserThan } from '../../../packages/kernel/src/num/exact.js';
import type { Load } from './load.js';
import type { Writer } from './stage.js';
import type { WriteResult } from './write1.js';
import type { World } from './world.js';
type Many = (k: never, key: never, name: never, items: readonly Load[]) => WriteResult;
export const guardStats = { ms: 0, failed: 0 };
export function guarded(writer: Writer): Writer {
  const proof = (w: World, plan: DistrictPlan): WriteResult | null => { const t = performance.now(); const z = planProblems(w, plan); guardStats.ms += performance.now() - t; if (z.length === 0) return null; guardStats.failed += 1; const m = /^lane (\d+):/.exec(z[0]); return { ok: false, refused: { lane: m === null ? -1 : Number(m[1]), code: 'PROOF', detail: z[0] }, ms: 0 }; };
  const many = (writer as { many?: Many }).many; const one: Writer = (k, key, d, w, plan, ids) => proof(w, plan) ?? writer(k, key, d, w, plan, ids);
  return many === undefined ? one : Object.assign(one, { many: ((k, key, name, items) => { for (const x of items) { const r = proof(x.w, x.plan); if (r !== null) return { ...r, refused: { ...r.refused, lane: -1 } } as WriteResult; } return many(k, key, name, items); }) as Many });
}
export function planProblems(w: World, plan: DistrictPlan): string[] {
  const out: string[] = []; const X = w.vx; const Y = w.vy; const O = w.org; const inD = new Set<number>(); let sum = 0; const rings: number[][] = [];
  w.faces.forEach((f, i) => { [f.outer, ...f.holes].forEach((s, q) => { const r = w.walk(s); rings.push(r); let a = 0; for (const h of r) { if (inD.has(h)) out.push(`half-edge ${h} on two rings`); inD.add(h); const p = O[h]; const z = O[h ^ 1]; a += X[p] * Y[z] - X[z] * Y[p]; } if (q === 0 ? !(a > 0) : !(a <= 0)) out.push(`face ${i} ring ${q}: area ${a}`); sum += a; }); });
  let bound = 0; for (const h of inD) if (!inD.has(h ^ 1)) { const p = O[h]; const z = O[h ^ 1]; bound += X[p] * Y[z] - X[z] * Y[p]; } if (bound !== sum) out.push(`area: faces ${sum}, outline ${bound}`);
  // no two edges of the district cross or touch but at a shared vertex
  const es: number[] = []; for (const h of inD) if ((h & 1) === 0 || !inD.has(h ^ 1)) es.push(h & ~1); es.sort((a, b) => Math.min(X[O[a]], X[O[a + 1]]) - Math.min(X[O[b]], X[O[b + 1]]));
  for (let i = 0; i < es.length; i += 1) { const a = O[es[i]]; const b = O[es[i] + 1]; const mx = Math.max(X[a], X[b]); for (let j = i + 1; j < es.length; j += 1) { const c = O[es[j]]; const d = O[es[j] + 1]; if (Math.min(X[c], X[d]) > mx) break; if (Math.max(Y[a], Y[b]) < Math.min(Y[c], Y[d]) || Math.max(Y[c], Y[d]) < Math.min(Y[a], Y[b])) continue; const o = (p: number, q: number, r: number): number => (X[q] - X[p]) * (Y[r] - Y[p]) - (Y[q] - Y[p]) * (X[r] - X[p]); const s1 = o(a, b, c); const s2 = o(a, b, d); const s3 = o(c, d, a); const s4 = o(c, d, b); const share = a === c || a === d || b === c || b === d; if (share) { if (s1 === 0 && s2 === 0) { const v = a === c || a === d ? a : b; const p = v === a ? b : a; const q = v === c ? d : c; if ((X[p] - X[v]) * (X[q] - X[v]) + (Y[p] - Y[v]) * (Y[q] - Y[v]) > 0) out.push('two edges overlap'); } continue; } if (Math.sign(s1) * Math.sign(s2) <= 0 && Math.sign(s3) * Math.sign(s4) <= 0) out.push(`edges meet at ${X[a]},${Y[a]}`); } }
  // what the insertion would not keep: two points of a lane within the attraction, a planned point or street nearer than minEdge to anything it does not meet
  plan.lanes.forEach((l, i) => { for (let q = 2; q < l.pts.length; q += 2) if ((l.pts[q] - l.pts[q - 2]) ** 2 + (l.pts[q + 1] - l.pts[q - 1]) ** 2 <= 676) out.push(`lane ${i}: two points within the attraction`); });
  { const nP = O.length >> 1; const byX = Array.from({ length: X.length }, (_, v) => v).filter((v) => w.vout[v].length > 0).sort((a, b) => X[a] - X[b]); const xs = byX.map((v) => X[v]); const from = (x: number): number => { let lo = 0; let hi = xs.length; while (lo < hi) { const m = (lo + hi) >> 1; if (xs[m] < x) lo = m + 1; else hi = m; } return lo; };
    for (let e = 0; e < nP; e += 1) { const a = O[2 * e]; const b = O[2 * e + 1]; const edgeNew = w.av[a] < 0 || w.av[b] < 0; const lo = Math.min(X[a], X[b]) - 25; const hi = Math.max(X[a], X[b]) + 25; const y0 = Math.min(Y[a], Y[b]) - 25; const y1 = Math.max(Y[a], Y[b]) + 25; for (let i = from(lo); i < xs.length && xs[i] <= hi; i += 1) { const v = byX[i]; if (v === a || v === b || Y[v] < y0 || Y[v] > y1 || !(edgeNew || w.av[v] < 0)) continue; if (w.vout[v].some((g) => O[g ^ 1] === a || O[g ^ 1] === b)) continue; if (segmentCloserThan(X[v], Y[v], X[a], Y[a], X[b], Y[b], 25)) out.push(`clearance: ${X[v]},${Y[v]} beside ${X[a]},${Y[a]} - ${X[b]},${Y[b]}`); } } }
  const seen = new Int32Array(w.faces.length); for (const b of plan.blocks) for (const f of b.faces) seen[f] += 1; seen.forEach((n, i) => { if (n !== 1) out.push(`face ${i} in ${n} blocks`); });
  return out;
}
