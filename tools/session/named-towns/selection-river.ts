import { levelSet, s3Slice } from '@@/packages/layout/src/index.ts';
import { landShare, spannedWater } from '@@/packages/layout/src/siting/rounded.ts';
import { EVEN, P, smallSite, solvedField, unlaid } from '@@/packages/layout/test/siting/support.ts';
const R = 15_000;
const RG: [string, any][] = [['drawn', {}], ['one', { rings: { walls: 1 } }], ['2x1.6', { rings: { walls: 2, growth: 1.6 } }]];
console.log('-- selection: reach over water between (river x 100-160)');
for (const [n, o] of RG) for (const seed of [21, 1, 2, 3, 4, 5, 6]) {
  const band = [P(10_000, -100_000), P(16_000, -100_000), P(16_000, 100_000), P(10_000, 100_000)];
  const s = s3Slice(smallSite(seed, { ...o, water: { faces: [band], decks: [{ id: 'bridge:0', a: P(10_000, 0), b: P(16_000, 0) }] } }), { requestedN: 3 });
  const f = (x: any) => levelSet({ ...s.field, lattice: { ...s.field.lattice } }, s.threshold.t, x).selected.join('');
  const sets = [f({}), f({ spanReachCm: R }), f({ spanReachCm: 5_000 })];
  console.log(n, seed, s.site.land.stagesHa[0], new Set(sets).size, s.report.river?.rivers.map((r) => r.role).join());
}
console.log('-- selection: beside the rounding (900 ha, river 60 m at 150 m)');
for (const [n, o] of RG) for (const x0 of [15_000, 10_000, 8_000]) for (const seed of [4, 1, 2, 3, 5]) {
  const water = { faces: [[P(x0, -200_000), P(x0 + 6_000, -200_000), P(x0 + 6_000, 200_000), P(x0, 200_000)]], decks: [{ id: 'bridge:0', a: P(x0, 0), b: P(x0 + 6_000, 0) }] };
  const town = s3Slice(smallSite(seed, { frameAreaHa: 900, walledHa: 30, ...o, water, tables: EVEN }), { requestedN: 3 });
  const field = solvedField(town);
  const ask = { keepClear: town.lattice.costs.reservations.map((r) => r.ring), round: { reachCm: R, first: true } };
  const plain = levelSet(field, town.threshold.t, ask);
  const [spanned, share] = [spannedWater(field, plain.selected, R), landShare(field, plain.selected, R)];
  const out = [...plain.selected.keys()].filter((i) => plain.selected[i] === 1 && field.lattice.water[i] === 1 && field.T[i] !== 0 && !(spanned[i] === 1 && share[i] >= 0.5));
  console.log(n, x0, seed, town.site.land.stagesHa[0], 'out', out.length, town.report.river?.rivers.map((r) => r.role).join());
}
console.log('-- levelset spans a river (x 100-140)');
for (const [n, o] of RG) for (const seed of [21, 1, 2, 3, 4, 5]) {
  const band = [P(10_000, -100_000), P(14_000, -100_000), P(14_000, 100_000), P(10_000, 100_000)];
  const s = s3Slice(smallSite(seed, { ...o, water: { faces: [band], decks: [{ id: 'bridge:0', a: P(10_000, 0), b: P(14_000, 0) }] } }), { requestedN: 3 });
  let w = 0; s.levelSet.selected.forEach((v, i) => { if (v === 1 && s.lattice.water[i] === 1) w += 1; });
  console.log(n, seed, s.site.land.stagesHa[0], 'wet chosen', w, 'rings', s.levelSet.rings, s.report.river?.rivers.map((r) => r.role).join());
}
