// The hand arena of M0-d-04 round S5's bar (line 1): an L0 frame, two crossing L1 streets, each L1 face owned by its own
// district, and L1 lanes with a bend, each cut by `splitFace` across the longer side of the largest face. Test support, not
// a test file; it draws nothing and reads no clock.
import { createPlat, faceWalk, type FaceId, type Plat } from '../../src/arena/index.js';
import { splitFace } from '../../src/faces/index.js';
import { attachIndex } from '../../src/index/index.js';
import { insertChain } from '../../src/insert/index.js';
import { setOwner, type Overlay, type TxEnv } from '../../src/tx/index.js';
import type { Cm } from '../../src/types/index.js';
import { commit, must, pt, S6 } from '../tx/support.js';

const SIDE = 60_000;
const WIDE = { workLimit: 1e9 };

/** The arena before its lanes, and its L1 faces. */
export function streetArena(env: TxEnv): { p: Plat; faces: FaceId[] } {
  const p = createPlat({ layer: 'ground', part: 0 }, { widthCm: 200_000 as Cm, heightCm: 200_000 as Cm, aspect: 1, marginShare: 0.3 });
  attachIndex(p, { gridCellCm: [8000, 4000, 2000, 1000, 500] });
  commit(p, 0, (o) => insertChain(o, [pt(0, 0), pt(SIDE, 0), pt(SIDE, SIDE), pt(0, SIDE)], [{ role: 'margin', entity: 'terrain:1' }], 'mandatory', { closed: true }), WIDE, env);
  commit(p, 1, (o) => insertChain(o, [pt(0, SIDE / 2 - 700), pt(SIDE / 3, SIDE / 2 + 300), pt(SIDE, SIDE / 2)], [{ role: 'way', entity: 'way:w' }], 'mandatory'), WIDE, env);
  commit(p, 1, (o) => insertChain(o, [pt(SIDE / 2 + 500, 0), pt(SIDE / 2, SIDE / 3), pt(SIDE / 2, SIDE)], [{ role: 'way', entity: 'way:s' }], 'mandatory'), WIDE, env);
  const faces: FaceId[] = [];
  for (let f = 0; f < p.slots.face[1].top; f++) faces.push(f);
  faces.forEach((f, i) => commit(p, 1, (o) => setOwner(o, [f], `district:${i}`), { ...WIDE, stage: S6, rederivesFrom: S6 }, env));
  return { p, faces };
}

/** A face's outer ring as points, its bounding box and twice its area. */
function shape(p: Plat, f: FaceId): { ring: { x: number; y: number }[]; x0: number; y0: number; x1: number; y1: number; area2: number } {
  const ring = faceWalk(p, 1, f)[0].map((h) => ({ x: p.vertices.x[p.halfEdges.origin[h]], y: p.vertices.y[p.halfEdges.origin[h]] }));
  const xs = ring.map((q) => q.x);
  const ys = ring.map((q) => q.y);
  const area2 = ring.reduce((a, q, i) => a + q.x * ring[(i + 1) % ring.length].y - ring[(i + 1) % ring.length].x * q.y, 0);
  return { ring, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys), area2 };
}

/** Lane i (`lane:<i>`), cut on the open overlay; `faces` follows the split. */
export function cutLane(o: Overlay, p: Plat, faces: FaceId[], i: number): void {
  const order = faces.map((f) => ({ f, ...shape(p, f) })).sort((a, b) => b.area2 - a.area2 || a.y0 - b.y0 || a.x0 - b.x0);
  for (const { f, ring, x0, y0, x1, y1 } of order) {
    // u along the longer side, v across it: the lane runs from edge to edge at the middle u.
    const wide = x1 - x0 >= y1 - y0;
    const u = wide ? (x0 + x1) / 2 : (y0 + y1) / 2;
    const ends: number[] = [];
    ring.forEach((a, k) => {
      const b = ring[(k + 1) % ring.length];
      const [ua, va, ub, vb] = wide ? [a.x, a.y, b.x, b.y] : [a.y, a.x, b.y, b.x];
      if (ua < u !== ub < u) ends.push(Math.round(va + ((u - ua) / (ub - ua)) * (vb - va)));
    });
    if (ends.length !== 2) continue;
    const [lo, hi] = ends.sort((a, b) => a - b);
    const mid = Math.round(u);
    const bend = 60 + ((i * 37) % 90);
    const line = [[mid, lo], [mid + bend, Math.round(lo + (hi - lo) / 3)], [mid + bend - 30, Math.round(lo + (2 * (hi - lo)) / 3)], [mid, hi]];
    const cut = splitFace(o, f, line.map(([a, b]) => (wide ? pt(a, b) : pt(b, a))), { rows: [{ role: 'way', entity: `lane:${i}` }] });
    if (!cut.ok) continue;
    faces.splice(faces.indexOf(f), 1, ...cut.value);
    return;
  }
  must({ ok: false, code: 'E_INVARIANT', detail: `no face takes lane ${i}` });
}
