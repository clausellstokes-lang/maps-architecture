// The item's stated promises checked on a grown run, each from the arena's own tables and plane helpers written here
// (never through the code under test): §4.4 S5a's nested stages and gates on their boundary, S5b's N_k − c primaries and
// the gate count, the walls and roads, T one field re-settled; and §13.2's two S5b statistics. Since M0-c-04 S9 also: the
// land a walled stage's rounded set holds itself, that set's outline round and outside the last wall, its wall the line of
// its course; and of the later roads, how far apart they leave and that none crosses its stage's edge twice. Since S10: the
// field of a ribbon, recomputed here, its count and its crossings on the edge before it; where a forked road starts and that it
// meets its stage's edge nowhere; and that no two roads of a stage leave one vertex. Since S15 a ribbon's field is shared among
// its roads by the numbers of the town's own stream, both read here anew; it stands at 0 on the rows' nodes, and the loose clusters'
// land is off what the threshold is asked for. Since S17 a later road ends at the frame or, in a T, on a vertex of a main road that
// stood before it, outside its stage's edge; no two of a stage start or end in one vertex.
import { CONCERNS, createRng, STAGES, type StageId } from '@plat/kernel';
import { fieldT, levelSet, type GrowthStage, type Site } from '../../../src/index.js';
import { area, cross, insideRing, lengthInside, meetings, ringDist, roleEdges, segDist, verticesWith, type Grown } from './support.js';

const HA = 100_000_000;

