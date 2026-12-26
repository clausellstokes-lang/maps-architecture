// M0-e-04's test support: the district fixture — a synthetic town on an indexed ground arena, built through the kernel
// the way S1, S3, S4 and S5 lay their chains (C-0245 (18)): the arena's outer ring (`margin`, L0), the map border
// (`border`, L1), the main plaza as a reservation's barrier face (`reserved`, owned by `plaza:0`), the wall as a
// jittered closed ring (`wall`) with its gate vertices (`gate`), an inward `primary` street from the plaza to each gate
// and an outward `through` road from each gate to the frame, and S5c's stand-in — a jittered street grid of
// `secondary` ways over the stages' land, clear of the plaza. Stage 1 is the wall's land (≈ 137.5 ha at CITY), the last
// stage's boundary a jittered ring around ≈ 220 ha (§12.2's matched walled area; C-0016's shares). Readers of the
// committed arena are written here from the arena's own tables, never through the code under test. The folder's tests
// share their fixture helpers from here, one copy each: the seed-keyed run cache (`bySeed`), S6 on a run's input
// (`s6Run`), a bare ground arena's kernel (`kernel`), the grid's face graph and cell index (`graphOf`, `cell`,
// `claimableOf`), the hectare (`HA`), one more chain on a built arena (`layChain`: an arterial ring, a river bank) and
// the run's tables carrying a variant of S6's own table (`withS6`, `s6With`), S6's merges read back against the arena
// (`growersOwn`, `innerEdges`), the seats a ward may take (`landTaken`, `wardSeatsOf`) and a made town whose last stage is a
// ribbon (`madeTown`); `cityRun` takes S1's land owner like `town`.
import {
  attachIndex,
  createKernel,
  createPlat,
  err,
  faceRings,
  faceWalk,
  idOf,
  isFaceLive,
  isHalfEdgeLive,
  rowKey,
  rowsOn,
  seedKey,
  STAGES,
  type Cm,
  type Frame,
  type Kernel,
  type KernelResult,
  type KernelTx,
  type LatticePoint,
  type Plat,
  type PlatKey,
  type StageId,
} from '@plat/kernel';
import type { Gate, Id, Reservation, Way } from '@plat/model';
import { parseTable, TABLE_IDS, tableView, type Table, type TableView } from '@plat/tables';
import { commitOuterRing, commitS3Slice, faceGraph, flatFixture, runS4, runS5ab, runS6, s3Slice, s6Table, settlementPerimeter, siteFeatures, spineWidthsOf, type FaceGraph, type GrowthState, type MergeRecord, type S3Commit, type S3Slice, type S6Input, type S6Output, type WallLine } from '../../src/index.js';

export const GROUND: PlatKey = { layer: 'ground', part: 0 };

/** One hectare in cm² (the tests' own constant). */
export const HA = 100_000_000;

/** A kernel over one bare indexed ground arena of 10 km × 10 km (the perimeter's tests: no chain laid). */
export function kernel(): Kernel {
  const plat = createPlat(GROUND, { widthCm: 1_000_000 as Cm, heightCm: 1_000_000 as Cm, aspect: 1, marginShare: 0.3 });
  attachIndex(plat, { gridCellCm: 5000 });
  return createKernel(new Map([[GROUND, plat]]), { spineWidths: () => null });
}

/** `make(seed)` cached per seed for the test file that calls it (the fixture runs are the slow part). */
export function bySeed<T>(make: (seed: number) => T): (seed: number) => T {
  const runs = new Map<number, T>();
  return (seed) => {
    let r = runs.get(seed);
    if (r === undefined) {
      r = make(seed);
      runs.set(seed, r);
    }
    return r;
  };
}

/** S6's output on `input`; throws on a refusal. */
export function s6Run(input: S6Input): S6Output {
  const s6 = runS6(input);
  if (!s6.ok) throw new Error(`S6 refused: ${s6.code} ${s6.detail}`);
  return s6.value;
}

export function P(x: number, y: number): LatticePoint {
  return { x: Math.round(x), y: Math.round(y) } as LatticePoint;
}

/** A seeded uniform source for the fixture's geometry (mulberry32): the fixture's own, not the code under test's. */
export function fixtureRandom(seed: number): () => number {
  let a = (seed * 2654435761 + 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GENERATED = { existence: 'generated' as const, flags: { locked: false, pinned: false, edited: false, assigned: false }, since: { epoch: 0, seq: 0 } };

function spec(level: 0 | 1, stage: number): KernelTx {
  return { key: GROUND, level, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: stage as StageId }, stage: stage as StageId, rederivesFrom: stage as StageId, workLimit: 100_000_000 };
}

/** A way record of `cls` on the chain ('way', id). */
export function wayRecord(id: Id, cls: Way['class'], widthCm = 600): Way {
  return { id, class: cls, spine: { role: 'way', entity: id }, width: widthCm as Cm, from: { kind: 'junction', id: 'j' }, to: { kind: 'junction', id: 'j' }, growthStage: 1, epoch: 0, provisional: false, lifecycle: GENERATED } as Way;
}

/** A jittered closed ring of `n` points around the origin of mean radius r (counter-clockwise). */
function jitterRing(rand: () => number, r: number, n: number, jitter: number): LatticePoint[] {
  const out: LatticePoint[] = [];
  for (let i = 0; i < n; i += 1) {
    const a = (2 * Math.PI * i) / n;
    const rr = r * (1 + jitter * (2 * rand() - 1));
    out.push(P(rr * Math.cos(a), rr * Math.sin(a)));
  }
  return out;
}

/** The district fixture's options. */
export interface TownOptions {
  /** Hectares within the wall (stage 1) and within the last stage's boundary. */
  readonly wallHa?: number;
  readonly lastHa?: number;
  /** The grid's spacing (m) and how many gates (default 5 – 7, drawn). */
  readonly gridM?: number;
  readonly gates?: number;
  /** The frame's side (m). */
  readonly frameM?: number;
  /** No street grid (the coarse faces are the arterials' wedges alone). */
  readonly noGrid?: boolean;
  /**
   * S1's land component (C-0229 (3); N-51): the L0 face inside the arena's outer ring is given this owner (`land:0`) in
   * S1's batch, as the real S1 owns every L0 land face, so every L1 face laid after it inherits it (§2.2 rule 4).
   */
  readonly landOwner?: Id;
}

/** A built district fixture: the arena, its kernel and the records S6 reads. */
export interface Town {
  readonly seed: number;
  readonly plat: Plat;
  readonly k: Kernel;
  readonly frame: LatticePoint[];
  readonly wall: LatticePoint[];
  readonly boundary: LatticePoint[];
  readonly ways: Way[];
  readonly gates: Gate[];
  readonly plaza: Reservation;
  readonly input: S6Input;
}

/** Inserts one chain in its own L1 (or L0) batch; throws on a refusal. */
function lay(k: Kernel, level: 0 | 1, stage: number, pts: readonly LatticePoint[], rows: { role: string; entity: string }[], opts: { closed?: boolean; knots?: { index: number; role: string; ordinal: number; entity: string }[] } = {}, own?: { at: LatticePoint; owner: Id }): void {
  const r = k.tx(spec(level, stage), (o): KernelResult<unknown> => {
    const ins = k.geom.insertChain(o, pts, rows, 'mandatory', { ...(opts.closed === true ? { closed: true } : {}), ...(opts.knots === undefined ? {} : { knots: opts.knots, pinned: opts.knots.map((x) => x.index) }) });
    if (!ins.ok) return err(ins.code, ins.detail);
    if (own !== undefined) {
      const loc = k.geom.pointLocate(GROUND, 1, own.at);
      if (loc.on !== 'face') return err('E_INVARIANT', 'support: no face at the owner point');
      return k.geom.setOwner(o, [loc.face], own.owner);
    }
    return ins;
  });
  if (!r.ok) throw new Error(`support: a chain was refused: ${r.code} ${r.detail}`);
}

/**
 * Lays one chain on a built arena in its own L1 (or, with `level` 0, L0) batch at `stage` (default S4); throws on a
 * refusal. The tests' way to add a line the fixture builders do not (an arterial ring, a river bank).
 */
export function layChain(k: Kernel, pts: readonly LatticePoint[], rows: { role: string; entity: string }[], opts: { closed?: boolean; level?: 0 | 1; stage?: number } = {}): void {
  lay(k, opts.level ?? 1, opts.stage ?? STAGES.S4, pts, rows, opts.closed === true ? { closed: true } : {});
}

function segPointDist(p: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  let t = l2 === 0 ? 0 : ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y);
}

