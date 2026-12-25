// writes the wall outline, roads, gates of the kept slice as json
const [plat, family, sd, out] = process.argv.slice(2); const fs = await import('node:fs');
const L: any = await import(`${plat}/packages/layout/src/index.ts`); const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const river = L.RIVER_BLUEPRINT; const relief60 = { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' }; const relief3000 = { ...river, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: 3000 }], river: river.site.river ?? null }, terrain: 'base' };
const bp = ({ flat: L.FLAT_BLUEPRINT, river, relief60, relief3000, smallriver: { ...river, size: { ...river.size, areaHa: 30 }, walledHa: 6 } } as any)[family];
const reg = L.createRegistry(); L.registerBase(reg); const pr = reg.products.get('base'); pr.stages.splice(0, pr.stages.length, ...pr.stages.map((s: any) => ['S1', 'S3'].includes(K.stageText(s.id)) ? s : Object.freeze({ ...s, run: () => K.ok({}) })));
L.run(reg, { ...bp, seed: Number(sd) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] }); const s = (globalThis as any).__SLICE; const P = s.lattice.points;
fs.writeFileSync(out, JSON.stringify({ outline: s.levelSet.outline, water: s.lattice.costs.water.faces, plaza: s.plaza.ring, gates: s.gates.map((g: any) => g.at), roads: s.routes.map((r: any) => r.nodes.map((v: number) => P[v])), solved: s.solvedRoutes.map((r: any) => r.nodes.map((v: number) => P[v])) }));
