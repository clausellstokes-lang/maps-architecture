// p44.mts <plat root>: a compartment of 5 ha inside the wall, between the floor of the law inside (4.5 ha) and that of all the land;
// is it seeded? The checker's own.
const root = process.argv[2];
const L = await import(`${root}/packages/layout/src/index.ts`);
const T = await import(`${root}/packages/layout/test/districts/support.ts`);
const lanes = (along: number, out: number) => [
  ...Array.from({ length: out / 100 - 1 }, (_, i) => ({ pts: [[1100 + 100 * i, 50], [1100 + 100 * i, 50 + along]], class: 'lane' })),
  ...Array.from({ length: along / 100 - 1 }, (_, i) => ({ pts: [[1000, 150 + 100 * i], [1000 + out, 150 + 100 * i]], class: 'lane' })),
];
const t = T.madeTown({ strips: [{ side: 'E', at: 50, along: 900, out: 1000 }], lines: [...lanes(900, 1000), { pts: [[0, 200], [250, 200], [250, 0]], class: 'primary' }] });
const out = T.s6Run(t.input);
const g = T.graphOf({ plat: t.plat, k: t.k, ways: t.ways, centre: () => T.P(0, 0) });
const inCorner = (i: number): boolean => { const c = g.faces[i].centroid; return c.x > 0 && c.x < 25_000 && c.y > 0 && c.y < 20_000; };
const r = out.report;
console.log(JSON.stringify({ landHa: r.landHa, nd: r.nd, bandHa: r.bandHa, wholeLaw: L.countLaw(190), seeds: r.seeds, seededInCorner: out.grow.grown.filter((d: any) => d.seed.kind !== 'leftover' && inCorner(d.seed.face)).map((d: any) => d.seed.kind), leftoverInCorner: out.grow.grown.filter((d: any) => d.seed.kind === 'leftover' && inCorner(d.seed.face)).length }));
process.exit(0);
