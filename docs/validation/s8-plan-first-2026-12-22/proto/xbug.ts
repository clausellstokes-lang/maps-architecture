import { exactRegion } from '../../../packages/kernel/src/arr/kerbExact.js';
import { kerbParts } from '../../../packages/kernel/src/arr/kerb.js';
import { readFaceW } from './geo1.js';
import type { World } from './world.js';
export function xbug(w: World, walks: readonly number[][]): void {
  const f = readFaceW(w, walks) as any; console.log('RINGS', JSON.stringify(f.rings.map((r: any[]) => r.map((q) => [q.x, q.y]))));
  const all: any[] = []; for (const [k, s] of f.spines) { const r = kerbParts(f.rings, new Map([[k, s]]) as never, true); if (r.ok) { for (const q of r.value) { const b = q.some((z) => Math.hypot(z.x + 4640, z.y - 1400) < 260); if (b) console.log('part', k, JSON.stringify(q.map((z) => [z.x, z.y]))); all.push(q); } } }
  for (const s of f.through) console.log('through', s.key, JSON.stringify(s.lines.map((l: any) => [l.hw[0], l.junction, l.points.slice(0, 3), l.points.slice(-3)])));
  const R = exactRegion(f.rings, all as never); console.log('edge spines only:', R.flat().filter((z) => Math.hypot(z.x + 4640, z.y - 1400) < 260).map((z) => `${z.x},${z.y}`).join(' '));
}
