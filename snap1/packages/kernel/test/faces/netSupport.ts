// Test support for the nets of M0-a-07's hardening round S3 (src/faces/net.ts, netLand.ts): the fuzz faces — bfuzz.test.ts's
// star with its hole, copied here because its maker is private to that file, and what a net has to read beyond it: a
// star of the coarser level cut by a chord (runs with split vertices), a spur into the face, edges leaving the outline
// and standing beside it, isolated points inside —, the cuts drawn on them, and the slot-free prints a net and the arena
// are compared by. `askArena` puts a cut to the standing operations, which
// are the oracle. Nothing here calls the code under test but to read a finished net's arrays.
import fc from 'fast-check';
import { edgeLevel, faceWalk, idOf, isFaceLive, outgoing, roleInfo, rowsOn, type FaceId, type HalfEdgeId, type Plat, type VertexId } from '../../src/arena/index.js';
import { dmath } from '../../src/dmath/index.js';
import { connectHole, splitFace } from '../../src/faces/index.js';
import { ringFrom, type FaceNet } from '../../src/faces/net.js';
import { insertChain } from '../../src/insert/index.js';
import { err, ok } from '../../src/num/index.js';
import { tx } from '../../src/tx/index.js';
import type { Level } from '../../src/types/index.js';
import { commit, faceAt, framed, isolate, pt, spec } from './support.js';

export type Pt = readonly [number, number];
export const CX = 2000;
export const CY = 1000;
const PI = 3.141592653589793;

/** A point at `cdeg`, distance r from the centre, rounded (bfuzz.test.ts's). */
export function polar(cdeg: number, r: number): Pt {
  const a = (cdeg * PI) / 18_000;
  return [Math.round(CX + r * dmath.cos(a)), Math.round(CY + r * dmath.sin(a))];
}

/** One fuzz face (bfuzz.test.ts's `Case`, its star and hole) and what stands on and round it. */
export interface NetCase {
  readonly radii: readonly number[];
  readonly jitter: readonly number[];
  readonly phase: number;
  readonly convex: boolean;
  readonly hole: readonly number[] | null;
  /** A second, small hole at (cdeg, radius), or none. */
  readonly hole2: Pt | null;
  /** The star of level 0, cut at level 1 by the chord from vertex a toward the middle of edge b. */
  readonly chord: Pt | null;
  /** A spur from star vertex i toward the centre, this per mille of the distance. */
  readonly spur: Pt | null;
  /** Edges leaving star vertices outward: (vertex, length, degrees clockwise from the star edge there, level 1 or 2). */
  readonly spokes: readonly (readonly [number, number, number, number])[];
  /** Edges beside a star edge, outside: (edge, distance from it), at level 1 or 2; one of level 1 carries a level-2 branch. */
  readonly beside: readonly (readonly [number, number, number])[];
  /** Isolated points inside, at (cdeg, radius). */
  readonly points: readonly Pt[];
}

export const arbNetCase: fc.Arbitrary<NetCase> = fc.integer({ min: 6, max: 12 }).chain((k) => {
  const at = fc.integer({ min: 0, max: k - 1 });
  return fc.record({
    radii: fc.array(fc.integer({ min: 400, max: 900 }), { minLength: k, maxLength: k }),
    jitter: fc.array(fc.integer({ min: -400, max: 400 }), { minLength: k, maxLength: k }),
    phase: fc.integer({ min: 0, max: 35_999 }),
    convex: fc.boolean(),
    hole: fc.option(fc.array(fc.integer({ min: 60, max: 200 }), { minLength: 3, maxLength: 6 }), { nil: null }),
    hole2: fc.option(fc.tuple(fc.integer({ min: 0, max: 35_999 }), fc.integer({ min: 250, max: 600 })), { nil: null, freq: 2 }),
    chord: fc.option(fc.tuple(at, at), { nil: null, freq: 2 }),
    spur: fc.option(fc.tuple(at, fc.integer({ min: 100, max: 600 })), { nil: null, freq: 2 }),
    spokes: fc.array(fc.tuple(at, fc.integer({ min: 30, max: 200 }), fc.oneof(fc.integer({ min: 4, max: 30 }), fc.integer({ min: 4, max: 170 })), fc.integer({ min: 1, max: 2 })), { maxLength: 3 }),
    beside: fc.array(fc.tuple(at, fc.integer({ min: 26, max: 60 }), fc.integer({ min: 1, max: 2 })), { maxLength: 2 }),
    points: fc.oneof({ weight: 3, arbitrary: fc.constant([]) }, { weight: 1, arbitrary: fc.array(fc.tuple(fc.integer({ min: 0, max: 35_999 }), fc.integer({ min: 60, max: 800 })), { minLength: 1, maxLength: 3 }) }),
  });
});

