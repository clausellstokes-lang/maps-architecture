// how dear the radius is a metre against the cheapest way out, by twelve and by six directions for the latter
const [plat, from, to] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const R: any = await import(`${plat}/packages/layout/src/siting/routes.ts`);
const W: any = await import(`${plat}/packages/layout/src/siting/wide.ts`);
const all: any[] = [];
for (let sd = Number(from); sd <= Number(to); sd++) {
  const q = L.s3Slice(L.flatFixture(sd, { rings: 'drawn' })); const l = q.lattice; const six = { ...l, long: undefined }; const rim = l.points.map((_: any, i: number) => i).filter((i: number) => l.rim[i] === 1);
  for (const p of q.picks) { const P = l.points[p.node]; const end = R.rimAtBearing(l, P.x, P.y, L.bearingCdeg(P.x, P.y)); const d = (v: number) => Math.hypot(l.points[v].x - P.x, l.points[v].y - P.y); const last = (c: any) => c.nodes[c.nodes.length - 1];
    const w = W.leastCourse(l, [p.node], rim, () => 0), s = W.leastCourse(six, [p.node], rim, () => 0), r = W.leastCourse(l, [p.node], [end], () => 0), rs = W.leastCourse(six, [p.node], [end], () => 0);
    const pm = (c: any) => c.cost / d(last(c)); all.push([sd, p.ordinal, +(pm(r) / pm(w)).toFixed(3), +(pm(r) / pm(s)).toFixed(3), +(pm(rs) / pm(s)).toFixed(3)]); }
}
all.sort((a, b) => b[2] - a[2]); console.log('seed ord 12/12 12/6 6/6'); for (const a of all.slice(0, 12)) console.log(a.join(' '));
