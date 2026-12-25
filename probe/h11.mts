const [plat, g, sd] = process.argv.slice(2); const U: any = await import(`${plat}/packages/layout/test/siting/support.ts`); const L: any = await import(`${plat}/packages/layout/src/index.ts`);
(globalThis as any).__LOG = []; const s = L.s3Slice(U.onGround(U.smallSite(Number(sd), { tables: U.EVEN }), (x: number, y: number) => 500_000 - Number(g) * Math.hypot(x, y)));
for (const l of (globalThis as any).__LOG) console.log(JSON.stringify(l)); console.log(s.report.nearCm, s.gates.map((x: any) => [x.routeIndex, s.routes.find((r: any) => r.ordinal === x.ordinal).nodes.length]));