/** Every violation of the item's promises on a grown run, as text (empty: all hold). */
export function violations(g: Grown): string[] {
  const out: string[] = [];
  const say = (s: string): void => {
    out.push(`seed ${String(g.site.seed)}: ${s}`);
  };
  const { growth, slice, plat } = g;
  const lattice = slice.lattice;
  const cell = lattice.cellAreaCm2;
  const K = g.site.land.stagesHa.length;
  if (growth.stages.length !== K) say(`${String(growth.stages.length)} stages recorded, ${String(K)} asked`);
  const wayEdges = roleEdges(plat, 'way');
  // The previous wall's clearance: its outer strip (band half + outer setback and glacis, C-0033) and a primary's half
  // width at the rung, read from the tables.
  const walls = g.site.tables.table('walls');
  const clearCm = (walls.num('era.default', 'thicknessM') / 2 + walls.num('era.default', 'outerSetbackGlacisM') + g.site.tables.table('ways').pair('primary', `widthM.${g.site.rung}`)[1] / 2) * 100;
  const wallEdges = roleEdges(plat, 'wall');
  let prevSel = slice.levelSet.selected;
  let prevEdge: readonly { x: number; y: number }[] = slice.levelSet.outline;
  let prevWall: readonly { x: number; y: number }[] = g.commit.traced.line;
  const roadsSoFar: { nodes: number[] }[] = [];
  const standing = coursesOf(g);
  for (const st of growth.stages) {
    if (st.k === 1) continue;
    const leaves = st.roads.flatMap((r) => [r.from.at, ...(r.to === undefined ? [] : [r.to.at])]).map((p) => `${String(p.x)},${String(p.y)}`);
    if (new Set(leaves).size < leaves.length) say(`stage ${String(st.k)}: two of its roads leave one vertex`);
    const b = st.boundary;
    if (b === null) {
      if (st.foldedInto === null) say(`stage ${String(st.k)}: no boundary and not folded`);
      continue;
    }
    // (1) The nested stages: {T ≤ t_k} ∪ enclosure(k − 1), recounted from T as it stood, equals stages 1 … k's land
    // within one cell (unless capped), and holds the previous enclosure.
    let asked = 0;
    for (let j = 0; j < st.k; j += 1) asked += g.site.land.stagesHa[j] * HA;
    // The threshold is asked for the loose clusters' land less, those among them too that a later road took away.
    for (const c of st.outside?.clusters.clusters ?? []) asked -= c.landCm2;
    // The land outside a line shared with the wall before it is asked for beside the stage's own (J897).
    asked += st.shared?.land.addedCm2 ?? 0;
    let n = 0;
    const T = b.source.T;
    for (let i = 0; i < T.length; i += 1) {
      if (lattice.interior[i] !== 1 || lattice.water[i] !== 0) continue;
      if (T[i] <= b.threshold.t || prevSel[i] === 1) n += 1;
    }
    if (n * cell !== b.landCm2) say(`stage ${String(st.k)}: the union's land ${String(n * cell)} ≠ the threshold's ${String(b.landCm2)}`);
    if (!b.capped && Math.abs(n * cell - asked) > cell) say(`stage ${String(st.k)}: land ${String(n * cell)} vs asked ${String(asked)}: more than one cell apart`);
    for (let i = 0; i < prevSel.length; i += 1) {
      if (prevSel[i] === 1 && b.set.selected[i] !== 1) {
        say(`stage ${String(st.k)}: node ${String(i)} of stage ${String(st.k - 1)}'s enclosure is outside it`);
        break;
      }
    }
    // The set itself, not the threshold alone: a rounded one holds the threshold's land to one cell, or its held nodes' where
    // those are more; one that is not rounded holds it with the pockets filled in on top.
    const own = landOfNodes(lattice, b.set.selected);
    const heldLand = b.held === undefined || b.held === null ? 0 : landOfNodes(lattice, b.held);
    if (st.walled ? Math.abs(own - Math.max(b.landCm2, heldLand)) > cell : own < b.landCm2) say(`stage ${String(st.k)}: its set holds ${String(own)} cm² of land, the threshold's is ${String(b.landCm2)}, the held nodes' ${String(heldLand)}`);
    if (st.walled) {
      // The rounding: the boundary carries it and the outline has no point to an arterial — but where the town fills its frame,
      // whose corner no rounding cuts (a point within the reach of the frame) —; and the last wall lies inside.
      if (b.roundReachCm !== 15_000 || b.spanReachCm !== undefined) say(`stage ${String(st.k)}: walled, its boundary's reaches ${String(b.roundReachCm)} and ${String(b.spanReachCm)}`);
      const f = lattice.frame;
      const corner = sharpest(b.set.outline, (q) => Math.min(q.x - f.minX, f.maxX - q.x, q.y - f.minY, f.maxY - q.y) > 15_000);
      if (corner > 60) say(`stage ${String(st.k)}: its outline turns outward by ${corner.toFixed(1)} degrees at one point`);
      if (prevWall.some((q) => !insideRing(b.set.outline, q)) || meetings(sidesOf(prevWall), b.set.outline).length > 0) say(`stage ${String(st.k)}: the last wall does not lie inside its edge`);
    } else if (b.spanReachCm !== 15_000 || b.roundReachCm !== undefined) say(`stage ${String(st.k)}: unwalled, its boundary's reaches ${String(b.spanReachCm)} and ${String(b.roundReachCm)}`);
    // (2) The field the stage read. A stage with no wall before it, or walled: T as it stood, one field, the roads' as S4 laid them
    // re-settled by the earlier stages' roads, equal to a full recompute. A ribbon: its own, recomputed here.
    const roads = [...g.s4.outward, ...roadsSoFar];
    const share = st.walled ? null : sharesOf(g.site, landOfNodes(lattice, prevSel), st, prevSel, roads, g.s4.outward.length);
    const full = share === null ? fieldT(lattice, [...standing, ...roadsSoFar], slice.field.a).T : sharedField(lattice, prevSel, roads, g.site.tables.table('regimes').num(st.regime, 'a'), share.weights, share.reaches).T;
    let diff = 0;
    let rows = 0;
    for (let i = 0; i < T.length; i += 1) {
      if (Object.is(full[i], T[i])) continue;
      if (share !== null && T[i] === 0 && prevSel[i] !== 1) rows += cell;
      else diff += 1;
    }
    // Beside it, 0 on the nodes of the rows that stand, whose land they say (a row's node may stand at 0 as a road's first).
    const said = (st.outside?.rows.rows ?? []).reduce((sum, r) => sum + (r.dropped === null ? r.landCm2 : 0), 0);
    if (rows > said + 1 || rows < said - roads.length * cell - 1) say(`stage ${String(st.k)}: ${String(rows)} cm² of its field stand at 0 beside the enclosure, its rows say ${String(said)}`);
    if (share !== null && (Math.abs(share.fall - (st.outside?.fall ?? 0)) > 1e-12 || JSON.stringify(share.ranked) !== JSON.stringify(st.outside?.roads.map((r) => [r.place, r.weight])))) say(`stage ${String(st.k)}: its roads by rank ${JSON.stringify(st.outside?.roads.map((r) => [r.place, r.weight]))}, here ${JSON.stringify(share.ranked)}`);
    if (diff > 0) say(`stage ${String(st.k)}: the field it read differs from a full recompute at ${String(diff)} nodes`);
    if ((b.ribbon === true) === st.walled) say(`stage ${String(st.k)}: walled ${String(st.walled)}, its boundary's ribbon ${String(b.ribbon)}`);
    // (3) S5b: N_k by its rule; N_k − c spawned and served when N_k > c, none when N_k ≤ c.
    const landHa = b.landCm2 / HA;
    if (st.walled) {
      if (st.count.n !== Math.round(1 + 0.47 * Math.sqrt(landHa))) say(`stage ${String(st.k)}: N_k ${String(st.count.n)} is not the land law on ${String(landHa)} ha`);
    } else {
      // A ribbon's count is read off the edge before it, any other unwalled stage's off its own as picked.
      let per = 0;
      const o = prevEdge;
      for (let i = 0; i < o.length; i += 1) per += Math.hypot(o[(i + 1) % o.length].x - o[i].x, o[(i + 1) % o.length].y - o[i].y);
      if (st.count.n !== Math.round(st.count.measure / 45_000)) say(`stage ${String(st.k)}: N_k ${String(st.count.n)} is not one per 450 m of ${String(st.count.measure)} cm`);
      if (Math.abs(st.count.measure - per) > 1e-6 * per) say(`stage ${String(st.k)}: the length N_k read, ${String(st.count.measure)} cm, is not the last edge's ${String(per)} cm`);
    }
    const c = st.crossings.length;
    // c recounted from the arena, never from the record (walled and unwalled alike): a miscounted c fails here.
    const cArena = recountC(g, st.k, wayEdges);
    if (cArena !== c) say(`stage ${String(st.k)}: c recorded ${String(c)} vs ${String(cArena)} crossings of the standing ways with the boundary as picked`);
    // The meetings that are no crossing (a way touching the boundary and staying on its side): pinned as gates by the
    // trace, never counted in c (C-0452 (9)).
    const grazes = recountC(g, st.k, wayEdges, 'meetings') - cArena;
    const want = Math.max(0, st.count.n - c);
    if (st.picks.length + st.short !== want) say(`stage ${String(st.k)}: ${String(st.picks.length)} picks and ${String(st.short)} short for N_k ${String(st.count.n)} − c ${String(c)}`);
    // An uncapped stage is short only where nothing is left to pick: the candidates counted here, those nearer than the
    // floor to a crossing or a pick struck out on an unwalled stage.
    if (!b.capped && st.short !== 0) {
      const taken = [...st.crossings, ...st.picks].map((x) => x.bearingCdeg);
      const left = approachable(g, st.k, clearCm, wayEdges).filter((c) => (st.walled ? !st.picks.some((p) => p.edge[0] === c.edge[0] && p.edge[1] === c.edge[1]) : taken.every((t) => gapOf(t, c.bearingCdeg) * st.count.n >= 18_000)));
      if (left.length > 0) say(`stage ${String(st.k)}: ${String(st.short)} destinations short with ${String(left.length)} candidates left, one at bearing ${String(left[0].bearingCdeg)}`);
    }
    if (st.roads.length + st.unserved.length !== st.picks.length) say(`stage ${String(st.k)}: ${String(st.roads.length)} roads and ${String(st.unserved.length)} unserved for ${String(st.picks.length)} picks`);
    if (st.roads.length !== want - st.short) say(`stage ${String(st.k)}: ${String(st.roads.length)} primaries added for N_k ${String(st.count.n)} − c ${String(c)} (unserved ${JSON.stringify(st.unserved)})`);
    // (4) Each destination lies on the boundary it was picked on (a contour vertex of the stage's selection); a road that
    // stays outside the stage — an unwalled one's alone — has its own on the outside node of a crossed edge, and no node inside.
    for (const r of st.roads) {
      if (r.forked) {
        // It parts from a standing main road's vertex 60 m or more beyond the edge along it.
        if (st.walled) say(`${r.way.id}: a forked road of a walled stage`);
        const beyond = alongFromEdge(g, st.k, wayEdges).get(`${String(r.from.at.x)},${String(r.from.at.y)}`);
        if (beyond === undefined || beyond < 6_000 - 1e-6) say(`${r.way.id}: starts ${String(beyond)} cm beyond the edge along the standing main roads`);
      } else if (r.pick.outside) {
        const [u, v] = r.pick.edge;
        const p = lattice.points[v];
        if (st.walled) say(`${r.way.id}: outside a walled stage`);
        if (b.set.selected[u] !== 1 || b.set.selected[v] !== 0 || p.x !== r.pick.at.x || p.y !== r.pick.at.y) say(`${r.way.id}: its destination (${String(r.pick.at.x)}, ${String(r.pick.at.y)}) is no outside node of a crossed edge`);
        if (r.nodes.some((i) => b.set.selected[i] === 1) || insideRing(b.set.outline, r.from.at)) say(`${r.way.id}: a road that stays outside enters stage ${String(st.k)}`);
        if (!r.nodes.includes(v)) say(`${r.way.id}: its course does not pass its destination`);
      } else if (!b.set.contour.some((q) => q.x === r.pick.at.x && q.y === r.pick.at.y)) say(`stage ${String(st.k)}: destination (${String(r.pick.at.x)}, ${String(r.pick.at.y)}) is no contour vertex`);
    }
    // No later road crosses its stage's edge more than once; the destinations keep their distances: in an unwalled stage half
    // the even spacing of N_k roads from every crossing and from one another, in a walled one more than gateLaw.apartM.
    const apartCm = walls.num('gateLaw', 'apartM') * 100;
    st.roads.forEach((r, i) => {
      const times = wayMeetings(wayEdges.get(r.way.id) ?? [], b.set.outline).length;
      if (times > 1) say(`${r.way.id}: crosses its stage's edge ${String(times)} times`);
      if (r.forked && times > 0) say(`${r.way.id}: a forked road meets its stage's edge`);
      if (gapOf(r.pick.bearingCdeg, compass(r.pick.at.x - g.site.centre.x, r.pick.at.y - g.site.centre.y)) > 1) say(`${r.way.id}: its bearing ${String(r.pick.bearingCdeg)} is not its destination's`);
      const others = [...st.crossings.map((x) => ({ what: x.way, at: x.at, bearing: x.bearingCdeg })), ...st.roads.slice(0, i).map((x) => ({ what: x.way.id, at: x.pick.at, bearing: x.pick.bearingCdeg }))];
      for (const o of others) {
        const near = Math.hypot(o.at.x - r.pick.at.x, o.at.y - r.pick.at.y);
        if (st.walled && near <= apartCm) say(`${r.way.id}: its gate stands ${near.toFixed(0)} cm from ${o.what}'s`);
        if (!st.walled && gapOf(o.bearing, r.pick.bearingCdeg) * st.count.n < 18_000) say(`${r.way.id}: ${String(gapOf(o.bearing, r.pick.bearingCdeg))} cdeg from ${o.what}, nearer than half the spacing of ${String(st.count.n)} roads`);
      }
    });
    // (5) The roads: each leaves a vertex of a standing way outside the previous wall (beyond its strip), runs as a
    // `primary` of stage k to the frame, meets no wall but the stage's own trace, carries its junction rows.
    for (const r of st.roads) {
      const w = r.way;
      if (w.class !== 'primary' || w.growthStage !== st.k || w.provisional) say(`${w.id}: class ${w.class}, stage ${String(w.growthStage)}, provisional ${String(w.provisional)}`);
      const edges = wayEdges.get(w.id) ?? [];
      if (edges.length === 0) {
        say(`${w.id}: no edge carries its way row`);
        continue;
      }
      const from = r.from.at;
      const fromEdges = wayEdges.get(r.from.way) ?? [];
      if (!fromEdges.some(([a, q]) => (a.x === from.x && a.y === from.y) || (q.x === from.x && q.y === from.y))) say(`${w.id}: its junction (${String(from.x)}, ${String(from.y)}) is no vertex of ${r.from.way}`);
      if (insideRing(prevWall, from) || ringDist(from, prevWall) <= clearCm) say(`${w.id}: its junction lies inside the previous wall or within ${String(clearCm)} cm of it`);
      // To the frame at its bearing (§4.4 S5b), or on a standing main road (M0-c-04 S17): the lattice course ends at the rim node the radial bearing from its
      // destination meets — or, having come to the map's edge before that node, at the first rim node on its way or where a run
      // along the border would begin, at most 1.5 km from it (c-03 S7), a fork's 2 km more for the eight nodes it may try —, unless that route found none and the nearest frame was
      // taken (its `unserved` rung on the route `s5b:<k>/<pick>/out` recorded: the fallback named).
      if (r.to === undefined) {
        const rimEnd = r.nodes[r.nodes.length - 1];
        const endAt = lattice.points[rimEnd];
        const { minX, maxX, minY, maxY } = lattice.frame;
        if (Math.min(endAt.x - minX, maxX - endAt.x, endAt.y - minY, maxY - endAt.y) > 2 * lattice.spacingCm) say(`${w.id}: its course ends at node ${String(rimEnd)}, not at the map's edge`);
        const atBearing = rimAt(lattice, r.pick.at, r.pick.bearingCdeg);
        const fellBack = growth.report.rungs.some((x) => x.route === `s5b:${String(st.k)}/${String(r.pick.ordinal)}/out` && x.rung === 'unserved');
        const cut = r.nodes.slice(0, -1).every((i) => lattice.rim[i] !== 1) && Math.hypot(endAt.x - lattice.points[atBearing].x, endAt.y - lattice.points[atBearing].y) <= (r.forked ? 350_000 : 150_000);
        if (rimEnd !== atBearing && !cut && !fellBack) say(`${w.id}: its course ends at rim node ${String(rimEnd)}, not ${String(atBearing)} at its bearing ${String(r.pick.bearingCdeg)}, and no fallback is recorded`);
      } else {
        // On a main road that stood before it: a vertex of its line, outside the edge and 60 m or more from it (the outline before a
        // re-drawn place turned it about itself: 100 cm).
        const end = r.to;
        const on = growth.ways.find((x) => x.id === end.way);
        if (on === undefined || (on.class !== 'primary' && on.class !== 'through') || Number(end.way.slice(4)) >= Number(w.id.slice(4))) say(`${w.id}: ends on ${end.way}, no main road that stood before it`);
        if (r.forked) say(`${w.id}: a forked road ends on ${end.way}`);
        if (!(wayEdges.get(end.way) ?? []).some((e) => e.some((p) => p.x === end.at.x && p.y === end.at.y))) say(`${w.id}: its end (${String(end.at.x)}, ${String(end.at.y)}) is no vertex of ${end.way}`);
        if (insideRing(b.set.outline, end.at) || ringDist(end.at, b.set.outline) < 6_000 - 100) say(`${w.id}: ends inside its stage's edge or within 60 m of it`);
      }
      // C-0244 (6): an S5b road meets the other ways only at a junction vertex — its own T junction on the way it leaves,
      // or a later road's T junction on it (no unrecorded X junction).
      const tees = new Set(growth.stages.flatMap((s) => s.roads.flatMap((x) => [x.from.at, ...(x.to === undefined ? [] : [x.to.at])]).map((p) => `${String(p.x)},${String(p.y)}`)));
      for (const [other, oe] of wayEdges) {
        if (other === w.id) continue;
        const off = new Set<string>();
        for (const [a, q] of edges) {
          for (const p of meetings(oe, [a, q])) {
            const at = `${String(Math.round(p.x))},${String(Math.round(p.y))}`;
            if (!tees.has(at)) off.add(at);
          }
        }
        for (const at of off) say(`${w.id} meets ${other} at (${at}), no junction of theirs`);
      }
      const jFrom = verticesWith(plat, 'junction', r.from.junction);
      const jEnd = verticesWith(plat, 'junction', r.end);
      if (jFrom.length !== 1 || jFrom[0].x !== from.x || jFrom[0].y !== from.y) say(`${w.id}: the junction row ${r.from.junction} is not on its first vertex`);
      if (jEnd.length !== 1) say(`${w.id}: the junction row ${r.end} is not on one vertex`);
      else {
        const e = jEnd[0];
        const f = lattice.frame;
        if (r.to !== undefined ? e.x !== r.to.at.x || e.y !== r.to.at.y : Math.min(e.x - f.minX, f.maxX - e.x, e.y - f.minY, f.maxY - e.y) > 100) say(`${w.id}: its end (${String(e.x)}, ${String(e.y)}) is not on the frame, nor where it ends on a road`);
      }
      for (const [eid, wedges] of wallEdges) {
        const ownTrace = st.trace !== null && eid === st.trace.enceinte.id;
        for (const [a, q] of edges) {
          for (const [c0, c1] of wedges) {
            const x = meetings([[a, q]], [c0, c1]);
            if (x.length === 0) continue;
            if (!ownTrace) {
              say(`${w.id} meets the wall ${eid}`);
              break;
            }
          }
        }
      }
      roadsSoFar.push({ nodes: [...r.nodes] });
    }
    // (6) The walled stage's gates: every meeting of a way with its committed wall is a gate vertex on that way — on a wall
    // laid by its course, all but the further crossings its report counts — and the gates are the crossings c and the roads
    // laid; each gate lies on the line it was laid on: the course's, or the boundary it was picked on.
    if (st.walled) {
      const tr = st.trace;
      if (tr === null) {
        say(`stage ${String(st.k)}: walled with no trace`);
        continue;
      }
      const line = tr.traced.line;
      const mains = st.gates.filter((x) => x.kind === 'main');
      // Where the wall runs on the line of the one before it that wall's gates serve both (J897): they stand on this wall's edges too.
      const onWall = new Set((wallEdges.get(tr.enceinte.id) ?? []).flat().map((q) => `${String(q.x)},${String(q.y)}`));
      const older = (st.shared?.stretches.length ?? 0) === 0 ? [] : g.growth.stages.slice(0, st.k - 1).flatMap((s) => s.gates.filter((x) => x.kind === 'main').flatMap((x) => verticesWith(g.plat, 'gate', x.id))).filter((q) => onWall.has(`${String(q.x)},${String(q.y)}`));
      const count = mains.length + older.length;
      if (count !== c + grazes + st.roads.length) say(`stage ${String(st.k)}: ${String(count)} gates for ${String(c)} crossings, ${String(grazes)} grazes and ${String(st.roads.length)} roads`);
      const course = tr.traced.report.course;
      if (course === null) say(`stage ${String(st.k)}: its wall's report does not say how it came by its line`);
      const byCourse = course?.laid === true;
      const laidOn = byCourse ? line : b.set.outline;
      // The crossings become the stage's main gates: N_k of them when N_k > c (each spawned primary one gate), else c —
      // and a graze, should one occur, its pin (C-0452 (9)).
      if (st.short === 0 && st.unserved.length === 0 && count !== Math.max(st.count.n, c) + grazes) say(`stage ${String(st.k)}: ${String(count)} gates for max(N_k ${String(st.count.n)}, c ${String(c)}) and ${String(grazes)} grazes`);
      const gatePts = mains.map((x) => {
        const v = verticesWith(plat, 'gate', x.id);
        return v.length === 1 ? v[0] : null;
      });
      mains.forEach((x, i) => {
        const p = gatePts[i];
        if (p === null) {
          say(`${x.id}: no single vertex carries its gate row`);
          return;
        }
        if (!line.some((q) => q.x === p.x && q.y === p.y)) say(`${x.id}: not a vertex of the committed trace`);
        // On its line: the crossing, or the way's own vertex within twice the attraction distance.
        if (ringDist(p, laidOn) > 53) say(`${x.id}: ${String(ringDist(p, laidOn))} cm off the line it was laid on`);
        // A course stays in the search band about the edge, its gates with it.
        if (ringDist(p, b.set.outline) > walls.num('trace', 'searchBandM') * 100) say(`${x.id}: ${String(ringDist(p, b.set.outline))} cm off its stage's edge`);
        const onWay = x.way === null ? [] : (wayEdges.get(x.way) ?? []);
        if (!onWay.some(([a, q]) => (a.x === p.x && a.y === p.y) || (q.x === p.x && q.y === p.y))) say(`${x.id}: not a vertex of its way ${String(x.way)}`);
      });
      // Read against the wall as committed: the insertion may move it by a hand's breadth off the line it was handed. A road
      // that touches the wall and passes nowhere is no crossing; off a laid wall it is none of the trace's either.
      const wallNow = closedRing(wallEdges.get(tr.enceinte.id) ?? []);
      const gatesNow = [...gatePts.filter((q) => q !== null), ...older];
      const off = passesOffGates([...wayEdges.values()], wallNow, gatesNow);
      if (!byCourse) for (const at of off) say(`stage ${String(st.k)}: a way passes the wall off its gates at ${at}`);
      if (byCourse && off.size !== course.furtherCrossings) say(`stage ${String(st.k)}: ways cross the wall off its gates at ${[...off].join(' ')}, the course's report counts ${String(course.furtherCrossings)}`);
      // The trace encloses the previous one and never crosses it.
      const apart = prevWall.filter((q) => (st.shared?.stretches.length ?? 0) === 0 || ringDist(q, line) > 1);
      if (apart.some((q) => !insideRing(line, q))) say(`stage ${String(st.k)}: the previous wall is not inside the trace`);
      const free = prevWall.map((q, i) => [q, prevWall[(i + 1) % prevWall.length]] as [typeof q, typeof q]).filter(([a, b]) => apart.includes(a) && apart.includes(b));
      if (meetings(free, line).length > 0) say(`stage ${String(st.k)}: the trace meets the previous wall`);
      if (!wallEdges.has(tr.enceinte.id)) say(`stage ${String(st.k)}: no wall row of ${tr.enceinte.id}`);
      prevWall = line;
    }
    prevSel = b.set.selected;
    prevEdge = b.set.outline;
  }
  // (7) T after the last stage: one field, equal to a full recompute over the gates' roads as S4 laid them and every S5b road.
  const full = fieldT(lattice, [...standing, ...roadsSoFar], slice.field.a);
  let diff = 0;
  for (let i = 0; i < full.T.length; i += 1) if (!Object.is(full.T[i], growth.field.T[i])) diff += 1;
  if (diff > 0) say(`the final T differs from a full recompute at ${String(diff)} nodes`);
  return out;
}

