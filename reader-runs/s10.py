p='src/growth/boundary.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("import { stageThreshold, type WaterPull } from '../siting/field.js';","import { roadSet, stageThreshold, type WaterPull } from '../siting/field.js';")
r("import { levelSet, type","import { meetsWater } from '../siting/lattice.js';\nimport { levelSet, type")
r("""  readonly ribbon?: boolean;
}
""","""  readonly ribbon?: boolean;
  /** The lanes along the last wall's face, before the rows of plots there (./wallside.ts): S5c lays them before its queue. Absent: none. */
  readonly lanes?: readonly GivenLane[];
}

/** A lane whose line is given: it leaves the way `way` at its first point. */
export interface GivenLane {
  readonly way: Id;
  readonly points: readonly LatticePoint[];
}

/** A ribbon's field: per node the cost from the gates, and the road it was settled from (its place in the list handed in; -1: the enclosure, or none). */
export interface RibbonField extends Field {
  readonly from: Int32Array;
}

/** A standing main road as its lattice course. */
export interface StandingRoad {
  readonly nodes: readonly number[];
}

/**
 * Where the standing roads leave the enclosure: per node outside it that follows or precedes one inside on a road, the road's place
 * in the list; a node of two roads belongs to the earlier one.
 */
export function ribbonSources(enclosure: Uint8Array, roads: readonly StandingRoad[]): Map<number, number> {
  const out = new Map<number, number>();
  roads.forEach(({ nodes }, i) => {
    nodes.forEach((v, j) => {
      if (enclosure[v] === 1 || out.has(v)) return;
      if ((j > 0 && enclosure[nodes[j - 1]] === 1) || (j + 1 < nodes.length && enclosure[nodes[j + 1]] === 1)) out.set(v, i);
    });
  });
  return out;
}

/**
 * The field of an unwalled stage outside a wall (§4.4's ribbon): the least cost from the gates over the lattice's edges as `T`'s
 * lattice weighs them, an edge along a standing road of `roads` at 1/`a` of its weight. The sources, at 0, are the nodes where a
 * road leaves the enclosure (`ribbonSources`); the enclosure stands at 0 and no edge enters or leaves it; an edge over water is
 * open only where a standing road takes it. `weights`, one a road of the list, shares the land out: a road of weight 0 is no
 * source, and what is settled from another costs 1 over the root of its weight more, so the land goes as the weights. Absent: all 1.
 */
export function ribbonField(T: Field, enclosure: Uint8Array, roads: readonly StandingRoad[], a: number, weights?: readonly number[]): RibbonField {
  const lattice = T.lattice;
  const g = lattice.graph;
  if (enclosure.length !== g.n) throw new RangeError(`ribbonField: the enclosure has ${String(enclosure.length)} nodes, the field ${String(g.n)}`);
  if (!(a >= 1 && a < Infinity)) throw new RangeError(`ribbonField: the ratio a is at least 1 and finite, got ${String(a)}`);
  const road = roadSet(lattice, roads.map((x) => ({ nodes: [...x.nodes] })));
  const along = quot(1, a, 'count', 'road multiplier');
  const stretch = roads.map((_, i) => {
    const w = weights === undefined ? 1 : weights[i];
    return w > 0 ? (w === 1 ? 1 : Math.sqrt(quot(1_000_000, w * 1_000_000, 'count', 'a road\\'s stretch'))) : Infinity;
  });
  const dist = new Float64Array(g.n).fill(Infinity);
  const from = new Int32Array(g.n).fill(-1);
  const done = Uint8Array.from(enclosure);
  const heap = new BinaryHeap();
  for (const [v, i] of ribbonSources(enclosure, roads)) {
    if (!(stretch[i] < Infinity)) continue;
    dist[v] = 0;
    from[v] = i;
    heap.push(v, 0);
  }
  const wetLand = lattice.costs.water.faces.length > 0;
  while (heap.size > 0) {
    const u = heap.pop();
    if (done[u] === 1) continue;
    done[u] = 1;
    for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) {
      const v = g.targets[e];
      if (done[v] === 1 || !(g.weights[e] < Infinity)) continue;
      if (road[e] !== 1 && wetLand && meetsWater(lattice, lattice.points[u], lattice.points[v])) continue;
      const c = dist[u] + g.weights[e] * (road[e] === 1 ? along : 1) * stretch[from[u]];
      if (!(c < dist[v])) continue;
      dist[v] = c;
      from[v] = from[u];
      heap.push(v, c);
    }
  }
  for (let u = 0; u < g.n; u += 1) if (enclosure[u] === 1) dist[u] = 0;
  return { lattice, T: dist, road, a, from };
}
""")
open(p,'w').write(s)

