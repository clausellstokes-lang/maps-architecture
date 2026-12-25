// Is relief-60 (test size) seed 38's sharpest outward corner a tooth at a bank? The nearest wet lattice node to the corner's place.
const [plat, fam, seedT, xs, ys] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const river = L.RIVER_BLUEPRINT;
const relief60 = { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' };
const bp = fam === 'relief60t' ? { ...relief60, size: { ...relief60.size, areaHa: 900 }, walledHa: 30 } : { ...river, size: { ...river.size, areaHa: 900 }, walledHa: 30 };
const reg = L.createRegistry(); L.registerBase(reg);
const product = reg.products.get('base');
const kept = product.stages.map((s: any) => (['S1', 'S3'].includes(K.stageText(s.id)) ? s : Object.freeze({ ...s, run: () => K.ok({}) })));
product.stages.splice(0, product.stages.length, ...kept);
(globalThis as any).__slice = undefined;
L.run(reg, { ...bp, seed: Number(seedT) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
const s = (globalThis as any).__slice;
const lat = s.lattice; const x = Number(xs); const y = Number(ys);
let wet = Infinity; let wetAt: any = null; let n = 0;
for (let i = 0; i < lat.points.length; i += 1) if (lat.water[i] === 1) { n += 1; const d = Math.hypot(lat.points[i].x - x, lat.points[i].y - y); if (d < wet) { wet = d; wetAt = lat.points[i]; } }
let vd = Infinity; for (const p of s.levelSet.outline) vd = Math.min(vd, Math.hypot(p.x - x, p.y - y));
console.log(`${fam} ${seedT}: wet nodes ${n}; the nearest wet node to (${x}, ${y}) stands ${Math.round(wet)} cm away at (${wetAt?.x}, ${wetAt?.y}); the nearest outline vertex ${Math.round(vd)} cm; gates ${JSON.stringify(s.gates.map((g: any) => [g.at.x, g.at.y]))}`);
