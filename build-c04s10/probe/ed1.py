p='packages/layout/test/growth/s5ab/checks.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r("""// its course; and of the later roads, how far apart they leave and that none crosses its stage's edge twice.
""","""// its course; and of the later roads, how far apart they leave and that none crosses its stage's edge twice. Since S10: the
// field of a ribbon, recomputed here, its count and its crossings on the edge before it; where a forked road starts and that it
// meets its stage's edge nowhere; and that no two roads of an unwalled stage leave one vertex.
""")
r("""type Pt = { x: number; y: number };
""","""type Pt = { x: number; y: number };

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
""")
r("[...g.s4.outward, ...roadsSoFar], st.regime);","[...g.s4.outward, ...roadsSoFar], g.site.tables.table('regimes').num(st.regime, 'a'));") 
r("ribbonOf(g, prevSel","ribbonOf(lattice, prevSel")
r("""  for (const st of growth.stages) {
    if (st.k === 1) continue;
""","""  for (const st of growth.stages) {
    if (st.k === 1) continue;
    const leaves = st.roads.map((r) => `${String(r.from.at.x)},${String(r.from.at.y)}`);
    if (!st.walled && new Set(leaves).size < leaves.length) say(`stage ${String(st.k)}: two of its roads leave one vertex`);
""")
r("        for (const x of forkBreaks(g, st.k, r, wayEdges)) say(`${r.way.id}: ${x}`);\n","""        // It parts from a standing main road's vertex 60 m or more beyond the edge along it.
        if (st.walled) say(`${r.way.id}: a forked road of a walled stage`);
        const beyond = alongFromEdge(g, st.k, wayEdges).get(`${String(r.from.at.x)},${String(r.from.at.y)}`);
        if (beyond === undefined || beyond < 6_000 - 1e-6) say(`${r.way.id}: starts ${String(beyond)} cm beyond the edge along the standing main roads`);
""")
r(""" * and the earlier stages' S5b roads) with the stage's boundary as picked: S3's level set at the stage's threshold over
 * its union field — a walled stage's rounded over the enclosure it held, an unwalled one's with water between two banks —,
 * no destination pinned. 0 for a folded stage.
 */""",""" * and the earlier stages' S5b roads) with the stage's boundary as picked: S3's level set at the stage's threshold over
 * its union field — a walled stage's rounded over the enclosure it held, an unwalled one's with water between two banks —,
 * no destination pinned. A ribbon's: the main ways' with the edge of the last stage before it that holds land, a place where a
 * street and its road beyond the gate meet that edge once. 0 for a folded stage.
 */""")
r("""  const outline = levelSet(b.field, b.threshold.t, st.walled ? { round: { reachCm: 15_000, keep: b.held ?? null, first: false } } : { spanReachCm: 15_000 }).outline;
  const standing = [...g.s4.network.ways.map((w) => w.id), ...g.growth.stages.filter((s) => s.k < k).flatMap((s) => s.roads.map((r) => r.way.id))];
  let c = 0;
""","""  if (!st.walled) {
    const before = [...g.growth.stages].reverse().find((s) => s.k < k && s.boundary !== null)?.boundary?.set.outline ?? [];
    const at = standingBefore(g, k, true).flatMap((id) => wayMeetings(wayEdges.get(id) ?? [], before).filter((m) => what === 'meetings' || m.crossing).map((m) => m.at));
    return at.filter((p, i) => at.slice(0, i).every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= 1.5)).length;
  }
  const outline = edgeAsPicked(g, k);
  const standing = standingBefore(g, k, false);
  let c = 0;
""")
open(p,'w').write(s)
