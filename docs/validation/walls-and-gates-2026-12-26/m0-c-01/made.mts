import { flatFixture } from '@plat/layout';
const HIGH = 400_000;
export function made(seed: number, deg: number): any {
  const t = (deg * Math.PI) / 180; const R = (x: number, y: number): any => ({ x: Math.round(x * Math.cos(t) - y * Math.sin(t)), y: Math.round(x * Math.sin(t) + y * Math.cos(t)) });
  return flatFixture(seed, { frameAreaHa: 900, walledHa: 100, rings: { walls: 1, riverLimitM: 20, between: false }, water: { faces: [[R(15_000, -HIGH), R(21_000, -HIGH), R(21_000, HIGH), R(15_000, HIGH)]], decks: [{ id: 'bridge:0', a: R(15_000, 0), b: R(21_000, 0) }] } } as any);
}
