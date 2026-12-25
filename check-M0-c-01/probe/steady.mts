// Why do picks still move as the land grows? flat CITY 1-10, 220 -> 222 ha.
const plat = process.argv[2];
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const G: any = await import(`${plat}/packages/layout/src/siting/gates.ts`);
const deg = (s: any, i: number) => Math.floor((((Math.atan2(s.lattice.points[i].x, s.lattice.points[i].y) * 180 / Math.PI) + 360) % 360));
let firstMoved = 0; let towns = 0; const out: string[] = [];
for (let seed = 1; seed <= 10; seed += 1) {
  const a = L.s3Slice(L.flatFixture(seed, { walledHa: 220 })); const b = L.s3Slice(L.flatFixture(seed, { walledHa: 222 }));
  const ca = G.pickCandidates(a.pickSet); const cb = G.pickCandidates(b.pickSet);
  const da = new Set(ca.map((i: number) => deg(a, i))); const db = new Set(cb.map((i: number) => deg(b, i)));
  const sameNodes = ca.filter((i: number) => cb.includes(i)).length;
  const bear = (p: any) => Math.atan2(p.at.y, p.at.x) * 180 / Math.PI;
  const diff = a.picks.map((p: any, i: number) => (b.picks[i] === undefined ? 999 : Math.round(Math.abs(((bear(p) - bear(b.picks[i]) + 540) % 360) - 180) * 10) / 10));
  towns += 1; if (diff[0] > 3) firstMoved += 1;
  out.push(`seed ${seed}: candidates ${ca.length} / ${cb.length} (${sameNodes} the same nodes), degrees with a candidate ${da.size} / ${db.size} (${[...da].filter((d) => db.has(d)).length} in both), picks' bearing differences by ordinal ${diff.join(' ')}`);
}
console.log(out.join('\n')); console.log(`first pick moved by more than 3 degrees on ${firstMoved} of ${towns}`);