type Pt = { x: number; y: number };

/** The gates' roads as they stand when S5 begins: S3's streets up to their gates, S4's courses beyond them. */
export function coursesOf(g: Pick<Grown, 'slice' | 's4'>): { nodes: number[] }[] {
  const inward = g.slice.gates.map((q) => ({ nodes: (g.slice.routes.find((r) => r.ordinal === q.ordinal)?.nodes ?? []).slice(0, q.routeIndex + 1) }));
  return [...inward, ...g.s4.outward.map((o) => ({ nodes: [...o.nodes] }))];
}

/**
 * The field a ribbon takes its land by, recomputed here (§4.4 S5a): the least cost outside `enclosure` from the first nodes of
 * the roads outside it, a road's edge at 1/a, no edge into or out of the enclosure, one over the water only where a road takes it.
 */
export function ribbonOf(L: Grown['slice']['lattice'], enclosure: Uint8Array, roads: readonly { readonly nodes: readonly number[] }[], a: number): Float64Array {
  const { offsets, targets, weights } = L.graph;
  const steps = new Set(roads.flatMap(({ nodes }) => nodes.slice(1).flatMap((v, i) => [`${String(nodes[i])} ${String(v)}`, `${String(v)} ${String(nodes[i])}`])));
  const wet = (p: Pt, q: Pt): boolean => L.costs.water.faces.some((f) => insideRing(f, p) || insideRing(f, q) || meetings([[p, q]], f).length > 0);
  const T = Float64Array.from(enclosure, (x) => (x === 1 ? 0 : Infinity));
  const todo = [...new Set(roads.flatMap(({ nodes }) => nodes.filter((v, i) => enclosure[v] !== 1 && (enclosure[nodes[i - 1]] === 1 || enclosure[nodes[i + 1]] === 1))))];
  for (const v of todo) T[v] = 0;
  for (let q = 0; q < todo.length; q += 1) {
    const u = todo[q];
    for (let e = offsets[u]; e < offsets[u + 1]; e += 1) {
      const v = targets[e];
      if (enclosure[v] === 1 || !(weights[e] < Infinity)) continue;
      const along = steps.has(`${String(u)} ${String(v)}`);
      const c = T[u] + (along ? weights[e] * (1 / a) : weights[e]);
      if (!(c < T[v]) || (!along && wet(L.points[u], L.points[v]))) continue;
      T[v] = c;
      todo.push(v);
    }
  }
  return T;
}

