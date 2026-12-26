// usage: node hand.mts <plat>
const root = process.argv[2];
const S = await import(`${root}/packages/kernel/test/warp/support.ts`);
const { insertChain } = await import(`${root}/packages/kernel/src/insert/index.ts`);
const { routeOf } = await import(`${root}/packages/kernel/src/warp/held.ts`);
const { removeEdges } = await import(`${root}/packages/kernel/src/tx/index.ts`);
const { pt, framed, commit, must, warpBatch, report, box, pointwise, vertexAtPoint, at, healthy, drag, allProblems, edgeRows } = S;
{
  const p = framed();
  commit(p, 0, (o: any) => insertChain(o, [pt(0, 2000), pt(4000, 2000)], [{ role: 'shore', entity: 'water:1' }], 'mandatory'));
  commit(p, 1, (o: any) => { must(insertChain(o, [pt(2000, 2000), pt(2000, 1000)], [{ role: 'way', entity: 'way:1' }], 'mandatory'));
    must(insertChain(o, [pt(2000, 2000), pt(2000, 3000)], [{ role: 'way', entity: 'way:2' }], 'mandatory'));
    return insertChain(o, [pt(2060, 2200), pt(2500, 2200)], [{ role: 'way', entity: 'way:3' }], 'mandatory'); });
  commit(p, 2, (o: any) => insertChain(o, [pt(2000, 1200), pt(1500, 1200)], [{ role: 'kerb', entity: 'lane:1' }], 'mandatory'));
  const v = vertexAtPoint(p, 2000, 1200); const r = routeOf(p, v);
  console.log('route', at(p, r.a), at(p, r.b), 'm', r.m);
  const w = report(warpBatch(p, 1, pointwise([[2000, 2000, 2, 0], [2060, 2200, -40, 0]]), box(1950, 1900, 2100, 2250)));
  console.log(w.report.halvings, w.report.lastFailure, w.report.moves.map((m: any) => `${m.kind} ${m.from.x},${m.from.y}->${m.to.x},${m.to.y}`), at(p, v), w.report.warnings, allProblems(p));
}
for (const order of ['T-first', 'rider-first']) for (const dy of [1, 30]) {
  const p = framed();
  const way = (pts: any, e: string) => commit(p, 1, (o: any) => insertChain(o, pts, [{ role: 'way', entity: e }], 'mandatory'));
  way([pt(0, 2000), pt(1000, 2000), pt(4000, 2000)], 'way:1'); way([pt(2000, 2000), pt(2000, 4000)], 'way:2'); way([pt(1000, 2000), pt(2000, 2000)], 'way:3');
  const j = vertexAtPoint(p, 2000, 2000);
  const rm = (e: string) => commit(p, 1, (o: any) => removeEdges(o, { role: 'way', entity: e }));
  if (order === 'T-first') rm('way:2');
  const f0 = p.vertices.flags[j];
  const w = report(warpBatch(p, 1, drag(0, dy), box(990, 1990, 1010, 2010)));
  const f1 = p.vertices.flags[j];
  const e1 = [edgeRows(p, [1000, 2000 + dy], [2000, 2000]), edgeRows(p, [2000, 2000], [4000, 2000])];
  rm('way:3'); if (order === 'rider-first') rm('way:2');
  console.log(order, dy, 'j', j, 'flags', f0, f1, 'unflagged', w.report.unflagged, e1, 'j now', vertexAtPoint(p, 2000, 2000), allProblems(p));
}
{ // names change
  const p = framed();
  const way = (pts: any, e: string) => commit(p, 1, (o: any) => insertChain(o, pts, [{ role: 'way', entity: e }], 'mandatory'));
  way([pt(2000, 0), pt(2000, 4000)], 'way:2'); way([pt(0, 2000), pt(1000, 2000), pt(2000, 2000)], 'way:1'); way([pt(2000, 2000), pt(4000, 2000)], 'way:4');
  const j = vertexAtPoint(p, 2000, 2000);
  const w = report(warpBatch(p, 1, drag(0, 30), box(990, 1990, 1010, 2010)));
  console.log('names', p.vertices.flags[j], w.report.unflagged, w.report.moves.length, allProblems(p));
}
