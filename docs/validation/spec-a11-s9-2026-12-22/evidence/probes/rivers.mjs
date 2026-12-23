// rivers(<seed>, <variants per face>, <files…>): real river faces with what later stages do to a bank — 1 to 12 lattice points inserted on its
// edges (each rounded, so off the edge by up to 0.71 cm) — and, one variant in two, one bank vertex in twenty moved by up to 3 cm; also cut to a window
import { facesOf } from './lib.mjs';
import { mulberry } from './stress.mjs';
export function* rivers(seed, per, ...files) {
  const r = mulberry((Number(seed) * 7_368_787) >>> 0);
  for (const f of facesOf(files)) for (let v = 0; v < Number(per); v += 1) {
    const rings = f.rings.map((ring) => {
      let q = ring.map((p) => ({ ...p }));
      if (v % 2 === 1) q = q.map((p) => (r() < 0.05 ? { x: p.x + Math.floor(r() * 7) - 3, y: p.y + Math.floor(r() * 7) - 3 } : p));
      const k = 1 + Math.floor(r() * 12);
      for (let i = 0; i < k; i += 1) {
        const j = Math.floor(r() * q.length), a = q[j], b = q[(j + 1) % q.length], t = 0.02 + 0.96 * r();
        const p = { x: Math.round(a.x + (b.x - a.x) * t), y: Math.round(a.y + (b.y - a.y) * t) };
        if ((p.x === a.x && p.y === a.y) || (p.x === b.x && p.y === b.y)) continue;
        q.splice(j + 1, 0, p);
      }
      return q;
    });
    yield { id: `${f.id}~${seed}.${v}`, rings };
  }
}