/** The town's shares of the land outside, from its own stream: the fall, and each road's weight and reach by its place in the list. */
export function sharesOf(site: Site, enclosureCm2: number, st: Pick<GrowthStage, 'k'>, enclosure: Uint8Array, roads: readonly { readonly nodes: readonly number[] }[], old: number): { fall: number; ranked: [number, number][]; weights: number[]; reaches: number[] } {
  const stream = createRng().stream(site.townKey, STAGES.S5 as StageId, CONCERNS['growth.weight'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
  const u = Array.from({ length: 65 }, () => stream.float01());
  const law = site.tables.table('walls');
  const [lo, hi] = law.pair('gateLaw', 'outsideFall');
  const fall = lo + (hi - lo) * u[0];
  const own = [...new Set(gatesOf(enclosure, roads).values())];
  const group = (from: number, to: number): number[] => own.filter((i) => i >= from && i < to).sort((i, j) => u[1 + j] - u[1 + i] || i - j);
  const order = [...group(0, old), ...group(old, roads.length)];
  const asked = site.land.stagesHa.slice(0, st.k).reduce((s, ha) => s + ha * HA, 0) - enclosureCm2;
  let left = order.length;
  const part = (n: number): number => asked * (fall ** (n - 1) / order.slice(0, n).reduce((s, _r, i) => s + fall ** i, 0));
  while (left > 1 && part(left) < law.num('gateLaw', 'outsideLeastHa') * HA) left -= 1;
  const weights = roads.map(() => 0);
  const reaches = roads.map(() => 0);
  const [near, far] = law.pair('gateLaw', 'suburbReachM');
  let w = 1;
  for (const i of order.slice(0, left)) {
    weights[i] = w;
    reaches[i] = Math.round(100 * near + 100 * (far - near) * Math.sqrt(w));
    w *= fall;
  }
  return { fall, ranked: order.map((i) => [i, weights[i]]), weights, reaches };
}

/** The first nodes of the roads outside `enclosure`, each with its road's place, one that two share the earlier one's. */
function gatesOf(enclosure: Uint8Array, roads: readonly { readonly nodes: readonly number[] }[]): Map<number, number> {
  const out = new Map<number, number>();
  roads.forEach(({ nodes }, i) => {
    nodes.forEach((v, j) => {
      if (enclosure[v] !== 1 && (enclosure[nodes[j - 1]] === 1 || enclosure[nodes[j + 1]] === 1) && !out.has(v)) out.set(v, i);
    });
  });
  return out;
}

/**
 * `ribbonOf`'s field with each road's own price a step, 1 ÷ the root of its weight, and its reach (absent: none), and each node's road,
 * recomputed here: the open node of the least value is settled next, of two the lower, and hands on its road.
 */
export function sharedField(L: Grown['slice']['lattice'], enclosure: Uint8Array, roads: readonly { readonly nodes: readonly number[] }[], a: number, weight: readonly number[], reach?: readonly number[]): { T: Float64Array; from: Int32Array } {
  const { offsets, targets, weights } = L.graph;
  const steps = new Set(roads.flatMap(({ nodes }) => nodes.slice(1).flatMap((v, i) => [`${String(nodes[i])} ${String(v)}`, `${String(v)} ${String(nodes[i])}`])));
  const wet = (p: Pt, q: Pt): boolean => L.costs.water.faces.some((f) => insideRing(f, p) || insideRing(f, q) || meetings([[p, q]], f).length > 0);
  const T = Float64Array.from(enclosure, () => Infinity);
  const from = Int32Array.from(enclosure, () => -1);
  const settled = new Uint8Array(enclosure.length);
  // Open nodes by value, ascending, in one sorted list of buckets a metre of cost wide.
  const open = new Map<number, Set<number>>();
  const bucket = (v: number): number => Math.floor(T[v] / 100);
  const put = (v: number): void => {
    const b = open.get(bucket(v)) ?? new Set<number>();
    open.set(bucket(v), b.add(v));
  };
  const first = new Map<number, number>();
  for (const [v, i] of gatesOf(enclosure, roads)) {
    if (!first.has(i)) first.set(i, v);
    if (!(weight[i] > 0)) continue;
    T[v] = 0;
    from[v] = i;
    put(v);
  }
  for (let at = 0, left = open.size > 0; left; ) {
    const here = open.get(at);
    if (here === undefined || here.size === 0) {
      open.delete(at);
      left = open.size > 0;
      at += 1;
      continue;
    }
    let u = -1;
    for (const v of here) if (u < 0 || T[v] < T[u] || (T[v] === T[u] && v < u)) u = v;
    here.delete(u);
    settled[u] = 1;
    // 1 ÷ the weight on millionths, as the kernel's checked division takes it.
    const stretch = Math.sqrt(1_000_000 / (weight[from[u]] * 1_000_000));
    for (let e = offsets[u]; e < offsets[u + 1]; e += 1) {
      const v = targets[e];
      if (settled[v] === 1 || enclosure[v] === 1 || !(weights[e] < Infinity)) continue;
      const along = steps.has(`${String(u)} ${String(v)}`);
      const c = T[u] + (along ? weights[e] * (1 / a) : weights[e]) * stretch;
      if (!(c < T[v]) || (!along && wet(L.points[u], L.points[v]))) continue;
      if (T[v] < Infinity) open.get(bucket(v))?.delete(v);
      T[v] = c;
      from[v] = from[u];
      put(v);
    }
  }
  for (let v = 0; v < T.length; v += 1) {
    if (enclosure[v] === 1) T[v] = 0;
    else if (reach !== undefined && from[v] >= 0) {
      const g = L.points[first.get(from[v]) as number];
      if ((L.points[v].x - g.x) ** 2 + (L.points[v].y - g.y) ** 2 > reach[from[v]] ** 2) T[v] = Infinity;
    }
  }
  return { T, from };
}

/** The ways that stood before stage k's S5b (S4's and the earlier stages' S5b roads); `main`: the primary and through ones alone. */
function standingBefore(g: Grown, k: number, main: boolean): string[] {
  const ways = [...g.s4.network.ways, ...g.growth.stages.filter((s) => s.k < k).flatMap((s) => s.roads.map((r) => r.way))];
  return ways.filter((w) => !main || w.class === 'primary' || w.class === 'through').map((w) => w.id);
}

/** Stage k's boundary as picked: its set laid again with no destination pinned. */
function edgeAsPicked(g: Grown, k: number): readonly Pt[] {
  const st = g.growth.stages[k - 1];
  const b = st.boundary;
  if (b === null) return [];
  return levelSet(b.field, b.threshold.t, st.walled ? { round: { reachCm: 15_000, keep: b.held ?? null, first: false } } : { spanReachCm: 15_000 }).outline;
}

/** How far each vertex of the main roads that stood before stage k lies beyond its edge (cm), along them from their nearest vertex inside it. */
export function alongFromEdge(g: Grown, k: number, wayEdges: Map<string, [Pt, Pt][]> = roleEdges(g.plat, 'way')): Map<string, number> {
  const key = (p: Pt): string => `${String(p.x)},${String(p.y)}`;
  const edge = edgeAsPicked(g, k);
  const beside = new Map<string, Pt[]>();
  for (const [a, b] of standingBefore(g, k, true).flatMap((id) => wayEdges.get(id) ?? [])) {
    beside.set(key(a), [...(beside.get(key(a)) ?? []), b]);
    beside.set(key(b), [...(beside.get(key(b)) ?? []), a]);
  }
  const all = [...new Map([...beside.values()].flat().map((p) => [key(p), p])).values()];
  const out = new Map(all.filter((p) => insideRing(edge, p)).map((p) => [key(p), 0]));
  const todo = all.filter((p) => out.has(key(p)));
  for (let i = 0; i < todo.length; i += 1) {
    const p = todo[i];
    for (const q of beside.get(key(p)) ?? []) {
      const d = (out.get(key(p)) ?? 0) + Math.hypot(p.x - q.x, p.y - q.y);
      if (d >= (out.get(key(q)) ?? Infinity) - 1e-6) continue;
      out.set(key(q), d);
      todo.push(q);
    }
  }
  return out;
}

/** A closed ring's sides. */
function sidesOf(ring: readonly Pt[]): [Pt, Pt][] {
  return ring.map((q, i) => [q, ring[(i + 1) % ring.length]]);
}

/** The closed ring a wall's edges make, from one of its points on. */
export function closedRing(edges: readonly [Pt, Pt][]): Pt[] {
  const key = (p: Pt): string => `${String(p.x)},${String(p.y)}`;
  const beside = new Map<string, Pt[]>();
  for (const [a, b] of edges) {
    beside.set(key(a), [...(beside.get(key(a)) ?? []), b]);
    beside.set(key(b), [...(beside.get(key(b)) ?? []), a]);
  }
  const ring: Pt[] = [];
  const seen = new Set<string>();
  for (let p: Pt | undefined = edges[0]?.[0]; p !== undefined; p = beside.get(key(p))?.find((q) => !seen.has(key(q)))) {
    ring.push(p);
    seen.add(key(p));
  }
  return ring;
}

/** A way's edges in order, one path from each loose end (or round, where it has none). */
function pathsOf(edges: readonly [Pt, Pt][]): Pt[][] {
  const key = (p: Pt): string => `${String(p.x)},${String(p.y)}`;
  const beside = new Map<string, { to: Pt; e: number }[]>();
  edges.forEach(([a, b], e) => {
    for (const [p, q] of [[a, b], [b, a]]) beside.set(key(p), [...(beside.get(key(p)) ?? []), { to: q, e }]);
  });
  const used = new Set<number>();
  const from = [...edges.flat().filter((p) => beside.get(key(p))?.length === 1), ...edges.flat()];
  const out: Pt[][] = [];
  for (const p of from) {
    const path = [p];
    for (let next = beside.get(key(p))?.find((x) => !used.has(x.e)); next !== undefined; next = beside.get(key(path[path.length - 1]))?.find((x) => !used.has(x.e))) {
      used.add(next.e);
      path.push(next.to);
    }
    if (path.length > 1) out.push(path);
  }
  return out;
}

/**
 * The places where the ways pass from one side of a closed ring to the other with no gate on them, each once, written here:
 * a way is cut where it meets the ring, each piece is inside, outside or on the ring's line, and between two pieces on
 * different sides lies one passage, a point or a stretch along the ring.
 */
export function passesOffGates(ways: readonly (readonly [Pt, Pt][])[], ring: readonly Pt[], gates: readonly Pt[]): Set<string> {
  const out = new Set<string>();
  for (const path of ways.flatMap(pathsOf)) {
    let side: boolean | null = null;
    let place: Pt[] = [];
    path.slice(1).forEach((b, i) => {
      const a = path[i];
      const l = Math.hypot(b.x - a.x, b.y - a.y);
      const cuts = [a, ...meetings([[a, b]], ring), b].sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y));
      cuts.slice(1).forEach((q, j) => {
        const p = cuts[j];
        if (l === 0 || Math.hypot(q.x - p.x, q.y - p.y) < 1) return;
        const mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
        if (ringDist(mid, ring) < 0.5) {
          place.push(p, q);
          return;
        }
        const now = insideRing(ring, mid);
        place.push(p);
        if (side !== null && now !== side && !place.some((x) => gates.some((g) => Math.hypot(g.x - x.x, g.y - x.y) < 1.5))) out.add(`(${String(Math.round(place[0].x))}, ${String(Math.round(place[0].y))})`);
        side = now;
        place = [];
      });
    });
  }
  return out;
}

