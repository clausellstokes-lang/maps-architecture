const ROOT = process.env.ROOT as string; const R = `${ROOT}/packages/layout/`;
const L: any = await import(R + 'src/index.ts'); const { P }: any = await import(R + 'test/siting/support.ts');
for (let deg = 0; deg < 360; deg += 30) for (const flip of [false, true]) {
  const c = Math.cos(deg * Math.PI / 180), s0 = Math.sin(deg * Math.PI / 180);
  const at = (x: number, y: number): any => P(Math.round(x * c - y * s0), Math.round(x * s0 + y * c)); const H = 230_000;
  const near = at(15_000, 0), far = at(21_000, 0); const res: string[] = [];
  for (let seed = 1; seed <= 6; seed += 1) {
    try {
      const s = L.s3Slice(L.flatFixture(seed, { frameAreaHa: 900, walledHa: 100, rings: { walls: 1, riverLimitM: 20, between: false }, water: { faces: [[at(15_000, -H), at(21_000, -H), at(21_000, H), at(15_000, H)]], decks: [{ id: 'bridge:0', a: flip ? far : near, b: flip ? near : far }] } }));
      const b = s.report.river?.gates?.bridge; if (b !== 'bridge:0') { res.push(`${seed}:${b}`); continue; }
      const l = s.levelSet.field.lattice; const p = s.picks.find((q: any) => q.ordinal === 0);
      const q = at(12_000, 0); const front = new Set<number>();
      for (const [u, v] of s.levelSet.contourEdges) if (l.room[v] <= 0) front.add(u); front.add(p.node);
      const dd = (i: number): number => Math.hypot(l.points[i].x - q.x, l.points[i].y - q.y);
      const rank = [...front].filter((i) => dd(i) < dd(p.node)).length;
      const lat = Math.abs(-(p.at.x) * s0 + p.at.y * c) / 100;
      res.push(`${seed}:${lat.toFixed(1)}/r${rank}`);
    } catch (e) { res.push(`${seed}:THREW ${String(e).slice(0, 90)}`); }
  }
  console.log(`${deg}${flip ? ' far first ' : ' near first'}`, res.join('  '));
}
