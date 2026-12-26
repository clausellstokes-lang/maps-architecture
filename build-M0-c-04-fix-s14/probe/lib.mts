const ROOT = process.env.ROOT ?? '/home/user/maps-architecture/plat';
export const L: any = await import(`${ROOT}/packages/layout/src/index.ts`);
export const B: any = await import(`${ROOT}/packages/layout/test/backbone/support.ts`);
export const M: any = await import(`${ROOT}/packages/layout/src/growth/mainRoads.ts`);
export const Bank: any = await import(`${ROOT}/packages/layout/src/siting/bank.ts`);
export const Cap: any = await import(`${ROOT}/packages/layout/src/growth/capacity.ts`);
export const P = B.P;
const HIGH = 152_000;
export const straight = (x: number, w: number, h = HIGH): any[] => [P(x, -h), P(x + w, -h), P(x + w, h), P(x, h)];
export const dist = (p: any, a: any, b: any): number => { const ex = b.x - a.x; const ey = b.y - a.y; const t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1))); return Math.hypot(p.x - a.x - t * ex, p.y - a.y - t * ey); };
export const toRing = (p: any, r: any[]): number => Math.min(...r.map((a, i) => dist(p, a, r[(i + 1) % r.length])));
export const inside = (r: any[], p: any): boolean => { let w = false; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) w = !w; }); return w; };
export const along = (r: any[], step = 100): any[] => r.flatMap((a, i) => { const b = r[(i + 1) % r.length]; const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step)); return Array.from({ length: n }, (_, k) => ({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n })); });
export function made(o: any): any {
  const { seed = 5, x = 26_000, w = 6_000, limit = 20, ha = 220, between = true, growth = 2.5, frame = 900, decks, h = HIGH } = o;
  const d = decks ?? [{ id: 'bridge:0', a: P(x, 0), b: P(x + w, 0) }];
  const ring = straight(x, w, h);
  const site = L.flatFixture(seed, { frameAreaHa: frame, walledHa: ha, rings: { ...(growth ? { walls: 2, growth } : { walls: 1 }), riverLimitM: limit, between }, water: { faces: [ring], decks: d } });
  const run = B.runSite(site, { prepare: (k: any) => B.handBuildRiver(k, ring, d) });
  return { ...run, ring };
}