/** The land of a node set, counted here: its interior dry nodes' cells (cm²). */
function landOfNodes(lattice: Grown['slice']['lattice'], set: Uint8Array): number {
  let n = 0;
  for (let i = 0; i < set.length; i += 1) if (set[i] === 1 && lattice.interior[i] === 1 && lattice.water[i] === 0) n += 1;
  return n * lattice.cellAreaCm2;
}

/** The largest outward turn at a vertex of a ring (degrees) of those `asked`, whichever way round it runs. */
export function sharpest(ring: readonly Pt[], asked: (q: Pt) => boolean = () => true): number {
  let twice = 0;
  for (const [a, b] of sidesOf(ring)) twice += a.x * b.y - b.x * a.y;
  let most = 0;
  ring.forEach((b, i) => {
    const a = ring[(i + ring.length - 1) % ring.length];
    const c = ring[(i + 1) % ring.length];
    const turn = (Math.atan2((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x), (b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y)) * 180) / Math.PI;
    if (asked(b)) most = Math.max(most, twice > 0 ? turn : -turn);
  });
  return most;
}

/** The compass bearing (cdeg, clockwise from north) of a direction, and the angle between two bearings. */
function compass(dx: number, dy: number): number {
  return ((Math.round((Math.atan2(dx, dy) * 18_000) / Math.PI) % 36_000) + 36_000) % 36_000;
}
export function gapOf(a: number, b: number): number {
  const d = Math.abs(a - b) % 36_000;
  return d > 18_000 ? 36_000 - d : d;
}

