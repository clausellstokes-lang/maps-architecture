// The rung fixtures (M0-x-05; §13.1 *Ladder coverage*; C-0085, C-0269): one per rung of `STAGE_LADDERS` M0 builds, each
// forcing its rung on the real stage — through the base chain (`runChain`: M0-x-04's registrations, the runner, a
// stage's own Stage object with the forcing option where the rung is entered by one) or through the stage's own entry
// (S8's Stage object on a hand-built district; S3's and S5a's registered EnceinteStrategy on a hand boundary; the kernel
// façade for the kernel's typed E_WORK_LIMIT) — and the plain controls: the same entries with nothing forced. Each
// returns what its run left, read by the stage's reader (readers.ts) under the registry's leaf keys, a chain run's
// `bugs` entries under `BUGS_LEAF` (hardening round S1, notes row 2). Round S1 also: F-BUDGET-STAGE's accepted
// shortfall forced after the top-up (notes row 3), a second plain S8 control on a convex non-rectangular face (notes
// row 8), and F-CUT's face above (d)'s area bound (`aboveBound`, M0-b-03 N-3).
import fc from 'fast-check';
import { createKernel, createPlat, err, STAGES, attachIndex, type Cm, type Frame, type Kernel, type KernelTx, type PolygonCm } from '@plat/kernel';
import { baseEnceinte, capacityCheck, commitOuterRing, flatFixture, s3Slice, s8Stage, siteContext, type CostField, type GatePick, type GateSite, type S8Input, type S8Output, type SliceOptions } from '@plat/layout';
import { arb, seedFamily } from '../fuzz/index.js';
import { runChain, type ChainSpec } from './chain.js';
import { readRun, readS8, readTrace, sumLeaves, bump, type Tally } from './readers.js';
import { districtOf, eastward, GROUND, heightStrategy, lowFloor, P, smallFlat, smallRiver, valley, valleyWithRidge, valleyWithSink, waysCase, type S8Case } from './support.js';
import type { Leaves } from './types.js';

/** A fixture: its id, what it forces, and its run. */
export interface LadderFixture {
  readonly id: string;
  /** How the fixture forces its rung (the report's description). */
  readonly forces: string;
  readonly run: () => Leaves;
}

// ---- S8 (F-CUT; F-WORK's cut counters) ---------------------------------------------------------------------------------

/** S8's own Stage object over a hand-built case's input (§14 Stage; callback form). */
function runS8Stage(c: S8Case, patch: Partial<S8Input> = {}): Leaves {
  const st = s8Stage();
  const r = st.run(st.inputsOf({ ...c.input, ...patch }, { kind: 'all' }), { report: undefined } as never);
  if (!r.ok) throw new Error(`ladders: S8 refused the fixture: ${r.code} ${r.detail}`);
  const t: Tally = {};
  readS8(t, r.value as S8Output);
  return sumLeaves(t);
}

/** The proof refuses the first plan's first lane once, by one of its edges (`FabricFaults.prove`). */
function firstLaneRefused(): Partial<S8Input> {
  let asked = 0;
  return {
    faults: {
      prove: (record, real) => {
        asked += 1;
        const e = Array.from(record.rows).indexOf(0);
        const at = (v: number): string => `(${String(record.x[v])}, ${String(record.y[v])})`;
        return asked === 1 ? err('E_INVARIANT', `subdivision clearance: planted (M0-x-05) at the edge ${at(record.origin[2 * e])}–${at(record.origin[2 * e + 1])}`) : real(record);
      },
    },
  };
}

/** A face of M0-k-01's M0 (b) synthetic set at block scale, drawn at `seedFamily('x05/<kind>', i)` (M0-b-04's draw). */
export function familyFace(kind: 'curved' | 'round-joined' | 'triangular' | 'C-shaped' | 'holed', i: number): { polygon: PolygonCm; seed: number } {
  const s = seedFamily(`x05/${kind}`, i);
  const [face] = fc.sample(arb.faceSet(kind, { scale: 'block' }), { seed: s | 0, numRuns: 1 });
  return { polygon: face.polygon, seed: s >>> 0 };
}

