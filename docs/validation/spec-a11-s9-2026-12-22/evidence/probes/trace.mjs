// trace.mjs <file> <reading> [id substring]: the event trace, the nodes and arcs, and every rounding crossing
import { kernelAt, SRC, facesOf, readings } from './lib.mjs';
const K = await kernelAt(process.env.KDIR ?? SRC);
const [file, name, sub] = process.argv.slice(2);
for (const f of facesOf([file])) {
  if (sub && !f.id.includes(sub)) continue;
  const lines = [];
  const r = readings(K, f.rings, 'spine', [name], () => ({ trace: (l) => lines.push(l) }))[name];
  console.log('#', f.id, 'n', r.n, 'r', r.r, r.status, r.check, '| raw', r.rawCheck);
  const { xs, ys } = r.input;
  console.log('verts', [...xs].map((x, i) => `${i}(${x},${ys[i]})`).join(' '));
  for (const l of lines) console.log(l.replace(/(\d+\.\d{6})\d+/g, '$1'));
  const g = process.env.RAW ? { nodes: r.run.nodes, arcs: r.run.arcs } : (r.status === 'ok' && K.coalesce({ nodes: r.run.nodes, arcs: r.run.arcs }, r.n, r.L)) || { nodes: r.run.nodes, arcs: r.run.arcs };
  g.nodes.forEach((q, i) => { if (i >= r.n) console.log(`node ${i} ${q.x.toFixed(4)} ${q.y.toFixed(4)} t ${q.t.toFixed(4)}`); });
  console.log(g.arcs.map((a, i) => `${i}:${a.a}-${a.b}[${a.left}|${a.right}]${Math.hypot(g.nodes[a.a].x - g.nodes[a.b].x, g.nodes[a.a].y - g.nodes[a.b].y).toFixed(3)}`).join('  '));
}
