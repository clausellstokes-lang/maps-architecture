import { town } from './town.mts';
const t = town({ fix: 'river', seed: 42, centre: [60, 300], widthM: 60 });
const s4 = t.out.model.data.get('s4');
const routes = s4.routes ?? s4.output?.routes ?? [];
const r = routes.find((x: any) => x.id === 'gate:0/out');
console.log(JSON.stringify(r.spans), r.points.length);
console.log(r.points.slice(0, 12).map((p: any, i: number) => `${i}:${p.at.x},${p.at.y}${p.pin ? ' ' + p.pin : ''}`).join('\n'));
const d = t.slice.lattice.costs.water.decks.find((x: any) => x.id === 'bridge:16'); console.log(JSON.stringify(d));
