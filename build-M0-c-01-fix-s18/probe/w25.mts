import { town } from './town.mts';
const R = '/home/user/maps-architecture/plat/packages/layout/src/';
const S: any = await import(R + 'backbone/stage.ts'); const RT: any = await import(R + 'backbone/route.ts'); const C: any = await import(R + 'backbone/commit.ts');
const t = town(JSON.parse(process.argv[2])); const s = t.slice; const l = s.lattice; const rg = RT.routeGraph(l);
const r = s.routes.find((q: any) => q.ordinal === 0); const g = s.gates.find((q: any) => q.ordinal === 0);
const cs = RT.crossingsOf(rg, r.nodes); console.log('gate at', g.at, 'idx', g.routeIndex, 'nodes', r.nodes.length, 'middles', r.middles.length);
for (const c of cs) console.log(c.before, c.after, c.deck.id, c.entry, c.exit, RT.approachUsable(rg, r.nodes, c, 6000));
const sides = C.waterSides(l.costs.water.faces); const P = r.nodes.map((v: number) => l.points[v]);
for (let i = g.routeIndex; i + 1 < P.length; i += 1) { if (cs.some((c: any) => i >= c.before && i < c.after)) continue; if (C.meetsWaterOff(P[i], P[i + 1], sides, [])) console.log('wet', i, P[i], P[i + 1], r.middles.includes(r.nodes[i]), r.middles.includes(r.nodes[i + 1])); }
for (const c of cs) console.log('to end', C.meetsWaterOff(P[c.before], c.entry, sides, [c.entry]), C.meetsWaterOff(c.exit, P[c.after], sides, [c.exit]));
console.log(C.meetsWaterOff(g.at, P[g.routeIndex + 1], sides, []), P.slice(-2), s.site.frameRing[2]);