/** An L of 300 m arms, 120 m wide: its reflex vertex 127 m from the hull's lid, deeper than any band's plot depth. */
export const L_SHAPE = [P(0, 0), P(30_000, 0), P(30_000, 12_000), P(12_000, 12_000), P(12_000, 30_000), P(0, 30_000)];

/** The plain district: a 200 m × 150 m rectangle (no reflex vertex, no antenna; its ladder takes rung (a) at attempt 0). */
export const RECT = [P(0, 0), P(20_000, 0), P(20_000, 15_000), P(0, 15_000)];

/**
 * The second plain district (notes row 8): a regular hexagon of 110 m radius — convex, no right angle, no side parallel
 * to a frame axis but two —, whose every face takes rung (a) at attempt 0 (measured 2026-12-25 at the depths of M0-s-02 S2: 12 cuts and one spine, 13 blocks).
 */
export const HEXAGON = [P(11_000, 0), P(5500, 9526), P(-5500, 9526), P(-11_000, 0), P(-5500, -9526), P(5500, -9526)];

/**
 * Rung (d)'s court, made by hand (M0-b-03, hardening round S14): an L of 90 m arms, 20 m wide. The class floor of its
 * band is wider than an arm, so wherever a cut stands it leaves a child under the floor: the frames, the mean normal, the midpoint's
 * foot and the twenty places of rung (c)'s sweep are refused, and its area is within (d)'s bound. The curved face #5 of the family
 * stood here before the sweep, which cuts it. A court at seeds 1 to 20 (measured 2026-12-26 at the depths of M0-s-02 S2).
 */
export const COURT_L = [P(0, 0), P(9000, 0), P(9000, 2000), P(2000, 2000), P(2000, 9000), P(0, 9000)];

/**
 * Rung (c)'s sliding foot, made by hand (C-0269): a yard 174 m × 95 m (its outer ring, then its holes) holding two
 * reserved pads, 132 m × 29 m each, with a passage 14 m wide between them. No generated town is read. The shape is the yard of
 * C-0269 made 1.4 times as large, for M0-s-02 S2's plot depths raise (d)'s area bound (M0-b-03, hardening round S13).
 *   * The pads' long sides are the face's longest runs, so (a)'s cut in every frame and (b)'s go from pad to pad: both
 *     ends on holes, refused.
 *   * The outer ring's longest run is the west side (each long side bends 11° at its middle and reads as two runs), so
 *     (c) cuts eastward down the passage. The east side leans 13° from 84 cm below that cut upward: the foot slides
 *     until the cut lands below the bend, square.
 *   * The yard's outer ring is 1.16 × (d)'s area bound, so the slide goes on past a refused foot.
 * How it was found: a search over random outlines without holes gave only faces whose (a) is refused by the luck of its
 * draws (47 seeds of 100 at best), so the pads were drawn to refuse it by shape. Measured 2026-12-25 on S8's Stage
 * object at seeds 1 to 400: at 376, the first 40 among them, (a) refused at attempts 0, 1 and 2, (b) refused, (c) refused at the
 * midpoint and at slides 1 and 2, cut at slide 3; at the other 24 a turned frame slits the yard. At seed 1 both children are blocks;
 * without the pads (a) cuts the yard at attempt 0, and with the east side straight (c) cuts it at the midpoint.
 */
export const PADDED_YARD = [
  [P(0, 0), P(8680, -840), P(17_360, 0), P(17_360, 4676), P(16_240, 9520), P(8680, 10_360), P(0, 9520)],
  [P(2100, 1120), P(15_260, 1120), P(15_260, 4060), P(2100, 4060)],
  [P(2100, 5460), P(15_260, 5460), P(15_260, 8400), P(2100, 8400)],
];

/**
 * F-CUT's concave face #i at seed 1 — M0-b-04's 10⁵-face family (`seedFamily('bentcut/concave/1', i)`, the draw M0-b-03's
 * `squared.test.ts` replays) — as a one-face district.
 */
