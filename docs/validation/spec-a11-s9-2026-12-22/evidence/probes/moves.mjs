// moves.mjs <jsonl> [step]: rescued faces translated to the lattice's far corners, started elsewhere, reversed, mirrored, turned a quarter
import { kernelAt, facesOf } from './lib.mjs';
const K = await kernelAt(process.env.KDIR), st = Number(process.argv[3] ?? 1); const t = {}; let i = 0, n = 0;
const J = (g, dx = 0, dy = 0) => JSON.stringify([g.arcs, g.faces, g.events, g.rings.map((r) => r.map((p) => [p.x - dx, p.y - dy]))]);
const add = (k, v) => { t[k] = (t[k] ?? 0) + v; };
for (const f of facesOf([process.argv[2]])) { if (i++ % st) continue; n += 1;
  const go = (m) => K.skeleton(f.rings.map(m), 'spine').value; const a = go((r) => r); const ok = (v) => v.kind === 'skeleton';
  const xs = f.rings.flat().map((p) => p.x), ys = f.rings.flat().map((p) => p.y);
  for (const [nm, dx, dy] of [['origin', -Math.min(...xs), -Math.min(...ys)], ['far corner', 8388000 - Math.max(...xs), 8388000 - Math.max(...ys)], ['40 km', 4000000 - Math.min(...xs), -4000000 - Math.min(...ys)]]) { const b = go((r) => r.map((p) => ({ x: p.x + dx, y: p.y + dy }))); let far = 0; if (ok(a) && ok(b)) a.nodes.forEach((q, j) => { far = Math.max(far, Math.abs(q.x + dx - b.nodes[j].x), Math.abs(q.y + dy - b.nodes[j].y), Math.abs(q.t - b.nodes[j].t)); }); t[`${nm} maxdiff`] = Math.max(t[`${nm} maxdiff`] ?? 0, far); add(`${nm} same graph`, ok(b) && J(a) === J(b, dx, dy) ? 1 : 0); }
  const g = (v) => JSON.stringify([v.rings, v.nodes, v.arcs, v.faces, v.events]);
  const s = go((r) => { const k = Math.floor(r.length / 3); return [...r.slice(k), ...r.slice(0, k)]; }), rv = go((r) => [...r].reverse());
  add('other start: same', ok(s) && g(s) === g(a) ? 1 : 0); add('reversed: same', ok(rv) && g(rv) === g(a) ? 1 : 0);
  add('mirrored validates', ok(go((r) => r.map((p) => ({ x: -p.x, y: p.y })))) ? 1 : 0); add('quarter validates', ok(go((r) => r.map((p) => ({ x: -p.y, y: p.x })))) ? 1 : 0);
}
console.log(process.argv[2].split('/').pop(), n, JSON.stringify(t));
