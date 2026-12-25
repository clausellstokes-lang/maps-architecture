// census.mts <out dir> <family> <config> <seed...> — the closing checker's own census of first walls (check/M0-c-02-close-s10).
// The base pipeline's S1, S2 and S3 as they are registered (later stages stubbed); S3's run is wrapped only to (a) lay the
// course once on the edge as given and three times on the edge with every point moved a centimetre (before anything of the
// wall is written: `near` reads the arena), and (b) keep S3's own answer. Every bar is then read from the arena and the
// commit. One JSON a town; a town whose file stands is not run again.
import { existsSync, writeFileSync } from 'node:fs';
const R = process.env.PLAT_DIR ?? '/home/user/maps-architecture/plat';
const L = (await import(`${R}/packages/layout/src/index.ts`)) as any;
const K = (await import(`${R}/packages/kernel/src/index.ts`)) as any;
const S = (await import(`${R}/packages/site/src/index.ts`)) as any;
const T = (await import(`${R}/packages/tables/src/index.ts`)) as any;
const B = (await import(`${R}/packages/layout/src/pipeline/base.ts`)) as any;
const C = (await import(`${R}/packages/layout/src/enceinte/commit.ts`)) as any;
const CO = (await import(`${R}/packages/layout/src/enceinte/course.ts`)) as any;

