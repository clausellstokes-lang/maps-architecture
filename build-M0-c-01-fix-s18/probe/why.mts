// each deck in reach: what fails
import { town } from './town.mts';
const R = '/home/user/maps-architecture/plat/packages/layout/';
const B: any = await import(R + 'src/siting/bank.ts'); const RT: any = await import(R + 'src/backbone/route.ts'); const W: any = await import(R + 'src/siting/wide.ts'); const Sup: any = await import(R + 'test/siting/support.ts'); const Ro: any = await import(R + 'src/siting/routes.ts');
const s = town({ ...JSON.parse(process.argv[2]), upTo: 'S3' }).bare; const l = Sup.unlaid(s); const dist = Ro.plazaTree(l).dist; const later = process.argv[3] !== 'first'; const bank = later ? s.bankLater : s.bank;
const lf = later ? B.lastFront(s.site, l, bank) : (() => { const quay = B.quayCm(s.site, 1, bank.between); const view = B.walledView(l, bank, quay); return { view, quay, front: B.frontOf(view, s.pickSet) }; })();
for (const d of l.costs.water.decks) {
  const one = { ...l, costs: { ...l.costs, water: { ...l.costs.water, decks: [d] } } };
  const r = B.bridgeOf(s.site, { lattice: one, dist, bank, ...lf, ...(later ? { within: s.pickSet.selected } : {}), limit: Infinity });
  const r6 = B.bridgeOf(s.site, { lattice: one, dist, bank, ...lf, limit: Infinity });
  if (r.charged > 0 || r6.charged > 0) console.log(d.id, 'one', r.gate !== null, 'six', r6.gate !== null, r.charged);
}
