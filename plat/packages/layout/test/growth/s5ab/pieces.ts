// The land between two walls as its pieces (J897 (2), (3); M0-c-04 S16): on a grid of 10 m, the parts of it that are 150 m wide or
// more, each with the gates of the older wall that lead into it and those of the later one that lead out. Where the walls come nearer
// to each other than that, over however short a length, the land on the two sides counts as two pieces.

interface XY {
  readonly x: number;
  readonly y: number;
}

export interface Piece {
  /** Its land 150 m wide or more (the piece opened by 75 m), in hectares. */
  readonly wideHa: number;
  /** The older wall's gates into it and the later wall's out of it. */
  readonly into: number;
  readonly out: number;
}

const CELL = 1_000;
const HALF = 7_500;
/** Two parts are one piece where the land between them is this wide, twice, and the grid's own error (half a cell's diagonal) more. */
const JOINED = HALF - 710;

/** Is the squared distance of p from the segment ab below `d2`? */
function nearSeg(p: XY, a: XY, b: XY, d2: number): boolean {
  const ex = b.x - a.x;
  const ey = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1)));
  return (p.x - a.x - t * ex) ** 2 + (p.y - a.y - t * ey) ** 2 < d2;
}

/** The pieces of land between the wall `inner` and the wall `outer` about it, the widest first; their gates as points on them. */
export function piecesBetween(inner: readonly XY[], outer: readonly XY[], innerGates: readonly XY[], outerGates: readonly XY[]): Piece[] {
  const x0 = Math.min(...outer.map((p) => p.x)) - 2 * CELL;
  const y0 = Math.min(...outer.map((p) => p.y)) - 2 * CELL;
  const cols = Math.ceil((Math.max(...outer.map((p) => p.x)) - x0) / CELL) + 3;
  const rows = Math.ceil((Math.max(...outer.map((p) => p.y)) - y0) / CELL) + 3;
  const at = (i: number): XY => ({ x: x0 + ((i % cols) + 0.5) * CELL, y: y0 + (Math.floor(i / cols) + 0.5) * CELL });
  /** The cells inside a ring, row by row. */
  const inside = (ring: readonly XY[]): Uint8Array => {
    const m = new Uint8Array(cols * rows);
    for (let r = 0; r < rows; r += 1) {
      const y = y0 + (r + 0.5) * CELL;
      const xs = ring.flatMap((a, i) => {
        const b = ring[(i + 1) % ring.length];
        return a.y > y !== b.y > y ? [a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y)] : [];
      }).sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let c = Math.ceil((xs[i] - x0) / CELL - 0.5); x0 + (c + 0.5) * CELL < xs[i + 1]; c += 1) m[r * cols + c] = 1;
    }
    return m;
  };
  const [inIt, about] = [inside(inner), inside(outer)];
  const land = about.map((v, i) => (v === 1 && inIt[i] === 0 ? 1 : 0));
  /** The cells whose middle lies nearer than 75 m to a segment: 2, or 1 where it misses that by the grid's error alone. */
  const close = new Uint8Array(cols * rows);
  for (const ring of [inner, outer]) {
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      for (let r = Math.max(0, Math.floor((Math.min(a.y, b.y) - HALF - y0) / CELL)); r <= Math.min(rows - 1, Math.floor((Math.max(a.y, b.y) + HALF - y0) / CELL)); r += 1) {
        for (let c = Math.max(0, Math.floor((Math.min(a.x, b.x) - HALF - x0) / CELL)); c <= Math.min(cols - 1, Math.floor((Math.max(a.x, b.x) + HALF - x0) / CELL)); c += 1) {
          const k = r * cols + c;
          if (close[k] < 2 && nearSeg(at(k), a, b, HALF * HALF)) close[k] = nearSeg(at(k), a, b, JOINED * JOINED) ? 2 : 1;
        }
      }
    });
  }
  // The middles 75 m or more from both walls, their connected parts; then every cell of the land the part it is nearest to by the land.
  const label = new Int32Array(cols * rows).fill(-1);
  const flood = (seeds: number[], id: (from: number) => number, may: (k: number) => boolean): void => {
    for (let q = 0; q < seeds.length; q += 1) for (const d of [1, -1, cols, -cols]) {
      const k = seeds[q] + d;
      if (label[k] !== -1 || !may(k)) continue;
      label[k] = id(seeds[q]);
      seeds.push(k);
    }
  };
  let parts = 0;
  const core: number[] = [];
  for (let i = 0; i < land.length; i += 1) {
    if (land[i] !== 1 || close[i] !== 0 || label[i] !== -1) continue;
    label[i] = parts;
    const own = [i];
    flood(own, () => parts, (k) => land[k] === 1 && close[k] < 2);
    core.push(...own.filter((k) => close[k] === 0));
    parts += 1;
  }
  const cells = Array.from({ length: parts }, () => new Set<number>());
  const reach = Math.floor(HALF / CELL);
  for (const i of core) for (let dy = -reach; dy <= reach; dy += 1) for (let dx = -reach; dx <= reach; dx += 1) if ((dx * dx + dy * dy) * CELL * CELL <= HALF * HALF) cells[label[i]].add(i + dy * cols + dx);
  flood([...core], (from) => label[from], (k) => land[k] === 1);
  /** The piece a gate opens on: the first labelled cell about it, the nearest first. */
  const opensOn = (g: XY): number => {
    const c = Math.floor((g.x - x0) / CELL);
    const r = Math.floor((g.y - y0) / CELL);
    const about5 = [];
    for (let dy = -3; dy <= 3; dy += 1) for (let dx = -3; dx <= 3; dx += 1) about5.push([dx * dx + dy * dy, (r + dy) * cols + c + dx]);
    return about5.sort((p, q) => p[0] - q[0]).map(([, k]) => label[k] ?? -1).find((l) => l >= 0) ?? -1;
  };
  const [into, out] = [innerGates, outerGates].map((gs) => gs.map(opensOn));
  return cells.map((s, i) => ({ wideHa: (s.size * CELL * CELL) / 1e8, into: into.filter((l) => l === i).length, out: out.filter((l) => l === i).length })).sort((a, b) => b.wideHa - a.wideHa);
}