p='src/growth/mainRoads.ts'; s=open(p).read()
r("  resettleT,\n  stageBoundary,","  resettleT,\n  ribbonField,\n  ribbonSources,\n  stageBoundary,")
r("  type BoundaryCrossing,\n  type StageBoundary,","  type BoundaryCrossing,\n  type RibbonField,\n  type StageBoundary,\n  type StandingRoad,")
r("import { idNumber } from './proposals.js';\n","import { idNumber } from './proposals.js';\nimport { wallside, WALLSIDE_DRAWS, type Wallside } from './wallside.js';\n")
r(""" * length, rounded to the nearest whole road (C-0244).
 */
export function mainRoadCount(site: S3Slice['site'], k: number, boundary: StageBoundary): MainRoadCount {""",""" * length, rounded to the nearest whole road (C-0244); a ribbon's reads the edge of the last stage with land before it, `before`.
 */
export function mainRoadCount(site: S3Slice['site'], k: number, boundary: StageBoundary, before?: Pick<StageBoundary, 'set'>): MainRoadCount {""")
r("  const per = outlineMeasures(boundary.set.outline).perimeterCm;","  const per = outlineMeasures((boundary.ribbon === true && before !== undefined ? before : boundary).set.outline).perimeterCm;")
r("""  /** The nodes the stage's new roads lowered T at. */
  lowered: number;""","""  /** A ribbon's: how the roads that leave the last wall share its land, and the rows of plots along the wall. Null for any other stage. */
  ribbon: RibbonReport | null;
  /** The nodes the stage's new roads lowered T at. */
  lowered: number;""")
r("""/** One growth stage's S5a / S5b record. */""","""/** A ribbon's report: the town's fall, and per road that leaves the last wall its place in the list, its rank, its weight and its land. */
export interface RibbonReport {
  readonly fall: number;
  readonly roads: readonly { readonly place: number; readonly rank: number; readonly weight: number; readonly landHa: number }[];
  readonly rows: Wallside['report'];
}

/** One growth stage's S5a / S5b record. */""")
r("""    unserved: [],
    lowered: 0,""","""    unserved: [],
    ribbon: null,
    lowered: 0,""",2)
