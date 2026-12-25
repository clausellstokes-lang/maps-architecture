// @ts-nocheck
import { appendFileSync } from 'node:fs';
const [plat, out, what, ...seeds] = process.argv.slice(2);
const T = plat + '/packages/layout/test/';
const B = await import(T + 'backbone/support.ts'); const E = await import(T + 'enceinte/support.ts'); const G = await import(T + 'growth/s5cd/support.ts');
const { tableView } = await import(plat + '/packages/tables/src/index.ts');
const WAYS = tableView().table('ways'); const { key, wayEdges, wayLine } = B; const segDist = B.segDist;
const { closedChain, ringDist, WALL, RIVER, edgesWith, insideRing } = E; const { GROUND } = E;
function ownedFaces(c: Committed, owner: string): { face: number; ring: LatticePoint[] }[] {
  const v = c.k.view(GROUND, 1);
  return v.faces().filter((f) => v.owner(f) === owner).map((f) => ({ face: f, ring: v.rings(f)[0] }));
}
function worstParallelRun(ways: ReadonlyMap<string, [LatticePoint, LatticePoint][]>, sepOf: (a: string, b: string) => number): number {
  const ids = [...ways.keys()];
  const deg = new Map<string, number>();
  for (const id of ids) for (const [a, b] of ways.get(id) ?? []) for (const p of [a, b]) deg.set(key(p), (deg.get(key(p)) ?? 0) + 1);
  let worst = 0;
  for (const A of ids) {
    const line = wayLine(ways.get(A) ?? []);
    for (const B of ids) {
      if (A === B) continue;
      const sep = sepOf(A, B);
      const va = new Set(line.map((p) => key(p)));
      const eb = ways.get(B) ?? [];
      const excl = eb.flatMap(([a, b]) => [a, b]).filter((p) => va.has(key(p)) || deg.get(key(p)) !== 2);
      let runLen = 0;
      for (let i = 0; i + 1 < line.length; i += 1) {
        const a = line[i];
        const b = line[i + 1];
        const l = Math.hypot(b.x - a.x, b.y - a.y);
        const steps = Math.max(1, Math.ceil(l / 100));
        for (let s = 0; s < steps; s += 1) {
          const p = { x: a.x + ((b.x - a.x) * s) / steps, y: a.y + ((b.y - a.y) * s) / steps };
          const near = excl.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < sep);
          let d = Infinity;
          for (const [c, e] of eb) d = Math.min(d, segDist(p, c, e));
          if (!near && d < sep) {
            runLen += l / steps;
            worst = Math.max(worst, runLen);
          } else runLen = 0;
        }
      }
    }
  }
  return worst;
}

function bankToBank(outline: readonly { x: number; y: number }[]): number {
  const n = outline.length;
  const hits: { x: number; y: number; i: number; t: number }[] = [];
  for (let i = 0; i < n; i += 1) {
    const a = outline[i];
    const b = outline[(i + 1) % n];
    for (const xb of [30000, 34000]) {
      if ((a.x - xb) * (b.x - xb) < 0) {
        const t = (xb - a.x) / (b.x - a.x);
        hits.push({ x: xb, y: a.y + t * (b.y - a.y), i, t });
      }
    }
  }
  hits.sort((p, q) => p.i - q.i || p.t - q.t);
  let count = 0;
  for (let k = 0; k < hits.length; k += 1) {
    const p = hits[k];
    const q = hits[(k + 1) % hits.length];
    const mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
    if (p.x !== q.x && insideRing(RIVER, mid)) count += 1;
  }
  return count;
}

function ways(c: Committed): { gate: LatticePoint; path: LatticePoint[]; h: number }[] {
  const h = c.site.tables.table('ways').pair('through', `widthM.${c.site.rung}`)[1] * 50;
  return c.slice.gates.map((g) => {
    const r = c.slice.routes.find((q) => q.ordinal === g.ordinal);
    if (r === undefined) throw new Error('no route');
    const nodes = r.nodes.slice(Math.max(0, g.routeIndex - WAY_SPAN_NODES), g.routeIndex + 2 + WAY_SPAN_NODES);
    return { gate: g.at, path: nodes.map((n) => c.slice.lattice.points[n]), h };
  });
}