export interface Built {
  readonly p: Plat;
  /** The live L1 faces inside the star, that hold no finer content, by no particular order. */
  readonly faces: FaceId[];
  readonly star: readonly Pt[];
}

/** The chain in a batch of its own; whether it was taken. */
function chain(p: Plat, level: Level, pts: readonly Pt[], role: 'district_bound' | 'shore' | 'way', entity: string, closed = false): boolean {
  return tx(p, spec(level), (o) => insertChain(o, pts.map(([x, y]) => pt(x, y)), [{ role, entity }], 'mandatory', { closed })).ok;
}

/** The case's arena and the faces to read in it, or null where the rings did not leave a face of level 1; `first` writes to the arena before anything of the case. */
export function buildNetCase(c: NetCase, first: (p: Plat) => void = () => {}): Built | null {
  const p = framed();
  first(p);
  const k = c.radii.length;
  const star = c.radii.map((r, i) => polar(c.phase + (i * 36_000) / k + (c.convex ? 0 : c.jitter[i]), c.convex ? c.radii[0] : r));
  const base = c.chord === null ? 1 : 0;
  if (!chain(p, base, star, base === 0 ? 'shore' : 'district_bound', 'star:1', true)) return null;
  commit(p, 1, (o) => insertChain(o, [pt(0, 2000), pt(4000, 2000)], [{ role: 'way', entity: 'way:1' }], 'mandatory'));
  if (c.hole !== null) {
    const m = c.hole.length;
    chain(p, 1, c.hole.map((r, i) => polar(c.phase + (i * 36_000) / m, r)), 'district_bound', 'hole:1', true);
  }
  if (c.hole2 !== null) {
    const [x, y] = polar(c.hole2[0], c.hole2[1]);
    chain(p, 1, [[x - 40, y - 30], [x + 45, y - 25], [x + 5, y + 50]], 'district_bound', 'hole:2', true);
  }
  if (c.chord !== null) {
    const [a, b] = c.chord;
    const [e0, e1] = [star[b], star[(b + 1) % k]];
    chain(p, 1, [star[a], [Math.round((2 * e0[0] + e1[0]) / 3), Math.round((2 * e0[1] + e1[1]) / 3)]], 'way', 'chord:1');
  }
  if (c.spur !== null) {
    const [x, y] = star[c.spur[0]];
    chain(p, 1, [[x, y], [Math.round(x + ((CX - x) * c.spur[1]) / 1000), Math.round(y + ((CY - y) * c.spur[1]) / 1000)]], 'way', 'spur:1');
  }
  c.spokes.forEach(([i, len, deg, level], j) => {
    const [x, y] = star[i];
    const [ex, ey] = star[(i + 1) % k];
    const d = Math.hypot(ex - x, ey - y);
    const [ux, uy] = [(ex - x) / d, (ey - y) / d];
    const [cos, sin] = [dmath.cos((deg * PI) / 180), dmath.sin((deg * PI) / 180)];
    chain(p, level as Level, [[x, y], [Math.round(x + len * (ux * cos + uy * sin)), Math.round(y + len * (uy * cos - ux * sin))]], 'way', `spoke:${j + 1}`);
  });
  c.beside.forEach(([i, off, level], j) => {
    const [ax, ay] = star[i];
    const [bx, by] = star[(i + 1) % k];
    const len = Math.hypot(bx - ax, by - ay);
    const at = (t: number): Pt => [Math.round(ax + t * (bx - ax) + (off * (by - ay)) / len), Math.round(ay + t * (by - ay) - (off * (bx - ax)) / len)];
    chain(p, level as Level, [at(0.3), at(0.7)], 'way', `beside:${j + 1}`);
    if (level === 1) {
      const [mx, my] = at(0.5);
      chain(p, 2, [[mx, my], [Math.round(mx + (90 * (by - ay)) / len), Math.round(my - (90 * (bx - ax)) / len)]], 'way', `branch:${j + 1}`);
    }
  });
  c.points.forEach(([a, r], i) => {
    const [x, y] = polar(a, r);
    isolate(p, x, y, `iso:${i + 1}`);
  });
  const faces: FaceId[] = [];
  for (let a = 0; a < 36_000; a += 1500) {
    for (const r of [30, 150, 230, 330, 500, 700]) {
      const f = faceAt(p, 1, ...polar(a, r));
      if (f >= 0 && !faces.includes(f) && inside(p, f) && plain(p, f)) faces.push(f);
    }
  }
  return faces.length === 0 ? null : { p, faces, star };
}