a=s.index("function heldBoundary("); b=s.index("/**\n * S5a's boundary and S5b for stage k ≥ 2")
s=s[:a]+'''function heldBoundary(state: GrowthState, k: number, walled: boolean, weightStream: Stream): { boundary: StageBoundary; ribbon: RibbonReport | null } {
  const land = state.slice.site.land;
  const reachCm = edgeReachCm(state.slice.site);
  if (!walled) {
    if (lastWall(state) !== null) return ribbonBoundary(state, k, reachCm, weightStream);
    return { boundary: stageBoundary(state.field, k, land, { enclosure: state.enclosure, spanReachCm: reachCm }), ribbon: null };
  }
  const b = stageBoundary(state.field, k, land, { enclosure: heldEnclosure(state), roundReachCm: reachCm });
  const enclosureCm2 = landOf(state.field, state.enclosure);
  const addedCm2 = b.landCm2 - enclosureCm2;
  return { boundary: { ...b, enclosureCm2, addedCm2, folded: b.capped && addedCm2 <= 0 }, ribbon: null };
}

/** The roads a ribbon's draw has numbers for: its block is always whole, the fall and one a road. */
const RIBBON_ROADS = 64;

/** The standing main roads by their lattice courses, in the order the draw reads them: S4's outward ones by gate, then S5b's as committed. */
function standingRoads(state: GrowthState): { roads: StandingRoad[]; old: number } {
  const roads: StandingRoad[] = [...state.outward, ...state.stages.flatMap((st) => st.roads)];
  if (roads.length > RIBBON_ROADS) throw new RangeError(`S5a: ${String(roads.length)} standing main roads, and the draw has numbers for ${String(RIBBON_ROADS)}`);
  return { roads, old: state.outward.length };
}

/**
 * The boundary of an unwalled stage outside a wall: its land lies along the roads that leave the last wall (`ribbonField`), shared
 * unevenly. The town draws a fall r, every road a number; ranked, the roads of S4 first, each has r times the weight of the one before
 * it, and one whose part would be under `gateLaw.outsideLeastHa` has none, so its gate stands bare. Along the wall between the gates a
 * few rows of plots (./wallside.ts) come out of the same land.
 */
function ribbonBoundary(state: GrowthState, k: number, reachCm: number, stream: Stream): { boundary: StageBoundary; ribbon: RibbonReport } {
  const site = state.slice.site;
  const { enclosure } = state;
  const draws = Array.from({ length: 1 + RIBBON_ROADS }, () => stream.float01());
  const rowDraws = Array.from({ length: WALLSIDE_DRAWS }, () => stream.float01());
  const law = site.tables.table('walls');
  const [lo, hi] = law.pair('gateLaw', 'outsideFall');
  const fall = lo + (hi - lo) * draws[0];
  const { roads, old } = standingRoads(state);
  const rank = [...new Set(ribbonSources(enclosure, roads).values())].sort((x, y) => Number(x >= old) - Number(y >= old) || draws[1 + y] - draws[1 + x] || x - y);
  let asked = -landOf(state.field, enclosure);
  for (let j = 0; j < k; j += 1) asked += site.land.stagesHa[j] * HA_CM2;
  const weights = roads.map(() => 0);
  let w = 1;
  let sum = 0;
  for (const i of rank) {
    weights[i] = w;
    sum += w;
    w *= fall;
  }
  const least = law.num('gateLaw', 'outsideLeastHa') * HA_CM2;
  for (let n = rank.length; n > 1 && weights[rank[n - 1]] * asked < least * sum; n -= 1) {
    sum -= weights[rank[n - 1]];
    weights[rank[n - 1]] = 0;
  }
  const field = ribbonField(state.field, enclosure, roads, site.tables.table('regimes').num(site.land.regimes[k - 1], 'a'), weights);
  const laid = (T: Field): StageBoundary => ({ ...stageBoundary(T, k, site.land, { enclosure, spanReachCm: reachCm }), ribbon: true });
  const plain = laid(field);
  const lines = wayLines(state.kernel, state.ways.filter(mainRoad).map((x) => x.id), state.key);
  const rows = wallside({ lattice: field.lattice, wall: lastWall(state) as readonly LatticePoint[], boundary: plain, enclosure, askedCm2: asked, roads, lines, tables: site.tables, rung: site.rung, draws: rowDraws });
  let boundary = plain;
  if (rows.nodes.length > 0) {
    // The rows' land is taken first and out of the same share: the copy is the boundary's source, so the top-up reads it too.
    const T = Float64Array.from(field.T);
    const from = Int32Array.from(field.from);
    for (const u of rows.nodes) {
      T[u] = 0;
      from[u] = -1;
    }
    const copy: RibbonField = { ...field, T, from };
    boundary = { ...laid(copy), lanes: rows.lanes };
  }
  const { from } = boundary.source as RibbonField;
  const { lattice } = field;
  const cells = roads.map(() => 0);
  boundary.set.selected.forEach((on, u) => {
    if (on === 1 && from[u] >= 0 && lattice.interior[u] === 1 && lattice.water[u] === 0) cells[from[u]] += 1;
  });
  const report = rank.map((place, i) => ({ place, rank: i, weight: weights[place], landHa: quot(cells[place] * lattice.cellAreaCm2, HA_CM2, 'area', 'land in ha') }));
  return { boundary, ribbon: { fall, roads: report, rows: rows.report } };
}

'''+s[b:]
r("""export function mainRoadsStep(state: GrowthState, k: number, stream: Stream): KernelResult<GrowthStage> {""","""export function mainRoadsStep(state: GrowthState, k: number, stream: Stream, weightStream: Stream = concernStream(state.slice, 'growth.weight')): KernelResult<GrowthStage> {""")
r("""export function mainRoadStream(slice: S3Slice): Stream {
  return createRng().stream(slice.site.townKey, STAGES.S5 as StageId, CONCERNS['growth.mainroad'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
}""","""export function mainRoadStream(slice: S3Slice): Stream {
  return concernStream(slice, 'growth.mainroad');
}

function concernStream(slice: S3Slice, concern: 'growth.mainroad' | 'growth.weight'): Stream {
  return createRng().stream(slice.site.townKey, STAGES.S5 as StageId, CONCERNS[concern], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
}""")
r("  const b0 = heldBoundary(state, k, walled);\n","  const { boundary: b0, ribbon } = heldBoundary(state, k, walled, weightStream);\n")
r("""    ribbon: null,
    lowered: 0,
    trace: null,
    gates: [],""","""    ribbon,
    lowered: 0,
    trace: null,
    gates: [],""")