/** The district fixture at `seed` (see the module comment). */
export function town(seed: number, opts: TownOptions = {}): Town {
  const rand = fixtureRandom(seed);
  const side = (opts.frameM ?? 4000) * 100;
  const half = side / 2;
  const frame: Frame = { widthCm: side as Cm, heightCm: side as Cm, aspect: 1, marginShare: 0.3 };
  const plat = createPlat(GROUND, frame);
  attachIndex(plat, { gridCellCm: 5000 });
  const k = createKernel(new Map([[GROUND, plat]]), { spineWidths: () => null });
  const reach = Math.round(half * 1.6);
  lay(k, 0, STAGES.S1, [P(-reach, -reach), P(reach, -reach), P(reach, reach), P(-reach, reach)], [{ role: 'margin', entity: 'terrain:t' }], { closed: true });
  if (opts.landOwner !== undefined) {
    const owner = opts.landOwner;
    const r = k.tx(spec(0, STAGES.S1), (o) => {
      const loc = k.geom.pointLocate(GROUND, 0, P(0, 0));
      if (loc.on !== 'face') return err('E_INVARIANT', 'support: no L0 face at the origin');
      return k.geom.setOwner(o, [loc.face], owner);
    });
    if (!r.ok) throw new Error(`support: the land owner was refused: ${r.code} ${r.detail}`);
  }
  const frameRing = [P(-half, -half), P(half, -half), P(half, half), P(-half, half)];
  lay(k, 1, STAGES.S3, frameRing, [{ role: 'border', entity: 'terrain:t' }], { closed: true });
  // The plaza: a hexagon of ≈ 0.5 ha at the centre.
  const pr = 4400;
  const plazaRing: LatticePoint[] = [];
  const rot = rand() * Math.PI;
  for (let i = 0; i < 6; i += 1) plazaRing.push(P(pr * Math.cos(rot + (Math.PI * i) / 3), pr * Math.sin(rot + (Math.PI * i) / 3)));
  lay(k, 1, STAGES.S3, plazaRing, [{ role: 'reserved', entity: 'plaza:0' }], { closed: true, knots: plazaRing.map((_, i) => ({ index: i, role: 'attach', ordinal: i, entity: 'plaza:0' })) }, { at: P(0, 0), owner: 'plaza:0' });
  const plaza: Reservation = { id: 'plaza:0', kind: 'plaza', face: { owner: 'plaza:0', level: 1 }, areaBandM2: [4000, 6000], attach: [], stage: STAGES.S3, lifecycle: GENERATED } as unknown as Reservation;
  // The wall with its gates.
  const wallHa = opts.wallHa ?? 137.5;
  const lastHa = opts.lastHa ?? 220;
  const r1 = Math.sqrt((wallHa * 1e8) / Math.PI);
  const r2 = Math.sqrt((lastHa * 1e8) / Math.PI);
  const n = 36;
  const wall = jitterRing(rand, r1, n, 0.05);
  const ng = opts.gates ?? 5 + Math.floor(rand() * 3);
  const gateAt: number[] = [];
  const off = Math.floor(rand() * n);
  for (let i = 0; i < ng; i += 1) gateAt.push((off + Math.floor((i * n) / ng) + Math.floor(rand() * 2)) % n);
  gateAt.sort((a, b) => a - b);
  const gateIds = gateAt.map((_, i) => `gate:${String(i)}`);
  lay(k, 1, STAGES.S5, wall, [{ role: 'wall', entity: 'enceinte:0' }], { closed: true, knots: gateAt.map((idx, i) => ({ index: idx, role: 'gate', ordinal: 0, entity: gateIds[i] })) });
  const ways: Way[] = [];
  const gates: Gate[] = [];
  gateAt.forEach((idx, i) => {
    const g = wall[idx];
    // inward: from the plaza's nearest vertex to the gate, through a jittered midpoint
    let best = plazaRing[0];
    for (const q of plazaRing) if (Math.hypot(q.x - g.x, q.y - g.y) < Math.hypot(best.x - g.x, best.y - g.y)) best = q;
    const mid = P((best.x + g.x) / 2 + (rand() - 0.5) * 6000, (best.y + g.y) / 2 + (rand() - 0.5) * 6000);
    const inId = `way:in${String(i)}`;
    lay(k, 1, STAGES.S4, [best, mid, g], [{ role: 'way', entity: inId }]);
    ways.push(wayRecord(inId, 'primary'));
    // outward: from the gate radially to the frame
    const len = Math.hypot(g.x, g.y);
    const ux = g.x / len;
    const uy = g.y / len;
    const t = Math.min(Math.abs(ux) > 1e-9 ? half / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-9 ? half / Math.abs(uy) : Infinity);
    const end = P(ux * t, uy * t);
    const outId = `way:out${String(i)}`;
    lay(k, 1, STAGES.S4, [g, P(g.x + ux * 30000, g.y + uy * 30000), end], [{ role: 'way', entity: outId }]);
    ways.push(wayRecord(outId, 'through'));
    gates.push({ id: gateIds[i], enceinte: 'enceinte:0', junction: 'j', way: outId, kind: 'main', lifecycle: GENERATED } as Gate);
  });
  const boundary = jitterRing(rand, r2, 48, 0.04);
  // S5c's stand-in: the jittered grid, clear of the plaza and of the gates.
  if (opts.noGrid !== true) {
    const s = (opts.gridM ?? 150) * 100;
    const rmax = r2 + 4000;
    const m = Math.ceil(rmax / s) + 1;
    const node = (i: number, j: number): LatticePoint | null => {
      const r = fixtureRandom(seed * 7919 + (i + 100) * 1000 + (j + 100));
      const q = P(i * s + (r() - 0.5) * 0.3 * s, j * s + (r() - 0.5) * 0.3 * s);
      const d = Math.hypot(q.x, q.y);
      return d <= rmax && d > 9000 ? q : null;
    };
    const ok = (a: LatticePoint, b: LatticePoint): boolean => {
      if (segPointDist({ x: 0, y: 0 }, a, b) < 8000) return false;
      for (const idx of gateAt) if (segPointDist(wall[idx], a, b) < 2500) return false;
      return true;
    };
    let gi = 0;
    for (const dir of [0, 1]) {
      for (let a = -m; a <= m; a += 1) {
        let run: LatticePoint[] = [];
        const flush = (): void => {
          if (run.length >= 2) {
            const id = `way:g${String(gi)}`;
            gi += 1;
            lay(k, 1, STAGES.S5, run, [{ role: 'way', entity: id }]);
            ways.push(wayRecord(id, 'secondary', 500));
          }
          run = [];
        };
        for (let b = -m; b <= m; b += 1) {
          const q = dir === 0 ? node(b, a) : node(a, b);
          if (q === null) {
            flush();
            continue;
          }
          if (run.length > 0 && !ok(run[run.length - 1], q)) flush();
          run.push(q);
        }
        flush();
      }
    }
  }
  const features = siteFeatures(plat, { reservations: [plaza], gates, ways, wall });
  const input: S6Input = {
    kernel: k,
    key: GROUND,
    seedKey: seedKey(seed),
    rung: 'CITY',
    boundary,
    frame: frameRing,
    stageBoundaries: [wall, boundary],
    ways,
    features,
    reservations: [plaza],
    wall,
  };
  return { seed, plat, k, frame: frameRing, wall, boundary, ways, gates, plaza, input };
}

