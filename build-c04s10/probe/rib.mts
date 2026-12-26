const root = process.argv[2];
const L = await import(`${root}/packages/layout/src/index.ts`);
const B = await import(`${root}/packages/layout/src/growth/boundary.ts`);
const S = await import(`${root}/packages/layout/test/siting/support.ts`);
const tables = S.tablesWith({ ...S.EVEN_GROUND, 'lattice/route/jitterM': 0 });
const P = (x: number, y: number) => ({ x, y });
function made(wM: number, gapM: number, R = 30000) {
  const x0 = R + gapM * 100, x1 = x0 + wM * 100;
  const water = wM === 0 ? undefined : { faces: [[P(x0, -190000), P(x1, -190000), P(x1, 190000), P(x0, 190000)]], decks: [{ id: 'b', a: P(x0, 0), b: P(x1, 0) }] };
  const site = L.flatFixture(1, { frameAreaHa: 1600, tables, ...(water ? { water } : {}) });
  const lat = L.buildLattice(site, L.siteCosts ? L.siteCosts(site, []) : (await0()));
  return { site, lat, x0, x1 };
}
function await0(): never { throw new Error('no siteCosts'); }
const near = (lat: any, x: number, y: number) => { let b = -1, d = Infinity; lat.points.forEach((p: any, i: number) => { const q = (p.x - x) ** 2 + (p.y - y) ** 2; if (q < d) { d = q; b = i; } }); return b; };
const walk = (lat: any, from: number, d: number, n = 1e9) => { const out = [from]; for (let k = 0; k < n; k++) { const v = lat.adjacency[6 * out[out.length - 1] + d]; if (v === -1) break; out.push(v); } return out; };
for (const a of [4, 1]) for (const ha of [5, 15, 30]) {
  const { lat } = made(0, 0);
  const encl = Uint8Array.from(lat.points, (p: any) => (Math.hypot(p.x, p.y) <= 30000 ? 1 : 0));
  const f0 = { lattice: lat, T: new Float64Array(lat.points.length), road: new Uint8Array(0), a: 1.3 };
  const road = { nodes: walk(lat, near(lat, 0, 0), 0) };
  const T = B.ribbonField(f0, encl, [road], a);
  const land0 = B.landOf(f0, encl) / 1e8;
  const b = B.stageBoundary(T, 2, { stagesHa: [land0, ha] }, { enclosure: encl, spanReachCm: 15000 });
  const y0 = lat.points[road.nodes[0]].y;
  let len = 0, hw = 0; const first = lat.points[road.nodes.find((v: number) => encl[v] !== 1)!].x;
  lat.points.forEach((p: any, i: number) => { if (b.set.selected[i] === 1 && encl[i] !== 1) { len = Math.max(len, p.x - first); hw = Math.max(hw, Math.abs(p.y - y0)); } });
  console.log('wedge a', a, ha, 'ha: len', len / 100, 'hw', hw / 100, 'ratio', (len / hw).toFixed(2), 'added', (b.addedCm2 / 1e8).toFixed(2), 'rings', b.set.rings, 'perp', );
}
for (const gap of [30, 0]) for (const w of [20, 40, 80, 150, 250, 320]) for (const ha of [6, 20, 120]) {
  const { lat, x0, x1 } = made(w, gap);
  const encl = Uint8Array.from(lat.points, (p: any, i: number) => (Math.hypot(p.x, p.y) <= 30000 && lat.water[i] === 0 ? 1 : 0));
  const f0 = { lattice: lat, T: new Float64Array(lat.points.length), road: new Uint8Array(0), a: 1.3 };
  const road = { nodes: walk(lat, near(lat, 0, 0), 0) };
  let broken = 0; for (let i = 1; i < road.nodes.length; i++) { const u = road.nodes[i - 1]; if (lat.slot[6 * u] === -1 || !(lat.graph.weights[lat.slot[6 * u]] < Infinity)) broken++; }
  const T = B.ribbonField(f0, encl, [road], 4);
  const land0 = B.landOf(f0, encl) / 1e8;
  const b = B.stageBoundary(T, 2, { stagesHa: [land0, ha] }, { enclosure: encl, spanReachCm: 15000 });
  let far = 0, all = 0; lat.points.forEach((p: any, i: number) => { if (b.set.selected[i] === 1 && encl[i] !== 1 && lat.water[i] === 0 && lat.interior[i] === 1) { all++; if (p.x > x1) far++; } });
  const c = lat.cellAreaCm2 / 1e8;
  console.log('bridge gap', gap, 'w', w, 'ha', ha, 'broken', broken, 'all', (all * c).toFixed(1), 'far', (far * c).toFixed(1), 'rings', b.set.rings, 'thr', (b.addedCm2 / 1e8).toFixed(1));
}