export function fcutConcave(i: number): { polygon: PolygonCm; seed: number; case: S8Case } {
  const s = seedFamily('bentcut/concave/1', i);
  const [face] = fc.sample(arb.faceSet('concave', { scale: 'block' }), { seed: s | 0, numRuns: 1 });
  return { polygon: face.polygon, seed: s >>> 0, case: districtOf(face.polygon, s >>> 0) };
}

/**
 * M0-b-03 N-3's face (§4.6 step 8 (d): substitution "only for faces ≤ 2 × the band's upper block area; a larger face
 * reaching (d) is cut by (c) again"): F-CUT's concave #1920 at seed 1, 3.92 × e_hi² — above the bound —, whose every
 * rung before (c) and every straight foot of (c)'s slide are refused (measured 2026-12-25 at the depths of M0-s-02 S2, where #106,
 * the face before it, lies under the bound): it must be cut by (c), never a court.
 */
export const ABOVE_BOUND_FACE = 1920;

/** Two districts in a 400 m × 300 m ring road split by an arterial (M0-b-03's F-WORK fixture). */
export function twoDistricts(seed: number): S8Case {
  const W = 40_000;
  const H = 30_000;
  return waysCase(
    60_000,
    [
      { id: 'way:ring', cls: 'secondary', widthCm: 600, points: [P(0, 0), P(W, 0), P(W, H), P(0, H)], closed: true },
      { id: 'way:art', cls: 'primary', widthCm: 1000, points: [P(W / 2, 0), P(W / 2, H)] },
    ],
    [[P(W / 4, H / 2)], [P((3 * W) / 4, H / 2)]],
    seed,
  );
}

// ---- the trace (F-WALL's trace rungs) ------------------------------------------------------------------------------------

type Corner = readonly [number, number];
const SQUARE: Corner[] = [[-30_000, -30_000], [30_000, -30_000], [30_000, 30_000], [-30_000, 30_000]];
/** The square with a 60 m notch down from its north side. */
const NOTCHED: Corner[] = [...SQUARE.slice(0, 3), [3000, 30_000], [3000, 20_000], [-3000, 20_000], [-3000, 30_000], SQUARE[3]];
/** High ground down the notch's centre line (a ridge): the pull brings the notch's two walls together. */
const RIDGE: CostField = (q) => (Math.abs(q.x) < 6000 && q.y > 15_000 ? Math.abs(q.x) / 100 : 0);

function densify(corners: readonly Corner[], step = 1000) {
  const out = [];
  for (let i = 0; i < corners.length; i += 1) {
    const a = corners[i];
    const b = corners[(i + 1) % corners.length];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let s = 0; s < n; s += 1) out.push(P(Math.round(a[0] + ((b[0] - a[0]) * s) / n), Math.round(a[1] + ((b[1] - a[1]) * s) / n)));
  }
  return out;
}

/** The points of an open line through `corners`, one every `step` or nearer, its last corner left out. */
function along(step: number, ...corners: readonly Corner[]) {
  return corners.slice(1).flatMap((b, i) => densify([corners[i], b], step).slice(0, Math.max(1, Math.round(Math.hypot(b[0] - corners[i][0], b[1] - corners[i][1]) / step))));
}

/**
 * The square with a 6 m wide slot down from its north side that turns east at its foot, one wall of the slot given every
 * 5 m and the other every 40 m: a lawful boundary, no side nearer another than 6 m, whose own smoothing carries the
 * coarse wall's corner (its neighbours are far) over the fine wall's.
 */
const BENT_SLOT = [
  ...along(1000, [-300, 30_000], [-30_000, 30_000], [-30_000, -30_000], [30_000, -30_000], [30_000, 30_000], [300, 30_000]),
  ...along(500, [300, 30_000], [300, 20_300], [11_700, 20_300], [11_700, 19_700]),
  ...along(4000, [11_700, 19_700], [-300, 19_700], [-300, 30_000]),
];

/**
 * The registered EnceinteStrategy (`baseEnceinte`, M0-c-02) tracing a 600 m square boundary — with a notch or a bent slot when given —
 * on the small flat site (M0-c-02's F-WALL fixtures): the trace's rungs read from its report.
 */
