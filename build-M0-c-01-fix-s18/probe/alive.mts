const ROOT = process.env.ROOT as string; const R = `${ROOT}/packages/layout/`; const L: any = await import(R + 'src/index.ts'); const Sup: any = await import(R + 'test/siting/support.ts'); const P = Sup.P; const H = 152_000;
const made = (seed: number, x: number, w: number, o: any = {}): any => L.flatFixture(seed, { frameAreaHa: 900, walledHa: o.ha ?? 100, rings: { walls: o.growth ? 2 : 1, ...(o.growth ? { growth: o.growth } : {}), riverLimitM: 20, between: o.between ?? false }, water: { faces: [[P(x, -H), P(x + w, -H), P(x + w, H), P(x, H)]], decks: (o.ys ?? [0]).map((y: number, i: number) => ({ id: `bridge:${i}`, a: P(x, y), b: P(x + w, y) })) } });
const out: string[] = [];
for (let seed = 1; seed <= 24; seed += 1) for (const [n, x, w, o] of [['a40', 15_000, 4_000, {}], ['a60', 15_000, 6_000, {}], ['far', 60_000, 6_000, { ha: 220, growth: 2.5, ys: [-30_000, 0, 30_000] }], ['btw', 26_000, 6_000, { ha: 220, growth: 2.5, between: true }]] as const) {
  const s = L.s3Slice(made(seed, x, w, o)); if (!s.bank) { out.push(`${n}${seed}: no bank`); continue; }
  const b = s.report.river.gates.bridge; const r0 = s.routes.find((r: any) => r.ordinal === 0); const same = r0.nodes.join() === s.solvedRoutes.find((r: any) => r.ordinal === 0).nodes.join();
  const cross = s.routes.filter((r: any) => !(b !== 'none' && r.ordinal === 0) && r.nodes.some((v: number) => s.bank.own[v] === 0)).map((r: any) => r.ordinal);
  out.push(`${n}${seed}: ${b} ${b !== 'none' && !same ? 'MOVED' : ''} ${cross.length ? 'CROSS ' + cross : ''}`);
}
console.log(out.join('\n'));
