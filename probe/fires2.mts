import { load } from './lib.mts';
const [plat, fam, ...seeds] = process.argv.slice(2);
const { L, Lt, slice, small, river, relief60 } = await load(plat);
const BP: any = { small, river, relief60, rivert: { ...river, size: { ...river.size, areaHa: 900 }, walledHa: 30 }, river100: { ...river, size: { ...river.size, areaHa: 100 }, walledHa: 20 } };
const range = seeds[0] === 'range' ? Array.from({ length: +seeds[2] - +seeds[1] + 1 }, (_, i) => +seeds[1] + i) : seeds.map(Number);
for (const seed of range) {
  const { s, bugs } = slice(BP[fam], seed);
  if (s === undefined) { console.log(seed, 'no slice', bugs.join('; ').slice(0, 200)); continue; }
  const La = s.lattice;
  const solved = L.gateRoutes(L.plazaTree(La), s.picks, { nodeLimit: s.report.routeNodesLimit }).routes;
  const g5 = L.gatesOnBoundary(solved, s.threshold.t, s.levelSet);
  const wet = g5.map((g: any) => (g && Lt.inWater(La, g.at) ? g.ordinal : -1)).filter((x: number) => x >= 0);
  const other = s.routes.filter((r: any) => { const q = solved.find((x: any) => x.ordinal === r.ordinal); return !q || q.nodes.join() !== r.nodes.join(); }).map((r: any) => r.ordinal);
  if (wet.length || other.length || bugs.length || seeds[0] !== 'range') console.log(JSON.stringify({ fam, seed, n: s.n, gates: s.gates.length, wet, other, rungs: s.report.gateRungs.map((r: any) => r.rung).join(), bugs }));
}
console.log('done');
