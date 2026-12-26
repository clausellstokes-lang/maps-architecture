import { layCourse } from '../../packages/layout/src/enceinte/course.ts'; import { DEG, made, point, slant, west } from '../../packages/layout/test/enceinte/courses.ts';
const [from, to] = process.argv.slice(2).map(Number); let n7 = 0, no = 0, ok = 0; const c = Math.sin(-4 * DEG), z = Math.cos(-4 * DEG);
const eb = (side: number) => Array.from({ length: 121 }, (_, i) => -1500 + 25 * i).map((t) => { const off = 35 * Math.sin((2 * Math.PI * t) / 500 + 120 * DEG) + side * 25; return point(100 * (385 + t * c + off * z), 100 * (t * z - off * c)); }); const E = [...eb(1), ...eb(-1).reverse()];
for (let seed = from; seed < to; seed++) { let s = seed * 7919 | 0; const R = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // a river across the west side, of uneven width, each bank with its own waves
  const w = 16 + 50 * R(), deg = 25 + 65 * R(), y0 = -300 + 200 * R(); const cc = Math.cos(deg * DEG - Math.PI / 2), zz = Math.sin(deg * DEG - Math.PI / 2); const W1 = [R(), R(), R(), R(), R(), R()];
  const dx = Math.sin(deg * DEG), dy = Math.cos(deg * DEG); const bank = (side: number, a: number, l: number, ph: number) => Array.from({ length: 141 }, (_, i) => 60 - 10 * i).map((t) => { const o = side * (w / 2) * (1 + 0.85 * a * Math.sin((t / (40 + 160 * l)) * 6.28 + 6.28 * ph)); return point(100 * (-400 + 60 + t * dx + o * dy), 100 * (y0 + t * dy - o * dx)); });
  const ring = [...bank(1, W1[0], W1[1], W1[2]), ...bank(-1, W1[3], W1[4], W1[5]).reverse()]; void cc; void zz;
  (globalThis as any).__R7 = undefined; let q: any; try { q = layCourse(made(400, 150, [slant(400, 250, 0), west(400)], { waters: [{ body: 'w', ring: E }, { body: 'v', ring }] } as any)); } catch { continue; }
  if (q.why) no++; else ok++; const r7 = (globalThis as any).__R7; if (r7) { n7++; if (r7.some((x: any) => x[1] > 0 || x[2] > x[0])) console.log('HIT', seed, JSON.stringify(r7), JSON.stringify(q.held ?? q.why), q.crossings?.length); } }
console.log(from, to, 'laid', ok, 'no course', no, 'second way', n7);
