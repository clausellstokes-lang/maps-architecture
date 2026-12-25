const plat = process.argv[2]; const U: any = await import(`${plat}/packages/layout/test/siting/support.ts`); const L: any = await import(`${plat}/packages/layout/src/index.ts`);
console.log(U.digestOf(L.s3Slice(U.smallSite(3, { tables: U.EVEN }))), U.digestOf(L.s3Slice(L.flatFixture(2, { tables: U.EVEN }))));
