import { load } from './lib.mts';
const { L } = await load(process.argv[2]);
const { insideRing, ringIsSimple } = L; type S3Slice = any; type Gate = any; type LatticePoint = any; type Site = any; type Ring = any[];
const CLEAR_CM = 27; const P = (x: number, y: number) => ({ x, y });
const ringDist = (p: any, ring: any[]) => { let m = Infinity; for (let i = 0; i < ring.length; i++) { const a = ring[i]; const b = ring[(i + 1) % ring.length]; const dx = b.x - a.x; const dy = b.y - a.y; const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y)); } return m; };
const smallSite = (seed: number, o: any = {}) => L.flatFixture(seed, { frameAreaHa: 400, walledHa: 30, ...o });
/** The point `along` cm from the gate towards the edge's outside node and `left` cm to the left of that way. */
function beside(s: S3Slice, g: Gate, along: number, left: number): LatticePoint {
  const [u, v] = g.edge.map((i) => s.lattice.points[i]);
  const l = Math.hypot(v.x - u.x, v.y - u.y);
  const ex = (v.x - u.x) / l;
  const ey = (v.y - u.y) / l;
  return P(Math.round(g.at.x + along * ex - left * ey), Math.round(g.at.y + along * ey + left * ex));
}

/** A thin pond beside the gate's edge: its near shore `off` cm from the edge between `from` and `to`, its tip half as far off as it is long. */
function pondBeside(s: S3Slice, g: Gate, from: number, to: number, off: number): Ring {
  const tip = Math.sign(off) * (Math.abs(off) + (to - from) * 0.4);
  const ring = [beside(s, g, from, off), beside(s, g, to, off), beside(s, g, (from + to) / 2, tip)];
  return off > 0 ? ring : ring.reverse();
}

/** The pond along the whole of the gate's edge: every point between the edge's nodes stands within 27 cm of it. */
function pondAlong(s: S3Slice, g: Gate, off: number): Ring {
  const [u, v] = g.edge.map((i) => s.lattice.points[i]);
  return pondBeside(s, g, 17 - Math.hypot(g.at.x - u.x, g.at.y - u.y), Math.hypot(g.at.x - v.x, g.at.y - v.y) - 17, off);
}

const gateOf = (s: S3Slice, ordinal: number): Gate => s.gates.find((g) => g.ordinal === ordinal) as Gate;
const wet = (seed: number, faces: Ring[]): Site => smallSite(seed, { water: { faces, decks: [] } });
const isClear = (p: LatticePoint, faces: readonly Ring[]): boolean => faces.every((f) => ringDist(p, f) > CLEAR_CM && !insideRing(f, p, true));

/** The outline with the vertex at `from` standing at `to`. */
const swapped = (outline: readonly LatticePoint[], from: LatticePoint, to: LatticePoint): LatticePoint[] => outline.map((q) => (q.x === from.x && q.y === from.y ? to : q));

/** Do the dry site's nodes beside the contour stay on their sides of `outline`, the ring simple? */
function outlineHolds(s: S3Slice, outline: readonly LatticePoint[]): boolean {
  if (!ringIsSimple(outline)) return false;
  return s.levelSet.contourEdges.every(([u, v]) => insideRing(outline, s.lattice.points[u]) && !insideRing(outline, s.lattice.points[v], true));
}

/** The nearest holding points of the dry gate's edge, by a walk of this test's own, centimetre by centimetre both ways. */
function nearest(dry: S3Slice, g: Gate, faces: readonly Ring[], holds: (p: LatticePoint) => boolean = () => true): { cm: number; at: LatticePoint[] } {
  const [inward, outward] = g.edge.map((i) => Math.hypot(g.at.x - dry.lattice.points[i].x, g.at.y - dry.lattice.points[i].y));
  for (let cm = 1; cm < Math.max(inward, outward); cm += 1) {
    const at = [...(cm < inward ? [beside(dry, g, -cm, 0)] : []), ...(cm < outward ? [beside(dry, g, cm, 0)] : [])].filter((p) => isClear(p, faces) && holds(p));
    if (at.length > 0) return { cm, at };
  }
  return { cm: -1, at: [] };
}


const gap = (s: any, g: any) => { const v = s.lattice.points[g.edge[1]]; return Math.hypot(g.at.x - v.x, g.at.y - v.y); };
for (let seed = 1; seed <= 150; seed++) {
  const dry = L.s3Slice(smallSite(seed));
  const f = dry.gates.map((g: any) => { const [u, v] = g.edge.map((i: number) => dry.lattice.points[i]); return Math.hypot(g.at.x - u.x, g.at.y - u.y) / Math.hypot(v.x - u.x, v.y - u.y); });
  if (f.every((x: number) => x > 0.3 && x < 0.7)) console.log('mid', seed, f.map((x: number) => x.toFixed(2)).join());
  for (const g of dry.gates) {
    if (f[g.ordinal] < 0.2 || f[g.ordinal] > 0.7) continue;
    const pond = pondBeside(dry, g, -300, 600, 20); const first = nearest(dry, g, [pond]);
    if (first.at.length !== 1 || outlineHolds(dry, swapped(dry.levelSet.outline, g.at, first.at[0]))) continue;
    const want = nearest(dry, g, [pond], (p: any) => outlineHolds(dry, swapped(dry.levelSet.outline, g.at, p)));
    if (want.cm <= first.cm) { console.log('none', seed, g.ordinal); continue; }
    const p2 = pondBeside(dry, g, -300, Math.floor(gap(dry, g)) - 17, 20);
    const n2 = nearest(dry, g, [p2]); const h2 = nearest(dry, g, [p2], (p: any) => outlineHolds(dry, swapped(dry.levelSet.outline, g.at, p)));
    console.log('outline', seed, g.ordinal, f[g.ordinal].toFixed(2), 'first', first.cm, 'want', want.cm, want.at.length, '| second', n2.at.length, h2.at.length);
  }
}