/** Is the face none of the frame's (its outer ring clear of the frame's corner)? */
function inside(p: Plat, f: FaceId): boolean {
  return faceWalk(p, 1, f)[0].every((h) => p.vertices.y[p.halfEdges.origin[h]] < 2000 && p.vertices.y[p.halfEdges.origin[h]] > 0);
}

/** Does the face hold nothing finer than level 1: no finer vertex on a ring, no finer edge into it, no finer record? */
function plain(p: Plat, f: FaceId): boolean {
  for (const ring of faceWalk(p, 1, f)) for (const h of ring) {
    const v = p.halfEdges.origin[h];
    if (p.vertices.level[v] > 1) return false;
    for (const g of outgoing(p, v)) {
      const w = p.halfEdges.origin[g ^ 1];
      if (edgeLevel(p, g) > 1 && holds(p, f, (p.vertices.x[v] + p.vertices.x[w]) / 2, (p.vertices.y[v] + p.vertices.y[w]) / 2)) return false;
    }
  }
  for (let g = 0; g < p.slots.face[2].top; g++) if (p.faces[2].parent[g] === f && p.faces[2].outer[g] >= 0) return false;
  return true;
}

/** Is the point inside the face (even–odd over every ring, in doubles: the points asked stand clear of the rings)? */
function holds(p: Plat, f: FaceId, x: number, y: number): boolean {
  let odd = false;
  for (const h of faceWalk(p, 1, f).flat()) {
    const [a, b] = [p.halfEdges.origin[h], p.halfEdges.origin[h ^ 1]];
    const [ay, by] = [p.vertices.y[a], p.vertices.y[b]];
    if (ay > y !== by > y && x < p.vertices.x[a] + ((y - ay) * (p.vertices.x[b] - p.vertices.x[a])) / (by - ay)) odd = !odd;
  }
  return odd;
}

// ---- cuts ------------------------------------------------------------------------------------------------------------------

/** A cut's draw: two ends on the face's rings and what lies between. */
export interface CutDraw {
  /** Per end: which ring edge (per mille of the rings' edges), where along it (per mille), how far beside it (cm). */
  readonly ends: readonly [readonly [number, number, number], readonly [number, number, number]];
  /** Along an edge from its start in cm instead of per mille: ends near a vertex. */
  readonly close: readonly [boolean, boolean];
  /** The points between, at (per mille of the chord, cm beside it). */
  readonly bends: readonly Pt[];
  /** Short steps from the first end toward the second: their lengths. */
  readonly steps: readonly number[];
}

const arbEnd = fc.tuple(
  fc.integer({ min: 0, max: 999 }),
  fc.integer({ min: 0, max: 1000 }),
  fc.oneof({ weight: 4, arbitrary: fc.integer({ min: -3, max: 3 }) }, { weight: 3, arbitrary: fc.integer({ min: -30, max: 30 }) }, { weight: 1, arbitrary: fc.integer({ min: -60, max: 60 }) }),
);
export const arbCut: fc.Arbitrary<CutDraw> = fc.record({
  ends: fc.tuple(arbEnd, arbEnd),
  close: fc.tuple(fc.boolean(), fc.boolean()),
  bends: fc.oneof({ weight: 3, arbitrary: fc.constant([]) }, { weight: 2, arbitrary: fc.array(fc.tuple(fc.integer({ min: 100, max: 900 }), fc.integer({ min: -200, max: 200 })), { minLength: 1, maxLength: 3 }) }),
  steps: fc.oneof({ weight: 5, arbitrary: fc.constant([]) }, { weight: 1, arbitrary: fc.array(fc.integer({ min: 20, max: 32 }), { minLength: 1, maxLength: 3 }) }),
});

/** The draw's points on the rings of an arena face. */
export function cutPoints(p: Plat, f: FaceId, d: CutDraw): Pt[] {
  const at = (v: VertexId): Pt => [p.vertices.x[v], p.vertices.y[v]];
  return cutOn(faceWalk(p, 1, f).flat().map((h) => [at(p.halfEdges.origin[h]), at(p.halfEdges.origin[h ^ 1])]), d);
}

/** The draw's points on the rings of a net's face. */
export function netCutPoints(net: FaceNet, f: number, d: CutDraw): Pt[] {
  const at = (v: number): Pt => [net.x[v], net.y[v]];
  return cutOn([net.faces[f].outer, ...net.faces[f].holes].flatMap((h) => ringFrom(net, h)).map((h) => [at(net.origin[h]), at(net.origin[h ^ 1])]), d);
}