type P = { x: number; y: number };
const RB = L.RIVER_BLUEPRINT;
const BP: Record<string, any> = {
  flat: L.FLAT_BLUEPRINT,
  river: RB,
  'relief-60': { ...RB, site: { relief: 'rolling', river: RB.site.river ?? null }, terrain: 'base' },
  'relief-3000': { ...RB, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: 3000 }], river: RB.site.river ?? null }, terrain: 'base' },
  // testkit's SMALL_RIVER and EP20_BLUEPRINT, written out (testkit/src/edge/chain.ts, rows.ts)
  smallriver: { size: { rung: 'CITY', aspect: 1, areaHa: 30 }, site: { relief: 'plain', river: { inflowBearingCdeg: 27_000, mouth: 'none' } }, terrain: 'base', walledHa: 6 },
  ep20: { size: { rung: 'CITY', aspect: 1, areaHa: 12 }, site: { relief: 'plain', river: null }, terrain: 'flat', walledHa: 220 },
  river900: { ...RB, size: { ...RB.size, areaHa: 900 }, walledHa: 30 },
  riverN: { ...RB, size: { ...RB.size, areaHa: 900 }, walledHa: 30, site: { ...RB.site, river: { inflowBearingCdeg: 0, mouth: 'none' } } },
};
const G = { layer: 'ground', part: 0 };
const RAD = 180 / Math.PI;
const dist = (a: P, b: P): number => Math.hypot(a.x - b.x, a.y - b.y);
function segDist(p: P, a: P, b: P): number {
  const dx = b.x - a.x; const dy = b.y - a.y; const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y);
}
function ringDist(p: P, r: readonly P[]): number {
  let m = Infinity;
  for (let i = 0; i < r.length; i += 1) m = Math.min(m, segDist(p, r[i], r[(i + 1) % r.length]));
  return m;
}
/** The index of the ring's side nearest to p, and the foot's parameter on it. */
function nearestOn(p: P, r: readonly P[]): { i: number; t: number } {
  let best = Infinity; let bi = 0; let bt = 0;
  for (let i = 0; i < r.length; i += 1) {
    const a = r[i]; const b = r[(i + 1) % r.length];
    const dx = b.x - a.x; const dy = b.y - a.y; const l2 = dx * dx + dy * dy;
    const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
    const d = Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y);
    if (d < best) { best = d; bi = i; bt = t; }
  }
  return { i: bi, t: bt };
}
const area2 = (r: readonly P[]): number => r.reduce((s, a, i) => s + a.x * r[(i + 1) % r.length].y - r[(i + 1) % r.length].x * a.y, 0);
const ccw = (r: readonly P[]): P[] => (area2(r) < 0 ? [...r].reverse() : [...r]);
/** The signed turn from the direction a→b to the direction c→d, degrees; positive to the left (outward on a counter-clockwise ring). */
function turn(a: P, b: P, c: P, d: P): number {
  const ux = b.x - a.x; const uy = b.y - a.y; const vx = d.x - c.x; const vy = d.y - c.y;
  return Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) * RAD;
}
/** The point `far` cm of arc from the place (side i, parameter t) of a closed ring, forward (1) or back (-1). */
function along(r: readonly P[], i: number, t: number, step: 1 | -1, far: number): P {
  const n = r.length;
  let from: P = { x: r[i].x + t * (r[(i + 1) % n].x - r[i].x), y: r[i].y + t * (r[(i + 1) % n].y - r[i].y) };
  let k = step === 1 ? (i + 1) % n : i;
  let left = far;
  for (let guard = 0; guard < 4 * n; guard += 1) {
    const to = r[k];
    const l = dist(from, to);
    if (l >= left && l > 0) return { x: from.x + ((to.x - from.x) * left) / l, y: from.y + ((to.y - from.y) * left) / l };
    left -= l; from = to; k = (k + step + n) % n;
  }
  return from;
}
/** The turn of a closed ring at the place (i, t), over arms of `arm` cm each way. */
function turnAt(r: readonly P[], i: number, t: number, arm: number): number {
  const n = r.length;
  const at: P = { x: r[i].x + t * (r[(i + 1) % n].x - r[i].x), y: r[i].y + t * (r[(i + 1) % n].y - r[i].y) };
  return turn(along(r, i, t, -1, arm), at, at, along(r, i, t, 1, arm));
}
/** Points every `step` cm along a closed ring. */
function sampled(r: readonly P[], step: number): P[] {
  const out: P[] = [];
  for (let i = 0; i < r.length; i += 1) {
    const a = r[i]; const b = r[(i + 1) % r.length]; const l = dist(a, b); const m = Math.max(1, Math.ceil(l / step));
    for (let j = 0; j < m; j += 1) out.push({ x: a.x + ((b.x - a.x) * j) / m, y: a.y + ((b.y - a.y) * j) / m });
  }
  return out;
}
/** Proper crossings of a path with a closed ring (points), a touch at an end counted once. */
function cuts(path: readonly P[], ring: readonly P[]): P[] {
  const out: P[] = [];
  const o = (a: P, b: P, c: P): number => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  for (let i = 0; i + 1 < path.length; i += 1) {
    const a = path[i]; const b = path[i + 1];
    for (let j = 0; j < ring.length; j += 1) {
      const c = ring[j]; const d = ring[(j + 1) % ring.length];
      const d1 = o(a, b, c); const d2 = o(a, b, d); const d3 = o(c, d, a); const d4 = o(c, d, b);
      if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0) || d1 === 0 || d2 === 0) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0) || d3 === 0 || d4 === 0)) {
        const den = d1 - d2;
        if (den === 0) continue;
        const s = d1 / den;
        if (s < 0 || s > 1) continue;
        const q = { x: c.x + s * (d.x - c.x), y: c.y + s * (d.y - c.y) };
        if (segDist(q, a, b) > 0.5) continue;
        if (!out.some((w) => dist(w, q) < 1)) out.push(q);
      }
    }
  }
  return out;
}
function inside(r: readonly P[], q: P): boolean {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i, i += 1) {
    if ((r[i].y > q.y) !== (r[j].y > q.y) && q.x < ((r[j].x - r[i].x) * (q.y - r[i].y)) / (r[j].y - r[i].y) + r[i].x) c = !c;
  }
  return c;
}
/** A route's points, run on along its last step to the frame's rectangle (the road S4 lays). */
function road(pts: readonly P[], frame: readonly P[]): P[] {
  const out = [...pts];
  if (out.length < 2) return out;
  const a = out[out.length - 2]; const b = out[out.length - 1];
  const x0 = Math.min(...frame.map((f) => f.x)); const x1 = Math.max(...frame.map((f) => f.x));
  const y0 = Math.min(...frame.map((f) => f.y)); const y1 = Math.max(...frame.map((f) => f.y));
  const dx = b.x - a.x; const dy = b.y - a.y;
  let s = Infinity;
  if (dx > 0) s = Math.min(s, (x1 - b.x) / dx); if (dx < 0) s = Math.min(s, (x0 - b.x) / dx);
  if (dy > 0) s = Math.min(s, (y1 - b.y) / dy); if (dy < 0) s = Math.min(s, (y0 - b.y) / dy);
  if (Number.isFinite(s) && s > 0) out.push({ x: b.x + s * dx, y: b.y + s * dy });
  return out;
}
/** A small generator of the checker's own (xorshift32), for the nudge's directions. */
function draws(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; };
}

