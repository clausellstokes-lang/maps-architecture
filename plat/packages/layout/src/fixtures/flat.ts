// The flat fixture (M0-c-01; §16 M0 (c) "a flat synthetic site at CITY face counts"; C-0016, C-0032): a CITY frame of
// 25 km² at aspect 1 with the 30 % margin (§1.1's rung row, through @plat/site's `siteFrame` over ladder.json), flat
// terrain — a constant height raster through M0-m-01's Terrain record (@plat/site's `flatTerrain`), no water — the
// land of §12.2's CITY matched walled area, 220 ha, inside one wall or two as the town's key draws them (Q293; `rings` sets
// them by hand; two walls grown 1.6 times are §1.1's CITY shares, C-0016: 137.5 / 82.5 ha), and a ribbon outside
// them, a share of the whole drawn with the walls — 0.12, §1.1's, where `rings` names none —, and a single nucleus at the
// frame's centre (C-0032). The fixture writes no arena; S3's streams are keyed by the town root (§6.1) under S3's stage
// id. Its tables view is, by default, the registered one the runner gives every stage — M0's shipped tables and layout's own `s6`,
// `tableView(TABLE_IDS, [s6Table()])` (Q99, RL8; C-0496) — so a bare fixture and a run read one view.
import { CONCERNS, createRng, entityKey, ratio, seedKey, STAGES, type ConcernId, type Hash128, type LatticePoint, type Stream } from '@plat/kernel';
import { flatTerrain, GROUND_KEY, siteFrame, terrainParams, TERRAIN_ID } from '@plat/site';
import { rungProfile, TABLE_IDS, tableView, type BaseRung, type StageRowRef, type TableView } from '@plat/tables';
import { s6Table } from '../districts/table.js';
import { quot } from '../siting/geom.js';
import type { Site, WaterPlan } from '../siting/types.js';

/**
 * §12.2's matched walled area at CITY (MFCG size 80: 5 242 buildings / 220 ha) — the fixture's land anchor (C-0016).
 * A design figure of the size table, not a calibratable cell: the fixture's input, as a test's own value.
 */
export const CITY_MATCHED_WALLED_HA = 220;

/**
 * A town's walls: one, or two with the factor by which the walled land grew from the first to the second; the share of the
 * whole town that stands outside the last of them (absent: the rung's `ribbonShare`); and, each absent for the town's own draw,
 * the width (m) from which a river stops the walls, and whether town is to stand between two walls that end at such a river.
 */
export type Rings = ({ readonly walls: 1 } | { readonly walls: 2; readonly growth: number }) & { readonly outside?: number; readonly riverLimitM?: number; readonly between?: boolean };

/** The flat fixture's options: a smaller frame (§4.13 EP-20's capped case), another walled area, an empty water plan. */
export interface FlatFixtureOptions {
  /** The frame's area (ha) in place of the rung's target (2 500 ha at CITY). */
  frameAreaHa?: number;
  /** The walled area the stage shares split (ha); default §12.2's 220. */
  walledHa?: number;
  /**
   * The town's walls: given, or `drawn` — the default — for the town's own (`drawRings`: one wall or two, by the rung's
   * row). `{ walls: 2, growth: 1.6 }` gives 0.55 and 0.33 of the whole, the split of `walledShares`.
   */
  rings?: Rings | 'drawn';
  /** Planned water and crossing sites (default none: the flat fixture has no water). */
  water?: WaterPlan;
  /** The terrain's constant height (cm above datum); default 0. */
  heightCm?: number;
  /** The tables view; default the registered view the runner gives every stage, `tableView(TABLE_IDS, [s6Table()])` (Q99). */
  tables?: TableView;
}

/** Rounded to a millionth of a hectare (1 cm²): the shares' products carry the doubles' last-bit error. */
function hectares(v: number): number {
  return Math.round(v * 1_000_000) / 1_000_000;
}

/** The share of the towns with two walls at a bounding river that have town between the two there: our choice, no finding (J897). */
const BETWEEN_SHARE = 1 / 3;

/**
 * A town's walls drawn (Q293, Q339): five uniforms of the concern `stages.rings` under S2 and the town's key, always all and
 * in this order — the first below the row's `oneWallShare` is one wall, the second the growth, even over `wallGrowth`, the
 * third the share outside the last wall, even over `outsideShare`, the fourth, u, the width from which a river stops the walls,
 * lo + (hi − lo) · u² over `riverLimitM` (walls.json's `gateLaw` pair; without it no limit is given), so that most towns stop
 * at a middling river, the fifth whether town stands between two walls at such a river. The draw reads the key alone, so a town
 * keeps its walls whatever its size and its frame.
 */
