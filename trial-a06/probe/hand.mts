import { tree, A, TX, T, put, digest, problems, run, standing, rowsSeen, rowsText, vertexAt } from './lib.mts';
const forms: string[] = []; (globalThis as any).__form = (k: string, d: number) => forms.push(`${k} deg${d}`);
const AL = [[200, 2000], [3800, 2000]], V = [2000, 2000], X = [V, [3000, 2300]], P = [2058, 2017], X40 = [V, [2766, 2643]], P40 = [2046, 2039], K = [V, [2940, 2342]];
type C = [number[][], string, number, string?, boolean?];
const cases: Record<string, [C[], string[], number]> = {
  end1: [[[AL, 'A', 1], [X, 'X', 1], [[P, [1900, 2400]], 'f', 3]], ['X'], 1],
  pass: [[[AL, 'A', 1], [X, 'X', 1], [[[1900, 2400], P, [2300, 2400]], 'f', 3]], ['X'], 1],
  ring: [[[AL, 'A', 1], [X, 'X', 1], [[P, [2300, 2400], [1900, 2400]], 'f', 3, 'invisible', true]], ['X'], 1],
  onEnd: [[[[[200, 2000], [2045, 2000], [3800, 2000]], 'A', 1], [X40, 'X', 1], [[[2026, 2022], [1900, 2400]], 'f', 3]], ['X'], 1],
  onEndPass: [[[[[200, 2000], [2045, 2000], [3800, 2000]], 'A', 1], [X40, 'X', 1], [[[1900, 2400], [2026, 2022], [2300, 2400]], 'f', 3]], ['X'], 1],
  onEndSplit: [[[[[200, 2000], [2045, 2000], [3800, 2000]], 'A', 1], [[[2045, 2000], [2045, 1500]], 'Z', 1], [X40, 'X', 1], [[[1900, 2400], [2026, 2022], [2300, 2400]], 'f', 3]], ['X'], 1],
  third: [[[AL, 'A', 1], [X, 'X', 1], [[P, [1900, 2400]], 'f', 3], [[[1500, 2000], [1500, 2400], [1900, 2400]], 'g', 4], [[P, [2100, 2600]], 'h', 4]], ['X'], 1],
  faces: [[[AL, 'A', 1], [X, 'X', 1], [[[1500, 2000], [1500, 2400], [1900, 2400], P], 'f', 3], [[[1700, 2000], [1700, 2400]], 'g', 4]], ['X'], 1],
  carried: [[[AL, 'A', 1], [X, 'X', 1], [[P, [1900, 2400]], 'f', 3], [[[1400, 2300], [1979, 2208]], 'g', 4]], ['X'], 1],
  one: [[[AL, 'A', 1], [X40, 'X', 1], [K, 'k', 3], [[P40, [1900, 2400]], 'f', 3]], ['X'], 1],
  through: [[[AL, 'A', 1], [X40, 'X', 1], [[P40, [1900, 2400]], 'f', 2], [K, 'k', 3]], ['X'], 1],
  throughEnd: [[[AL, 'A', 1], [X40, 'X', 1], [[P40, [1900, 2400]], 'f', 2], [[V, [2060, 2022], [2940, 2342]], 'k', 3]], ['X'], 1],
  bThrough: [[[[[0, 2000], [4000, 2000]], 'A', 1], [[V, [4000, 3678]], 'X', 1], [[V, [2342, 2940]], 'k', 3], [[[2600, 2200], [2031, 2026]], 'r', 2]], ['X'], 1],
  bEnd: [[[[[0, 2000], [4000, 2000]], 'A', 1], [[V, [4000, 3678]], 'X', 1], [[V, [2015, 2041], [2342, 2940]], 'k', 3], [[[2600, 2200], [2031, 2026]], 'r', 2]], ['X'], 1],
  bThroughFlag: [[[[[0, 2000], [4000, 2000]], 'A', 1], [[V, [4000, 3678]], 'X', 1], [[V, [2342, 2940]], 'k', 3], [[[2600, 2200], [2031, 2026]], 'r', 2], [[[2031, 2026], [3000, 2866]], 'm', 2]], ['X'], 1],
  two: [[[AL, 'A', 1], [X, 'X', 1], [[[1000, 2000], [2000, 1700]], 'Y', 1], [[[1058, 1983], [900, 1600]], 'g', 2], [[P, [1900, 2400]], 'f', 3]], ['X', 'Y'], 1],
  same: [[[AL, 'A', 1], [X, 'X', 1], [[[2600, 2000], [1600, 1700]], 'Y', 1], [[P, [1900, 2400]], 'f', 3], [[[2542, 1983], [2700, 1600]], 'g', 4]], ['X', 'Y'], 1],
  l2inL3: [[[AL, 'A', 1], [X, 'X', 1], [[P, [1900, 2400]], 'f', 2], [[[1500, 2000], [1500, 2400], [1900, 2400]], 'g', 3], [[P, [2100, 2600]], 'h', 4]], ['X'], 1],
};
const only = process.argv[3];
for (const [name, [chains, gone, L]] of Object.entries(cases)) { if (only && only !== name) continue; const p = T.framed(), q = T.framed(); forms.length = 0; for (const [pts, e, l, role, c] of chains) { const r = put(p, pts, e, l, role ?? 'invisible', c ?? false); if (!r.ok) console.log(name, 'laying', e, r.detail); if (l === L) put(q, pts, e, l); }
  const n0 = T.facesPerLevel(p); const f = (o: any) => { let z: any; for (const g of gone) { z = TX.removeEdges(o, { role: 'invisible', entity: g }); if (!z.ok) return z; } return z; }; const pre = problems(p); const r = run(p, L, f); run(q, L, f);
  console.log(name, r.ok ? 'ok' : r.detail, forms.join(' | '), 'faces', n0.join(), '→', T.facesPerLevel(p).join(), 'digest', digest(p, L) === digest(q, L), 'probs', JSON.stringify([pre, problems(p)]), 'moved', r.record?.moved?.map((v: number) => [p.vertices.x[v], p.vertices.y[v]]).join(';'), 'unflagged', r.record?.unflagged.length);
  if (r.ok) { let bad = ''; const alive = chains.filter((c) => !gone.includes(c[1])); console.log('   ', T.contentPrint(p).split('\n').filter((l: string) => l.startsWith('v') && !/ (0|4000),(0|4000)/.test(l)).join('  ').slice(0, 900)); for (const c of alive.reverse()) { const d = run(p, c[2], (o: any) => TX.removeEdges(o, { role: c[3] ?? 'invisible', entity: c[1] })); if (!d.ok) bad += c[1] + d.detail; const pr = problems(p); if (pr.length) bad += c[1] + pr.join(); } const live = T.contentPrint(p) === T.contentPrint(T.framed()); console.log('    then all gone:', bad || 'ok', live ? 'frame alone' : 'LEFT ' + T.contentPrint(p)); } }
console.log(JSON.stringify(rowsSeen));
