import { load } from './lib.mts';
const [plat, what, a, b] = process.argv.slice(2);
const { L, Lt } = await load(plat);
const P = (x: number, y: number) => ({ x, y });
const small = (seed: number, o: any = {}) => L.flatFixture(seed, { frameAreaHa: 400, walledHa: 30, ...o });
if (what === 'deck') {
  for (let seed = +a; seed <= +b; seed++) for (const x0 of [10_000, 15_000, 20_000, 25_000]) for (const w of [2_000, 4_000]) for (const y of [0, 5_000, 10_000]) for (const N of [3, 6]) {
    const band = [P(x0, -100_000), P(x0 + w, -100_000), P(x0 + w, 100_000), P(x0, 100_000)];
    const s = L.s3Slice(small(seed, { water: { faces: [band], decks: [{ id: 'bridge:0', a: P(x0, y), b: P(x0 + w, y) }] } }), { requestedN: N });
    const La = s.lattice; const tree = L.plazaTree(La);
    const fp = s.picks.map((p: any) => ({ ...p, node: p.ranked[0], at: La.points[p.ranked[0]] }));
    for (const g of s.gates) if (Lt.meetsWater(La, La.points[g.edge[0]], La.points[g.edge[1]])) console.log('dry', seed, x0, w, y, N, g.ordinal, JSON.stringify(g.at), La.water[g.edge[0]], La.water[g.edge[1]], s.report.gateRungs.length);
    const rd = s.report.gateRungs.filter((r: any) => r.rung === 'redraw');
    if (rd.length && s.picks.length === N) {
      const first = L.gateRoutes(tree, fp).routes; const f = L.fieldT(La, first, 1.3); const t = L.stageThreshold(f, s.site.land.stagesHa[0] * 1e8).t;
      const set = L.levelSet(f, t, { keepClear: [s.plaza.ring], round: { reachCm: 15000, first: true } });
      const g1 = L.gatesOnBoundary(first, t, set); const keys = g1.map((g: any) => (g ? `${g.at.x},${g.at.y}` : 'none'));
      const wet = g1.map((g: any, i: number) => (g && Lt.inWater(La, g.at) ? i : -1)).filter((i: number) => i >= 0);
      console.log('redraw', seed, x0, w, y, N, JSON.stringify(rd), 'distinct', new Set(keys).size, 'wet', wet.join());
    }
  }
}
if (what === 'tilt') {
  for (let seed = +a; seed <= +b; seed++) for (const [ex, ey] of [[0.08, 0.03], [0.12, 0.05], [0.2, 0.05], [0.3, 0.1]]) {
    const site = L.flatFixture(seed); const t = site.terrain;
    for (let j = 0; j < t.rows; j++) for (let i = 0; i < t.cols; i++) t.heightCm[j * t.cols + i] = Math.round(ex * (t.originX + (i + 0.5) * t.cellCm) + ey * (t.originY + (j + 0.5) * t.cellCm));
    const s = L.s3Slice(site);
    if (s.report.gateRungs.length) console.log('tilt', seed, ex, ey, JSON.stringify(s.report.gateRungs), 'gates', s.gates.length, s.n);
  }
}
console.log('done');
