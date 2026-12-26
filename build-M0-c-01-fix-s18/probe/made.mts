const R = `${process.env.ROOT ?? '/home/user/maps-architecture/plat'}/packages/layout/`;
export const L: any = await import(R + 'src/index.ts'); export const Sup: any = await import(R + 'test/siting/support.ts');
export const B: any = process.env.ROOT ? null : await import(R + 'src/siting/bank.ts'); export const Ro: any = await import(R + 'src/siting/routes.ts');
const P = Sup.P;
export function made(o: any): any {
  const { seed = 5, x = 15_000, w = 6_000, decks = [0], limit = 20, walls = 1, growth = 2.5, ha = 100, frame = 900, between, faces, deckList } = o;
  const H = Math.sqrt(frame * 1e8) / 2 + 2000;
  return L.flatFixture(seed, { frameAreaHa: frame, walledHa: ha, rings: { walls, ...(walls === 2 ? { growth } : {}), riverLimitM: limit, ...(between === undefined ? {} : { between }) }, water: { faces: faces ?? [[P(x, -H), P(x + w, -H), P(x + w, H), P(x, H)]], decks: deckList ?? decks.map((y: number, i: number) => ({ id: `bridge:${i}`, a: P(x, y), b: P(x + w, y) })) } });
}
export function lineOff(s: any, x: number): { min: number; med: number; max: number } {
  // distances of the outline's points (every metre) to the bank at x, along the river side
  const o = s.levelSet.outline; const ds: number[] = [];
  o.forEach((a: any, i: number) => { const b = o[(i + 1) % o.length]; const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 100)); for (let k = 0; k < n; k += 1) { const px = a.x + ((b.x - a.x) * k) / n; if (x - px < 23_000 && s.bank && true) ds.push((x - px) / 100); } });
  ds.sort((p, q) => p - q); return { min: ds[0], med: NaN, max: ds[ds.length - 1] };
}
