// A13's question: on a rounded set, is `filled` (the rounding's) ever another number than selectNodes' pockets?
const plat = process.argv[2];
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const V: any = await import(`${plat}/packages/layout/src/siting/levelset.ts`);
let differ = 0; let seen = 0; const rows: string[] = [];
const one = (name: string, site: any) => {
  const s = L.s3Slice(site, { requestedN: 3 });
  const clear = s.lattice.costs.reservations.map((r: any) => r.ring);
  const chosen = V.selectNodes(s.field, s.threshold.t, clear).filled;
  seen += 1;
  if (s.levelSet.filled !== chosen) { differ += 1; rows.push(`${name}: the slice's rounded set filled ${s.levelSet.filled}, selectNodes' pockets ${chosen}`); }
};
for (const seed of [3, 4, 5, 6]) {
  for (const [x, w] of [[15000, 20000], [10000, 12000], [20000, 30000]]) one(`lake ${w / 100} m at x ${x / 100} m, 900/100 ha, seed ${seed}`, L.flatFixture(seed, { frameAreaHa: 900, walledHa: 100, water: { faces: [[{ x, y: -w / 2 }, { x: x + w, y: -w / 2 }, { x: x + w, y: w / 2 }, { x, y: w / 2 }]], decks: [] } }));
  for (const [x, w] of [[15000, 6000], [25000, 10000], [15000, 20000]]) one(`river ${w / 100} m at x ${x / 100} m, 900/100 ha, seed ${seed}`, L.flatFixture(seed, { frameAreaHa: 900, walledHa: 100, water: { faces: [[{ x, y: -200000 }, { x: x + w, y: -200000 }, { x: x + w, y: 200000 }, { x, y: 200000 }]], decks: [{ id: 'bridge:0', a: { x, y: 0 }, b: { x: x + w, y: 0 } }] } }));
}
for (let seed = 1; seed <= 6; seed += 1) one(`flat CITY ${seed}`, L.flatFixture(seed));
console.log(`${differ} of ${seen} slices differ`); for (const r of rows) console.log('  ' + r);
