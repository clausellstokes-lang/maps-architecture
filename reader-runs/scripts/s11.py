import re
p='src/growth/mainRoads.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""import {
  CONCERNS,
  createRng,""","""import {
  BinaryHeap,
  CONCERNS,
  createRng,""")
r("""import type { WaterPull } from '../siting/field.js';
""","""import { calmCourse, type CourseWeight } from '../siting/course.js';
import { fieldT, type WaterPull } from '../siting/field.js';
""")
r("""import { angularGap,""","""import { distance, laidPoints, leastPerCm, stepCost, stepEnd, stepsOf, trueMiddles, written, type Course as StepCourse, type StepFactor } from '../siting/wide.js';
import { angularGap,""")
# record
r("""  readonly level: 0 | 1 | 2;
}

/** A destination S5b""","""  readonly level: 0 | 1 | 2;
  /** Does it part from a standing road out in the open and never meet the stage's edge (an unwalled stage's alone)? Else it leaves through its destination. */
  readonly forked: boolean;
}

/** A destination S5b""")
# field from the roads that stand
r("""  const slice = input.slice;
  const site = slice.site;
  const b1: StageBoundary = {""","""  const slice = input.slice;
  const site = slice.site;
  // T once more, from the roads as they were laid: the slice's inward courses and the outward ones S4 committed.
  const inward = slice.gates.flatMap((g) => {
    const route = slice.routes.find((q) => q.ordinal === g.ordinal);
    return route === undefined ? [] : [{ nodes: route.nodes.slice(0, g.routeIndex + 1) }];
  });
  const field = fieldT(slice.lattice, [...inward, ...input.s4.outward], slice.field.a, input.pull === undefined ? {} : { pull: input.pull });
  const b1: StageBoundary = {""")
r("""    field: slice.field,
    enclosure: slice.levelSet.selected,""","""    field,
    outward: input.s4.outward,
    enclosure: slice.levelSet.selected,""")
r("""  /** T as it stands (S3's, re-settled after each S5b). */
  field: Field;""","""  /** T as it stands (made of the roads as S4 left them, re-settled after each S5b). */
  field: Field;
  /** The outward courses S4 committed, a row a gate that has one, by ordinal. */
  readonly outward: S4Output['outward'];""")
# keepsOutline
r("dest: LatticePoint | null, obstacles","dest: LatticePoint | null | 'off', obstacles",2)
r("""function keepsOutline(pts: readonly LatticePoint[], dest: LatticePoint | null, outline""","""function keepsOutline(pts: readonly LatticePoint[], dest: LatticePoint | null | 'off', outline""")
r("""  return dest === null ? xs.length <= 1 :""","""  if (dest === 'off') return xs.length === 0;
  return dest === null ? xs.length <= 1 :""")
r(""" * null, at most once anywhere (an unwalled stage's: it leaves the town once, or runs outside it whole)?
""",""" * null, at most once anywhere (an unwalled stage's: it leaves the town once, or runs outside it whole), or, `dest` 'off', nowhere
 * (a road that parts from a standing one in the open)?
""")
r("""  /** 0: the pick itself; n: the n-th of its ranked list (a re-draw). */
  readonly redraw: number;
}""","""  /** 0: the pick itself; n: the n-th of its ranked list (a re-draw). */
  readonly redraw: number;
  readonly forked: boolean;
}""")
# starts
r("""/**
 * Each pick's course (S5b; see the header), in pick order""","""/** How far along its road beyond the stage's edge a later road may part from a standing one (cm), and how far from the frame. */
const FORK_BEYOND_CM = 6_000;
const FORK_FROM_FRAME_CM = 50_000;
/** What a metre along the standing road costs a road that parts from it, against a metre of the open ground there. */
const FORK_ALONG = 0.87;
/** What a step into a node beside a road costs (within `BESIDE_STEPS` lattice steps). */
const BESIDE_ROAD = 3;
const BESIDE_STEPS = 3;

/** Is it a main road (S4's inward `primary` and outward `through`, S5b's `primary`)? */
const mainRoad = (w: Pick<Way, 'class'>): boolean => w.class === 'primary' || w.class === 'through';

/** Where a road of an unwalled stage may part from a standing main road: per node, its vertex (`Routing.cand`) and the price of the way to it. */
function forkStarts(state: GrowthState, boundary: StageBoundary, lines: readonly WayLine[], ctx: Routing): Map<number, { readonly cand: number; readonly cost: number }> {
  const { lattice } = state.slice;
  const main = new Set(state.ways.filter(mainRoad).map((w) => w.id));
  // The length along the standing main roads from their last vertex inside the edge: over the network, a vertex the roads share being one.
  const place = new Map<string, number>();
  const at: LatticePoint[] = [];
  const next: [number, number][][] = [];
  const nodeOf = (q: LatticePoint): number => {
    const key = `${String(q.x)},${String(q.y)}`;
    let i = place.get(key);
    if (i === undefined) {
      i = at.length;
      place.set(key, i);
      at.push(q);
      next.push([]);
    }
    return i;
  };
  for (const l of lines) {
    if (!main.has(l.way)) continue;
    for (const { points } of l.runs) {
      for (let i = 1; i < points.length; i += 1) {
        const a = nodeOf(points[i - 1]);
        const b = nodeOf(points[i]);
        const cm = distance(points[i - 1], points[i]);
        next[a].push([b, cm]);
        next[b].push([a, cm]);
      }
    }
  }
  const along = new Float64Array(at.length).fill(Infinity);
  const heap = new BinaryHeap();
  at.forEach((q, i) => {
    if (!insideRing(boundary.set.outline, q)) return;
    along[i] = 0;
    heap.push(i, 0);
  });
  while (heap.size > 0) {
    const u = heap.pop();
    for (const [v, cm] of next[u]) {
      if (!(along[u] + cm < along[v])) continue;
      along[v] = along[u] + cm;
      heap.push(v, along[v]);
    }
  }
  const f = state.slice.site.frame;
  const g = lattice.graph;
  const out = new Map<number, { cand: number; cost: number }>();
  const far = new Map<number, { cand: number; cost: number }>();
  for (const [n, i] of ctx.outsideSourceOf) {
    const c = ctx.cand[i];
    if (!main.has(c.way)) continue;
    const cm = along[place.get(`${String(c.at.x)},${String(c.at.y)}`) ?? -1] ?? Infinity;
    if (!(cm >= FORK_BEYOND_CM && cm < Infinity)) continue;
    let perCm = Infinity;
    for (let e = g.offsets[n]; e < g.offsets[n + 1]; e += 1) if (g.weights[e] < Infinity) perCm = Math.min(perCm, quot(g.weights[e], lattice.length[e], 'length', 'cost per cm'));
    if (perCm === Infinity) continue;
    const start = { cand: i, cost: FORK_ALONG * cm * perCm };
    out.set(n, start);
    if (Math.min(c.at.x - f.min.x, f.max.x - c.at.x, c.at.y - f.min.y, f.max.y - c.at.y) >= FORK_FROM_FRAME_CM) far.set(n, start);
  }
  return far.size > 0 ? far : out;
}

/** The least-cost course over all steps from any of `starts`, each at its own price, to `to`; null: no way, or more than `limit` nodes labelled. */
function forkCourse(lattice: Lattice, starts: ReadonlyMap<number, { readonly cost: number }>, to: number, factor: StepFactor, limit: number, work: { n: number }): StepCourse | null {
  const n = lattice.points.length;
  const dist = new Float64Array(n).fill(Infinity);
  const prev = new Int32Array(n).fill(-1);
  const by = new Int8Array(n);
  const done = new Uint8Array(n);
  const perCm = leastPerCm(lattice);
  const heap = new BinaryHeap();
  let labelled = 0;
  const push = (v: number): void => {
    labelled += 1;
    heap.push(v, dist[v] + perCm * distance(lattice.points[v], lattice.points[to]));
  };
  for (const [v, { cost }] of starts) {
    dist[v] = cost;
    push(v);
  }
  const count = stepsOf(lattice);
  while (heap.size > 0 && labelled < limit) {
    const u = heap.pop();
    if (done[u] === 1) continue;
    done[u] = 1;
    if (u === to) {
      const steps: [number, number][] = [];
      for (let v = u; prev[v] !== -1; v = prev[v]) steps.push([prev[v], by[v]]);
      work.n += labelled;
      const c = written(lattice, steps.reverse(), u, dist[u]);
      return new Set(c.nodes).size === c.nodes.length ? c : null;
    }
    for (let k = 0; k < count; k += 1) {
      const v = stepEnd(lattice, u, k);
      if (v === -1 || done[v] === 1) continue;
      const c = dist[u] + stepCost(lattice, factor, u, k);
      if (!(c < dist[v])) continue;
      dist[v] = c;
      prev[v] = u;
      by[v] = k;
      push(v);
    }
  }
  work.n += labelled;
  return null;
}

/** Marks in `into` every node within `BESIDE_STEPS` lattice steps of `from`. */
function markBeside(lattice: Lattice, into: Uint8Array, from: Iterable<number>): void {
  let ring = [...from];
  for (const u of ring) into[u] = 1;
  const seen = new Set(ring);
  for (let s = 0; s < BESIDE_STEPS; s += 1) {
    const more: number[] = [];
    for (const u of ring) {
      for (let d = 0; d < 6; d += 1) {
        const v = lattice.adjacency[6 * u + d];
        if (v === -1 || seen.has(v)) continue;
        seen.add(v);
        into[v] = 1;
        more.push(v);
      }
    }
    ring = more;
  }
}

/**
 * Each pick's course (S5b; see the header), in pick order""")
r("""  boundary: StageBoundary,
  walled: boolean,
  picks: readonly MainRoadPick[],""","""  boundary: StageBoundary,
  walled: boolean,
  starts: ReadonlyMap<number, { readonly cand: number; readonly cost: number }>,
  picks: readonly MainRoadPick[],""")
r("""  /** One candidate's course, or why it has none. */
  const attempt =""","""  const nearCm = site.tables.table('ways').num('primary', 'separationM') * 100;
  const deck = state.rg.deckOf;
  /** A course laid again where it turns back or comes near itself, over nodes of `within`, off the standing ways and the decks, its ends kept. */
  const calm = (part: readonly number[], within: Uint8Array, ends: { before?: number; after?: number }, middles: readonly number[] = []): { nodes: readonly number[]; middles: readonly number[] } => {
    const weight: CourseWeight = (e, _u, w) => (within[w] !== 1 || !(weights[e] < Infinity) || deck[e] !== -1 ? Infinity : lattice.graph.weights[e]);
    const r = calmCourse(lattice, weight, part, { nearCm, middles, limit, ...ends });
    work.n += r.settled;
    return r;
  };
  // The nodes beside a road: a road that forks pays more there, so it leaves the old one soon and keeps off its fellows.
  const beside = new Uint8Array(pts.length);
  if (!walled) markBeside(lattice, beside, starts.keys());
  const taken = new Set<number>();
  /** The course's points, a long step's middle node on the step's line but where another road stands on it or `stay` holds it. */
  const lineOf = (nodes: readonly number[], middles: readonly number[], stay: ReadonlySet<number>): LatticePoint[] => {
    const free = trueMiddles(lattice, nodes, middles).filter((w) => !taken.has(w) && !stay.has(w));
    return laidPoints(lattice, nodes, free).map((q) => ({ x: Math.round(q.x), y: Math.round(q.y) }) as LatticePoint);
  };
  /** The point the frame end of a line takes: on the frame's line, and whether it comes after the last node or in its place. */
  const frameEnd = (line: LatticePoint[], held: boolean[]): void => {
    const last = line[line.length - 1];
    const prev = line[line.length - 2];
    const d = unitOf({ x: last.x - prev.x, y: last.y - prev.y });
    const f = d === null ? null : toFrame(last, d, site.frameRing);
    if (f === null) return;
    const on = { x: Math.round(f.x), y: Math.round(f.y) } as LatticePoint;
    if (Math.abs(f.x - last.x) >= 100 || Math.abs(f.y - last.y) >= 100) {
      line.push(on);
      held.push(true);
    } else line[line.length - 1] = on;
  };
  /** A course's line made smooth and lawful, or why none of its forms is. */
  const lay = (pick: MainRoadPick, from: { way: Id; at: LatticePoint }, nodes: number[], first: LatticePoint | null, line: LatticePoint[], held: boolean[], dest: LatticePoint | null | 'off', outline: readonly XY[]): Course | Miss => {
    frameEnd(line, held);
    // Consecutive duplicates dropped (the junction vertex may stand on its node).
    const lat0: LatticePoint[] = [];
    const held0: boolean[] = [];
    line.forEach((p, i) => {
      if (lat0.length > 0 && same(lat0[lat0.length - 1], p)) return;
      lat0.push(p);
      held0.push(held[i]);
    });
    const sm = simplifyChain(lat0, held0, { minSegmentCm: lattice.spacingCm, obstacles: obstacleRings });
    const fin = finishChain(sm, { chaikinPasses, minRadiusCm: minRadius });
    // The lattice course's last resort: the course's first node kept after the way vertex (its first step then the
    // short one beside the way).
    const lat1 = first !== null && !same(from.at, first) ? [lat0[0], first, ...lat0.slice(1)] : lat0;
    const ways = [...standing, ...out.flatMap((x) => segsOf(x.points, false))];
    const chosen = smoothestLawful([fin.points, sm.points, lat0, lat1], from.at, dest, obstacles, ways, outline);
    if (chosen.points === null) return { why: 'invalid', faults: chosen.faults };
    return { pick, nodes, points: chosen.points.slice(), level: chosen.level, from, wayId: `way:${String(wayN + out.length)}`, redraw: 0, forked: dest === 'off' };
  };
  /** An unwalled stage's course from a standing road to the frame at the pick's bearing (see `forkStarts`), or why it has none. */
  const fork = (pick: MainRoadPick, outline: readonly XY[]): Course | Miss => {
    if (starts.size === 0) return { why: 'no_source' };
    const factor: StepFactor = (e, u, w) => (outside[u] !== 1 || outside[w] !== 1 || !(weights[e] < Infinity) || deck[e] !== -1 ? Infinity : beside[w] === 1 ? BESIDE_ROAD : 1);
    const found = forkCourse(lattice, starts, rimAtBearing(lattice, pick.at.x, pick.at.y, pick.bearingCdeg), factor, limit, work);
    if (found === null || found.nodes.length < 3) return { why: 'outer' };
    const c = calm(found.nodes, outside, {}, found.middles);
    const from = cand[(starts.get(found.nodes[0]) as { cand: number }).cand];
    const line = lineOf(c.nodes, c.middles, new Set());
    line[0] = from.at;
    return lay(pick, from, c.nodes.slice(), pts[c.nodes[0]], line, line.map((_, i) => i === 0), 'off', outline);
  };
  /** One candidate's course through its destination, or why it has none. */
  const attempt =""")
a=s.index("      outNodes = outward();\n      if (outNodes === null) return { why: 'outer' };\n      const off")
b=s.index("  // What the outline keeps as vertices, and the outline with them")
s=s[:a]+"""      outNodes = outward();
      if (outNodes === null) return { why: 'outer' };
      ({ nodes: outNodes, middles: outMiddles } = calm(outNodes, outside, {}));
      const off = Uint8Array.from(outside);
      for (const w of outNodes) off[w] = 0;
      off[v] = 1;
      inNodes = search(sources.filter((w) => off[w] === 1), [v], off, 'in');
      if (inNodes === null) return { why: 'inner' };
      ({ nodes: inNodes, middles: inMiddles } = calm(inNodes, off, outNodes.length > 1 ? { after: outNodes[1] } : {}));
      outNodes = outNodes.slice(1);
    } else {
      // A walled stage's road reaches its gate square to the boundary: its last `APPROACH_NODES` steps run straight in
      // from the destination's inside node, each the most inward open neighbour in the ring (C-0244), so the wall,
      // which departs from the boundary by up to its band, crosses the road once, at its gate. They are not laid again.
      const approach = walled ? approachOf(u, pick.at) : [u];
      const innerMask = approach.length > 1 ? Uint8Array.from(mask) : mask;
      for (let i = 0; i + 1 < approach.length; i += 1) innerMask[approach[i]] = 0;
      const found = search(sources, [approach[approach.length - 1]], innerMask, 'in');
      if (found === null) return { why: 'inner' };
      const inner = calm(found, innerMask, { after: approach.length > 1 ? approach[approach.length - 2] : v });
      inNodes = [...inner.nodes, ...approach.slice(0, -1).reverse()];
      inMiddles = inner.middles;
      outNodes = outward();
      if (outNodes === null) return { why: 'outer' };
      ({ nodes: outNodes, middles: outMiddles } = calm(outNodes, outside, { before: u }));
    }
    const from = cand[leaves.get(inNodes[0]) as number];
    // The polyline: the way vertex in place of the course's first node (the node beside it), the rest of the inner
    // course, the destination, the outer course, the frame.
    const stay = pick.outside ? new Set<number>() : new Set([...inNodes.slice(-2), ...outNodes.slice(0, 2)]);
    const inLine = lineOf(inNodes, inMiddles, stay);
    const outLine = lineOf(pick.outside ? [v, ...outNodes] : outNodes, outMiddles, stay).slice(pick.outside ? 1 : 0);
    const line: LatticePoint[] = [from.at];
    const held: boolean[] = [true];
    for (let i = inNodes.length > 1 ? 1 : 0; i < inNodes.length; i += 1) {
      line.push(inLine[i]);
      held.push(inNodes.length - 1 - i < WAY_SPAN_NODES);
    }
    // The destination: the contour vertex between the two courses; of a road that stays outside, the inner course's last node.
    if (!pick.outside) {
      line.push(pick.at);
      held.push(true);
    }
    for (let i = 0; i < outNodes.length; i += 1) {
      line.push(outLine[i]);
      held.push(i < WAY_SPAN_NODES);
    }
    return lay(pick, from, [...inNodes, ...outNodes], inNodes.length > 1 ? pts[inNodes[0]] : null, line, held, walled ? pick.at : null, outline);
  };
"""+s[b:]
r("""    let inNodes: number[] | null;
    let outNodes: number[] | null;
""","""    let inNodes: readonly number[] | null;
    let outNodes: readonly number[] | null;
    let inMiddles: readonly number[] = [];
    let outMiddles: readonly number[] = [];
""")
r("""  const pins: LatticePoint[] = picks.filter((p) => !p.outside).map((p) => p.at);
""","""  const pins: LatticePoint[] = walled ? picks.filter((p) => !p.outside).map((p) => p.at) : [];
""")
r("""      const c = pick.alternatives[a];
      if (gates""","""      const c = pick.alternatives[a];
      if (!walled) {
        const r = fork({ ...pick, ...c }, outline);
        if (!('why' in r)) return laidAs(r, a, false);
      }
      if (gates""")
r("""      const pinned = a === 0 || c.outside;
""","""      const pinned = c.outside || (walled && a === 0);
""")
r("keepsOutline(x.points, walled ? x.pick.at : null, now)","keepsOutline(x.points, x.forked ? 'off' : walled ? x.pick.at : null, now)")
r("""      if (!pinned) pins.push(c.at);
      outline = now;
      const course: Course = { ...r, redraw: a };
""","""      if (!pinned) pins.push(c.at);
      outline = now;
      return laidAs(r, a, true);
    };
    const laidAs = (r: Course, a: number, joins: boolean): 'laid' => {
      const course: Course = { ...r, redraw: a };
      for (const w of course.nodes) taken.add(w);
      if (!walled) markBeside(lattice, beside, course.nodes);
      // JOINS
""")
r("""      // JOINS
      out.push(course);""","""      out.push(course);""")
r("joins: boolean): 'laid'","_joins: boolean): 'laid'")
# commit
r("""      to: { kind: 'bearing', bearingCdeg: bearingCdeg(end.x - x.pick.at.x, end.y - x.pick.at.y) as Cdeg },""","""      to: { kind: 'bearing', bearingCdeg: (x.forked ? bearingCdeg(end.x - x.from.at.x, end.y - x.from.at.y) : bearingCdeg(end.x - x.pick.at.x, end.y - x.pick.at.y)) as Cdeg },""")
r("end: jEnd, level: x.level });","end: jEnd, level: x.level, forked: x.forked });")
r("""    const res = state.kernel.resolve({ role: 'way', entity: r.way.id }, state.key);
    if (res.view !== 'edges') return r;""","""    if (r.forked) return r;
    const res = state.kernel.resolve({ role: 'way', entity: r.way.id }, state.key);
    if (res.view !== 'edges') return r;""")
# step
r("""  const pinned = picks.filter((p) => !p.outside).map((p) => p.at);
""","""  const pinned = walled ? picks.filter((p) => !p.outside).map((p) => p.at) : [];
""")
r("courses(state, k, b1, walled, picks, ctx,","courses(state, k, b1, walled, walled ? new Map() : forkStarts(state, b0, lines, ctx), picks, ctx,")
s=s.replace("laidAs(r, a, false)","laidAs(r, a)").replace("laidAs(r, a, true)","laidAs(r, a)").replace("(r: Course, a: number, _joins: boolean)","(r: Course, a: number)")
open(p,'w').write(s)