function traceRun(boundary: ReturnType<typeof densify>, gates: Corner[], cost?: CostField): Leaves {
  const site = flatFixture(2, { frameAreaHa: 400, walledHa: 30 });
  const plat = createPlat(GROUND, site.frame);
  attachIndex(plat, { gridCellCm: 5000 });
  const k = createKernel(new Map([[GROUND, plat]]), { spineWidths: () => null });
  const outer = commitOuterRing(site, k);
  if (!outer.ok) throw new Error(`ladders: the outer ring was refused: ${outer.code}`);
  const sites: GateSite[] = gates.map(([x, y], i) => ({ ordinal: i, at: P(x, y), bearingCdeg: 0 as GateSite['bearingCdeg'], kind: 'main', forced: false }));
  const r = baseEnceinte.trace(boundary, sites, [], site.terrain, { bodies: [], bridges: [] }, { waterfront: 'open', placement: 'aroundAll' }, siteContext(site), k, cost === undefined ? {} : { costField: cost });
  if (!r.ok) throw new Error(`ladders: the trace was refused: ${r.code} ${r.detail}`);
  const t: Tally = {};
  readTrace(t, r.value.traced.report.rungs);
  return sumLeaves(t);
}

const SIDES: Corner[] = [[-30_000, 0], [30_000, 0], [0, -30_000]];

// ---- the chain fixtures ----------------------------------------------------------------------------------------------------

function chain(spec: ChainSpec): Leaves {
  return readRun(runChain(spec));
}

/** F-WALL's planted gate picks (M0-c-01's fixture form): two picks at one node, the later ranking `ranked` after it. */
export function plantedPicks(ranked: (a: number, c: number) => number[]): (site: Parameters<NonNullable<NonNullable<ChainSpec['override']>['S3']>['slice']>[0]) => SliceOptions {
  return (site) => {
    const plain = s3Slice(site);
    const a = plain.picks[0].node;
    const pts = plain.lattice.points;
    // The candidate farthest from `a` on the plain pick contour (seen from the nucleus): a re-draw that stands.
    let c = a;
    let best = -1;
    for (let i = 0; i < pts.length; i += 1) {
      const d = Math.hypot(pts[i].x - pts[a].x, pts[i].y - pts[a].y);
      if (plain.picks.some((p) => p.ranked.includes(i)) && d > best) {
        best = d;
        c = i;
      }
    }
    const pick = (ordinal: number, list: number[]): GatePick => ({ ordinal, node: a, at: pts[a] as GatePick['at'], ranked: list, forced: false });
    return { requestedN: 2, picks: [pick(0, [a]), pick(1, ranked(a, c))] };
  };
}

/** The S5c insert of the base (the kernel's optional insertChain), refusing `refuse(proposal, attempt)`'s steps with `code`. */
export function plantedInsert(kernel: Kernel, code: 'E_BELOW_MIN_EDGE' | 'E_SELF_INTERSECT', refuse: (proposal: number, attempt: number) => boolean) {
  return {
    insert: (o: Parameters<Kernel['geom']['insertChain']>[0], points: Parameters<Kernel['geom']['insertChain']>[1], wayId: string, knots: readonly { index: number; role: string; ordinal: number; entity: string }[], at: { proposal: number; attempt: number }) =>
      refuse(at.proposal, at.attempt) ? err(code, 'planted (M0-x-05)') : kernel.geom.insertChain(o, points, [{ role: 'way', entity: wayId }], 'optional', { pinned: points.map((_, i) => i), knots: [...knots] }),
  };
}

