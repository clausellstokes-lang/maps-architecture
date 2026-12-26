// The bridge's pick beside a deck that runs along no axis, over made rivers; ROOT names the plat dir.
const R = `${process.env.ROOT as string}/packages/layout/`;
const L: any = await import(R + 'src/index.ts'); const { P }: any = await import(R + 'test/siting/support.ts'); const H = 152_000;
const lat = (p: any, a: any, b: any): number => Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) / Math.hypot(b.x - a.x, b.y - a.y);
// name, shear of the river (x += k*y), deck near y, deck far y
for (const [name, k, y0, y1] of [['straight river, deck up 30', 0, 0, 3_464], ['straight river, deck down 30', 0, 4_000, 536], ['slant river .5, square deck', 0.5, 0, -3_000], ['slant river -.5, square deck', -0.5, 0, 3_000]] as const)
  for (const turned of [false, true]) {
    const out: string[] = [];
    for (let seed = 1; seed <= 12; seed += 1) {
      const x = (y: number, o: number): number => Math.round(15_000 + o + k * y);
      const face = [P(x(-H, 0), -H), P(x(-H, 6_000), -H), P(x(H, 6_000), H), P(x(H, 0), H)];
      const a = P(x(y0, 0), y0); const b = P(x(y1, 6_000), y1);
      const s = L.s3Slice(L.flatFixture(seed, { frameAreaHa: 900, walledHa: 100, rings: { walls: 1, riverLimitM: 20, between: false }, water: { faces: [face], decks: [{ id: 'bridge:0', a: turned ? b : a, b: turned ? a : b }] } }));
      const g = s.report.river?.gates?.bridge; const p = s.picks.find((q: any) => q.ordinal === 0);
      out.push(g === 'bridge:0' ? `${seed}:${(lat(p.at, a, b) / 100).toFixed(1)}` : `${seed}:${g}`);
    }
    console.log(name, turned ? 'b near' : 'a near', out.join(' '));
  }
