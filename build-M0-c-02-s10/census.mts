// census.ts <out dir> <family> <config> <seed...>: S1, then the S3 slice and its commits; one JSON a town.
import { existsSync, writeFileSync } from 'node:fs';
const R = '/home/user/maps-architecture/plat/packages/';
const L = await import(R + 'layout/src/index.ts') as any;
const { stageText, ok, err } = await import(R + 'kernel/src/index.ts') as any;
const { riverStrategy } = await import(R + 'site/src/index.ts') as any;
const { loadWorkLimits } = await import(R + 'tables/src/index.ts') as any;
const B = await import(R + 'layout/src/pipeline/base.ts') as any;
const C = await import(R + 'layout/src/enceinte/commit.ts') as any;
const { layCourse } = await import(R + 'layout/src/enceinte/course.ts') as any;
const { SMALL_RIVER } = await import(R + 'testkit/src/edge/chain.ts') as any;
const RB = L.RIVER_BLUEPRINT;
const BP: Record<string, any> = {
  flat: L.FLAT_BLUEPRINT, river: RB,
  'relief-60': { ...RB, site: { relief: 'rolling', river: RB.site.river ?? null }, terrain: 'base' },
  'relief-3000': { ...RB, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: 3000 }], river: RB.site.river ?? null }, terrain: 'base' },
  smallriver: SMALL_RIVER, ep20: { size: { rung: 'CITY', aspect: 1, areaHa: 12 }, site: { relief: 'plain', river: null }, terrain: 'flat', walledHa: 220 },
  river900: { ...RB, size: { ...RB.size, areaHa: 900 }, walledHa: 30 },
  riverN: { ...RB, size: { ...RB.size, areaHa: 900 }, walledHa: 30, site: { ...RB.site, river: { inflowBearingCdeg: 0, mouth: 'none' } } },
};
const G = { layer: 'ground', part: 0 };
type P = { x: number; y: number };
const D = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const seg = (p: P, a: P, b: P) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy; const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)); return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y); };
const toRing = (p: P, r: P[]) => { let m = Infinity; for (let i = 0; i < r.length; i += 1) m = Math.min(m, seg(p, r[i], r[(i + 1) % r.length])); return m; };
const turn = (a: P, b: P, c: P, d: P) => { const ux = b.x - a.x, uy = b.y - a.y, vx = d.x - c.x, vy = d.y - c.y; return Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) * 180 / Math.PI; };
function walk(line: P[], i: number, step: number, far: number): P { let left = far; let k = i; const n = line.length; for (;;) { const j = (k + step + n) % n; const l = D(line[k], line[j]); if (l >= left) return { x: line[k].x + (line[j].x - line[k].x) * left / l, y: line[k].y + (line[j].y - line[k].y) * left / l }; left -= l; k = j; if (k === i) return line[i]; } }
function mul(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const [out, fam, config, ...seeds] = process.argv.slice(2);
const NUDGE = process.env.NUDGE === '1';
for (const s of seeds) {
  const seed = Number(s); const file = `${out}/${fam}-${config}-${s}.json`;
  if (existsSync(file)) continue;
  const reg = L.createRegistry(); L.registerBase(reg);
  let bp = BP[fam];
  if (config === 'coarse') { const wl = loadWorkLimits(); reg.river.set('coarse', Object.freeze({ rivers(b: any, t: any, w: any, ctx: any, k: any) { return riverStrategy({ hydroCoarsen: true, hydroCellsLimit: B.hydroCellsLimit(t, ctx.tables, ctx.rung.rung, wl) }).rivers(b, t, w, ctx, k); } })); bp = { ...bp, river: 'coarse' }; }
  const rec: any = { fam, config, seed };
  const pr = reg.products.get('base');
  const kept = pr.stages.map((x: any) => stageText(x.id) === 'S1' ? x : stageText(x.id) !== 'S3' ? Object.freeze({ ...x, run: () => ok({}) }) : Object.freeze({ ...x, run(i: any, ctx: any) {
    const k = ctx.kernel; const plan = B.waterPlanOf(k, i.water); if (!plan.ok) return plan;
    const site = B.baseSite(i.bp, i.terrain, plan.value, ctx); const sl = L.s3Slice(site);
    const t0 = Date.now();
    if (NUDGE && C.courseInputOf !== undefined) {
      const inp = C.courseInputOf(sl, k, G, i.water); const c0 = layCourse(inp);
      if ('line' in c0) { let beyond = 0, all = 0, worst = 0; for (const q of [1, 2, 3]) { const r = mul(1000 * q + seed); const c1 = layCourse({ ...inp, edge: inp.edge.map((p: P) => { const a = 2 * Math.PI * r(); return { x: p.x + Math.round(Math.cos(a)), y: p.y + Math.round(Math.sin(a)) }; }) }); if (!('line' in c1)) { rec.nudgeWhy = c1.why; continue; } const l = c1.line as P[]; for (let a = 0; a < l.length; a += 1) { const b = (a + 1) % l.length; const n = Math.max(1, Math.round(D(l[a], l[b]) / 200)); for (let z = 0; z < n; z += 1) { const d = toRing({ x: l[a].x + (l[b].x - l[a].x) * z / n, y: l[a].y + (l[b].y - l[a].y) * z / n }, c0.line); all += 1; if (d > 35.6) beyond += 1; worst = Math.max(worst, d); } } } rec.nudge = { beyond, all, worst }; }
    }
    const r = L.commitS3Slice(sl, k, { outerRing: 'present', water: i.water, key: G });
    rec.ms = Date.now() - t0;
    if (!r.ok) { rec.refused = `${r.code} ${r.detail}`; return r; }
    const c = r.value; const s2 = c.slice; rec.report = c.traced.report;
    const p = k.plat(G); const run = k.resolve({ role: 'wall', entity: 'enceinte:1' }, G); const line: P[] = run.runs[0].map((h: number) => ({ x: p.vertices.x[p.halfEdges.origin[h]], y: p.vertices.y[p.halfEdges.origin[h]] }));
    let ar = 0; line.forEach((a, z) => { const b = line[(z + 1) % line.length]; ar += a.x * b.y - b.x * a.y; }); if (ar < 0) line.reverse();
    const at = (q: P) => line.findIndex((v) => v.x === q.x && v.y === q.y);
    const n = line.length;
    rec.n = n;
    rec.gates = s2.gates.map((g: any, z: number) => { const v = at(g.at); if (v < 0) return { off: true }; const f = (d: number) => turn(walk(line, v, -1, d), line[v], line[v], walk(line, v, 1, d)); return { t5: f(500), t15: f(1500), t70: f(7000), slid: D(g.at, sl.gates[z].at) }; });
    const banks: P[] = [];
    const one = (e: string, o: number) => { const q = k.resolve({ role: 'gate_end', entity: e, ordinal: o }, G); const v = q.vertices[0]; return { x: p.vertices.x[v], y: p.vertices.y[v] }; };
    rec.water = c.waterGates.map((w: any) => { let a = one(w.id, 0), b = one(w.id, 1); let ia = at(a), ib = at(b); if ((ia + 1) % n !== ib) { [a, b] = [b, a]; [ia, ib] = [ib, ia]; } banks.push(a, b); return { t70: turn(walk(line, ia, -1, 7000), a, b, walk(line, ib, 1, 7000)), len: D(a, b) }; });
    let total = 0; const corners: any[] = []; for (let z = 0; z < n; z += 1) { const t = turn(line[(z + n - 1) % n], line[z], line[z], line[(z + 1) % n]); total += Math.abs(t); if (t > 60) corners.push({ t, at: line[z], bank: Math.min(Infinity, ...banks.map((b) => D(b, line[z]))) }); }
    rec.turning = total / 360; rec.corners = corners;
    const gk = new Set([...s2.gates.map((g: any) => `${g.at.x},${g.at.y}`), ...banks.map((b) => `${b.x},${b.y}`)]);
    const asked = new Set(c.traced.line.map((q: P) => `${q.x},${q.y}`));
    rec.near = line.flatMap((q) => { if (gk.has(`${q.x},${q.y}`)) return []; const d = Math.min(Infinity, ...banks.map((b) => D(b, q))); return d < 1200 ? [{ d, inserted: !asked.has(`${q.x},${q.y}`) }] : []; });
    const F = site.frameRing; rec.toBorder = Math.min(...line.map((q) => { const x0 = Math.min(...F.map((f: P) => f.x)), x1 = Math.max(...F.map((f: P) => f.x)), y0 = Math.min(...F.map((f: P) => f.y)), y1 = Math.max(...F.map((f: P) => f.y)); return Math.min(q.x - x0, x1 - q.x, q.y - y0, y1 - q.y); }));
    const inn: P[] = []; void inn;
    return ok({});
  } }));
  pr.stages.splice(0, pr.stages.length, ...kept);
  const o = L.run(reg, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
  if (o.report.bugs.length > 0) rec.bugs = o.report.bugs.map((b: any) => String(b.message ?? b.text ?? JSON.stringify(b)).slice(0, 400));
  writeFileSync(file, JSON.stringify(rec));
}
