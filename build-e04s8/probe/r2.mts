const root = process.argv[2];
const L = await import(`${root}/packages/layout/src/index.ts`); const K = await import(`${root}/packages/kernel/src/index.ts`);
const bp: any = { ...L.RIVER_BLUEPRINT, size: { ...L.RIVER_BLUEPRINT.size, areaHa: 900 }, walledHa: 30 };
const g = L.createRegistry(); L.registerBase(g); const st = g.products.get('base').stages; st.splice(st.findIndex((s: any) => K.stageText(s.id) === 'S8'), 1);
const r = L.run(g, { ...bp, seed: 2 }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
const s6 = r.model.data.get('s6'); const o = s6.grow;
console.log(s6.report.nd, s6.report.landHa, s6.report.bandHa, 'seeds', s6.report.seeds, s6.report.apart);
for (const d of o.grown) console.log(d.seed.order, d.seed.kind, d.seed.feature ?? '', (d.areaCm2 / 1e8).toFixed(2), 'faces', d.faces.length, 'into', d.mergedInto);
console.log(o.merges, o.scraps); process.exit(0);
