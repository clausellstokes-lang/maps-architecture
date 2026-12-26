// count.mts <out dir> <towns: kind:a-b,kind:a,...> [i/n]: S1 to S4 (S5 too with UPTO=S5) of each town and the count of the faults of its first main streets, one JSON file a town.
// A town whose file stands is passed over, so a stopped run goes on where it was.
import { createRegistry, registerBase, run, baseArena } from '@plat/layout';
import { stageText, levelDigest, isVertexLive, isHalfEdgeLive, rowKey, rowsOn, outgoing } from '@plat/kernel';
import { tableView } from '@plat/tables';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { blueprint } from './towns.lib.mts';
const B = import.meta.resolve('@plat/layout').replace(/index\.ts$/, '');
const S = await import(B + 'backbone/stage.ts');
const { routeGraph } = await import(B + 'backbone/route.ts');
const { segmentMeetsRing } = await import(B + 'siting/geom.ts');
const { hydroCellsLimit } = await import(B + 'pipeline/base.ts');
const { riverStrategy } = await import(import.meta.resolve('@plat/site'));
const WAYS = tableView().table('ways');
const [outDir, specs, part = '0/1'] = process.argv.slice(2);
const UPTO = process.env.UPTO ?? 'S4';
const DUMP = process.env.DUMP === '1';
mkdirSync(outDir, { recursive: true });
const [pi, pn] = part.split('/').map(Number);
const towns = specs.split(',').flatMap((x) => { const [k, r] = x.split(':'); const [a, b = a] = r.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => `${k}:${a + i}`); }).filter((_t, i) => i % pn === pi);
type XY = { x: number; y: number };
const hex = (h: any): string => (h === undefined ? 'none' : [...h].map((x: number) => (x >>> 0).toString(16).padStart(8, '0')).join('').slice(0, 24));
const md = (v: unknown): string => createHash('sha256').update(JSON.stringify(v) ?? 'none').digest('hex').slice(0, 24);
const key = (p: XY): string => `${p.x},${p.y}`;
const dist = (a: XY, b: XY): number => Math.hypot(a.x - b.x, a.y - b.y);
const segDist = (p: XY, a: XY, b: XY): number => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy; const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
const o2 = (a: XY, b: XY, c: XY): number => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
const cross = (a: XY, b: XY, c: XY, d: XY): XY | null => { if (o2(a, b, c) * o2(a, b, d) > 0 || o2(c, d, a) * o2(c, d, b) > 0) return null; const rx = b.x - a.x, ry = b.y - a.y, sx = d.x - c.x, sy = d.y - c.y, den = rx * sy - ry * sx; if (den === 0) return null; const t = ((c.x - a.x) * sy - (c.y - a.y) * sx) / den; if (t < 0 || t > 1) return null; return { x: a.x + t * rx, y: a.y + t * ry }; };

/** The ways' lines read from the arena, each in its order; null where a way branches. */
function wayLines(p: any, ids: string[]): { lines: Map<string, XY[]>; branched: string[] } {
  const by = new Map<string, [XY, XY][]>();
  const at = (v: number): XY => ({ x: p.vertices.x[v], y: p.vertices.y[v] });
  for (let h = 0; h < 2 * p.slots.pair.top; h += 2) { if (!isHalfEdgeLive(p, h)) continue; for (const r of rowsOn(p, 'edge', h)) { const k = rowKey(p, r); if (k.role !== 'way') continue; const l = by.get(k.entity as string) ?? []; l.push([at(p.halfEdges.origin[h]), at(p.halfEdges.origin[h ^ 1])]); by.set(k.entity as string, l); } }
  const lines = new Map<string, XY[]>(); const branched: string[] = [];
  for (const id of ids) {
    const adj = new Map<string, XY[]>(); for (const [a, b] of by.get(id) ?? []) for (const [u, v] of [[a, b], [b, a]]) adj.set(key(u), [...(adj.get(key(u)) ?? []), v]);
    const ends = [...adj].filter(([, l]) => l.length === 1); if (ends.length !== 2 || [...adj].some(([, l]) => l.length > 2)) { branched.push(id); continue; }
    const [x, y] = ends[0][0].split(',').map(Number); const out: XY[] = [{ x, y }]; let prev = '';
    for (;;) { const c = out[out.length - 1]; const n = (adj.get(key(c)) as XY[]).find((q) => key(q) !== prev); if (n === undefined) break; prev = key(c); out.push(n); }
    lines.set(id, out);
  }
  return { lines, branched };
}