/**
 * The places a later road could have left stage k at, found here from the arena and the lattice alone (§4.4 S5b): the
 * crossed edges within 35° of radial whose outside node reaches the frame and whose inside node is reached in the ring from
 * a standing road's vertex inside the edge, or, on an unwalled stage, whose outside node is reached from one outside it —
 * over no water, no deck and no edge a standing road crosses. The standing roads are those before stage k's S5b; a vertex
 * that is a junction or a gate starts none, nor one within the last wall's clearance.
 */
export function approachable(g: Grown, k: number, clearCm: number, wayEdges: Map<string, [Pt, Pt][]> = roleEdges(g.plat, 'way')): { edge: readonly [number, number]; bearingCdeg: number; outside: boolean }[] {
  const st = g.growth.stages[k - 1];
  const b = st.boundary;
  if (b === null) return [];
  const L = g.slice.lattice;
  const sel = b.set.selected;
  const before = g.growth.stages.filter((s) => s.k < k);
  const wall = before.map((s) => s.wall).filter((w) => w !== null).at(-1) ?? [];
  const inner = before.filter((s) => s.boundary !== null).at(-1)?.boundary?.set.selected ?? new Uint8Array(sel.length);
  const clear = (p: Pt): boolean => !insideRing(wall, p) && ringDist(p, wall) > clearCm;
  const standing = [...g.s4.network.ways.map((w) => w.id), ...before.flatMap((s) => s.roads.map((r) => r.way.id))].flatMap((id) => wayEdges.get(id) ?? []);
  const late = new Set(g.growth.stages.filter((s) => s.k >= k).flatMap((s) => s.roads.flatMap((r) => [r.from.junction, r.end])));
  const barred = new Set([...g.growth.junctions.filter((j) => !late.has(j.id)).flatMap((j) => verticesWith(g.plat, 'junction', j.id)), ...before.flatMap((s) => s.gates).flatMap((x) => verticesWith(g.plat, 'gate', x.id))].map((p) => `${String(p.x)},${String(p.y)}`));
  const reach2 = L.spacingCm * L.spacingCm;
  const starts = [...new Map(standing.flat().map((p) => [`${String(p.x)},${String(p.y)}`, p])).entries()].filter(([key, p]) => !barred.has(key) && clear(p)).map(([, p]) => p);
  // The standing roads' sides by the square of 100 m they touch, so that an edge asks only those beside it.
  const cell = 10_000;
  const cells = new Map<string, [Pt, Pt][]>();
  for (const s of standing) {
    for (let x = Math.floor(Math.min(s[0].x, s[1].x) / cell); x <= Math.floor(Math.max(s[0].x, s[1].x) / cell); x += 1)
      for (let y = Math.floor(Math.min(s[0].y, s[1].y) / cell); y <= Math.floor(Math.max(s[0].y, s[1].y) / cell); y += 1) cells.set(`${String(x)},${String(y)}`, [...(cells.get(`${String(x)},${String(y)}`) ?? []), s]);
  }
  const open = (u: number, d: number): boolean => {
    const e = L.slot[6 * u + d];
    if (e === -1 || g.growth.rg.deckOf[e] !== -1 || !(L.graph.weights[e] < Infinity)) return false;
    const a = L.points[u];
    const c = L.points[L.adjacency[6 * u + d]];
    const near = new Set([a, c, { x: a.x, y: c.y }, { x: c.x, y: a.y }].flatMap((p) => cells.get(`${String(Math.floor(p.x / cell))},${String(Math.floor(p.y / cell))}`) ?? []));
    for (const [p, q] of near) if (cross(a, c, p, q) !== null) return false;
    return true;
  };
  const flood = (from: number[], within: (i: number) => boolean): Set<number> => {
    const out = new Set(from);
    const todo = [...out];
    for (let u = todo.pop(); u !== undefined; u = todo.pop()) {
      for (let d = 0; d < 6; d += 1) {
        const v = L.adjacency[6 * u + d];
        if (v === -1 || out.has(v) || !within(v) || !open(u, d)) continue;
        out.add(v);
        todo.push(v);
      }
    }
    return out;
  };
  const ring = (i: number): boolean => sel[i] === 1 && inner[i] !== 1 && L.interior[i] === 1 && L.water[i] === 0 && clear(L.points[i]);
  const outer = (i: number): boolean => sel[i] !== 1 && L.water[i] === 0;
  const beside = (inside: boolean, within: (i: number) => boolean): number[] => {
    const from = starts.filter((p) => insideRing(b.set.outline, p) === inside);
    return L.points.flatMap((q, i) => (within(i) && from.some((p) => (p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y) <= reach2) ? [i] : []));
  };
  const inTown = flood(beside(true, ring), ring);
  const outTown = st.walled ? new Set<number>() : flood(beside(false, outer), outer);
  const toFrame = flood(L.points.flatMap((_q, i) => (L.rim[i] === 1 && outer(i) ? [i] : [])), outer);
  const c = g.site.centre;
  return b.set.contourEdges.flatMap(([u, v], i) => {
    if (L.interior[u] !== 1 || L.water[u] !== 0 || !toFrame.has(v)) return [];
    const e = { x: L.points[v].x - L.points[u].x, y: L.points[v].y - L.points[u].y };
    const r = { x: b.set.contour[i].x - c.x, y: b.set.contour[i].y - c.y };
    if (e.x * r.x + e.y * r.y < Math.cos((35 * Math.PI) / 180) * Math.hypot(e.x, e.y) * Math.hypot(r.x, r.y)) return [];
    const inside = inTown.has(u) && open(u, [0, 1, 2, 3, 4, 5].find((d) => L.adjacency[6 * u + d] === v) ?? 0);
    if (!inside && !outTown.has(v)) return [];
    const at = inside ? b.set.contour[i] : L.points[v];
    return [{ edge: [u, v] as const, bearingCdeg: compass(at.x - c.x, at.y - c.y), outside: !inside }];
  });
}

