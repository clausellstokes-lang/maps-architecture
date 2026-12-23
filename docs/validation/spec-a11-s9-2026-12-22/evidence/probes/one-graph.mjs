import { kernelAt, readings, facesOf } from './lib.mjs';
const b = process.cwd() + '/packages/kernel/src/skeleton'; const K = await kernelAt(b); const U = {}; for (const m of ['', '-rounds1', '-rounds8', '-unscaled', '-notouch']) U[m || 'step'] = (await import(b + m + '/uncross.ts')).uncross;
const c = {}, ex = {};
for (const f of facesOf(process.argv.slice(2))) { const q = readings(K, f.rings, 'spine', ['fine']).fine; const raw = { nodes: q.run.nodes, arcs: q.run.arcs }; const G = { '5mm': K.coalesce(raw, q.n, q.L, 0.5) ?? raw, '1cm': K.coalesce(raw, q.n, q.L) ?? raw, engine: raw };
  for (const [g, h] of Object.entries(G)) { const ok = (u) => K.validateSkeleton(q.graphOf(U[u](h, q.n, q.input.ringStart) ?? h)).ok; if (!ok('step')) continue; for (const u of Object.keys(U).slice(1)) if (!ok(u)) { const k = `${u} ${g}`; c[k] = (c[k] ?? 0) + 1; (ex[k] ??= []).push(`${f.id}(${q.n})`); } } }
for (const k of Object.keys(c).sort()) console.log(k, c[k], ex[k].slice(0, 6).join(' '));