/** The town at `seed` with S6 run on it; throws on a refusal. */
export function townS6(seed: number, opts: TownOptions = {}, over: Partial<S6Input> = {}): Town & { out: S6Output } {
  const t = town(seed, opts);
  const r = runS6({ ...t.input, ...over });
  if (!r.ok) throw new Error(`support: S6 was refused: ${r.code} ${r.detail}`);
  return { ...t, out: r.value };
}

/** The owner id of every live L1 face, by slot. */
export function ownersL1(p: Plat): Map<number, Id | null> {
  const out = new Map<number, Id | null>();
  for (let f = 0; f < p.slots.face[1].top; f += 1) {
    if (!isFaceLive(p, 1, f)) continue;
    const h = p.faces[1].owner[f];
    out.set(f, h >= 0 ? idOf(p, h) : null);
  }
  return out;
}

/** The median of a list (the mean of the middle two on an even count). */
export function median(xs: readonly number[]): number {
  const s = xs.slice().sort((a, b) => a - b);
  const n = s.length;
  if (n === 0) return NaN;
  return n % 2 === 1 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}

// ---- the real pipeline's S3 slice and S4 (M0-c-01 … M0-c-03) with S5c's stand-in grid ------------------------------------

/** A run of the flat CITY fixture through S3's commits and S4, then the stand-in grid; S6's input over it. */
export interface CityRun {
  readonly seed: number;
  readonly widths: Map<Id, number>;
  readonly plat: Plat;
  readonly k: Kernel;
  readonly input: S6Input;
  readonly ways: Way[];
  readonly slice: S3Slice;
  readonly commit: S3Commit;
}

/**
 * The flat CITY fixture at `seed` through S3's commits and S4 (their public stages), the last stage's boundary stage 1's
 * outline grown by `ringM` (the land S5's later stages add — M0-c-04's and M0-c-05's), and S5c's stand-in: the jittered grid of
 * `secondary` ways (`gridM`) over the outline's land and its 50 m band, clear of the plaza, the wall strips and the
 * gates' corridors.
 */
