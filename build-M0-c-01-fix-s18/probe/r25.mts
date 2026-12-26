import { town } from './town.mts';
const t = town(JSON.parse(process.argv[2])); const s = t.slice; const v = s.levelSet.field.lattice; const l = s.lattice;
for (const r of [t.bare.routes[0], s.solvedRoutes[0]]) console.log(r.ordinal, r.pickAt, r.nodes.slice(0, 9).map((n: number) => [n, Math.round(v.room[n]), l.water[n], s.levelSet.selected[n], s.pickSet.selected[n], s.bank.own[n], Math.round(s.bank.off[n])].join(',')).join(' | '));
