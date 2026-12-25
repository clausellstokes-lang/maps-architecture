const root = process.argv[2]!;
const { runFuzz } = await import(`${root}/packages/testkit/src/index.ts`);
const { isVertexLive, outgoing } = await import(`${root}/packages/kernel/src/index.ts`);
let planted = 0;
const r = runFuzz('insertChain', 30, { plant: { afterCommit: (op: string, p: any) => {
  if (op !== 'insertChain') return;
  let west = Infinity;
  for (let v = 0; v < p.slots.vertex.top; v++) if (isVertexLive(p, v) && p.vertices.level[v] === 0) west = Math.min(west, p.vertices.x[v]);
  for (let v = p.slots.vertex.top - 1; v >= 0; v--) {
    if (!isVertexLive(p, v) || p.vertices.level[v] === 0) continue;
    if (!outgoing(p, v).some((h: number) => p.vertices.x[p.halfEdges.origin[h ^ 1]] > west)) continue;
    p.vertices.x[v] = west - 500; planted++; return;
  } } } });
console.log(planted, r.ok, r.invalid, r.failures.length);
for (const f of r.failures) console.log(f.index, f.kind, /simple-faces|crossing|cross/.test(f.reason), '|', f.reason);