/** The kernel's own counter (§3.3, F-WORK): an insertion under a work limit of 1 returns the typed E_WORK_LIMIT. */
function kernelWork(limit: number): Leaves {
  const frame: Frame = { widthCm: 100_000 as Cm, heightCm: 100_000 as Cm, aspect: 1, marginShare: 0.3 };
  const plat = createPlat(GROUND, frame);
  attachIndex(plat, { gridCellCm: 5000 });
  const k = createKernel(new Map([[GROUND, plat]]), {});
  const spec: KernelTx = { key: GROUND, level: 0, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S1 }, stage: STAGES.S1, rederivesFrom: STAGES.S1, workLimit: limit };
  const r = k.tx(spec, (o) => k.geom.insertChain(o, [P(-10_000, -10_000), P(10_000, -10_000), P(10_000, 10_000), P(-10_000, 10_000)], [{ role: 'margin', entity: 'terrain:t' }], 'mandatory', { closed: true }));
  const t: Tally = {};
  if (!r.ok && r.code === 'E_WORK_LIMIT') bump(t, 'kernel F-WORK E_WORK_LIMIT');
  else if (!r.ok) throw new Error(`ladders: the kernel refused the work fixture with ${r.code}`);
  return sumLeaves(t);
}

const SINK = 'x05-sink';
const RIDGE_T = 'x05-ridge';
const EAST = 'x05-east';
const VALLEY = 'x05-valley';
const NORTH = Object.freeze({ inflowBearingCdeg: 0, mouth: 'none' as const });

/** The small flat town the S3 – S6 fixtures and the plain chain run on: 400 ha, 60 ha walled (S5c grows streets). */
const TOWN = smallFlat('flat', 60);

/** The district of the small flat town at seed 5 whose own face takes the antenna split as its first cut (C-0269). */
export const ANTENNA_DISTRICT = 'district:47xb61jjvvnpd';