/** The draw's points on a face's edges, in the order of its rings. */
function cutOn(edges: readonly (readonly [Pt, Pt])[], d: CutDraw): Pt[] {
  const end = ([e, t, off]: readonly [number, number, number], close: boolean): Pt => {
    const [[ax, ay], [bx, by]] = edges[Math.floor((e * edges.length) / 1000)];
    const len = Math.hypot(bx - ax, by - ay);
    const s = close ? (t % 70) / len : t / 1000;
    return [Math.round(ax + s * (bx - ax) - (off * (by - ay)) / len), Math.round(ay + s * (by - ay) + (off * (bx - ax)) / len)];
  };
  const a = end(d.ends[0], d.close[0]);
  const b = end(d.ends[1], d.close[1]);
  const len = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1]));
  const ux = (b[0] - a[0]) / len;
  const uy = (b[1] - a[1]) / len;
  const out: Pt[] = [a];
  let run = 0;
  d.steps.forEach((s, i) => {
    run += s;
    const side = i % 2 === 0 ? 1 : -1;
    out.push([Math.round(a[0] + run * ux - side * uy), Math.round(a[1] + run * uy + side * ux)]);
  });
  for (const [t, off] of [...d.bends].sort((u, w) => u[0] - w[0])) out.push([Math.round(a[0] + (t / 1000) * len * ux - off * uy), Math.round(a[1] + (t / 1000) * len * uy + off * ux)]);
  out.push(b);
  return out;
}

// ---- prints ------------------------------------------------------------------------------------------------------------------

/** A ring of points from its lowest-leftmost one (the smaller next where it stands there twice). */
export function rotate(pts: readonly Pt[]): string {
  const n = pts.length;
  const less = (a: Pt, b: Pt): boolean => a[1] < b[1] || (a[1] === b[1] && a[0] < b[0]);
  const same = (a: Pt, b: Pt): boolean => a[0] === b[0] && a[1] === b[1];
  let k = 0;
  for (let i = 1; i < n; i++) if (less(pts[i], pts[k]) || (same(pts[i], pts[k]) && less(pts[(i + 1) % n], pts[(k + 1) % n]))) k = i;
  return [...pts.slice(k), ...pts.slice(0, k)].map(([x, y]) => `${x},${y}`).join(' ');
}

/**
 * An arena's print (`state`, `content`), each ring of a face record from its lowest vertex and, where the ring stands there
 * twice, the smaller next one: the print itself starts such a ring at whichever of the two the record's stored half-edge meets first.
 */
export function evenPrint(text: string): string {
  const turn = (ring: string): string => rotate(ring.trim().split(' ').map((s): Pt => [Number(s.split(',')[0]), Number(s.split(',')[1])]));
  return text.split('\n').map((line) => {
    const m = /^(f\d) (.*?) \| (.*)( k\d+ o.* s\d+ p)\((.*)\)$/.exec(line);
    if (m === null) return line;
    const holes = m[3].split('|').filter((h) => h.trim().length > 0).map(turn).sort();
    return `${m[1]} ${turn(m[2])} | ${holes.join(' | ')}${m[4]}(${m[5] === '-' ? '-' : turn(m[5])})`;
  }).sort().join('\n');
}

/** An arena face's rings: the outer one, then the holes in the order of their prints. */
export function arenaRings(p: Plat, f: FaceId): string[] {
  const at = (h: HalfEdgeId): Pt => [p.vertices.x[p.halfEdges.origin[h]], p.vertices.y[p.halfEdges.origin[h]]];
  const [outer, ...holes] = faceWalk(p, 1, f).map((r) => rotate(r.map(at)));
  return [outer, ...holes.sort()];
}

/** A net face's rings, printed as `arenaRings`. */
export function netRings(net: FaceNet, f: number): string[] {
  const at = (h: number): Pt => [net.x[net.origin[h]], net.y[net.origin[h]]];
  const { outer, holes } = net.faces[f];
  const [first, ...rest] = [outer, ...holes].map((h) => rotate(ringFrom(net, h).map(at)));
  return [first, ...rest.sort()];
}