/**
 * The meetings of one way's edges with a closed ring (two within 1 cm once), each marked a crossing when the way passes
 * from one side of the ring to the other there — read 5 cm along the way on each side of it (along its edge, or along
 * the way's two edges at a vertex it meets the ring at; a vertex with one edge or more than two is a crossing) — and a
 * graze when both sides lie on one side of the ring.
 */
export function wayMeetings(edges: readonly [Pt, Pt][], ring: readonly Pt[]): { at: Pt; crossing: boolean }[] {
  const same = (a: Pt, b: Pt): boolean => Math.hypot(a.x - b.x, a.y - b.y) < 0.5;
  const toward = (from: Pt, to: Pt, d: number): Pt => {
    const l = Math.hypot(to.x - from.x, to.y - from.y);
    const s = Math.min(d, l / 2) / l;
    return { x: from.x + s * (to.x - from.x), y: from.y + s * (to.y - from.y) };
  };
  return meetings(edges, ring).map((at) => {
    const ends = edges.flatMap(([a, b]) => (same(a, at) ? [b] : same(b, at) ? [a] : []));
    let sides: [Pt, Pt] | null = null;
    if (ends.length === 2) sides = [toward(at, ends[0], 5), toward(at, ends[1], 5)];
    else if (ends.length === 0) {
      const e = edges.find(([a, b]) => segDist(at, a, b) < 0.5);
      if (e !== undefined) sides = [toward(at, e[0], 5), toward(at, e[1], 5)];
    }
    return { at, crossing: sides === null || insideRing(ring, sides[0]) !== insideRing(ring, sides[1]) };
  });
}

