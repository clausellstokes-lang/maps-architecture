// quick.mts <plat> <family> <seeds...>: S3 only, one line a town
const [plat, family, ...seeds] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const river = L.RIVER_BLUEPRINT;
const relief60 = { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' };
const hill = (h: number) => ({ ...river, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: h }], river: river.site.river ?? null }, terrain: 'base' });
const FAM: any = { flat: L.FLAT_BLUEPRINT, river, relief60, relief3000: hill(3000), hill200: hill(200), hill100: hill(100), hill400: hill(400) };
const near = (s: any, r: any, lim = 4000, arc = 10000) => { const p = r.nodes.map((i: number) => s.lattice.points[i]); const c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y)); let n = 0, h = 0; for (let i = 1; i < p.length; i++) { for (let j = 0; j < p.length; j++) if (Math.abs(c[i] - c[j]) > arc && Math.hypot(p[i].x - p[j].x, p[i].y - p[j].y) < lim) { n += c[i] - c[i - 1]; break; } if (i + 1 < p.length) { const a = (p[i].x - p[i - 1].x) * (p[i + 1].x - p[i].x) + (p[i].y - p[i - 1].y) * (p[i + 1].y - p[i].y); if (a < -0.17 * (c[i] - c[i - 1]) * (c[i + 1] - c[i])) h++; } } return [n, h]; };
for (const seed of seeds.map(Number)) {
  const reg = L.createRegistry(); L.registerBase(reg);
  const product = reg.products.get('base');
  let ms = 0;
  const st = product.stages.map((s: any) => ['S1', 'S3'].includes(K.stageText(s.id)) ? Object.freeze({ ...s, run: (...a: any[]) => { const t = performance.now(); const q = s.run(...a); if (K.stageText(s.id) === 'S3') ms = performance.now() - t; return q; } }) : Object.freeze({ ...s, run: () => K.ok({}) }));
  product.stages.splice(0, product.stages.length, ...st);
  const out = L.run(reg, { ...FAM[family], seed }, { kind: 'all' }, { arenas: () => [L.baseArena(FAM[family])] });
  const s: any = out.model.data.get('s3.slice');
  if (!s) { console.log(family, seed, 'NO SLICE', JSON.stringify(out.report.bugs).slice(0, 400)); continue; }
  const m = s.routes.map((r: any) => near(s, r));
  const axis = s.routes.filter((r: any) => { const a = r.bearingCdeg % 9000; return Math.min(a, 9000 - a) <= 500; }).length;
  let relaid = s.solvedRoutes ? s.routes.filter((r: any, i: number) => r.nodes.join() !== s.solvedRoutes[i].nodes.join()).length : 0;
  const before = (s.solvedRoutes ?? s.routes).map((r: any) => near(s, r));
  const sum = (x: number[][], k: number) => Math.round(x.reduce((a, b) => a + b[k], 0));
  console.log(JSON.stringify({ family, seed, bugs: out.report.bugs.length, n: s.n, gates: s.gates.length, axis, nearM: sum(m, 0) / 100, hair: sum(m, 1), beforeM: sum(before, 0) / 100, beforeHair: sum(before, 1), relaid, meet: s.report.meetAgain, near: s.report.nearCm, rungs: s.report.gateRungs.map((r: any) => r.rung + r.ordinal), b: s.routes.map((r: any) => Math.round(r.bearingCdeg / 100)).join(' '), ms: Math.round(ms) }));
}
