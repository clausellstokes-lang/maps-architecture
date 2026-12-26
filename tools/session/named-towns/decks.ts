// decks.test.ts: each named town as it stands: bounded?, gates, which gates (5)'s own routes put in the water, read on the lattice they were solved on.
import { createRng, STAGES } from '@@/packages/kernel/src/index.ts';
import { s3Slice, fieldT, gateRoutes, gatesOnBoundary, plazaTree, RIVER_BLUEPRINT, stageA, type BaseBlueprint } from '@@/packages/layout/src/index.ts';
import { bankOf, landLattice, quayCm, walledView } from '@@/packages/layout/src/siting/bank.ts';
import { inWater } from '@@/packages/layout/src/siting/lattice.ts';
import { derived, digestOf, unlaid } from '@@/packages/layout/test/siting/support.ts';
const SMALL: BaseBlueprint = { size: { rung: 'CITY', aspect: 1, areaHa: 30 }, site: { relief: 'plain', river: { inflowBearingCdeg: 27_000, mouth: 'none' } }, terrain: 'base', walledHa: 6 };
const R900: BaseBlueprint = { ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, areaHa: 900 }, walledHa: 30 };
const list: [string, BaseBlueprint, number[]][] = process.argv[2] === 'named'
  ? [['small', SMALL, [1409296145, 27, 396602230, 765046355, 914597522, 3484178840]], ['r900', R900, [12, 290]]]
  : [[process.argv[2], process.argv[2] === 'r900' ? R900 : process.argv[2] === 'small' ? SMALL : RIVER_BLUEPRINT, Array.from({ length: Number(process.argv[4]) - Number(process.argv[3]) + 1 }, (_, i) => Number(process.argv[3]) + i)]];
const quiet = process.argv[2] !== 'named';
let looked = 0;
for (const [name, bp, seeds] of list) for (const seed of seeds) {
  const { bugs, slice: run } = derived(bp, seed);
  looked += 1;
  const s = run === undefined ? undefined : s3Slice({ ...run.site, stream: (concern: any, attempt = 0) => createRng().stream(run.site.townKey, STAGES.S3, concern, { reroll: 0, attempt, epoch: 0, salt: 0 }) } as any);
  if (s === undefined || run === undefined) { console.log(name, seed, 'no slice', bugs.join()); continue; }
  const L = unlaid(s);
  const { bank } = bankOf(s.site, L, plazaTree(L).dist);
  const land = bank === null ? L : landLattice(L, walledView(L, bank, quayCm(s.site, 1, bank.between)));
  const own = s.report.river?.gates !== undefined && s.report.river.gates.bridge !== 'none';
  const picks = own ? s.picks.slice(1) : s.picks;
  const solved = gateRoutes(plazaTree(land), picks, { nodeLimit: s.report.routeNodesLimit, centre: s.site.centre }).routes;
  const first = gatesOnBoundary(solved, s.threshold.t, s.levelSet);
  const wet = first.filter((g) => g !== null && inWater(L, g.at)).map((g) => g!.ordinal);
  const moved = s.gates.slice(own ? 1 : 0).filter((g, i) => g.edge.join() !== first[i]?.edge.join()).map((g) => g.ordinal);
  const sameRoutes = JSON.stringify(s.solvedRoutes.slice(own ? 1 : 0).map((r) => r.nodes)) === JSON.stringify(solved.map((r) => r.nodes));
  const T = Buffer.from(s.field.T.buffer).equals(Buffer.from(fieldT(L, s.solvedRoutes, stageA(s.site)).T.buffer));
  if (quiet && wet.length === 0 && moved.length === 0) continue;
  console.log(name, seed, 'bugs', bugs.join() || '-', 'n', s.n, 'gates', s.gates.length, 'ha', s.site.land.stagesHa.join('/'), 'limit', s.site.land.riverLimitM.toFixed(1), 'river', JSON.stringify(s.report.river), 'wet', wet.join(), 'moved', moved.join(), 'routes', sameRoutes, 'T', T, 'rungs', s.report.gateRungs.map((r) => r.rung).join(), 'drops', JSON.stringify(s.report.gateRungs.filter((r) => r.rung !== 'reroute')), 'unserved', s.report.unserved.length, 'run digest', digestOf(run), 'own', digestOf(s), 'at', s.gates.map((g) => `${(g.at.x / 100).toFixed(1)},${(g.at.y / 100).toFixed(1)}`).join(' '));
}
console.log('looked at', looked);
