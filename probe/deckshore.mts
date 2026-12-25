import { load } from './lib.mts';
const { L, V, Lt } = await load(process.argv[2]);
const P = (x: number, y: number) => ({ x, y });
for (let seed = 1; seed <= 40; seed++) for (const w of [4_000]) for (const y of [0, 5_000, 10_000]) {
  const make = (x: number) => { const band = [P(x, -100_000), P(x + w, -100_000), P(x + w, 100_000), P(x, 100_000)]; return L.s3Slice(L.flatFixture(seed, { frameAreaHa: 400, walledHa: 30, water: { faces: [band], decks: [{ id: 'bridge:0', a: P(x, y), b: P(x + w, y) }] } }), { requestedN: 3 }); };
  const seen = new Set<number>();
  for (let x0 = 21_000; x0 < 27_000; x0 += 500) {
    let x = x0;
    for (let it = 0; it < 6 && !seen.has(x); it++) {
      seen.add(x);
      const s = make(x); const La = s.lattice;
      const g = s.gates.find((q: any) => La.water[q.edge[0]] === 0 && La.water[q.edge[1]] === 1);
      if (g === undefined) break;
      const c = V.crossingPoint(La.points, g.edge[0], g.edge[1], s.levelSet.rounded);
      if (x - c.x === 20) { console.log(seed, x, w, y, g.ordinal, JSON.stringify(c), 'moved to', JSON.stringify(g.at), x - g.at.x); break; }
      x = c.x + 20;
    }
  }
}
console.log('done');
