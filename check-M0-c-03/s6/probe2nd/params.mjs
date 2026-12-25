// the 'near' family's parameters per seed (the same generator as probe.mts), for the cross-tab
import { writeFileSync } from 'node:fs';
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
function walk(r, n, bias, taken) { for (let tries = 0; tries < 50; tries += 1) { const pts = [[0, 0]]; const seen = new Set(['0,0']); let d = bias; while (pts.length < n) { const turn = [0, 0, 0, 1, -1, 1, -1, 2, -2][Math.floor(r() * 9)]; const nd = (d + turn + 8) % 8; const [x, y] = pts[pts.length - 1]; const q = [x + DIRS[nd][0], y + DIRS[nd][1]]; const k = `${q[0]},${q[1]}`; if (seen.has(k) || taken.has(k)) break; seen.add(k); pts.push(q); d = nd; } if (pts.length === n) return pts; } return []; }
const out = {};
for (let seed = 1; seed <= 6000; seed += 1) {
  const r = rng(seed ^ 0x5bd1e995); const n = 7 + Math.floor(r() * 3); const w = walk(r, n, Math.floor(r() * 8), new Set()); if (w.length === 0) continue;
  const a = 1 + Math.floor(r() * (n - 4)); const b = a + 2 + Math.floor(r() * (n - 3 - a)); const d = 20 + r() * 25; const th = r() * 2 * Math.PI; const held = r() < 0.5; const road = r() < 0.5;
  const dx = Math.round(d * Math.cos(th)), dy = Math.round(d * Math.sin(th));
  out[seed] = { n, a, b, d: Math.hypot(dx, dy), held, road, w };
}
writeFileSync('params.json', JSON.stringify(out));