r("rec.count = mainRoadCount(site, k, b0);","rec.count = mainRoadCount(site, k, b0, state.stages[state.lastWithLand - 1].boundary ?? undefined);")
r("    streamKeys: ['growth.mainroad'],","    streamKeys: ['growth.mainroad', 'growth.weight'],")
r("""      const concern = CONCERNS['growth.mainroad'];
      return mainRoadsStep(input.growth, k, ctx.stream(concern, TOWN_HANDLE, ctx.streamOpts(concern, TOWN_HANDLE)));""","""      const of = (concern: 'growth.mainroad' | 'growth.weight'): Stream => ctx.stream(CONCERNS[concern], TOWN_HANDLE, ctx.streamOpts(CONCERNS[concern], TOWN_HANDLE));
      return mainRoadsStep(input.growth, k, of('growth.mainroad'), of('growth.weight'));""")
open(p,'w').write(s)

p='src/growth/proposals.ts'; s=open(p).read()
r("""  readonly firstIndex?: number;
}

/** The number after""","""  readonly firstIndex?: number;
  /** The lanes whose lines the stage's boundary gives (./wallside.ts), laid before the queue starts. Absent: none. */
  readonly lanes?: readonly GivenLane[];
}

/** The number after""")
r("""    firstIndex: opts.firstIndex ?? 0,
  };
}""","""    firstIndex: opts.firstIndex ?? 0,
    ...(boundary.lanes === undefined ? {} : { lanes: boundary.lanes }),
  };
}""")
r("""    while (queue.size > 0) {
      if (!charge('growth.proposals')) break;""","""    // The lanes given, first: each one street from a standing road to its dead end. A refused one is reported by its code.
    for (const { way: parent, points } of area.lanes ?? []) {
      const wayId = `way:${String(nextWay)}`;
      const last = points.length - 1;
      const ends = [nextJunction, nextJunction + 1].map((n, i): Knot => ({ index: i * last, role: 'junction', ordinal: 0, entity: `junction:${String(n)}` }));
      const res = insertDefault(points, wayId, ends);
      if (!res.ok) {
        rec.refused[`lane ${res.code}`] = (rec.refused[`lane ${res.code}`] ?? 0) + 1;
        continue;
      }
      nextWay += 1;
      const from = newJunction(points[0], [parent, wayId], 'T').id;
      const to = newJunction(points[last], [wayId], 'end').id;
      const way: Way = {
        id: wayId,
        class: 'lane',
        spine: { role: 'way', entity: wayId },
        width: widthOf('lane') as Cm,
        from: { kind: 'junction', id: from },
        to: { kind: 'junction', id: to },
        growthStage: area.k,
        epoch: 0,
        provisional: false,
        lifecycle: generated(0),
      };
      const at = (area.firstIndex ?? 0) + rec.streets.length;
      rec.streets.push({ way, lineage: lineageHash({ arena: key, unit: area.unit, stage: STAGES.S5 as StageId, epoch: 0, index: at, reroll: area.reroll }), index: at, proposal: -1, parent, points: points.slice(), ends: 'dead', meets: null, provisional: false });
      for (let i = 1; i <= last; i += 1) index.add({ a: points[i - 1], b: points[i], kind: 'way', way: wayId, cls: 'lane' });
    }

    while (queue.size > 0) {
      if (!charge('growth.proposals')) break;""")
import re
m=re.search(r"import \{([^}]*)\} from './boundary.js';",s); print(m.group(0))
s=s.replace(m.group(0),m.group(0).replace("import {","import {",1).replace(" } from",", type GivenLane } from") if 'type GivenLane' not in m.group(0) else m.group(0))
open(p,'w').write(s)
