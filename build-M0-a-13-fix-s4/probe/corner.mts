const root = process.argv[2];
const S = await import(`${root}/packages/kernel/test/warp/support.ts`);
const { insertChain } = await import(`${root}/packages/kernel/src/insert/index.ts`);
const { removeEdges } = await import(`${root}/packages/kernel/src/tx/index.ts`);
const { pt, framed, commit, warpBatch, report, box, vertexAtPoint, drag, allProblems, edgeRows } = S;
for (const warpIt of [false, true]) {
  const p = framed();
  const way = (pts: any, e: string) => commit(p, 1, (o: any) => insertChain(o, pts, [{ role: 'way', entity: e }], 'mandatory'));
  const rm = (e: string) => commit(p, 1, (o: any) => removeEdges(o, { role: 'way', entity: e }));
  way([pt(2000, 0), pt(2000, 4000)], 'way:2'); way([pt(0, 2000), pt(1000, 2000), pt(2000, 2000)], 'way:1');
  way([pt(1000, 2000), pt(2000, 2000), pt(2000, 4000)], 'way:3');
  const j = vertexAtPoint(p, 2000, 2000);
  const f0 = p.vertices.flags[j];
  const w = warpIt ? report(warpBatch(p, 1, drag(0, 30), box(990, 1990, 1010, 2010))) : null;
  const f1 = p.vertices.flags[j];
  rm('way:3'); rm('way:1');
  console.log('corner rider, warp', warpIt, 'flags', f0, f1, 'unflagged', w?.report.unflagged, 'j now', vertexAtPoint(p, 2000, 2000), allProblems(p).length);
}