for (const town of towns) {
  const file = `${outDir}/${town.replace(':', '-')}.json`;
  if (existsSync(file)) continue;
  const [name, seedText] = town.split(':');
  const t0 = performance.now();
  const reg = createRegistry(); registerBase(reg);
  const bp = blueprint(name);
  if (bp.river === 'coarse') reg.river.set('coarse', { rivers(b: any, t: any, w: any, ctx: any, k: any) { return riverStrategy({ hydroCoarsen: true, hydroCellsLimit: hydroCellsLimit(t, ctx.tables, ctx.rung.rung) }).rivers(b, t, w, ctx, k); } } as never);
  const stages = (reg.products.get('base') as any).stages;
  const log: string[] = []; const ids = stages.map((s: any) => stageText(s.id));
  stages.forEach((s: any, i: number) => { if (i > ids.indexOf(UPTO)) stages[i] = { ...s, inputsOf: () => null }; else stages[i] = { ...s, run: (a: any, c: any) => { const r = s.run(a, c); if (!r.ok) log.push(`${ids[i]} ${r.code} ${r.detail}`); return r; } }; });
  let model: any; let report: any; let thrown = '';
  try { ({ model, report } = run(reg, { ...bp, seed: Number(seedText) } as never, { kind: 'all' }, { arenas: () => [baseArena(bp)] }) as any); } catch (e) { thrown = String((e as Error).stack).slice(0, 600); }
  const row: any = { town, thrown, log, seconds: +((performance.now() - t0) / 1000).toFixed(1) };
  const save = (): void => { writeFileSync(file + '.part', JSON.stringify(row) + '\n'); renameSync(file + '.part', file); console.log(town, row.seconds, JSON.stringify(row.sum ?? row.log)); };
  const s4 = model?.data.get('s4');
  if (model !== undefined) { row.roots = Object.fromEntries([...model.stageRoots].map(([k, v]: any) => [k, hex(v)])); row.bugs = report.bugs.map((b: any) => `${b.cls}@${b.stage}`); row.refusals = [...model.refusals].map(([k, v]: any) => `${k} ${v.code} ${v.detail}`.slice(0, 300)); }
  if (s4 === undefined) { save(); continue; }
  const slice = model.data.get('s3.slice'); const commit = model.data.get('s3.commit');
  const p = model.plats.get('ground/0'); const lat = slice.lattice; const f = lat.frame; const step = lat.spacingCm;
  row.digest = md([[0, 1, 2, 3, 4].map((l) => hex(levelDigest(p, l as never))), s4.network, s4.bridges, s4.gates, s4.spines, s4.chainWay, s4.classes, s4.report, s4.outward, s4.routes]);
  row.s3 = md([slice.routes, slice.gates]);
  const g = s4.graph; const nodeAt = (v: number): XY => g.nodes[v].at;
  // The arena's vertices where three way edges or more, or edges of two ways, meet.
  const kindOf = new Map(s4.network.junctions.map((j: any) => [j.id, j.kind]));
  const arms = new Map<string, { way: string; to: XY }[]>(); const jRow = new Map<string, string>(); const jAt = new Map<string, XY>();
  for (let v = 0; v < p.slots.vertex.top; v += 1) { if (!isVertexLive(p, v)) continue; for (const r of rowsOn(p, 'vertex', v)) { const k = rowKey(p, r); if (k.role === 'junction' && kindOf.has(k.entity as string)) { jRow.set(`${p.vertices.x[v]},${p.vertices.y[v]}`, k.entity as string); jAt.set(k.entity as string, { x: p.vertices.x[v], y: p.vertices.y[v] }); } } }
  const { lines, branched } = wayLines(p, s4.network.ways.filter((w: any) => w.growthStage === 1).map((w: any) => w.id));
  for (const [id, l] of lines) for (let i = 0; i + 1 < l.length; i += 1) for (const [a, b] of [[l[i], l[i + 1]], [l[i + 1], l[i]]]) arms.set(key(a), [...(arms.get(key(a)) ?? []), { way: id, to: b }]);
  const noJunction: any[] = []; const noKind: any[] = []; let least = 180; const acute: any[] = [];
  for (const [k, as] of arms) {
    if (as.length < 3 && new Set(as.map((a) => a.way)).size < 2) continue;
    const j = jRow.get(k);
    if (j === undefined) noJunction.push({ at: k, ways: [...new Set(as.map((a) => a.way))], arms: as.length });
    else if (as.length >= 3 && !['T', 'X', 'Y'].includes(kindOf.get(j) as string)) noKind.push({ at: k, kind: kindOf.get(j), arms: as.length });
    if (as.length >= 3) { const [x, y] = k.split(',').map(Number); const b = as.map((a) => (Math.atan2(a.to.y - y, a.to.x - x) * 180) / Math.PI).sort((u, v) => u - v); for (let i = 0; i < b.length; i += 1) { const d = i + 1 < b.length ? b[i + 1] - b[i] : b[0] + 360 - b[i]; least = Math.min(least, d); if (d < 29.5) acute.push({ at: k, deg: +d.toFixed(1), kind: j === undefined ? null : kindOf.get(j) }); } }
  }
  // The same read on the committed courses: two chains that meet off a node they share, and an end of one within 26 cm of another.
  const crossings: any[] = []; const near: any[] = [];
  const cs = g.chains;
  for (let i = 0; i < cs.length; i += 1) for (let j = 0; j < cs.length; j += 1) {
    if (i === j) continue;
    const [P, Q] = [s4.spines[i], s4.spines[j]]; const shared = [cs[i].nodes[0], cs[i].nodes.at(-1)].filter((n) => n === cs[j].nodes[0] || n === cs[j].nodes.at(-1)).map(nodeAt);
    if (j > i) for (let m = 0; m + 1 < P.length; m += 1) for (let n = 0; n + 1 < Q.length; n += 1) { const x = cross(P[m], P[m + 1], Q[n], Q[n + 1]); if (x !== null && !shared.some((e) => dist(e, x) < 1)) crossings.push({ at: [Math.round(x.x), Math.round(x.y)], chains: [i, j], routes: [cs[i].routes, cs[j].routes].map((r: number[]) => r.map((q) => g.routes[q].id)), offShared: shared.length === 0 ? null : Math.round(Math.min(...shared.map((e) => dist(e, x)))), ends: [m === 0 || m + 2 === P.length, n === 0 || n + 2 === Q.length] }); }
    for (const e of [P[0], P[P.length - 1]]) { if (shared.some((s) => dist(s, e) < 1)) continue; let d = Infinity; for (let n = 0; n + 1 < Q.length; n += 1) d = Math.min(d, segDist(e, Q[n], Q[n + 1])); if (d <= 26 && !crossings.some((c) => dist({ x: c.at[0], y: c.at[1] }, e) < 1)) near.push({ at: [e.x, e.y], d: +d.toFixed(1), chains: [i, j] }); }
  }
  // A junction's vertex that does not stand where the graph has it (a pin laid onto another line).
  const moved = [...jAt].filter(([, a]) => !g.nodes.some((n: any) => n.at.x === a.x && n.at.y === a.y)).map(([id, a]) => ({ id, kind: kindOf.get(id), at: [a.x, a.y] }));
  // The separation: the runs along one way nearer to another than the pair's separation, off the other's junctions and their shared vertices.
  const cls = new Map(s4.network.ways.map((w: any) => [w.id, w.class])); const runs: any[] = [];
  // Where a run lies: metres from the plaza and from the nearest gate at its nearest, the kinds of part of the two ways, and how much of the lattice course beside it is held.
  const partOf = (id: string): string => [...new Set(s4.chainWay.flatMap((w: string, i: number) => (w === id ? g.chains[i].routes.map((r: number) => g.routes[r].part[0]) : [])))].sort().join('');
  const heldPts = g.nodes.filter((n: any) => n.held || n.pin === 'gate').map((n: any) => n.at);
  const where = (q: XY[], a: string, b: string): any => { const ring = slice.plaza.ring; let pd = Infinity; let gd = Infinity; let hd = 0; for (const x of q) { for (let i = 0; i < ring.length; i += 1) pd = Math.min(pd, segDist(x, ring[i], ring[(i + 1) % ring.length])); for (const y of slice.gates) gd = Math.min(gd, dist(x, y.at)); if (heldPts.some((h: XY) => dist(h, x) < step / 2)) hd += 1; } return { plaza: Math.round(pd / 100), gate: Math.round(gd / 100), parts: partOf(a) + '/' + partOf(b), held: +(hd / q.length).toFixed(2) }; };
  const deg = new Map([...arms].map(([k, a]) => [k, a.length]));
  for (const [A, line] of lines) for (const [Bw, other] of lines) {
    if (A === Bw) continue;
    const sep = Math.max(WAYS.num(cls.get(A) as string, 'separationM'), WAYS.num(cls.get(Bw) as string, 'separationM')) * 100;
    const va = new Set(line.map(key)); const excl = other.filter((q) => va.has(key(q)) || deg.get(key(q)) !== 2);
    let len = 0; let from: XY | null = null; let low = Infinity; let seen: XY[] = [];
    const close = (): void => { if (len > step) runs.push({ m: Math.round(len / 100), way: A, by: Bw, from: from === null ? null : [Math.round(from.x), Math.round(from.y)], low: Math.round(low), sep, ...where(seen, A, Bw) }); len = 0; from = null; low = Infinity; seen = []; };
    for (let i = 0; i + 1 < line.length; i += 1) { const [a, b] = [line[i], line[i + 1]]; const l = dist(a, b); const n = Math.max(1, Math.ceil(l / 100));
      for (let s = 0; s < n; s += 1) { const q = { x: a.x + ((b.x - a.x) * s) / n, y: a.y + ((b.y - a.y) * s) / n }; let d = Infinity; for (let m = 0; m + 1 < other.length; m += 1) d = Math.min(d, segDist(q, other[m], other[m + 1])); if (d < sep && !excl.some((e) => dist(e, q) < sep)) { len += l / n; low = Math.min(low, d); from ??= q; seen.push(q); } else close(); } }
    close();
  }
  // The roads out: length against the straight line, where they end, on which bank.
  const rg = routeGraph(lat, S.heightsOf(slice.site, lat.points)); const G = lat.graph; const faces = lat.costs.water.faces;
  const bank = new Int32Array(G.n).fill(-1); const sizes: number[] = [];
  for (let s = 0; s < G.n; s += 1) { if (bank[s] !== -1) continue; const c = sizes.length; bank[s] = c; const q = [s]; for (let h = 0; h < q.length; h += 1) for (let e = G.offsets[q[h]]; e < G.offsets[q[h] + 1]; e += 1) { const v = G.targets[e]; if (bank[v] === -1 && G.weights[e] < Infinity && rg.deckOf[e] === -1) { bank[v] = c; q.push(v); } } sizes.push(q.length); }
  const outside = Uint8Array.from(slice.levelSet.selected, (x: number) => (x === 1 ? 0 : 1));
  const dryAt = (u: number): boolean => S.frameEnds(lat.points[u], lat.points[u], slice.site.frameRing, step).every((e: any) => !faces.some((r: any) => segmentMeetsRing(r, lat.points[u], e.at)));
  const toFrame = (q: XY): number => Math.min(q.x - f.minX, f.maxX - q.x, q.y - f.minY, f.maxY - q.y);
  const roads = s4.outward === undefined ? [] : s4.routes.filter((r: any) => r.part === 'outward').map((r: any) => {
    const pts = r.points.map((q: any) => q.at); let L = 0; for (let i = 0; i + 1 < pts.length; i += 1) L += dist(pts[i], pts[i + 1]);
    const end = pts.at(-1); const straight = dist(pts[0], end); const ordinal = Number(r.from.id.split(':')[1]); const nodes = s4.outward.find((o: any) => o.ordinal === ordinal).nodes; const given = slice.routes.find((q: any) => q.ordinal === ordinal).nodes.at(-1);
    const short = toFrame(end); const o: any = { id: r.id, m: Math.round(L / 100), ratio: +(L / straight).toFixed(2), short: Math.round(short), banks: [bank[nodes[0]], bank[nodes.at(-1)], bank[given]].map((b) => (b === bank[nodes[0]] ? 'own' : `other${sizes[b]}`)), target: s4.report.rungs.filter((q: any) => q.route === r.id).at(-1)?.target ?? (nodes.at(-1) === given ? 'given' : 'cut'), end: [end.x, end.y] };
    if (short > 100 && S.frameEnds !== undefined) { const n = S.rimByGround(rg, nodes.at(-1), nodes.at(-1), outside, dryAt); o.dryRim = n === -1 || !dryAt(n) ? null : Math.round(dist(lat.points[n], end) / 100); }
    return o;
  });
  row.found = { noJunction, noKind, acute, crossings, near, moved, runs, roads, branched };
  row.unserved = s4.report.unserved; row.chains = cs.length; row.unsmoothed = s4.report.unsmoothed; row.merges = s4.report.merges.length; row.folds = s4.report.folds.length; row.least = +least.toFixed(1); row.keptApart = s4.report.keptApart.map((k: any) => k.why);
  row.sum = { noJ: noJunction.length, cross: crossings.length, near: near.length, moved: moved.length, noKind: noKind.length, runs: runs.length, short: roads.filter((r: any) => r.short > 100).length, long: roads.filter((r: any) => r.ratio > 3).length, uns: `${row.unsmoothed}/${row.chains}` };
  if (UPTO === 'S5') { const gr = model.data.get('s5.growth'); row.s5 = gr === undefined ? null : gr.stages.flatMap((s: any) => s.roads.map((r: any) => ({ way: r.way.id, points: r.points.map((q: any) => [q.x, q.y]), short: Math.round(toFrame(r.points.at(-1))), nodes: r.nodes }))); }
  if (DUMP) row.dump = { faces: faces.map((r: any) => r.map((q: XY) => [q.x, q.y])), frame: f, wall: commit.traced.line.map((q: XY) => [q.x, q.y]), plaza: slice.plaza.ring.map((q: XY) => [q.x, q.y]), routes: s4.routes.map((r: any) => ({ id: r.id, p: r.points.map((q: any) => [q.at.x, q.at.y, q.pin ?? (q.held ? 'h' : '')]) })), graphRoutes: g.routes.map((r: any) => ({ id: r.id, p: r.points.map((q: any) => [q.at.x, q.at.y, q.pin ?? (q.held ? 'h' : '')]) })), spines: s4.spines, given: slice.routes, report: s4.report };
  row.seconds = +((performance.now() - t0) / 1000).toFixed(1);
  save();
}
