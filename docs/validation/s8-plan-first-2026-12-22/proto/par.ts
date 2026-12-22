// S8 planned first for every district from the stage's entry state, then written in the canonical order. A district whose plan read
// something an earlier district has since changed — a portal inside the gap of an end it tried, a new vertex near one — is planned
// again on the arena as it stands. So the town is the serial town whatever order or number of workers the plans were made in.
import { type Id, type KernelResult, type Plat } from '@plat/kernel';
import type { S8District, S8Input, S8Output } from '@plat/layout';
import { extract, ownerMap, type World } from './world.js';
import { extentOf, Planner, type Ctx, type DistrictPlan } from './plan1.js';
import type { Load } from './load.js';
import type { Geo } from './geo1.js';
import { idsOf, type WriteResult } from './write1.js';
import { accOf, type Acc, cellsOf, ctxOf, handle, ordered, finish, take, type Times, type Writer } from './stage.js';
import { GROUND } from './dump.js';
import { portalGap } from '../../../packages/layout/src/infill/portals.js';
import { outgoing } from '@plat/kernel';
import { insideFace } from '../../../packages/layout/src/infill/sides.js';
import { component } from './plan1.js';
import { lengthAt } from '../../../packages/layout/src/infill/sides.js';

export interface Job { d: S8District; c: Ctx; w: World }
export function jobs(input: S8Input): Job[] {
  const key = input.key ?? GROUND; const p = input.kernel.plat(key); const own = ownerMap(p, input.seams); const cls = new Map(input.ways.map((w) => [w.id, w.class as string])); let widest = 0; for (const v of input.widths.values()) if (v > widest) widest = v; void widest;
  return ordered(input).map((d) => { const w = extract(p, key, d.district.id, input.widths, (id) => cls.get(id) ?? 'secondary', input.seams, own); w.entryL = extentOf(w); return { d, c: ctxOf(input, d), w }; });
}
/** What the districts written since the stage's entry left on this one's boundary: portals by way, vertices by place. */
export interface Changes { portals: { way: Id; x: number; y: number; w: number }[]; verts: { x: number; y: number }[] }
/** Would the plan have read otherwise? Every end it tried is held against the changes. */
export function stale(w: World, plan: DistrictPlan, ch: Changes, cells: Parameters<typeof portalGap>[0], laneTop: number): string | null {
  if (ch.verts.length > 0) for (let i = 0; i < plan.tried.length; i += 4) { const x = plan.tried[i]; const y = plan.tried[i + 1]; for (const v of ch.verts) if (Math.abs(v.x - x) <= 56 && Math.abs(v.y - y) <= 56) return 'vertex'; }
  if (ch.portals.length > 0) { const by = new Map<Id, { x: number; y: number; w: number }[]>(); for (const q of ch.portals) { const l = by.get(q.way); if (l === undefined) by.set(q.way, [q]); else l.push(q); }
    for (let i = 0; i < plan.tried.length; i += 4) { const li = plan.tried[i + 2]; if (li < 0) continue; const l = w.lines[li]; const ps = by.get(l.id); if (ps === undefined) continue; const lw = Math.max(laneTop, plan.tried[i + 3]); for (const run of l.runs) { const pts = run.map((v) => ({ x: w.vx[v], y: w.vy[v] })); const s = lengthAt(pts, { x: plan.tried[i], y: plan.tried[i + 1] }); for (const q of ps) if (Math.abs(lengthAt(pts, q) - s) < portalGap(cells, q.w, lw) + 2) return 'portal'; } } }
  return null;
}
export interface Planned { w: World; plan: DistrictPlan }
export function commitAll(input: S8Input, ctx: unknown, js: readonly Job[], plans: readonly Planned[], T: Times, geo: Geo, writer: Writer): KernelResult<S8Output> {
  const acc = accOf(input); const why: Record<string, number> = {}; commitPart(input, js, plans, T, geo, writer, acc, { portals: [], verts: [] }, why); T.why = why; return finish(input, acc, ctx, T);
}
function commitPart(input: S8Input, js: readonly Job[], plans: readonly Planned[], T: Times, geo: Geo, writer: Writer, acc: Acc, ch: Changes, why: Record<string, number>): void {
  const k = input.kernel; const key = input.key ?? GROUND;
  js.forEach((j, i) => {
    let { w, plan } = plans[i]; const c = j.c; const P = new PlannerCells(c); let t = performance.now(); let st = stale(w, plan, ch, P.cells, P.laneTop); T.check = (T.check ?? 0) + performance.now() - t; let r: WriteResult | null = null; const cells = cellsOf(c, w.cells.length);
    const again = (reason: string): void => { why[reason] = (why[reason] ?? 0) + 1; T.replans += 1; const t1 = performance.now(); const p: Plat = k.plat(key); w = extract(p, key, j.d.district.id, acc.widths, (id) => acc.cls.get(id) ?? 'secondary', acc.seams, ownerMap(p, acc.seams)); w.entryL = plans[i].w.entryL; plan = new Planner(w, c, geo).run(); T.replanMs = (T.replanMs ?? 0) + performance.now() - t1; };
    if (st !== null) again(st);
    r = writer(k, key, j.d.district.id, w, plan, idsOf(key, c.epoch, c.reroll, c.lineage, cells)); T.write += r.ms;
    if (!r.ok && st === null) { again(`refused ${r.refused?.code}`); st = 'x'; r = writer(k, key, j.d.district.id, w, plan, idsOf(key, c.epoch, c.reroll, c.lineage, cells)); T.write += r.ms; }
    if (!r.ok) { const h = handle(k, c, j.d, geo, acc, T, w, plan, r, (w2, p2) => writer(k, key, j.d.district.id, w2, p2, idsOf(key, c.epoch, c.reroll, c.lineage, cellsOf(c, w2.cells.length)))); r = h.r; w = h.w; plan = h.plan; }
    if (!r.ok) { T.refused.push({ district: j.d.district.id, ...(r.refused as { lane: number; code: string; detail: string }) }); acc.refused.push({ district: j.d.district.id, code: r.refused?.code, detail: r.refused?.detail }); return; }
    t = performance.now(); const jn = acc.lanes.length; take(acc, w, plan, idsOf(key, c.epoch, c.reroll, c.lineage, cells), j.d, c.epoch); T.records += performance.now() - t; void jn;
    for (const l of plan.lanes) { for (const v of l.ends) ch.verts.push({ x: w.vx[v], y: w.vy[v] }); for (const q of l.rows) if (q.kind === 'portal') for (const li of w.seams[q.seam].lines) ch.portals.push({ way: w.lines[li].id, x: w.vx[q.v], y: w.vy[q.v], w: l.widthCm }); }
  });
}
import type { Pool, PoolTimes } from './pool.js';
export function parallelWorkers(input: S8Input, ctx: unknown, T: Times, geo: Geo, writer: Writer, pool: Pool, repeats = 1): KernelResult<S8Output> {
  const t0 = performance.now(); let js = jobs(input); T.extract = performance.now() - t0; let plans: Planned[] = []; let P: PoolTimes = { sendMs: 0, recvMs: 0, wallMs: 0, busy: [] };
  for (let r = 0; r < repeats; r += 1) { if (r > 0) js = jobs(input); P = { sendMs: 0, recvMs: 0, wallMs: 0, busy: [] }; plans = pool.plan(js, P); (T.plans ??= []).push(+P.wallMs.toFixed(1)); (T.busyAll ??= []).push(P.busy.map((x) => Math.round(x)).join('/')); }
  T.plan = P.wallMs; T.transfer = P.sendMs + P.recvMs; js.forEach((j, i) => { j.w = plans[i].w; }); const t1 = performance.now(); const out = commitAll(input, ctx, js, plans, T, geo, writer); T.commit = performance.now() - t1; T.total = T.extract + T.plan + T.commit; return out;
}
/** The waves: districts in canonical order, each in the first wave that holds none it touches (a shared vertex of the outlines). */
export function wavesOf(js: readonly Job[]): number[][] {
  const at = new Map<number, number[]>(); js.forEach((j, i) => { const s = new Set<number>(); for (const f of j.w.faces) for (const st of [f.outer, ...f.holes]) for (const h of j.w.walk(st)) s.add(j.w.av[j.w.org[h]]); for (const v of s) { const l = at.get(v); if (l === undefined) at.set(v, [i]); else l.push(i); } });
  const nb: Set<number>[] = js.map(() => new Set()); for (const l of at.values()) for (const a of l) for (const b of l) if (a !== b) nb[a].add(b); const col: number[] = []; const out: number[][] = [];
  js.forEach((_, i) => { const used = new Set<number>(); for (const b of nb[i]) if (b < i) used.add(col[b]); let c = 0; while (used.has(c)) c += 1; col[i] = c; (out[c] ??= []).push(i); }); return out;
}
/** The stage's end: a block one of whose corners a LATER group's lane reached is read again on the finished map (record and seed; no new cut). */
function t0s(input: S8Input, acc: Acc, js: readonly Job[], done: readonly Planned[], geo: Geo, T: Times): void {
  const t = performance.now(); const key = input.key ?? GROUND; const p = input.kernel.plat(key); let own: ReturnType<typeof ownerMap> | null = null; let read = 0; let moved = 0; const at = new Map(acc.blockFaces.map((b, i) => [(b as { block: string }).block, i]));
  js.forEach((j, i) => { const { w, plan } = done[i]; const hit = plan.stood.filter((q) => q.vs.some((v, k) => { let n = 0; for (const h of outgoing(p, w.av[v])) if (p.halfEdges.level[h >> 1] <= 1) n += 1; return n !== q.n[k]; })); if (hit.length === 0) return;
    own ??= ownerMap(p, acc.seams); const z = extract(p, key, j.d.district.id, acc.widths, (id) => acc.cls.get(id) ?? 'secondary', acc.seams, own); const ids = idsOf(key, j.c.epoch, j.c.reroll, j.c.lineage, cellsOf(j.c, w.cells.length));
    for (const q of hit) { const b = plan.blocks[q.b]; const s0 = b.seeds[0]; const k = at.get(ids.block(b.cell, b.index)); if (s0 === undefined || k === undefined) continue; const f = z.faces.find((g) => insideFace([z.pts(z.walk(g.outer)), ...g.holes.map((h) => z.pts(z.walk(h)))], s0)); if (f === undefined) continue; read += 1; const now = component(geo.kerb(z, [z.walk(f.outer), ...f.holes.map((h) => z.walk(h))])); if (now === null || (now[0].length === b.kerb.length && now[0].every((x, m) => x.x === b.kerb[m].x && x.y === b.kerb[m].y))) continue; moved += 1; const s = geo.seed(now); acc.blockFaces[k] = { ...(acc.blockFaces[k] as object), kerb: now[0], seeds: s === null ? b.seeds : [s] }; } });
  T.settled = { read, moved, ms: +(performance.now() - t).toFixed(1) };
}
/** Wave by wave: each wave's districts are read from the arena as the waves before left it, planned side by side (or one after another), and written. */
export function inWaves(input: S8Input, ctx: unknown, T: Times, geo: Geo, writer: Writer, pool: Pool | null, oneBatch = false): KernelResult<S8Output> {
  const t0 = performance.now(); const key = input.key ?? GROUND; const k = input.kernel; const js = jobs(input); T.extract = performance.now() - t0; const waves = wavesOf(js); T.waves = waves.map((x) => x.length).join('/'); const acc = accOf(input); const P: PoolTimes = { sendMs: 0, recvMs: 0, wallMs: 0, busy: [] }; const plansAt: number[] = [];
  const done: Planned[] = new Array(js.length); const S = { ch: { portals: [], verts: [] } as Changes, why: {} as Record<string, number> };
  waves.forEach((wv, wi) => {
    let t = performance.now(); if (wi > 0) { const p = k.plat(key); const own = ownerMap(p, acc.seams); for (const i of wv) { const L = js[i].w.entryL; js[i].w = extract(p, key, js[i].d.district.id, acc.widths, (id) => acc.cls.get(id) ?? 'secondary', acc.seams, own); js[i].w.entryL = L; } } T.extract += performance.now() - t;
    t = performance.now(); const part = wv.map((i) => js[i]); const plans = pool === null ? part.map((j) => { const a = performance.now(); const plan = new Planner(j.w, j.c, geo).run(); T.perPlan.push(performance.now() - a); return { w: j.w, plan }; }) : pool.plan(part, P); if (pool === null) { const own = T.perPlan.slice(-part.length).sort((a, b) => b - a); T.ideal ??= { one: 0, two: 0, four: 0, longest: 0 }; for (const [k, n] of [['one', 1], ['two', 2], ['four', 4]] as const) { const l = new Array(n).fill(0); for (const x of own) l[l.indexOf(Math.min(...l))] += x; T.ideal[k] += Math.max(...l); } T.ideal.longest += own[0]; } const dt = performance.now() - t; T.plan += dt; plansAt.push(+dt.toFixed(0)); S.ch = { portals: [], verts: [] };
    t = performance.now(); const mw = (writer as { many?: (k: typeof input.kernel, key: Ctx['key'], name: Id, items: readonly Load[]) => WriteResult }).many; let whole = false;
    if (oneBatch && mw !== undefined) { const items = part.map((j, q) => ({ w: plans[q].w, plan: plans[q].plan, ids: idsOf(key, j.c.epoch, j.c.reroll, j.c.lineage, cellsOf(j.c, plans[q].w.cells.length)) })); const r = mw(k, key, part[0].d.district.id, items); T.write += r.ms; if (r.ok) { whole = true; const t2 = performance.now(); part.forEach((j, q) => take(acc, plans[q].w, plans[q].plan, items[q].ids, j.d, j.c.epoch)); T.records += performance.now() - t2; } else { S.why[`wave refused ${r.refused?.detail}`] = 1; for (const [q, j] of part.entries()) { const w = extract(k.plat(key), key, j.d.district.id, acc.widths, (id) => acc.cls.get(id) ?? 'secondary', acc.seams, ownerMap(k.plat(key), acc.seams)); w.entryL = plans[q].w.entryL; plans[q] = { w, plan: new Planner(w, j.c, geo).run() }; } } }
    part.forEach((_, q) => { done[wv[q]] = plans[q]; }); if (!whole) commitPart(input, part, plans, T, geo, writer, acc, S.ch, S.why); T.commit = (T.commit ?? 0) + performance.now() - t;
  });
  t0s(input, acc, js, done, geo, T);
  T.why = { ...T.why, ...S.why }; T.plans = plansAt; T.transfer = P.sendMs + P.recvMs; T.largest = T.perPlan.length > 0 ? Math.max(...T.perPlan) : 0; const out = finish(input, acc, ctx, T); T.total = performance.now() - t0; return out;
}
import { cutCells } from '../../../packages/layout/src/infill/planner.js';
import { widthCells } from '../../../packages/layout/src/infill/width.js';
class PlannerCells { readonly cells; readonly laneTop: number; constructor(c: Ctx) { this.cells = cutCells(undefined, c.preset); this.laneTop = widthCells(c.rung).bands.lane[1]; } }
export function parallelOneThread(input: S8Input, ctx: unknown, T: Times, geo: Geo, writer: Writer, repeats = 1): KernelResult<S8Output> {
  const t0 = performance.now(); let js = jobs(input); T.extract = performance.now() - t0; let plans: Planned[] = [];
  for (let r = 0; r < repeats; r += 1) { if (r > 0) js = jobs(input); const t = performance.now(); plans = js.map((j) => { const a = performance.now(); const plan = new Planner(j.w, j.c, geo).run(); T.perPlan.push(performance.now() - a); return { w: j.w, plan }; }); const dt = performance.now() - t; T.plan = dt; (T.plans ??= []).push(+dt.toFixed(1)); T.largest = Math.max(...T.perPlan.slice(-js.length)); }
  const t1 = performance.now(); const out = commitAll(input, ctx, js, plans, T, geo, writer); T.commit = performance.now() - t1; T.total = T.extract + T.plan + T.commit; return out;
}
