// The closing check's own probe of LINE 2 (lane check/M0-c-03-close-s6): two or three simple courses from one attach point, walks on a 12.5 m lattice that may
// share nodes; every lattice node is jittered by up to 2 m, the same for every street that passes it (so streets share points, cross and run side by side);
// one inner point in four held. Each town goes (1) to foldParallel at a separation of 15 m and a step of 12.5 m, (2) to arterialGraph at a merge distance of 20 m. Counted per town: a pin or a held point of a street as given that the street as returned no longer has (at its place, or for the merge at
// the place the merge moved it to), a street returned that visits a point twice, and the merges kept apart as 'crossing'.
//   node --conditions=plat-source --import <tsx loader> probe2.mts <mirror plat dir> <out.jsonl> <first seed> <count>
import { appendFileSync } from 'node:fs';
const [plat, out, first, count] = process.argv.slice(2);
const { foldParallel, arterialGraph } = await import(`${plat}/packages/layout/src/backbone/graph.ts`);
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
function walk(r: () => number, n: number, bias: number): [number, number][] {
  for (let tries = 0; tries < 50; tries += 1) {
    const pts: [number, number][] = [[0, 0]];
    const seen = new Set<string>(['0,0']);
    let d = bias;
    while (pts.length < n) {
      const nd = (d + [0, 0, 0, 1, -1, 1, -1, 2, -2][Math.floor(r() * 9)] + 8) % 8;
      const [x, y] = pts[pts.length - 1];
      const q: [number, number] = [x + DIRS[nd][0], y + DIRS[nd][1]];
      if (seen.has(`${q[0]},${q[1]}`)) break;
      seen.add(`${q[0]},${q[1]}`); pts.push(q); d = nd;
    }
    if (pts.length === n) return pts;
  }
  return [];
}
const key = (p: { x: number; y: number }): string => `${p.x},${p.y}`;
const tally = { towns: 0, foldLost: 0, foldTwice: 0, folds: 0, mergeLost: 0, mergeTwice: 0, merges: 0, crossing: 0, foldThrew: 0, mergeThrew: 0, gateLostFold: 0 };
for (let seed = Number(first); seed < Number(first) + Number(count); seed += 1) {
  const r = rng(seed * 7919 + 13);
  const jit = (x: number, y: number, c: number): number => Math.round((rng((x * 73856093) ^ (y * 19349663) ^ (seed * 83492791) ^ c)() * 2 - 1) * 200);
  const bias = Math.floor(r() * 8);
  const routes: any[] = [];
  const gates = new Set<string>();
  for (let s = 0; s < 2 + Math.floor(r() * 2); s += 1) {
    const w = walk(r, 7 + Math.floor(r() * 6), (bias + Math.floor(r() * 3) - 1 + 8) % 8);
    if (w.length === 0) continue;
    const gk = `${w[w.length - 1][0]},${w[w.length - 1][1]}`;
    if (gates.has(gk)) continue; // two gates at one point: left out
    gates.add(gk);
    const points = w.map(([x, y], i) => {
      if (i === 0) return { at: { x: 0, y: 0 }, pin: 'attach', pinId: 'plaza:0' };
      if (i === w.length - 1) return { at: { x: x * 1250 + jit(x, y, 1), y: y * 1250 + jit(x, y, 2) }, pin: 'gate', pinId: `gate:${s}` };
      const p: any = { at: { x: x * 1250 + jit(x, y, 1), y: y * 1250 + jit(x, y, 2) } };
      if (r() < 0.25) p.held = true;
      return p;
    });
    routes.push({ id: `gate:${s}/in`, order: s, part: 'inward', class: 'primary', points, spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id: `gate:${s}` } });
  }
  if (routes.length < 2) continue;
  tally.towns += 1;
  // a point repeated in place (a fold's join on the earlier part's vertex) is no second visit
  const twice = (pts: any[]): boolean => { const d = pts.filter((p, i) => i === 0 || key(p.at) !== key(pts[i - 1].at)); return new Set(d.map((p) => key(p.at))).size !== d.length; };
  const row: any = { seed };
  // a gate of another street on this one's course is this street's pin too in the union: only a street's own kept points are asked for
  try {
    const f = foldParallel(routes, () => 1500, 1250, []);
    tally.folds += f.folds.length;
    let lost = 0; let gate = 0; let tw = 0;
    f.routes.forEach((x: any, i: number) => {
      for (const p of routes[i].points) {
        if (p.pin === undefined && p.held !== true) continue;
        const qs: any[] = x.points.filter((q: any) => key(q.at) === key(p.at));
        if (!qs.some((q) => (p.pin === undefined || q.pin === p.pin) && (p.held !== true || q.held === true || q.pin !== undefined))) { lost += 1; if (p.pin === 'gate') gate += 1; if (row.lostAt === undefined) row.lostAt = { route: i, at: key(p.at), given: routes.map((z: any) => z.points.map((u: any) => key(u.at) + (u.pin ? ':' + u.pin : '') + (u.held ? ':held' : '')).join(' ')), folded: x.points.map((u: any) => key(u.at) + (u.pin ? ':' + u.pin : '') + (u.held ? ':held' : '')).join(' ') }; }
      }
      if (twice(x.points)) tw += 1;
    });
    if (lost > 0) tally.foldLost += 1;
    if (gate > 0) tally.gateLostFold += 1;
    if (tw > 0) tally.foldTwice += 1;
    row.fold = { folds: f.folds.length, lost, gate, twice: tw };
  } catch (e) { tally.foldThrew += 1; row.foldThrew = String((e as Error).message).slice(0, 200); }
  try {
    const g = arterialGraph(routes, 2000, []);
    tally.merges += g.merges.length;
    const to = new Map(g.merges.map((m: any) => [key(m.merged), m.kept]));
    const rep = (p: { x: number; y: number }): { x: number; y: number } => { let q = p; for (let n = 0; n < 50 && to.has(key(q)); n += 1) q = to.get(key(q)); return q; };
    let lost = 0; let tw = 0;
    g.routes.forEach((x: any, i: number) => {
      const has = new Map(x.points.map((p: any) => [key(p.at), p]));
      for (const p of routes[i].points) {
        if (p.pin === undefined && p.held !== true) continue;
        const q: any = has.get(key(rep(p.at)));
        if (q === undefined || (p.held === true && q.held !== true && q.pin === undefined) || (p.pin !== undefined && q.pin === undefined)) lost += 1;
      }
      if (twice(x.points)) tw += 1;
    });
    const crossing = g.keptApart.filter((x: any) => x.why === 'crossing').length;
    if (lost > 0) tally.mergeLost += 1;
    if (tw > 0) tally.mergeTwice += 1;
    if (crossing > 0) tally.crossing += 1;
    row.merge = { merges: g.merges.length, lost, twice: tw, crossing };
  } catch (e) { tally.mergeThrew += 1; row.mergeThrew = String((e as Error).message).slice(0, 200); }
  if (row.foldThrew || row.mergeThrew || row.fold?.lost || row.fold?.twice || row.merge?.lost || row.merge?.twice) appendFileSync(out, JSON.stringify(row) + '\n');
}
appendFileSync(out, JSON.stringify({ tally, first, count }) + '\n');
console.log(JSON.stringify(tally));