const end = (x: number, y: number): string => `${x},${y}`;
/** An arena edge: its lower end, its upper end, its level, its rows of level ≤ 1 with theirs. */
export function arenaPair(p: Plat, h: HalfEdgeId): string {
  const O = p.halfEdges.origin;
  const at = (v: VertexId): Pt => [p.vertices.x[v], p.vertices.y[v]];
  const [a, b] = [at(O[h]), at(O[h ^ 1])];
  const [lo, hi] = a[1] < b[1] || (a[1] === b[1] && a[0] < b[0]) ? [a, b] : [b, a];
  const rows = rowsOn(p, 'edge', h).filter((r) => p.roles.level[r] <= 1).map((r) => `${roleInfo(p.roles.kind[r]).name}:${idOf(p, p.roles.entity[r])}#${p.roles.ordinal[r]}@${p.roles.level[r]}`);
  return `${end(...lo)} ${end(...hi)} L${p.halfEdges.level[h >> 1]} ${rows.join('|')}`;
}

/** A net's pair, printed as `arenaPair`. */
export function netPair(net: FaceNet, e: number): string {
  const [a, b] = [net.origin[2 * e], net.origin[2 * e + 1]].map((v): Pt => [net.x[v], net.y[v]]);
  const [lo, hi] = a[1] < b[1] || (a[1] === b[1] && a[0] < b[0]) ? [a, b] : [b, a];
  return `${end(...lo)} ${end(...hi)} L${net.pairLevel[e]} ${net.rows[e].map((r) => `${r.role}:${r.entity}#${r.ordinal}@${r.level}`).join('|')}`;
}

/** Every array of a net but the arena's slots (`Ref`, `far`) and the record of its cuts. */
export function netPrint(net: FaceNet): string {
  const { vertexRef: _v, pairRef: _p, faceRef: _f, far: _r, cuts: _c, ...rest } = net;
  return JSON.stringify(rest);
}

/** Every array of a net, the slots included: field for field. */
export function netFields(net: FaceNet): string {
  return JSON.stringify(net);
}

// ---- the arena's answer to a cut: the oracle -----------------------------------------------------------------------------------

/** What `splitFace` — and `connectHole`, where that answers E_HOLE_CONTACT — says to a cut, from inside a batch. */
export interface ArenaAnswer {
  /** 'ok', the refusal's code, or 'throw'. */
  readonly code: string;
  readonly detail: string;
  readonly kind: 'split' | 'join';
  /** The rings of the left and the right part (of the one face for a join), as `arenaRings` prints them. */
  readonly rings: readonly string[];
  /** The records it returned, and whether the left part kept the cut face's. */
  readonly faces: readonly FaceId[];
  readonly leftKeeps: boolean;
  /** The arena's own slip: it answered with a face that stood beside the cut one before, nothing cut (or threw at that). */
  readonly slip: boolean;
}

/** The cut on the arena in a batch of its own, committed when `keep`, else rejected. */
export function askArena(p: Plat, f: FaceId, cut: readonly Pt[], rows: readonly { readonly role: "district_bound" | "way"; readonly entity: string }[], keep = false): ArenaAnswer {
  const before = new Set<FaceId>();
  for (let g = 0; g < p.slots.face[1].top; g++) if (isFaceLive(p, 1, g)) before.add(g);
  const pts = cut.map(([x, y]) => pt(x, y));
  let out: ArenaAnswer | null = null;
  try {
    tx(p, spec(1), (o) => {
      const s = splitFace(o, f, pts, { rows });
      if (s.ok) {
        out = { code: 'ok', detail: '', kind: 'split', rings: s.value.map((g) => arenaRings(p, g).join(';')), faces: s.value, leftKeeps: s.value[0] === f, slip: s.value.some((g) => g !== f && before.has(g)) };
        return keep ? ok(null) : err<null>('E_STRUCTURAL', 'the oracle asks only');
      }
      const refused = { rings: [], faces: [], leftKeeps: false, slip: false };
      if (s.code !== 'E_HOLE_CONTACT') {
        out = { code: s.code, detail: s.detail, kind: 'split', ...refused };
        return s;
      }
      const c = connectHole(o, f, pts, { rows });
      out = c.ok
        ? { code: 'ok', detail: '', kind: 'join', rings: [arenaRings(p, c.value).join(';')], faces: [c.value], leftKeeps: true, slip: false }
        : { code: c.code, detail: c.detail, kind: 'join', ...refused };
      return c.ok && keep ? ok(null) : err<null>('E_STRUCTURAL', 'the oracle asks only');
    });
  } catch (e) {
    const detail = e instanceof Error ? e.message : String(e);
    return { code: 'throw', detail, kind: 'split', rings: [], faces: [], leftKeeps: false, slip: detail.includes('a judged cut splits its face in two') };
  }
  if (out === null) throw new Error('netSupport: the batch did not run');
  return out;
}
