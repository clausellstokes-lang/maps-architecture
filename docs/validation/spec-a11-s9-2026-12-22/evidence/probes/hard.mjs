// hard.mjs <hard.jsonl> <dir…>: the faces all three of the head's readings lose, under each source folder; for `skeleton` also our own reading of the graph
import { kernelAt, facesOf, readings } from './lib.mjs';
import { independent, sameApartFromUse } from '../docs/build/checks/M0-a-11-s6-evidence/band-lib.mjs';
const [file, ...dirs] = process.argv.slice(2);
const base = '/home/user/maps-scratch/spec-wt/plat/packages/kernel/src/';
const F = [...facesOf([file])];
for (const d of dirs) {
  const K = await kernelAt(base + d); const lost = []; let ind = 0, ne = 0, law = 0, mv = 0, bare = 0, viaMerged = 0;
  for (const f of F) {
    const r = K.skeleton(f.rings, 'spine').value;
    if (r.kind !== 'skeleton') { lost.push(`${f.id}: ${r.cause.detail ?? r.cause.code}`); continue; }
    if (d !== 'skeleton') continue;
    const q = independent(r); if (q !== '') { ind += 1; console.log('independent', f.id, q); }
    if (!sameApartFromUse(r, K.skeleton(f.rings, 'regions').value)) ne += 1;
    const p = K.prepareRings(f.rings, 'spine').value; law = Math.max(law, r.events / K.skeletonEventLimit(p.n, p.r));
    const { uncross } = await import(base + d + '/uncross.ts');
    const x = readings(K, f.rings, 'spine', ['fine']).fine; if (x.ok) { bare += 1; continue; }
    const raw = { nodes: x.run.nodes, arcs: x.run.arcs }; const g = K.coalesce(raw, x.n, x.L) ?? raw; const z = uncross(g, x.n, x.input.ringStart);
    if (z && K.validateSkeleton(x.graphOf(z)).ok) { viaMerged += 1; g.nodes.forEach((w, i) => { mv = Math.max(mv, Math.hypot(w.x - z.nodes[i].x, w.y - z.nodes[i].y)); }); }
  }
  console.log(d, 'faces', F.length, 'lost', lost.length, d === 'skeleton' ? `independent fails ${ind}, spine≠regions ${ne}, worst share of the law ${law.toFixed(2)}, bare ${bare}, cleared after coalescing ${viaMerged}, furthest move ${mv.toFixed(3)} cm` : '', '\n   ', lost.slice(0, 3).join('\n    '));
}
