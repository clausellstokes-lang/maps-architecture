// D07's question: with `round`, does a `spanReachCm` given beside it change the level set? Run on the tree's sources (expect 0) and on the mutant.
const plat = process.argv[2];
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const V: any = await import(`${plat}/packages/layout/src/siting/levelset.ts`);
const rec = (l: any) => JSON.stringify([[...l.selected].join(''), l.filled, l.landCm2, l.contour, l.rings, l.outline]);
let differ = 0; let seen = 0; const rows: string[] = [];
for (const seed of [3, 4, 5, 21]) for (const [x, w] of [[10000, 6000], [15000, 6000], [15000, 10000], [15000, 20000], [20000, 10000]]) for (const walledHa of [30, 100]) {
  const water = { faces: [[{ x, y: -200000 }, { x: x + w, y: -200000 }, { x: x + w, y: 200000 }, { x, y: 200000 }]], decks: [{ id: 'bridge:0', a: { x, y: 0 }, b: { x: x + w, y: 0 } }] };
  const s = L.s3Slice(L.flatFixture(seed, { frameAreaHa: 900, walledHa, water }), { requestedN: 3 });
  const clear = s.lattice.costs.reservations.map((r: any) => r.ring); const R = { reachCm: 15000, first: true };
  const a = V.levelSet({ ...s.field }, s.threshold.t, { keepClear: clear, round: R });
  const b = V.levelSet({ ...s.field }, s.threshold.t, { keepClear: clear, round: R, spanReachCm: 15000 });
  seen += 1;
  if (rec(a) !== rec(b)) { differ += 1; let nodes = 0; for (let i = 0; i < a.selected.length; i += 1) if (a.selected[i] !== b.selected[i]) nodes += 1; rows.push(`river ${w / 100} m at x ${x / 100} m, ${walledHa} ha walled, seed ${seed}: ${nodes} nodes differ, filled ${a.filled} / ${b.filled}, contour ${a.contour.length} / ${b.contour.length} vertices`); }
}
console.log(`${differ} of ${seen} level sets differ with the reach given beside round`); for (const r of rows.slice(0, 12)) console.log('  ' + r);