const [out, fam, config, ...seeds] = process.argv.slice(2);
for (const s of seeds) {
  const seed = Number(s);
  const file = `${out}/${fam}-${config}-${s}.json`;
  if (existsSync(file)) continue;
  const rec: any = { fam, config, seed };
  const t0 = Date.now();
  try {
    const reg = L.createRegistry();
    L.registerBase(reg);
    let bp = BP[fam];
    if (config === 'coarse') {
      const wl = T.loadWorkLimits();
      reg.river.set('coarse', Object.freeze({ rivers(b: any, t: any, w: any, ctx: any, k: any) { return S.riverStrategy({ hydroCoarsen: true, hydroCellsLimit: B.hydroCellsLimit(t, ctx.tables, ctx.rung.rung, wl) }).rivers(b, t, w, ctx, k); } }));
      bp = { ...bp, river: 'coarse' };
    }
    const product = reg.products.get('base');
    let given: any = null;
    const kept = product.stages.map((st: any) => {
      const id = K.stageText(st.id);
      if (id === 'S1' || id === 'S2') return st;
      if (id !== 'S3') return Object.freeze({ ...st, run: () => ({ ok: true, value: {}, warnings: [] }) });
      return Object.freeze({ ...st, run(i: any, ctx: any) {
        // NUDGE=1: S3's body written out (pipeline/base.ts: the water plan, the site, the slice, the commits), the slice made ONCE
        // (a second call of `s3Slice` draws again and moves the town: seen on flat 1), so that the course can be laid on the
        // edge as given and on the nudged edge before anything of the wall is written. Else S3's own run, untouched.
        if (i !== null && process.env.NUDGE === '1') {
          const plan = B.waterPlanOf(ctx.kernel, i.water);
          if (!plan.ok) { rec.s3 = `${String(plan.code)} ${String(plan.detail)}`; return plan; }
          const site = B.baseSite(i.bp, i.terrain, plan.value, ctx);
          given = L.s3Slice(site);
          try {
            const inp = C.courseInputOf(given, ctx.kernel, G, i.water);
            const c0 = CO.layCourse(inp);
            rec.course0 = 'why' in c0 ? { why: c0.why } : { n: c0.line.length, held: c0.held };
            if ('line' in c0) {
              // The course as laid, before any check of the trace: each gate's angle between its two sides on the line, and how
              // far from the gate's point its road (the route's nodes run on to the frame) passes the line.
              rec.course0.gates = c0.gates.map((g: P, z: number) => {
                const n0 = c0.line.length; const j = c0.line.findIndex((q: P) => q.x === g.x && q.y === g.y);
                const rt = given.routes.find((q: any) => q.ordinal === given.gates[z].ordinal);
                const xs = rt === undefined ? [] : cuts(road(rt.nodes.map((nd: number) => given.lattice.points[nd]), given.site.frameRing), c0.line);
                return { ordinal: given.gates[z].ordinal, onLine: j >= 0, angle: j < 0 ? null : 180 - Math.abs(turn(c0.line[(j + n0 - 1) % n0], g, g, c0.line[(j + 1) % n0])), crossings: xs.length, nearestCrossingCm: xs.length === 0 ? null : Math.min(...xs.map((q) => dist(q, g))), moved: dist(g, given.gates[z].at), at: g };
              });
              if (process.env.DUMP === '1') { rec.course0.line = c0.line; rec.course0.at = c0.gates; rec.course0.crossings = c0.crossings; rec.givenGates = given.gates.map((g: any) => ({ at: g.at, ordinal: g.ordinal, routeIndex: g.routeIndex })); rec.streetLines = inp.streets; rec.inEdge = inp.edge; }
              const base = sampled(c0.line, 50);
              let beyond = 0; let all = 0; let worst = 0; const whys: string[] = [];
              for (const q of [1, 2, 3]) {
                const r = draws(7777 * q + seed);
                const c1 = CO.layCourse({ ...inp, edge: inp.edge.map((p: P) => { const a = 2 * Math.PI * r(); return { x: p.x + Math.round(Math.cos(a)), y: p.y + Math.round(Math.sin(a)) }; }) });
                if (!('line' in c1)) { whys.push(c1.why); continue; }
                for (const p of sampled(c1.line, 50)) { const d = ringDist(p, c0.line); all += 1; if (d > 35.6) beyond += 1; worst = Math.max(worst, d); }
                for (const p of base) { const d = ringDist(p, c1.line); all += 1; if (d > 35.6) beyond += 1; worst = Math.max(worst, d); }
              }
              rec.nudge = { share: all === 0 ? null : beyond / all, worstCm: worst, whys };
            }
          } catch (e) { rec.nudgeError = String(e).slice(0, 300); }
          const r = L.commitS3Slice(given, ctx.kernel, { outerRing: 'present', water: i.water, key: G });
          rec.s3 = r.ok ? 'ok' : `${String(r.code)} ${String(r.detail)}`;
          if (!r.ok) return r;
          const c = r.value;
          return { ok: true, value: { s3: { site }, 's3.slice': c.slice, 's3.commit': c, reservations: [c.plaza], enceintes: [c.enceinte], gates: c.gates.slice() }, warnings: r.warnings };
        }
        const r = st.run(i, ctx);
        rec.s3 = r.ok ? 'ok' : `${String(r.code)} ${String(r.detail)}`;
        return r;
      } });
    });
    product.stages.splice(0, product.stages.length, ...kept);
    const o = L.run(reg, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
    rec.bugs = o.report.bugs.map((b: any) => JSON.stringify(b).slice(0, 400));
    const c = o.model.data.get('s3.commit');
    if (c !== undefined && rec.s3 === 'ok') {
      const k = o.model.kernel; const p = k.plat(G); const slice = c.slice;
      const pt = (v: number): P => ({ x: p.vertices.x[v], y: p.vertices.y[v] });
      const run = k.resolve({ role: 'wall', entity: 'enceinte:1' }, G);
      rec.runs = run.view === 'edges' ? run.runs.length : -1;
      const wall = ccw(run.runs[0].map((h: number) => pt(p.halfEdges.origin[h])));
      const n = wall.length;
      const edge = ccw(slice.levelSet.outline as P[]);
      const frame = slice.site.frameRing as P[];
      rec.n = n; rec.asked = c.traced.line.length; rec.course = c.traced.report.course; rec.rungs = c.traced.report.rungs; rec.simplify = c.traced.report.simplify;
      rec.departureReported = c.traced.report.departureCm;
      rec.departure = Math.max(...sampled(wall, 50).map((q) => ringDist(q, edge)));
      rec.toBorder = Math.min(...wall.map((q) => ringDist(q, frame)));
      rec.insideFrame = wall.every((q) => inside(frame, q));
      rec.strips = { faces: c.strips.faces, loose: c.strips.loose.length };
      const idx = (q: P): number => wall.findIndex((v) => v.x === q.x && v.y === q.y);
      // The gates: on the wall, and the wall's turn there over three arms; the edge's own turn at the nearest place.
      rec.gates = slice.gates.map((g: any, z: number) => {
        const vs = k.resolve({ role: 'gate', entity: `gate:${String(g.ordinal)}` }, G);
        const onVertex = vs.view === 'vertices' && vs.vertices.length === 1 && pt(vs.vertices[0]).x === g.at.x && pt(vs.vertices[0]).y === g.at.y;
        const v = idx(g.at);
        if (v < 0) return { ordinal: g.ordinal, off: true, onVertex };
        const e = nearestOn(g.at, edge);
        const was = given === null ? null : given.gates[z].at;
        return { ordinal: g.ordinal, onVertex, t5: turnAt(wall, v, 0, 500), t15: turnAt(wall, v, 0, 1500), t70: turnAt(wall, v, 0, 7000), edgeT70: turnAt(edge, e.i, e.t, 7000), edgeT15: turnAt(edge, e.i, e.t, 1500), toEdge: ringDist(g.at, edge), slid: was === null ? null : dist(was, g.at), at: g.at };
      });
      // The water gates: the turn from the 70 m arm before the entry to the 70 m arm after the exit.
      const banks: P[] = [];
      rec.water = c.waterGates.map((w: any) => {
        const one = (o2: number): P => pt(k.resolve({ role: 'gate_end', entity: w.id, ordinal: o2 }, G).vertices[0]);
        let a = one(0); let b = one(1); let ia = idx(a); let ib = idx(b);
        if ((ia + 1) % n !== ib) { [a, b] = [b, a]; [ia, ib] = [ib, ia]; }
        banks.push(a, b);
        const ea = nearestOn(a, edge);
        return { id: w.id, adjacent: (ia + 1) % n === ib, t70: turn(along(wall, ia, 0, -1, 7000), a, b, along(wall, ib, 0, 1, 7000)), chordCm: dist(a, b), edgeT70: turnAt(edge, ea.i, ea.t, 7000), a, b };
      });
      // Every corner; those over 60 degrees outward with the edge's own turn there over 35 and 70 m arms.
      let total = 0; const corners: any[] = [];
      for (let z = 0; z < n; z += 1) {
        const t = turn(wall[(z + n - 1) % n], wall[z], wall[z], wall[(z + 1) % n]);
        total += Math.abs(t);
        if (Math.abs(t) > 60) { const e = nearestOn(wall[z], edge); corners.push({ t, at: wall[z], toBank: banks.length === 0 ? null : Math.min(...banks.map((b) => dist(b, wall[z]))), toGate: Math.min(...slice.gates.map((g: any) => dist(g.at, wall[z]))), edgeT35: turnAt(edge, e.i, e.t, 3500), edgeT70: turnAt(edge, e.i, e.t, 7000), edgeT10: turnAt(edge, e.i, e.t, 1000), sideBefore: dist(wall[(z + n - 1) % n], wall[z]), sideAfter: dist(wall[z], wall[(z + 1) % n]) }); }
      }
      rec.turning = total / 360; rec.corners = corners;
      // Points of the wall within 12 m of a bank point, the gates and the banks themselves apart.
      const special = new Set([...slice.gates.map((g: any) => `${g.at.x},${g.at.y}`), ...banks.map((b) => `${b.x},${b.y}`)]);
      const askedSet = new Set(c.traced.line.map((q: P) => `${q.x},${q.y}`));
      rec.nearBank = wall.flatMap((q) => { if (special.has(`${q.x},${q.y}`) || banks.length === 0) return []; const d = Math.min(...banks.map((b) => dist(b, q))); return d < 1200 ? [{ d, inserted: !askedSet.has(`${q.x},${q.y}`), at: q }] : []; });
      // Each street on the road S4 lays (its route's nodes, run on to the frame): where it passes the wall, and how far from its gate.
      rec.streets = slice.routes.map((r: any) => {
        const pts = road(r.nodes.map((nd: number) => slice.lattice.points[nd]), frame);
        const xs = cuts(pts, wall);
        const g = slice.gates.find((q: any) => q.ordinal === r.ordinal);
        return { ordinal: r.ordinal, crossings: xs.length, atGate: g === undefined ? null : xs.filter((q) => dist(q, g.at) <= 60).length, off: xs.filter((q) => slice.gates.every((q2: any) => dist(q, q2.at) > 60)).map((q) => ({ x: Math.round(q.x), y: Math.round(q.y) })) };
      });
      rec.offPlaces = new Set(rec.streets.flatMap((x: any) => x.off.map((q: P) => `${q.x},${q.y}`))).size;
      rec.sidesOver77 = wall.filter((q, z) => dist(q, wall[(z + 1) % n]) > 7700).length;
      if (process.env.DUMP === "1") { rec.wall = wall; rec.edge = edge; rec.line = c.traced.line; rec.roads = slice.routes.map((r: any) => ({ ordinal: r.ordinal, pts: road(r.nodes.map((nd: number) => slice.lattice.points[nd]), frame) })); rec.gatesAt = slice.gates.map((g: any) => g.at); }
    }
  } catch (e) {
    rec.threw = String((e as Error)?.stack ?? e).slice(0, 1200);
  }
  rec.ms = Date.now() - t0;
  writeFileSync(file, JSON.stringify(rec));
}