/**
 * Stage k's c recounted independently of the code under test (§4.4 S5b: the times the existing arterials cross the new
 * boundary): the crossings (`wayMeetings`; a graze no crossing, C-0452 (9)) — or, with `what` 'meetings', every
 * meeting — read from the arena's `way` edge rows and counted per way, of the ways that stood before stage k's S5b (S4's
 * and the earlier stages' S5b roads) with the stage's boundary as picked: S3's level set at the stage's threshold over
 * its union field — a walled stage's rounded over the enclosure it held, an unwalled one's with water between two banks —,
 * no destination pinned. A ribbon's: the main ways' with the edge of the last stage before it that holds land, a place where a
 * street and its road beyond the gate meet that edge once. 0 for a folded stage.
 */
export function recountC(g: Grown, k: number, wayEdges: Map<string, [Pt, Pt][]> = roleEdges(g.plat, 'way'), what: 'crossings' | 'meetings' = 'crossings'): number {
  const st = g.growth.stages[k - 1];
  const b = st.boundary;
  if (b === null) return 0;
  if (!st.walled) {
    const before = [...g.growth.stages].reverse().find((s) => s.k < k && s.boundary !== null)?.boundary?.set.outline ?? [];
    const at = standingBefore(g, k, true).flatMap((id) => wayMeetings(wayEdges.get(id) ?? [], before).filter((m) => what === 'meetings' || m.crossing).map((m) => m.at));
    return at.filter((p, i) => at.slice(0, i).every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= 1.5)).length;
  }
  const outline = edgeAsPicked(g, k);
  const standing = standingBefore(g, k, false);
  let c = 0;
  for (const id of standing) c += wayMeetings(wayEdges.get(id) ?? [], outline).filter((m) => what === 'meetings' || m.crossing).length;
  return c;
}

/**
 * The rim node the radial bearing from p meets (written here, independent of the code under test): the ray from p at
 * the compass bearing (cdeg), walked in one-spacing steps until it leaves the frame, then the rim node nearest that
 * point.
 */
export function rimAt(lattice: Grown['slice']['lattice'], p: Pt, bearingCdeg: number): number {
  const th = ((9_000 - bearingCdeg) * Math.PI) / 18_000;
  const f = lattice.frame;
  let x = p.x;
  let y = p.y;
  while (x > f.minX && x < f.maxX && y > f.minY && y < f.maxY) {
    x += Math.cos(th) * lattice.spacingCm;
    y += Math.sin(th) * lattice.spacingCm;
  }
  let best = -1;
  let bestD = Infinity;
  for (let i = 0; i < lattice.points.length; i += 1) {
    if (lattice.rim[i] !== 1) continue;
    const d = Math.hypot(lattice.points[i].x - x, lattice.points[i].y - y);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}

/** §13.2's S5b statistics on a grown run: primary length per km² of the town's land, the share of gates on primaries. */
export function s5bStatistics(g: Grown): { primaryKmPerKm2: number; gateShare: number; gates: number } {
  const plat = g.plat;
  const ways = g.growth.ways;
  const edges = roleEdges(plat, 'way');
  const last = [...g.growth.stages].reverse().find((s) => s.boundary !== null);
  const ring = last?.boundary?.set.outline ?? g.slice.levelSet.outline;
  let len = 0;
  for (const w of ways) {
    if (w.class !== 'primary' && w.class !== 'through') continue;
    len += lengthInside(edges.get(w.id) ?? [], ring);
  }
  const km2 = area(ring) / 1e10;
  let gates = 0;
  let onPrimary = 0;
  for (const st of g.growth.stages) {
    for (const x of st.gates) {
      if (x.kind !== 'main') continue;
      gates += 1;
      const v = verticesWith(plat, 'gate', x.id);
      if (v.length !== 1) continue;
      const p = v[0];
      const on = ways.some((w) => (w.class === 'primary' || w.class === 'through') && (edges.get(w.id) ?? []).some(([a, b]) => segDist(p, a, b) < 1));
      if (on) onPrimary += 1;
    }
  }
  return { primaryKmPerKm2: len / 100_000 / km2, gateShare: gates === 0 ? 0 : onPrimary / gates, gates };
}
