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



for (const seed of [16, 10, 26, 72, 76, 100]) for (const ordinal of [0, 1, 2]) for (const side of [1, -1]) {
  const dry = L.s3Slice(smallSite(seed)); const g = dry.gates[ordinal];
  const pond = [beside(dry, g, side * -500, 20), beside(dry, g, side * 300, 24), beside(dry, g, side * 500, 800), beside(dry, g, side * -400, 700)];
  if (side === -1) pond.reverse();
  const want = nearest(dry, g, [pond]); const s = L.s3Slice(wet(seed, [pond])); const got = s.gates[ordinal].at;
  const ok = want.at.length === 1 && want.at[0].x === got.x && want.at[0].y === got.y;
  const holds = outlineHolds(dry, swapped(dry.levelSet.outline, g.at, want.at[0]));
  console.log(seed, ordinal, side, ok, want.cm, JSON.stringify(want.at), JSON.stringify(got), 'dist', ringDist(want.at[0], pond).toFixed(4), ringDist(got, pond).toFixed(4), 'outline holds', holds, Math.hypot(got.x - g.at.x, got.y - g.at.y).toFixed(3));
}