/** Every rung fixture, by id (the registry's `fixture`). */
export const LADDER_FIXTURES: readonly LadderFixture[] = Object.freeze([
  // F-CUT on S8's Stage object.
  { id: 'cut/reflex', forces: 'an L-shaped one-face district (300 m arms, 120 m wide): its reflex vertex 127 m deep', run: () => runS8Stage(districtOf([L_SHAPE], 1)) },
  { id: 'cut/antenna', forces: `the small flat town at seed 5 through S8, its district ${ANTENNA_DISTRICT}: a face whose ring carries a dead-end way’s antenna`, run: () => chain({ blueprint: smallFlat(), seed: 5, until: 'S8', override: { S8: { districts: [ANTENNA_DISTRICT] } } }) },
  { id: 'cut/turned-frame', forces: 'M0 (b)’s curved face x05/curved #3: its attempt-0 plan refused, the turned frame cuts', run: () => { const f = familyFace('curved', 3); return runS8Stage(districtOf(f.polygon, f.seed)); } },
  { id: 'cut/mean-normal', forces: 'M0 (b)’s round-joined face x05/round-joined #130: the three frames refused, rung (b) cuts', run: () => { const f = familyFace('round-joined', 130); return runS8Stage(districtOf(f.polygon, f.seed)); } },
  { id: 'cut/court', forces: 'a hand-made L-shaped face (90 m arms, 20 m wide) within (d)’s area bound no rung can cut', run: () => runS8Stage(districtOf([COURT_L], 1)) },
  { id: 'cut/slide', forces: 'a hand-made face with two reserved holes, above (d)’s area bound: the three frames and rung (b) refused, rung (c)’s foot slides 3 steps', run: () => runS8Stage(districtOf(PADDED_YARD, 1)) },
  { id: 'cut/commit', forces: 'the plain rectangle, the proof of its first plan refused once at its first cut: that cut barred, the district planned again', run: () => runS8Stage(districtOf([RECT], 1), firstLaneRefused()) },
  { id: 'work/cut', forces: 'two districts under a test-side cut.recursionDepth floor of 2', run: () => runS8Stage(twoDistricts(7), { tables: { workLimits: lowFloor('cut.recursionDepth', 2) } }) },
  // F-ROUTE on S4's Stage object.
  { id: 'route/another-site', forces: 'the small river town (a river from the west) at seed 2 through S4: a gate route’s nearest crossing site cannot meet the class radius', run: () => chain({ blueprint: smallRiver(), seed: 2, until: 'S4' }) },
  { id: 'route/slope', forces: 'the same town, S4 with through’s grade limit at 0.01 %: the re-solve after the site is given up relaxes one class', run: () => chain({ blueprint: smallRiver(), seed: 2, until: 'S4', override: { S4: { gradeLimits: { through: 0.0001 } } } }) },
  { id: 'route/unserved', forces: 'the same town, every class’s grade limit at 0.01 %: no class reaches the frame, the destination unserved', run: () => chain({ blueprint: smallRiver(), seed: 2, until: 'S4', override: { S4: { gradeLimits: { through: 0.0001, primary: 0.0001, secondary: 0.0001, track: 0.0001, path: 0.0001 } } } }) },
  { id: 'work/route-s4', forces: 'the same town, S4’s re-solve under route.nodes’ limit of 1', run: () => chain({ blueprint: smallRiver(), seed: 2, until: 'S4', override: { S4: { routeNodesLimit: 1 } } }) },
  { id: 'work/route-s3', forces: 'the small flat town (60 ha walled), S3’s slice under route.nodes’ limit of 1', run: () => chain({ blueprint: TOWN, seed: 1, until: 'S3', override: { S3: { slice: () => ({ routeNodesLimit: 1 }) } } }) },
  // F-WALL's gate rungs on S3's slice, its trace rungs on the registered EnceinteStrategy.
  { id: 'wall/redraw', forces: 'the small flat town (60 ha walled), S3’s two picks at one node, the later ranking a far candidate next', run: () => chain({ blueprint: TOWN, seed: 1, until: 'S3', override: { S3: { slice: plantedPicks((a, c) => [a, c]) } } }) },
  { id: 'wall/drop', forces: 'the small flat town (60 ha walled), S3’s two picks at one node, the later ranking only that node', run: () => chain({ blueprint: TOWN, seed: 1, until: 'S3', override: { S3: { slice: plantedPicks((a) => [a, a, a, a]) } } }) },
  { id: 'wall/reoffset', forces: 'a 600 m square with a 60 m notch whose walls a ridge pulls together (the trace self-touches)', run: () => traceRun(densify(NOTCHED), SIDES, RIDGE) },
  { id: 'wall/union-simplify', forces: 'a 600 m square with a 6 m slot that turns at its foot, a gate on the slot’s wall: the smoothing carries one wall’s corner over the other’s (the trace self-touches)', run: () => traceRun(BENT_SLOT, [...SIDES, [300, 25_000]]) },
  // F-NUM's re-propose and reject, F-WORK's queue, F-BUDGET-STAGE on S5's Stage objects.
  { id: 'growth/re-propose', forces: 'the small flat town (60 ha walled), S5c’s insertion of proposal 2 at attempt 0 refused E_BELOW_MIN_EDGE (planted)', run: () => chain({ blueprint: TOWN, seed: 1, until: 'S5', override: { S5: { growth: (k, kernel) => (k === 1 ? plantedInsert(kernel, 'E_BELOW_MIN_EDGE', (p, a) => p === 2 && a === 0) : {}) } } }) },
  { id: 'growth/reject', forces: 'the small flat town (60 ha walled), S5c’s insertion of proposal 2 refused E_SELF_INTERSECT at every attempt (planted)', run: () => chain({ blueprint: TOWN, seed: 1, until: 'S5', override: { S5: { growth: (k, kernel) => (k === 1 ? plantedInsert(kernel, 'E_SELF_INTERSECT', (p) => p === 2) : {}) } } }) },
  { id: 'work/growth', forces: 'the small flat town (60 ha walled), S5c under a test-side growth.proposals floor of 12', run: () => chain({ blueprint: TOWN, seed: 1, until: 'S5', override: { S5: { growth: () => ({ workLimits: lowFloor('growth.proposals', 12) }) } } }) },
  { id: 'budget/top-up', forces: 'the small flat town (60 ha walled), S5d’s demand at the unwalled stage 3 raised to 1.3 × its built land by band', run: () => chain({ blueprint: TOWN, seed: 1, until: 'S5', override: { S5: { demand: (k, state) => (k === 3 ? { bandsCm2: capacityCheck({ state, k }).landByBand.map((l) => l * 1.3) } : undefined) } } }) },
  { id: 'budget/accept', forces: 'the small flat town (60 ha walled), S5d’s demand at the unwalled stage 3 raised to 4 × its built land by band: the top-up, then the shortfall left accepted', run: () => chain({ blueprint: TOWN, seed: 1, until: 'S5', override: { S5: { demand: (k, state) => (k === 3 ? { bandsCm2: capacityCheck({ state, k }).landByBand.map((l) => l * 4) } : undefined) } } }) },
  // F-WORK on S6's Stage object and the fields' pass 1.
  { id: 'work/grower', forces: 'the small flat town (60 ha walled), S6 under a test-side grower.turns floor of 5', run: () => chain({ blueprint: TOWN, seed: 1, until: 'S6', override: { S6: { workLimits: lowFloor('grower.turns', 5) } } }) },
  { id: 'work/fields', forces: 'the small flat town, the fields’ pass 1 under a test-side field.cells floor of 1 000', run: () => chain({ blueprint: TOWN, seed: 1, until: 'S6', override: { S6: { fields: { workLimits: lowFloor('field.cells', 1000) } } } }) },
  // F-RIVER and F-WORK on S1's registered RiverStrategy.
  { id: 'river/sink', forces: 'a river from the north down a valley with a 3 m sink on its axis (100 ha frame)', run: () => chain({ blueprint: smallRiver(SINK, 100, NORTH), terrains: { [SINK]: heightStrategy(valleyWithSink) }, seed: 1, until: 'S1' }) },
  { id: 'river/ridge', forces: 'a river from the north down a valley crossed by a one-row 6 m ridge (the carve plan fails past the second knot)', run: () => chain({ blueprint: smallRiver(RIDGE_T, 100, NORTH), terrains: { [RIDGE_T]: heightStrategy(valleyWithRidge) }, seed: 1, until: 'S1' }) },
  { id: 'river/eastward', forces: 'a river from the north over ground falling 2 % east (its course leaves the frame before the core)', run: () => chain({ blueprint: smallRiver(EAST, 100, NORTH), terrains: { [EAST]: heightStrategy(eastward) }, seed: 1, until: 'S1' }) },
  { id: 'work/hydro', forces: 'the small river town, S1 under a test-side hydro.cells floor of 1', run: () => chain({ blueprint: smallRiver(), seed: 1, until: 'S1', workLimits: lowFloor('hydro.cells', 1) }) },
  // F-WORK on the kernel's own counters.
  { id: 'work/kernel', forces: 'a closed ring inserted under a batch work limit of 1', run: () => kernelWork(1) },
] satisfies LadderFixture[]);