export function cityRun(seed: number, gridM = 150, ringM = 180, widths: Map<Id, number> = new Map(), landOwner?: Id): CityRun {
  const site = flatFixture(seed);
  const slice = s3Slice(site, {});
  const plat = createPlat(GROUND, site.frame);
  attachIndex(plat, { gridCellCm: 5000 });
  const k = createKernel(new Map([[GROUND, plat]]), { spineWidths: spineWidthsOf(widths) });
  // S1's land component (C-0229 (3); N-51), as town's `landOwner`: the outer ring laid first and the L0 face inside it
  // given the owner, so every L1 face S3, S4 and the grid lay inherits it (§2.2 rule 4)
  if (landOwner !== undefined) {
    const m = commitOuterRing(site, k);
    if (!m.ok) throw new Error(`support: the outer ring was refused: ${m.code} ${m.detail}`);
    const r = k.tx(spec(0, STAGES.S1), (o) => {
      const loc = k.geom.pointLocate(GROUND, 0, P(0, 0));
      if (loc.on !== 'face') return err('E_INVARIANT', 'support: no L0 face at the origin');
      return k.geom.setOwner(o, [loc.face], landOwner);
    });
    if (!r.ok) throw new Error(`support: the land owner was refused: ${r.code} ${r.detail}`);
  }
  const c = commitS3Slice(slice, k, landOwner === undefined ? {} : { outerRing: 'present' });
  if (!c.ok) throw new Error(`support: S3's commits were refused: ${c.code} ${c.detail}`);
  const r = runS4({ slice: c.value.slice, commit: c.value, water: { bodies: [], bridges: [] }, kernel: k });
  if (!r.ok) throw new Error(`support: S4 was refused: ${r.code} ${r.detail}`);
  const ways: Way[] = r.value.network.ways.slice();
  const wall = c.value.traced.line.slice();
  // The last stage's boundary: stage 1's outline grown by the ring later stages add (≈ 180 m at CITY: 137.5 → 220 ha).
  const grown = settlementPerimeter(slice.levelSet.outline, k, { offsetCm: ringM * 100, frame: site.frameRing });
  if (!grown.ok) throw new Error(`support: the last stage's boundary: ${grown.code}`);
  const outline = grown.value;
  const clear = Math.max(c.value.strips.widthsCm.inner, c.value.strips.widthsCm.outer) + 1500;
  const plaza = slice.plaza.ring;
  const gatesAt = c.value.slice.gates.map((g) => g.at);
  const s = gridM * 100;
  let xmin = Infinity;
  let xmax = -Infinity;
  let ymin = Infinity;
  let ymax = -Infinity;
  for (const q of outline) {
    xmin = Math.min(xmin, q.x);
    xmax = Math.max(xmax, q.x);
    ymin = Math.min(ymin, q.y);
    ymax = Math.max(ymax, q.y);
  }
  const near = (ring: readonly LatticePoint[], a: LatticePoint, b: LatticePoint, d: number): boolean => {
    for (let i = 0; i < ring.length; i += 1) {
      const p = ring[i];
      const q = ring[(i + 1) % ring.length];
      // segment–segment distance by endpoint–segment distances (the segments do not cross when all are > 0 and no crossing)
      if (segPointDist(p, a, b) < d || segPointDist(q, a, b) < d || segPointDist(a, p, q) < d || segPointDist(b, p, q) < d) return true;
      const o = (u: LatticePoint, v: LatticePoint, w: LatticePoint): number => Math.sign((v.x - u.x) * (w.y - u.y) - (v.y - u.y) * (w.x - u.x));
      if (o(a, b, p) !== o(a, b, q) && o(p, q, a) !== o(p, q, b)) return true;
    }
    return false;
  };
  const inLand = (q: LatticePoint): boolean => {
    let inside = false;
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i, i += 1) {
      const a = outline[i];
      const b = outline[j];
      if (a.y > q.y !== b.y > q.y && q.x < ((b.x - a.x) * (q.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
  };
  const node = (i: number, j: number): LatticePoint | null => {
    const rr = fixtureRandom(seed * 7919 + (i + 1000) * 10000 + (j + 1000));
    const q = P(i * s + (rr() - 0.5) * 0.3 * s, j * s + (rr() - 0.5) * 0.3 * s);
    return inLand(q) ? q : null;
  };
  const okSeg = (a: LatticePoint, b: LatticePoint): boolean => {
    if (near(plaza, a, b, 1500)) return false;
    if (near(wall, a, b, clear)) return false;
    for (const g of gatesAt) if (segPointDist(g, a, b) < clear + 4000) return false;
    return true;
  };
  let gi = 0;
  const i0 = Math.floor(xmin / s) - 1;
  const i1 = Math.ceil(xmax / s) + 1;
  const j0 = Math.floor(ymin / s) - 1;
  const j1 = Math.ceil(ymax / s) + 1;
  for (const dir of [0, 1]) {
    const [a0, a1, b0, b1] = dir === 0 ? [j0, j1, i0, i1] : [i0, i1, j0, j1];
    for (let a = a0; a <= a1; a += 1) {
      let run: LatticePoint[] = [];
      const flush = (): void => {
        if (run.length >= 2) {
          const id = `way:g${String(gi)}`;
          gi += 1;
          lay(k, 1, STAGES.S5, run, [{ role: 'way', entity: id }]);
          ways.push(wayRecord(id, 'secondary', 500));
        }
        run = [];
      };
      for (let b = b0; b <= b1; b += 1) {
        const q = dir === 0 ? node(b, a) : node(a, b);
        if (q === null) {
          flush();
          continue;
        }
        if (run.length > 0 && !okSeg(run[run.length - 1], q)) flush();
        run.push(q);
      }
      flush();
    }
  }
  for (const w of ways) widths.set(w.id, typeof w.width === 'number' ? w.width : 600);
  const features = siteFeatures(plat, { reservations: [c.value.plaza], gates: c.value.gates, ways, wall });
  const input: S6Input = {
    kernel: k,
    key: GROUND,
    seedKey: seedKey(seed),
    rung: 'CITY',
    boundary: outline,
    frame: site.frameRing,
    stageBoundaries: [slice.levelSet.outline.slice(), outline],
    ways,
    features,
    reservations: [c.value.plaza],
    wall,
  };
  return { seed, widths, plat, k, input, ways, slice: c.value.slice, commit: c.value };
}

// ---- the three-stage CITY run: S3, S4, S5a/S5b (M0-c-04) and the stand-in grid, two enceintes --------------------------

/** A run of the flat CITY fixture through S3, S4 and c-04's S5a/S5b (two walled stages and an open one), then S6's input. */
export interface GrowthRun {
  readonly seed: number;
  readonly plat: Plat;
  readonly k: Kernel;
  readonly growth: GrowthState;
  /** Every enceinte's wall line by id, innermost first (stage 1's: S3's trace; each later walled stage's: its trace). */
  readonly walls: WallLine[];
  /** Every stage's gates, in stage order. */
  readonly gates: Gate[];
  readonly ways: Way[];
  readonly input: S6Input;
}

/**
 * The flat CITY fixture at `seed` through S3's commits, S4 and M0-c-04's `runS5ab` (stage 1 walled, stage 2 walled, stage
 * 3 open on the flat fixture), S5c's stand-in grid (`gridM`, 0: none) over the last outline clear of every wall, the
 * plaza and every gate (cityRun's recipe over every enceinte), and S6's input as the composer reads c-04's state:
 * the last stage with land's outline and whether it is a ribbon, each stage's outline, the ways, the sited features over the plaza and every
 * stage's gates with every enceinte's wall line (`walls`, C-0257).
 */
export function growthRun(seed: number, gridM = 150): GrowthRun {
  const site = flatFixture(seed);
  const slice = s3Slice(site, {});
  const plat = createPlat(GROUND, site.frame);
  attachIndex(plat, { gridCellCm: 5000 });
  const widths = new Map<Id, number>();
  const k = createKernel(new Map([[GROUND, plat]]), { spineWidths: spineWidthsOf(widths) });
  const c = commitS3Slice(slice, k, {});
  if (!c.ok) throw new Error(`support: S3's commits were refused: ${c.code} ${c.detail}`);
  const s4 = runS4({ slice: c.value.slice, commit: c.value, water: { bodies: [], bridges: [] }, kernel: k });
  if (!s4.ok) throw new Error(`support: S4 was refused: ${s4.code} ${s4.detail}`);
  const g5 = runS5ab({ slice: c.value.slice, commit: c.value, s4: s4.value, kernel: k });
  if (!g5.ok) throw new Error(`support: S5a/S5b were refused: ${g5.code} ${g5.detail}`);
  const growth = g5.value;
  const outlines: LatticePoint[][] = [];
  for (const st of growth.stages) outlines.push(st.boundary !== null ? st.boundary.set.outline.slice() : outlines[outlines.length - 1].slice());
  const last = growth.stages[growth.lastWithLand - 1].boundary;
  if (last === null) throw new Error('support: no last boundary');
  const boundary = last.set.outline.slice();
  const walls: WallLine[] = growth.stages.filter((st) => st.wall !== null).map((st) => ({ enceinte: st.trace === null ? c.value.enceinte.id : st.trace.enceinte.id, line: (st.wall as LatticePoint[]).slice() }));
  const gates = growth.stages.flatMap((st) => st.gates);
  const ways = growth.ways.slice();
  if (gridM > 0) {
    const s = gridM * 100;
    const clear = Math.max(c.value.strips.widthsCm.inner, c.value.strips.widthsCm.outer) + 1500;
    let xmin = Infinity;
    let xmax = -Infinity;
    let ymin = Infinity;
    let ymax = -Infinity;
    for (const q of boundary) {
      xmin = Math.min(xmin, q.x);
      xmax = Math.max(xmax, q.x);
      ymin = Math.min(ymin, q.y);
      ymax = Math.max(ymax, q.y);
    }
    const gatePts: LatticePoint[] = [];
    for (const gt of gates) {
      const r = k.resolve({ role: 'gate', entity: gt.id }, GROUND);
      if (r.view === 'vertices') for (const v of r.vertices) gatePts.push(P(plat.vertices.x[v], plat.vertices.y[v]));
    }
    const near = (ring: readonly LatticePoint[], a: LatticePoint, b: LatticePoint, d: number): boolean => {
      for (let i = 0; i < ring.length; i += 1) {
        const p = ring[i];
        const q = ring[(i + 1) % ring.length];
        if (segPointDist(p, a, b) < d || segPointDist(q, a, b) < d || segPointDist(a, p, q) < d || segPointDist(b, p, q) < d) return true;
        const o = (u: LatticePoint, v: LatticePoint, w: LatticePoint): number => Math.sign((v.x - u.x) * (w.y - u.y) - (v.y - u.y) * (w.x - u.x));
        if (o(a, b, p) !== o(a, b, q) && o(p, q, a) !== o(p, q, b)) return true;
      }
      return false;
    };
    const node = (i: number, j: number): LatticePoint | null => {
      const rr = fixtureRandom(seed * 7919 + (i + 1000) * 10000 + (j + 1000));
      const q = P(i * s + (rr() - 0.5) * 0.3 * s, j * s + (rr() - 0.5) * 0.3 * s);
      return insidePoly(boundary, q) ? q : null;
    };
    const okSeg = (a: LatticePoint, b: LatticePoint): boolean => {
      if (near(slice.plaza.ring, a, b, 1500)) return false;
      for (const w of walls) if (near(w.line as LatticePoint[], a, b, clear)) return false;
      for (const q of gatePts) if (segPointDist(q, a, b) < clear + 4000) return false;
      return true;
    };
    let gi = 0;
    const i0 = Math.floor(xmin / s) - 1;
    const i1 = Math.ceil(xmax / s) + 1;
    const j0 = Math.floor(ymin / s) - 1;
    const j1 = Math.ceil(ymax / s) + 1;
    for (const dir of [0, 1]) {
      const [a0, a1, b0, b1] = dir === 0 ? [j0, j1, i0, i1] : [i0, i1, j0, j1];
      for (let a = a0; a <= a1; a += 1) {
        let run: LatticePoint[] = [];
        const flush = (): void => {
          if (run.length >= 2) {
            const id = `way:g${String(gi)}`;
            gi += 1;
            lay(k, 1, STAGES.S5, run, [{ role: 'way', entity: id }]);
            ways.push(wayRecord(id, 'secondary', 500));
          }
          run = [];
        };
        for (let b = b0; b <= b1; b += 1) {
          const q = dir === 0 ? node(b, a) : node(a, b);
          if (q === null) {
            flush();
            continue;
          }
          if (run.length > 0 && !okSeg(run[run.length - 1], q)) flush();
          run.push(q);
        }
        flush();
      }
    }
  }
  for (const w of ways) widths.set(w.id, typeof w.width === 'number' ? w.width : 600);
  const features = siteFeatures(plat, { reservations: [c.value.plaza], gates, ways, walls });
  const input: S6Input = {
    kernel: k,
    key: GROUND,
    seedKey: seedKey(seed),
    rung: 'CITY',
    boundary,
    ...(last.ribbon === true ? { ribbon: true } : {}),
    frame: site.frameRing,
    stageBoundaries: outlines,
    ways,
    features,
    reservations: [c.value.plaza],
    walls,
  };
  return { seed, plat, k, growth, walls, gates, ways, input };
}

// ---- small grids for the grower's unit tests ------------------------------------------------------------------------------

/**
 * An arena of closed `secondary` way rings (each its own way, laid in order) inside a square border of side `sideM`
 * centred on the origin: the faces their rings bound, for face-side tests.
 */
export function ringArena(sideM: number, rings: readonly (readonly LatticePoint[])[]): GridArena {
  const half = (sideM * 100) / 2;
  const frame: Frame = { widthCm: (sideM * 300) as Cm, heightCm: (sideM * 300) as Cm, aspect: 1, marginShare: 0.3 };
  const plat = createPlat(GROUND, frame);
  attachIndex(plat, { gridCellCm: 5000 });
  const k = createKernel(new Map([[GROUND, plat]]), { spineWidths: () => null });
  const pad = half * 2;
  lay(k, 0, STAGES.S1, [P(-pad, -pad), P(pad, -pad), P(pad, pad), P(-pad, pad)], [{ role: 'margin', entity: 'terrain:t' }], { closed: true });
  lay(k, 1, STAGES.S3, [P(-half, -half), P(half, -half), P(half, half), P(-half, half)], [{ role: 'border', entity: 'terrain:t' }], { closed: true });
  const ways: Way[] = [];
  rings.forEach((r, i) => {
    const id = `way:r${String(i)}`;
    lay(k, 1, STAGES.S4, r, [{ role: 'way', entity: id }], { closed: true });
    ways.push(wayRecord(id, 'secondary'));
  });
  return { plat, k, ways, centre: () => P(0, 0) };
}

/** A grid arena: rectangular cells, the outer ring the map border, the inner lines ways by `lineClass`. */
export interface GridArena {
  readonly plat: Plat;
  readonly k: Kernel;
  readonly ways: Way[];
  /** The cell (i, j)'s centre. */
  readonly centre: (i: number, j: number) => LatticePoint;
}

/**
 * The grid of n × m square cells of side `cellM` (see rectArena): `lineClass(dir, index, segment)` classes each line's
 * segment between two crossing lines — dir 'x' for the vertical line at x = i · s, 'y' for the horizontal one.
 */
export function gridArena(n: number, m: number, cellM: number, lineClass: (dir: 'x' | 'y', index: number, segment: number) => Way['class'], owned: readonly { i: number; j: number; owner: Id }[] = []): GridArena {
  return rectArena(
    Array.from({ length: n + 1 }, (_, i) => i * cellM),
    Array.from({ length: m + 1 }, (_, j) => j * cellM),
    lineClass,
    owned,
  );
}

/**
 * A rectangular grid with lines at `xsM` and `ysM` (metres, ascending, the outer two the border): every inner line laid
 * segment by segment between its crossing lines, each segment one way of `lineClass(dir, index, segment)`, inside the
 * border ring and the arena's outer ring; the cells listed in `owned` given to their owner (a reservation's barrier face).
 */
export function rectArena(xsM: readonly number[], ysM: readonly number[], lineClass: (dir: 'x' | 'y', index: number, segment: number) => Way['class'], owned: readonly { i: number; j: number; owner: Id }[] = []): GridArena {
  const xs = xsM.map((v) => v * 100);
  const ys = ysM.map((v) => v * 100);
  const w = xs[xs.length - 1];
  const h = ys[ys.length - 1];
  const pad = Math.max(w, h);
  const side = Math.max(w, h) * 3;
  const frame: Frame = { widthCm: side as Cm, heightCm: side as Cm, aspect: 1, marginShare: 0.3 };
  const plat = createPlat(GROUND, frame);
  attachIndex(plat, { gridCellCm: 5000 });
  const k = createKernel(new Map([[GROUND, plat]]), { spineWidths: () => null });
  lay(k, 0, STAGES.S1, [P(-pad, -pad), P(w + pad, -pad), P(w + pad, h + pad), P(-pad, h + pad)], [{ role: 'margin', entity: 'terrain:t' }], { closed: true });
  lay(k, 1, STAGES.S3, [P(0, 0), P(w, 0), P(w, h), P(0, h)], [{ role: 'border', entity: 'terrain:t' }], { closed: true });
  const ways: Way[] = [];
  for (let i = 1; i < xs.length - 1; i += 1) {
    for (let sg = 0; sg + 1 < ys.length; sg += 1) {
      const id = `way:x${String(i)}.${String(sg)}`;
      lay(k, 1, STAGES.S4, [P(xs[i], ys[sg]), P(xs[i], ys[sg + 1])], [{ role: 'way', entity: id }]);
      ways.push(wayRecord(id, lineClass('x', i, sg)));
    }
  }
  for (let j = 1; j < ys.length - 1; j += 1) {
    for (let sg = 0; sg + 1 < xs.length; sg += 1) {
      const id = `way:y${String(j)}.${String(sg)}`;
      lay(k, 1, STAGES.S4, [P(xs[sg], ys[j]), P(xs[sg + 1], ys[j])], [{ role: 'way', entity: id }]);
      ways.push(wayRecord(id, lineClass('y', j, sg)));
    }
  }
  const centre = (i: number, j: number): LatticePoint => P((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2);
  for (const o of owned) {
    const r = k.tx(spec(1, STAGES.S3), (ov) => {
      const loc = k.geom.pointLocate(GROUND, 1, centre(o.i, o.j));
      if (loc.on !== 'face') return err('E_INVARIANT', 'support: no cell face');
      return k.geom.setOwner(ov, [loc.face], o.owner);
    });
    if (!r.ok) throw new Error(`support: a cell's owner was refused: ${r.code}`);
  }
  return { plat, k, ways, centre };
}

/** A grid arena's L1 face graph: the edge test at `primary`, no perimeter, no water. */
export function graphOf(a: GridArena): FaceGraph {
  return faceGraph(a.plat, { ways: new Map(a.ways.map((w) => [w.id, w.class])), minBarrierClass: 'primary', perimeter: 'none', water: new Set() });
}

/** The graph index of the grid's cell (i, j); throws when no face holds its centre. */
export function cell(a: GridArena, g: FaceGraph, i: number, j: number): number {
  const loc = a.k.geom.pointLocate(GROUND, 1, a.centre(i, j));
  if (loc.on !== 'face') throw new Error('no cell');
  const idx = g.faces.findIndex((f) => f.face === loc.face);
  if (idx < 0) throw new Error('no cell index');
  return idx;
}

/** A grid's land: no perimeter is laid, so every face inside the border (side 'outside' of the absent perimeter) unowned and dry. */
export function claimableOf(g: FaceGraph): boolean[] {
  return g.faces.map((f) => f.side !== 'margin' && f.owner === null && !f.water);
}

// ---- a made ribbon town (round S8): a square wall, land outside it along its gate roads ----------------------------------

/** Land outside the made town's wall, against one of its sides (metres; the wall's square is [0, 1000]²): from `at` along the side, `along` long, `out` deep. */
export interface MadeStrip {
  readonly side: 'S' | 'E' | 'N' | 'W';
  readonly at: number;
  readonly along: number;
  readonly out: number;
}

/** One line laid in the made town, in metres. */
export interface MadeLine {
  readonly pts: readonly (readonly [number, number])[];
  readonly class: Way['class'];
}

/** What the made ribbon town is made of. */
export interface MadeOptions {
  readonly strips: readonly MadeStrip[];
  /** The ways outside the wall. */
  readonly lines?: readonly MadeLine[];
  /** Rings beside the boundary (S6's `loose`), counter-clockwise, in metres. */
  readonly loose?: readonly (readonly (readonly [number, number])[])[];
  /** An outer wall strip this deep (m) round the square, owned by `wall_strip:0-outer`, its outer line a `setback`. */
  readonly outerStripM?: number;
  /** A second, inner wall: the square [250, 750]². */
  readonly innerWall?: boolean;
  /** The last stage is no ribbon, though the boundary is the same (S6's `ribbon` absent). */
  readonly plain?: boolean;
}

export interface MadeTown {
  readonly plat: Plat;
  readonly k: Kernel;
  readonly ways: Way[];
  readonly boundary: LatticePoint[];
  readonly loose: LatticePoint[][];
  readonly walls: WallLine[];
  readonly input: S6Input;
}

/** A point of a wall side's own frame (u along the side from its lower or left end, v out of the wall), in metres. */
function onSide(side: MadeStrip['side'], u: number, v: number): readonly [number, number] {
  if (side === 'S') return [u, -v];
  if (side === 'N') return [u, 1000 + v];
  return side === 'E' ? [1000 + v, u] : [-v, u];
}

/**
 * The made ribbon town: a wall round a square of 100 ha cut by `secondary` streets into cells of 1 ha, in a border of 5 km,
 * its last boundary the square with the strips against it — an edge the town's own chains carry wherever no strip stands.
 * The strips' inner ends lie on the wall (with `outerStripM`, on the strip's setback line, across which they are joined to it).
 */
export function madeTown(o: MadeOptions): MadeTown {
  const M = (pts: readonly (readonly [number, number])[]): LatticePoint[] => pts.map(([x, y]) => P(x * 100, y * 100));
  const { plat, k } = ringArena(5000, []);
  const square = (a: number, b: number): LatticePoint[] => M([[a, a], [b, a], [b, b], [a, b]]);
  const walls: WallLine[] = [...(o.innerWall === true ? [{ enceinte: 'enceinte:0', line: square(250, 750) }] : []), { enceinte: 'enceinte:1', line: square(0, 1000) }];
  for (const w of walls) layChain(k, w.line as LatticePoint[], [{ role: 'wall', entity: w.enceinte }], { closed: true });
  const s = o.outerStripM ?? 0;
  if (s > 0) {
    layChain(k, square(-s, 1000 + s), [{ role: 'setback', entity: 'enceinte:1' }], { closed: true });
    const r = k.tx(spec(1, STAGES.S3), (ov) => {
      const loc = k.geom.pointLocate(GROUND, 1, P(50_000, (-s * 100) / 2));
      return loc.on === 'face' ? k.geom.setOwner(ov, [loc.face], 'wall_strip:0-outer') : err('E_INVARIANT', 'support: no strip face');
    });
    if (!r.ok) throw new Error(`support: the strip's owner was refused: ${r.code} ${r.detail}`);
  }
  const ways: Way[] = [];
  const way = (pts: readonly (readonly [number, number])[], cls: Way['class']): void => {
    const id = `way:${String(ways.length)}`;
    layChain(k, M(pts), [{ role: 'way', entity: id }]);
    ways.push(wayRecord(id, cls));
  };
  for (let i = 1; i < 10; i += 1) {
    way([[i * 100, 0], [i * 100, 1000]], 'secondary');
    way([[0, i * 100], [1000, i * 100]], 'secondary');
  }
  for (const l of o.lines ?? []) way(l.pts, l.class);
  // the boundary, counter-clockwise from the lower left corner: each side's strips in the side's walking order
  const ring: (readonly [number, number])[] = [];
  for (const side of ['S', 'E', 'N', 'W'] as const) {
    const back = side === 'N' || side === 'W';
    ring.push(onSide(side, back ? 1000 + s : -s, s));
    const own = o.strips.filter((x) => x.side === side).sort((a, b) => (back ? b.at - a.at : a.at - b.at));
    for (const x of own) {
      const [u0, u1] = back ? [x.at + x.along, x.at] : [x.at, x.at + x.along];
      ring.push(onSide(side, u0, s), onSide(side, u0, s + x.out), onSide(side, u1, s + x.out), onSide(side, u1, s));
    }
  }
  const boundary = M(ring);
  const loose = (o.loose ?? []).map(M);
  const input: S6Input = {
    kernel: k,
    key: GROUND,
    seedKey: seedKey(5),
    rung: 'CITY',
    boundary,
    ...(o.plain === true ? {} : { ribbon: true }),
    ...(loose.length === 0 ? {} : { loose }),
    frame: M([[-2500, -2500], [2500, -2500], [2500, 2500], [-2500, 2500]]),
    stageBoundaries: [...walls.map((w) => w.line as LatticePoint[]), boundary],
    ways,
    features: [],
    walls,
  };
  return { plat, k, ways, boundary, loose, walls, input };
}

// ---- readers of the committed arena (its own tables, never the code under test) ----------------------------------------

/** One live edge pair at L1 or coarser: its ends, its rows, and the L1 faces on its two sides (−1: none). */
export interface EdgeL1 {
  readonly h: number;
  readonly a: LatticePoint;
  readonly b: LatticePoint;
  readonly rows: readonly { role: string; entity: string }[];
  readonly left: number;
  readonly right: number;
}

/** Every live edge of level ≤ 1 with its rows and its two L1 faces (read through faceWalk, the arena's level view). */
export function edgesL1(p: Plat): EdgeL1[] {
  const faceOf = new Map<number, number>();
  for (let f = 0; f < p.slots.face[1].top; f += 1) {
    if (!isFaceLive(p, 1, f)) continue;
    for (const ring of faceWalk(p, 1, f)) for (const h of ring) faceOf.set(h, f);
  }
  const out: EdgeL1[] = [];
  for (let h = 0; h < 2 * p.slots.pair.top; h += 2) {
    if (!isHalfEdgeLive(p, h) || p.halfEdges.level[h >> 1] > 1) continue;
    const o = p.halfEdges.origin;
    out.push({
      h,
      a: P(p.vertices.x[o[h]], p.vertices.y[o[h]]),
      b: P(p.vertices.x[o[h ^ 1]], p.vertices.y[o[h ^ 1]]),
      rows: rowsOn(p, 'edge', h).map((r) => rowKey(p, r)),
      left: faceOf.get(h) ?? -1,
      right: faceOf.get(h ^ 1) ?? -1,
    });
  }
  return out;
}

/** The owner id of an L1 face slot (or null; −1 → null). */
export function ownerOfL1(p: Plat, f: number): Id | null {
  if (f < 0) return null;
  const h = p.faces[1].owner[f];
  return h >= 0 ? idOf(p, h) : null;
}

/** The live L1 faces' count. */
export function liveL1(p: Plat): number {
  let n = 0;
  for (let f = 0; f < p.slots.face[1].top; f += 1) if (isFaceLive(p, 1, f)) n += 1;
  return n;
}

/** The owner at L1 of the face holding point q, or undefined when q lies on an edge or a vertex. */
export function ownerAt(t: { k: Kernel; plat: Plat }, q: LatticePoint): Id | null | undefined {
  const loc = t.k.geom.pointLocate(GROUND, 1, q);
  if (loc.on !== 'face') return undefined;
  if (loc.level !== 1) return null;
  return ownerOfL1(t.plat, loc.face);
}

/** The area of the convex hull of points (monotone chain), cm². */
export function hullArea(points: readonly { x: number; y: number }[]): number {
  const s = points.slice().sort((a, b) => a.x - b.x || a.y - b.y);
  const cr = (o: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }): number => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: { x: number; y: number }[] = [];
  for (const q of s) {
    while (lower.length >= 2 && cr(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: { x: number; y: number }[] = [];
  for (let i = s.length - 1; i >= 0; i -= 1) {
    const q = s[i];
    while (upper.length >= 2 && cr(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
  return Math.abs(area2Of(hull)) / 2;
}

/** A TableView whose table `id` has one cell's value replaced (the stages read their cells; nothing is inlined). */
export function tableWith(id: string, row: string, cell: string, value: unknown, base: TableView = tableView()): TableView {
  const t = base.table(id);
  const rows: Record<string, Record<string, unknown>> = {};
  for (const [rk, cells] of t.rows) {
    const r: Record<string, unknown> = {};
    for (const [ck, c] of cells) r[ck] = { ...c, ...(rk === row && ck === cell ? { value } : {}) };
    rows[rk] = r;
  }
  const changed = parseTable(id, { table: id, version: t.version, section: t.section, rows });
  return {
    hash: base.hash,
    version: (x) => base.version(x),
    get: (x, key) => (x === id ? changed.rows.get(key) : base.get(x, key)),
    rows: (x) => (x === id ? changed.rows : base.rows(x)),
    slice: (x, kind, key) => base.slice(x, kind, key),
    table: (x) => (x === id ? changed : base.table(x)),
  };
}

/**
 * A TableView carrying S6's own table `s6` registered as `variant` (`tableView(TABLE_IDS, [variant])`, C-0416): the
 * view carries the table and its hash covers it, as a calibration's or a test's `s6` reaches S6 through the run's
 * tables (Q99, RL8; M0-e-04 round S4). With no variant, the registry's view (`tableView()`), which lists no `s6`.
 */
export function withS6(variant?: Table): TableView {
  return variant === undefined ? tableView() : tableView(TABLE_IDS, [variant]);
}

/** S6's table `s6` with the cells `edits` ([row, cell, value]) replaced, checked by `parseTable` like the shipped one. */
export function s6With(edits: readonly (readonly [string, string, unknown])[]): Table {
  const t = s6Table();
  const rows: Record<string, Record<string, unknown>> = {};
  for (const [rk, cells] of t.rows) {
    const r: Record<string, unknown> = {};
    for (const [ck, c] of cells) {
      const e = edits.find(([row, cell]) => row === rk && cell === ck);
      r[ck] = { ...c, ...(e === undefined ? {} : { value: e[2] }) };
    }
    rows[rk] = r;
  }
  return parseTable('s6', { table: 's6', version: t.version, section: t.section, rows });
}

/** Twice the signed area of a ring (counter-clockwise positive). */
export function area2Of(ring: readonly { x: number; y: number }[]): number {
  let s = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    s += a.x * b.y - b.x * a.y;
  }
  return s;
}

/** Is q inside the ring (even-odd, q off the ring)? */
export function insidePoly(ring: readonly { x: number; y: number }[], q: { x: number; y: number }): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const a = ring[i];
    const b = ring[j];
    if (a.y > q.y !== b.y > q.y && q.x < ((b.x - a.x) * (q.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** The distance of q to a closed ring's edges. */
export function ringDist(ring: readonly { x: number; y: number }[], q: { x: number; y: number }): number {
  let best = Infinity;
  for (let i = 0; i < ring.length; i += 1) best = Math.min(best, segPointDist(q, ring[i], ring[(i + 1) % ring.length]));
  return best;
}

/**
 * How a ring fails to be the outline of a town with land outside its last wall (M0-c-04 S20, Q364): a vertex of the last edge or of the
 * wall that stands outside it, or one of its own on neither line. A centimetre or two is the overlay's rounding.
 */
export function outlineFaults(perimeter: readonly { x: number; y: number }[], edge: readonly { x: number; y: number }[], wall: readonly { x: number; y: number }[]): string[] {
  const out: string[] = [];
  for (const [what, line] of [['edge', edge], ['wall', wall]] as const) for (const q of line) if (!insidePoly(perimeter, q) && ringDist(perimeter, q) > 2) out.push(`the ${what} at ${String(q.x)}, ${String(q.y)} stands outside`);
  for (const q of perimeter) if (ringDist(edge, q) > 2 && ringDist(wall, q) > 2) out.push(`${String(q.x)}, ${String(q.y)} is on neither line`);
  return out;
}

// ---- reading S6's merges (Q217) ----------------------------------------------------------------------------------------

/**
 * Per coarse face, the seed order of the grower whose turns (or the F-WORK rung's run) took it, before any merge: each
 * district's faces less those of the districts merged into it; −1 for a face none held.
 */
export function growersOwn(out: S6Output): Int32Array {
  const own = new Int32Array(out.grow.owner.length).fill(-1);
  const at = new Map(out.grow.grown.map((d) => [d.seed.order, d]));
  for (const d of out.grow.grown) {
    const merged = new Set<number>();
    for (const m of out.grow.merges) if (m.into === d.seed.order) for (const i of at.get(m.from)?.faces ?? []) merged.add(i);
    for (const i of d.faces) if (!merged.has(i)) own[i] = d.seed.order;
  }
  return own;
}

/** One committed edge whose two sides one district holds: its rows, and the merge that brought the two sides together. */
export interface InnerEdge {
  readonly rows: EdgeL1['rows'];
  /** The merge record, or null where one grower took both sides itself. */
  readonly merge: MergeRecord | null;
}

/** Every edge inside a district of `out` (the committed arena's owners), each with the merge that made it inner. */
export function innerEdges(p: Plat, g: FaceGraph, out: S6Output): InnerEdge[] {
  const ids = new Set(out.districts.map((d) => d.id));
  const index = new Map(g.faces.map((f, i) => [f.face as number, i]));
  const own = growersOwn(out);
  /** The merge after which growers a and b stand in one district (the merges replayed in their order). */
  const joining = (a: number, b: number): MergeRecord | null => {
    const root = new Map(out.grow.grown.map((d) => [d.seed.order, d.seed.order]));
    for (const m of out.grow.merges) {
      for (const [k, v] of root) if (v === m.from) root.set(k, m.into);
      if (root.get(a) === root.get(b)) return m;
    }
    throw new Error(`support: growers ${String(a)} and ${String(b)} hold one district and no merge joined them`);
  };
  const memo = new Map<string, MergeRecord | null>();
  const res: InnerEdge[] = [];
  for (const e of edgesL1(p)) {
    const l = ownerOfL1(p, e.left);
    if (l === null || l !== ownerOfL1(p, e.right) || !ids.has(l)) continue;
    const a = own[index.get(e.left) as number];
    const b = own[index.get(e.right) as number];
    const key = `${String(a)},${String(b)}`;
    let m = a === b ? null : memo.get(key);
    if (m === undefined) {
      m = joining(a, b);
      memo.set(key, m);
    }
    res.push({ rows: e.rows, merge: m });
  }
  return res;
}

/** The L1 faces S6 took as land: every district's, and those of the scraps it gave to the wall strips. */
export function landTaken(g: FaceGraph, out: S6Output): Set<number> {
  const land = new Set<number>();
  out.grow.owner.forEach((o, i) => {
    if (o >= 0) land.add(g.faces[i].face);
  });
  const given = new Set(out.grow.scraps.map((s) => s.from));
  for (const d of out.grow.grown) if (given.has(d.seed.order)) for (const i of d.faces) land.add(g.faces[i].face);
  return land;
}

/**
 * The faces a ward may be seated at (Q217), read from the committed arena, never through the seeder: from the land
 * faces touching `at`, through faces whose compartment is below `floorCm2`, across no water and no wall line, on the side
 * `onSide` holds; those met whose compartment reaches the floor and whose boundary comes within `reachCm` of `at`. The
 * faces are L1 slots; `land` every face S6 took, `classOf` the ways' classes.
 */
export function wardSeatsOf(p: Plat, land: ReadonlySet<number>, classOf: ReadonlyMap<Id, string>, at: { x: number; y: number }, onSide: (f: number) => boolean, floorCm2: number, reachCm: number): Set<number> {
  const stops = new Set(['wall', 'wall_gate', 'setback', 'shore', 'bank', 'reserved', 'border', 'margin']);
  const walk = new Set(['wall', 'wall_gate', 'shore', 'bank']);
  const pass = new Map<string, { a: number; b: number; closed: boolean; walked: boolean }>();
  const dist = new Map<number, number>();
  for (const e of edgesL1(p)) {
    const d = segPointDist(at, e.a, e.b);
    for (const f of [e.left, e.right]) dist.set(f, Math.min(dist.get(f) ?? Infinity, d));
    if (!land.has(e.left) || !land.has(e.right) || e.left === e.right) continue;
    const [a, b] = e.left < e.right ? [e.left, e.right] : [e.right, e.left];
    const k = `${String(a)},${String(b)}`;
    const c = pass.get(k) ?? { a, b, closed: false, walked: true };
    if (e.rows.some((r) => stops.has(r.role) || (r.role === 'way' && ['through', 'primary'].includes(classOf.get(r.entity) as string)))) c.closed = true;
    if (e.rows.some((r) => walk.has(r.role))) c.walked = false;
    pass.set(k, c);
  }
  const spread = (from: readonly number[], through: (f: number) => boolean, open: (c: { closed: boolean; walked: boolean }) => boolean): Set<number> => {
    const seen = new Set(from);
    for (let grew = true; grew; ) {
      grew = false;
      for (const c of pass.values()) {
        if (!open(c)) continue;
        for (const [x, y] of [[c.a, c.b], [c.b, c.a]]) {
          if (!seen.has(x) || seen.has(y) || !through(x)) continue;
          seen.add(y);
          grew = true;
        }
      }
    }
    return seen;
  };
  const areaOf = (f: number): number => faceRings(p, 1, f).reduce((s, r) => s + area2Of(r) / 2, 0);
  const compartment = new Map<number, number>();
  const reaches = (f: number): boolean => {
    let a = compartment.get(f);
    if (a === undefined) {
      const c = spread([f], () => true, (x) => !x.closed);
      a = [...c].reduce((s, x) => s + areaOf(x), 0);
      for (const x of c) compartment.set(x, a);
    }
    return a >= floorCm2;
  };
  const sided = new Set([...land].filter(onSide));
  const start = [...sided].filter((f) => dist.get(f) === 0);
  const seen = spread(start, (f) => sided.has(f) && !reaches(f), (x) => x.walked);
  return new Set([...seen].filter((f) => sided.has(f) && reaches(f) && (dist.get(f) as number) <= reachCm));
}
