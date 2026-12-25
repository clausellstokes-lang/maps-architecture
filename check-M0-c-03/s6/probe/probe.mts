// The closing check's own probe of LINES 2 and 3 (lane check/M0-c-03-close-s6): made towns given to commitRoutes on one mirror, one JSON line each.
//   node --conditions=plat-source --import <tsx loader> probe.mts <mirror plat dir> <out.jsonl> <family> <first seed> <count>
// Families (each town is a function of its seed alone, so the base and the tree read the same towns):
//   lattice  two or three simple streets from one attach point, self-avoiding walks on a 25 m lattice, inner points jittered by up to 3 m, one in five held;
//   near     one simple street on the lattice, one later inner point moved to stand 20 to 45 cm beside an earlier point of the street, held in half of
//            the towns; in half of the towns a road from its own gate ends on that earlier point (so that it is a junction).
// Each line: ok or the refusal, the number of S4 batches, chains and unsmoothed chains, whether every way laid is one open path between the ends of its
// courses, the kept points (pins and held points) of the routes as given that no way passes, and the routes as the graph has them.
import { appendFileSync } from 'node:fs';
const [plat, out, family, first, count] = process.argv.slice(2);
const { commitRoutes, commitOuterRing } = await import(`${plat}/packages/layout/src/index.ts`);
const { kernelFor, smallSite, wayEdges, wayLine, key, P } = await import(`${plat}/packages/layout/test/backbone/support.ts`);
const { tableView } = await import('@plat/tables');
const { STAGES } = await import('@plat/kernel');
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
type Pt = { at: { x: number; y: number }; pin?: string; pinId?: string; held?: boolean };
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
/** A self-avoiding walk on the lattice from (0, 0), `n` points, biased toward direction `bias`, off the cells of `taken`. */
function walk(r: () => number, n: number, bias: number, taken: Set<string>): [number, number][] {
  for (let tries = 0; tries < 50; tries += 1) {
    const pts: [number, number][] = [[0, 0]];
    const seen = new Set<string>(['0,0']);
    let d = bias;
    while (pts.length < n) {
      const turn = [0, 0, 0, 1, -1, 1, -1, 2, -2][Math.floor(r() * 9)];
      const nd = (d + turn + 8) % 8;
      const [x, y] = pts[pts.length - 1];
      const q: [number, number] = [x + DIRS[nd][0], y + DIRS[nd][1]];
      const k = `${q[0]},${q[1]}`;
      if (seen.has(k) || taken.has(k)) break;
      seen.add(k); pts.push(q); d = nd;
    }
    if (pts.length === n) return pts;
  }
  return [];
}
function lattice(seed: number): any[] {
  const r = rng(seed);
  const streets = 2 + Math.floor(r() * 2);
  const routes: any[] = [];
  const taken = new Set<string>();
  for (let s = 0; s < streets; s += 1) {
    const n = 5 + Math.floor(r() * 5);
    const w = walk(r, n, Math.floor(r() * 8), taken);
    if (w.length === 0) continue;
    w.slice(1).forEach(([x, y]) => taken.add(`${x},${y}`));
    const points: Pt[] = w.map(([x, y], i) => {
      if (i === 0) return { at: P(0, 0), pin: 'attach', pinId: 'plaza:0' };
      if (i === w.length - 1) return { at: P(x * 2500, y * 2500), pin: 'gate', pinId: `gate:${s}` };
      const p: Pt = { at: P(x * 2500 + Math.round((r() * 2 - 1) * 300), y * 2500 + Math.round((r() * 2 - 1) * 300)) };
      if (r() < 0.2) p.held = true;
      return p;
    });
    routes.push({ id: `gate:${s}/in`, order: s, part: 'inward', class: 'primary', points, spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id: `gate:${s}` } });
  }
  return routes;
}
function near(seed: number): any[] {
  const r = rng(seed ^ 0x5bd1e995);
  const n = 7 + Math.floor(r() * 3);
  const w = walk(r, n, Math.floor(r() * 8), new Set());
  if (w.length === 0) return [];
  const a = 1 + Math.floor(r() * (n - 4));
  const b = a + 2 + Math.floor(r() * (n - 3 - a));
  const d = 20 + r() * 25;
  const th = r() * 2 * Math.PI;
  const held = r() < 0.5;
  const road = r() < 0.5;
  const points: Pt[] = w.map(([x, y], i) => {
    if (i === 0) return { at: P(0, 0), pin: 'attach', pinId: 'plaza:0' };
    if (i === n - 1) return { at: P(x * 2500, y * 2500), pin: 'gate', pinId: 'gate:a' };
    if (i === b) return { at: P(w[a][0] * 2500 + Math.round(d * Math.cos(th)), w[a][1] * 2500 + Math.round(d * Math.sin(th))), ...(held ? { held: true } : {}) };
    return { at: P(x * 2500, y * 2500) };
  });
  const routes: any[] = [{ id: 'gate:a/in', order: 0, part: 'inward', class: 'primary', points, spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id: 'gate:a' } }];
  if (road) {
    // from a gate 300 m off, on the side that no lattice step of the street takes from the point (a far diagonal), by one point to the street's point a
    const [ax, ay] = [w[a][0] * 2500, w[a][1] * 2500];
    const ang = r() * 2 * Math.PI;
    const via = P(ax + Math.round(1300 * Math.cos(ang)), ay + Math.round(1300 * Math.sin(ang)));
    const gate = P(ax + Math.round(30000 * Math.cos(ang + 0.2)), ay + Math.round(30000 * Math.sin(ang + 0.2)));
    routes.push({ id: 'gate:c/in', order: 1, part: 'inward', class: 'primary', points: [{ at: gate, pin: 'gate', pinId: 'gate:c' }, { at: via }, { at: P(ax, ay) }], spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id: 'gate:c' } });
  }
  return routes;
}
for (let seed = Number(first); seed < Number(first) + Number(count); seed += 1) {
  const routes = family === 'lattice' ? lattice(seed) : near(seed);
  if (routes.length === 0) { appendFileSync(out, JSON.stringify({ family, seed, skipped: true }) + '\n'); continue; }
  const site = smallSite(1);
  const { plat: arena, k } = kernelFor(site);
  commitOuterRing(site, k);
  let batches = 0;
  const counted = { ...k, tx: (t: any, fn?: never) => { if (t.stage === STAGES.S4) batches += 1; return k.tx(t, fn); } };
  const row: any = { family, seed, routes: routes.length };
  try {
    const res = commitRoutes(routes, counted, { tables: tableView(), rung: 'CITY', spacingCm: 2500 });
    row.ok = res.ok; row.batches = batches;
    if (!res.ok) { row.code = res.code; row.detail = String(res.detail).slice(0, 160); }
    else {
      const v = res.value;
      row.chains = v.graph.chains.length; row.unsmoothed = v.report.unsmoothed; row.merges = v.report.merges.length; row.folds = v.report.folds.length; row.keptApart = v.report.keptApart.map((x: any) => x.why).sort().join(' ');
      let fault = '';
      const onWay = new Set<string>();
      try {
        for (const [id, edges] of wayEdges(arena)) {
          for (const [p, q] of edges) { onWay.add(key(p)); onWay.add(key(q)); }
          const line = wayLine(edges);
          const ends = v.spines.filter((_c: any, i: number) => v.chainWay[i] === id).flatMap((c: any) => [key(c[0]), key(c[c.length - 1])]);
          const want = ends.filter((e: string) => ends.indexOf(e) === ends.lastIndexOf(e)).sort();
          const got = [key(line[0]), key(line[line.length - 1])].sort();
          if (got.join(' ') !== want.join(' ')) fault += `${id} runs ${got.join(' ')} for ${want.join(' ')}; `;
        }
      } catch (e) { fault += String((e as Error).message); }
      row.fault = fault;
      row.lostKept = routes.flatMap((x) => x.points).filter((p: Pt) => (p.pin !== undefined || p.held === true) && !onWay.has(key(p.at))).map((p: Pt) => key(p.at));
      row.graphPoints = v.graph.routes.map((x: any) => x.points.length);
      row.given = routes.map((x) => x.points.length);
    }
  } catch (e) { row.threw = String((e as Error).stack ?? e).slice(0, 400); }
  appendFileSync(out, JSON.stringify(row) + '\n');
}