/**
 * The plain controls — the same entries with nothing forced: the small flat town through S6 (S1 – S6 and the fields'
 * pass 1 at seed 1), S8's Stage object on a plain rectangle district and on a plain hexagon district, the registered
 * EnceinteStrategy on a plain square, a river down a plain valley, and the kernel insertion under an ample limit.
 */
export const LADDER_CONTROLS: readonly LadderFixture[] = Object.freeze([
  { id: 'plain/chain', forces: 'the small flat town at seed 1 through S6 and the fields’ pass 1', run: () => chain({ blueprint: TOWN, seed: 1, until: 'S6' }) },
  { id: 'plain/s8', forces: 'a 200 m × 150 m rectangle district through S8', run: () => runS8Stage(districtOf([RECT], 1)) },
  { id: 'plain/s8-convex', forces: 'a regular hexagon district of 110 m radius through S8', run: () => runS8Stage(districtOf([HEXAGON], 1)) },
  { id: 'plain/trace', forces: 'a 600 m square traced (no notch)', run: () => traceRun(densify(SQUARE), SIDES) },
  { id: 'plain/river', forces: 'a river from the north down a plain valley (100 ha frame)', run: () => chain({ blueprint: smallRiver(VALLEY, 100, NORTH), terrains: { [VALLEY]: heightStrategy(valley) }, seed: 1, until: 'S1' }) },
  { id: 'plain/kernel', forces: 'the closed ring under an ample work limit', run: () => kernelWork(1_000_000) },
] satisfies LadderFixture[]);
