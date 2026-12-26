const root = '/home/user/maps-architecture/plat';
const L = await import(`${root}/packages/layout/src/index.ts`);
const K = await import(`${root}/packages/kernel/src/index.ts`);
const T = await import(`${root}/packages/layout/test/districts/support.ts`);
const small = { ...L.RIVER_BLUEPRINT, size: { ...L.RIVER_BLUEPRINT.size, areaHa: 900 }, walledHa: 30, rings: { walls: 2, growth: 1.6 } };
const drawn = { ...L.RIVER_BLUEPRINT, size: { ...L.RIVER_BLUEPRINT.size, areaHa: 900 }, walledHa: 30 };
const south = { ...L.RIVER_BLUEPRINT, site: { ...L.RIVER_BLUEPRINT.site, river: { inflowBearingCdeg: 18000, mouth: 'none' } } };
const which = process.argv[2]; const bp: any = { small, south, drawn }[which];
for (const seed of process.argv.slice(3).map(Number)) {
  const registry = L.createRegistry(); L.registerBase(registry);
  const st = registry.products.get('base').stages; st.splice(st.findIndex((s: any) => K.stageText(s.id) === 'S8'), 1);
  const r = L.run(registry, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
  const s6 = r.model.data.get('s6'); if (!s6) { console.log(which, seed, r.report.bugs); continue; }
  const ways = new Map(r.model.data.get('ways').map((w: any) => [w.id, w.class]));
  const g = r.model.data.get('s5.growth'); const wall = g.stages.filter((s: any) => s.wall).at(-1).wall;
  const p = r.model.plats.get('ground/0'); const water = r.model.data.get('water');
  const ends = r.model.data.get('bridges').filter((b: any) => b.state === 'built').flatMap((b: any) => [0, 1].map((o) => { const h = K.handleOf(p, b.id); const rows = K.rowsOfKey(p, K.roleIdOf('deck_end'), h, o); if (!rows.length) return `${b.id}/${o}:none`; const v = K.rowElement(p, rows[0]); const q = { x: p.vertices.x[v], y: p.vertices.y[v] }; return `${b.id}(${b.way},${ways.get(b.way)})/${o}:${T.insidePoly(wall, q) ? 'in' : 'out'}${Math.round(T.ringDist(wall, q) / 100)}`; }));
  console.log(which, seed, 'nd', s6.report.nd, 'in', s6.report.districts - s6.report.apart.length, 'apart', s6.report.apart.length, 'heads', s6.grow.grown.filter((d: any) => d.seed.kind === 'bridgehead').map((d: any) => d.seed.feature), 'drop', s6.report.seedsDropped.filter((x: string) => x.startsWith('bridge')), ends.join(' '), 'river', s6.grow.grown.filter((d: any) => d.seed.kind === 'riverbank').map((d: any) => d.seed.feature).join(), s6.report.seedsDropped.filter((x: string) => x.startsWith('water')).join(), 'gates', s6.grow.grown.filter((d: any) => d.seed.kind === 'gate').length);
}
process.exit(0);