function pathDist(p: { x: number; y: number }, path: readonly { x: number; y: number }[]): number {
  let best = Infinity;
  for (let i = 0; i + 1 < path.length; i += 1) best = Math.min(best, segDist(p, path[i], path[i + 1]));
  return best;
}


const { WAY_SPAN_NODES } = await import(plat + '/packages/layout/src/index.ts');
const say = (o) => appendFileSync(out, JSON.stringify(o) + '\n');
const SHARES = G.SHARES ?? null;
for (const q of seeds) { const seed = Number(q); try {
 if (what === 'spines') { const run = B.cityRun(seed); const cls = new Map(run.s4.network.ways.map((w) => [w.id, w.class])); const sep = (a, b) => Math.max(WAYS.num(cls.get(a), 'separationM'), WAYS.num(cls.get(b), 'separationM')) * 100;
  const all = wayEdges(run.plat); const pairs = []; const ids = [...all.keys()]; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const m = new Map([[ids[i], all.get(ids[i])], [ids[j], all.get(ids[j])]]); const v = worstParallelRun(m, sep); if (v > 1500) pairs.push([ids[i], ids[j], Math.round(v)]); }
  say({ what, seed, worst: Math.round(worstParallelRun(all, sep)), pairs }); }
 if (what === 'strips') { const c = E.smallCommitted(seed); const strips = [...ownedFaces(c, 'wall_strip:1-inner'), ...ownedFaces(c, 'wall_strip:1-outer')]; let low = Infinity; const h = ways(c)[0].h; for (const w of ways(c)) for (const { ring } of strips) for (const p of ring) low = Math.min(low, pathDist(p, w.path)); const wall = closedChain(c.plat, WALL); const d = (ls) => ls.flatMap((l) => l.slice(2, -2).map((p) => ringDist(p, wall))).sort((a, b) => a - b); const di = d(c.commit.strips.lines.inner); const dq = d(c.commit.strips.lines.outer); say({ what, seed, h, low: Math.round(low * 10) / 10, inner: [di[0], di.at(-1)].map(Math.round), outer: [dq[0], dq.at(-1)].map(Math.round) }); }
 if (what === 'water') { const c = E.riverCommitted(seed); const L = c.slice.lattice; const s = c.slice.levelSet; let far = 0; let wet = 0; L.points.forEach((p, i) => { if (s.selected[i] === 1) { if (L.water[i] === 1) wet++; else if (p.x > 34000) far++; } }); say({ what, seed, passages: bankToBank(s.outline), waterGates: c.commit.waterGates.length, farLand: far, wet, reach: Math.max(...s.outline.map((p) => p.x)), routesFar: c.slice.routes.filter((r) => L.points[r.nodes.at(-1)].x > 34000).length }); }
 if (what === 'trace') { const c = E.cityCommitted(seed); const r = c.commit.traced.report; say({ what, seed, simplify: r.simplify, rungs: r.rungs.length, outline: c.slice.levelSet.outline.length }); }
 if (what === 'capacity') { const g = G.fixtureGrown(seed, {}); const [d1, d2] = g.run.capacity; const faces = [...d1.check.faces, ...d2.check.faces].filter((x) => x.builtCm2 > 0); const total = faces.reduce((a, x) => a + x.builtCm2, 0); const big = Math.max(...faces.map((x) => x.builtCm2)); let cum = 0; let off = 0; for (let i = 0; i < 5; i++) { cum += [0.1, 0.25, 0.3, 0.2, 0.1, 0.05][i]; const share = (globalThis.SH ?? null); } const land = d2.check.cuts.cuts.map((cut) => faces.filter((x) => x.value < cut).reduce((a, x) => a + x.builtCm2, 0) / total); const at = d2.check.cuts.cuts.map((cut) => faces.filter((x) => x.value === cut).reduce((a, x) => a + x.builtCm2, 0) / total); say({ what, seed, faces: faces.length, total, big: big / total, below: land.map((v) => +v.toFixed(4)), atCut: at.map((v) => +v.toFixed(4)), streets: g.run.growth.map((r) => r.streets.length) }); }
} catch (e) { say({ what, seed, threw: String(e.stack ?? e).slice(0, 300) }); } }