export function drawRings(townKey: Hash128, rows: StageRowRef, riverLimitM?: readonly [number, number]): Rings {
  const { oneWallShare, wallGrowth, outsideShare } = rows;
  if (oneWallShare === undefined || wallGrowth === undefined || outsideShare === undefined) throw new RangeError('drawRings: the rung\'s row draws no walls (CITY\'s alone does)');
  const s = createRng().stream(townKey, STAGES.S2, CONCERNS['stages.rings'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
  const one = s.float01() < oneWallShare;
  const growth = wallGrowth[0] + (wallGrowth[1] - wallGrowth[0]) * s.float01();
  const outside = outsideShare[0] + (outsideShare[1] - outsideShare[0]) * s.float01();
  const u = s.float01();
  const between = s.float01() < BETWEEN_SHARE;
  const river = { ...(riverLimitM === undefined ? {} : { riverLimitM: riverLimitM[0] + (riverLimitM[1] - riverLimitM[0]) * u * u }), between };
  return one ? { walls: 1, outside, ...river } : { walls: 2, growth, outside, ...river };
}

/** a ÷ b for a share b in (0, 1), through the kernel's checked division (both sides × 10⁶). */
function ratioOf(a: number, b: number): number {
  return quot(a * 1_000_000, b * 1_000_000, 'count', 'the land outside the last wall');
}

/**
 * The stage lands and regimes of a town with these walls, `walledHa` inside the last of them and `totalHa` in all: with one
 * wall the core is the whole walled land; with two it is that land ÷ the growth, and the second wall takes the rest. The
 * ribbon keeps its share of the whole, or with `outside` = s takes `walledHa` × s ÷ (1 − s): the walled land never moves.
 */
export function ringStages(rings: Rings, walledHa: number, totalHa: number, rows: StageRowRef): { stagesHa: number[]; regimes: string[] } {
  const s = rings.outside;
  if (s !== undefined && !(s > 0 && s < 1)) throw new RangeError(`ringStages: the share outside the last wall lies between 0 and 1, got ${String(s)}`);
  const ribbon = hectares(s === undefined ? rows.ribbonShare * totalHa : ratioOf(walledHa * s, 1 - s));
  const last = rows.regimes[rows.regimes.length - 1];
  if (rings.walls === 1) return { stagesHa: [hectares(walledHa), ribbon], regimes: [rows.regimes[0], last] };
  if (!(Number.isFinite(rings.growth) && rings.growth > 1)) throw new RangeError(`ringStages: the walled land grows by a factor above 1, got ${String(rings.growth)}`);
  const first = hectares(quot(walledHa, rings.growth, 'count', 'the growth between two walls'));
  return { stagesHa: [first, hectares(walledHa - first), ribbon], regimes: [rows.regimes[0], rows.regimes[1], last] };
}

/**
 * The flat fixture at `seed` (C-0016, C-0032): CITY, a 25 km² frame at aspect 1 with the 30 % margin, a constant height
 * raster, no water, 220 ha walled inside the walls the town draws (others with `rings`), one nucleus at the frame's centre.
 */
export function flatFixture(seed: number, opts: FlatFixtureOptions = {}): Site {
  if (!Number.isSafeInteger(seed)) throw new RangeError(`flatFixture: the seed is a safe integer, got ${String(seed)}`);
  const rung: BaseRung = 'CITY';
  const tables = opts.tables ?? tableView(TABLE_IDS, [s6Table()]);
  const profile = rungProfile(rung);
  const frame = siteFrame(opts.frameAreaHa === undefined ? { aspect: 1 } : { areaHa: opts.frameAreaHa, aspect: 1 }, profile, tables);
  if (!frame.ok) throw new RangeError(`flatFixture: the frame: ${frame.code} ${frame.detail}`);
  const made = flatTerrain({ id: TERRAIN_ID, key: GROUND_KEY, frame: frame.value, params: terrainParams(tables, rung), epoch: 0 }, opts.heightCm ?? 0, 0);
  if (!made.ok) throw new RangeError(`flatFixture: the terrain: ${made.code} ${made.detail}`);

  // The stage lands (C-0016): the walled area is the walled shares' sum of the whole; each stage its share of it.
  const rows = profile.stageRows;
  const walledHa = opts.walledHa ?? CITY_MATCHED_WALLED_HA;
  let walledShare = 0;
  for (const s of rows.walledShares) walledShare += s;
  // The whole = walled ÷ Σ walled shares, divided in basis points (a count ≥ 1, §3.2 (8)'s floor).
  const whole = ratio(walledHa * 10_000, Math.round(walledShare * 10_000), 'count');
  if (!whole.ok) throw new RangeError('flatFixture: the walled shares sum below one basis point');
  const totalHa = whole.value;
  const townKey = entityKey(seedKey(seed), [0, 0], GROUND_KEY);
  const rings = opts.rings ?? 'drawn';
  // The town's own draw stands for whatever the given walls do not name of the rivers.
  const own = drawRings(townKey, rows, tables.table('walls').pair('gateLaw', 'riverLimitM')) as Rings & { readonly riverLimitM: number; readonly between: boolean };
  const given = rings === 'drawn' ? own : rings;
  const land = { ...ringStages(given, walledHa, totalHa, rows), riverLimitM: given.riverLimitM ?? own.riverLimitM, between: given.between ?? own.between };

  const w = frame.value.widthCm;
  const h = frame.value.heightCm;
  // The frame centred on (0, 0) (kernel frameOf): its rectangle on whole centimetres, counter-clockwise.
  const x0 = -Math.floor(w / 2);
  const y0 = -Math.floor(h / 2);
  const x1 = x0 + w;
  const y1 = y0 + h;
  const frameRing = [pt(x0, y0), pt(x1, y0), pt(x1, y1), pt(x0, y1)];
  return {
    seed,
    rung,
    rungProfile: profile,
    tables,
    frame: frame.value,
    frameRing,
    terrain: made.value,
    water: opts.water ?? { faces: [], decks: [] },
    centre: pt(0, 0),
    land: { walledHa, ...land },
    townKey,
    stream(concern: ConcernId, attempt = 0): Stream {
      // A fresh derivation per call: the same concern asked twice starts its stream afresh, so each S3 step is a
      // function of its inputs alone.
      return createRng().stream(townKey, STAGES.S3, concern, { reroll: 0, attempt, epoch: 0, salt: 0 });
    },
  };
}

function pt(x: number, y: number): LatticePoint {
  return { x, y } as LatticePoint;
}
