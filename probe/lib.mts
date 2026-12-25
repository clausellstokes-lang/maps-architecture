export async function load(plat: string) {
  const L: any = await import(`${plat}/packages/layout/src/index.ts`);
  const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
  const V: any = await import(`${plat}/packages/layout/src/siting/levelset.ts`);
  const Lt: any = await import(`${plat}/packages/layout/src/siting/lattice.ts`);
  const river = L.RIVER_BLUEPRINT;
  const small = { ...river, size: { ...river.size, areaHa: 30 }, walledHa: 6 };
  const relief60 = { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' };
  /** S1 and S3's slice alone (S3's commit left out when `commit` is false) */
  const slice = (bp: any, seed: number): { s: any; bugs: any[] } => {
    const reg = L.createRegistry(); L.registerBase(reg);
    const product = reg.products.get('base');
    product.stages.splice(0, product.stages.length, ...product.stages.map((x: any) => (['S1', 'S3'].includes(K.stageText(x.id)) ? x : Object.freeze({ ...x, run: () => K.ok({}) }))));
    const r = L.run(reg, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
    return { s: r.model.data.get('s3.slice'), bugs: r.report.bugs.map((b: any) => `${b.stage} ${b.cls} ${b.detail ?? ''}`) };
  };
  return { L, K, V, Lt, river, small, relief60, slice };
}
