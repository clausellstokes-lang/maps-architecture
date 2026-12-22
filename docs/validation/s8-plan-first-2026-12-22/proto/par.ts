// S8 planned first for every district from the stage's entry state, then written in the canonical order. A district whose plan read
// something an earlier district has since changed — a portal inside the gap of an end it tried, a new vertex near one — is planned
// again on the arena as it stands. So the town is the serial town whatever order or number of workers the plans were made in.
import { type Id, type KernelResult, type Plat } from '@plat/kernel';
import type { S8District, S8Input, S8Output } from '@plat/layout';
import { extract, ownerMap, type World } from './world.js';
import { Planner, type Ctx, type DistrictPlan } from './plan1.js';
import type { Geo } from './geo1.js';
import { idsOf, type WriteResult } from './write1.js';
import { accOf, cellsOf, ctxOf, ordered, finish, take, type Times, type Writer } from './stage.js';
import { GROUND } from './dump.js';
import { portalGap } from '../../../packages/layout/src/infill/portals.js';
import { lengthAt } from '../../../packages/layout/src/infill/sides.js';

export interface Job { d: S8District; c: Ctx; w: World }
export function jobs(input: S8Input): Job[] {
  const key = input.key ?? GROUND; const p = input.kernel.plat(key); const own = ownerMap(p, input.seams); const cls = new Map(input.ways.map((w) => [w.id, w.class as string])); let widest = 0; for (const v of input.widths.values()) if (v > widest) widest = v; void widest;
  return ordered(input).map((d) => ({ d, c: ctxOf(input, d), w: extract(p, key, d.district.id, input.widths, (id) => cls.get(id) ?? 'secondary', input.seams, own) }));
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
  const acc = accOf(input); const k = input.kernel; const key = input.key ?? GROUND; const ch: Changes = { portals: [], verts: [] }; const why: Record<string, number> = {};
  js.forEach((j, i) => {
    let { w, plan } = plans[i]; const c = j.c; const P = new PlannerCells(c); let t = performance.now(); let st = stale(w, plan, ch, P.cells, P.laneTop); T.check = (T.check ?? 0) + performance.now() - t; let r: WriteResult | null = null; const cells = cellsOf(c, w.cells.length);
    const again = (reason: string): void => { why[reason] = (why[reason] ?? 0) + 1; T.replans += 1; const t1 = performance.now(); const p: Plat = k.plat(key); w = extract(p, key, j.d.district.id, acc.widths, (id) => acc.cls.get(id) ?? 'secondary', acc.seams, ownerMap(p, acc.seams)); w.entryL = plans[i].w.entryL; plan = new Planner(w, c, geo).run(); T.replanMs = (T.replanMs ?? 0) + performance.now() - t1; };
    if (st !== null) again(st);
    r = writer(k, key, j.d.district.id, w, plan, idsOf(key, c.epoch, c.reroll, c.lineage, cells)); T.write += r.ms;
    if (!r.ok && st === null) { again(`refused ${r.refused?.code}`); st = 'x'; r = writer(k, key, j.d.district.id, w, plan, idsOf(key, c.epoch, c.reroll, c.lineage, cells)); T.write += r.ms; }
    if (!r.ok) { T.refused.push({ district: j.d.district.id, ...(r.refused as { lane: number; code: string; detail: string }) }); acc.refused.push({ district: j.d.district.id, code: r.refused?.code, detail: r.refused?.detail }); return; }
    t = performance.now(); const jn = acc.lanes.length; take(acc, w, plan, idsOf(key, c.epoch, c.reroll, c.lineage, cells), j.d, c.epoch); T.records += performance.now() - t; void jn;
    for (const l of plan.lanes) { for (const v of l.ends) ch.verts.push({ x: w.vx[v], y: w.vy[v] }); for (const q of l.rows) if (q.kind === 'portal') for (const li of w.seams[q.seam].lines) ch.portals.push({ way: w.lines[li].id, x: w.vx[q.v], y: w.vy[q.v], w: l.widthCm }); }
  });
  T.why = why; return finish(input, acc, ctx, T);
}
import { cutCells } from '../../../packages/layout/src/infill/planner.js';
import { widthCells } from '../../../packages/layout/src/infill/width.js';
class PlannerCells { readonly cells; readonly laneTop: number; constructor(c: Ctx) { this.cells = cutCells(undefined, c.preset); this.laneTop = widthCells(c.rung).bands.lane[1]; } }
export function parallelOneThread(input: S8Input, ctx: unknown, T: Times, geo: Geo, writer: Writer, repeats = 1): KernelResult<S8Output> {
  const t0 = performance.now(); let js = jobs(input); T.extract = performance.now() - t0; let plans: Planned[] = [];
  for (let r = 0; r < repeats; r += 1) { if (r > 0) js = jobs(input); const t = performance.now(); plans = js.map((j) => { const a = performance.now(); const plan = new Planner(j.w, j.c, geo).run(); T.perPlan.push(performance.now() - a); return { w: j.w, plan }; }); const dt = performance.now() - t; T.plan = dt; (T.plans ??= []).push(+dt.toFixed(1)); }
  const t1 = performance.now(); const out = commitAll(input, ctx, js, plans, T, geo, writer); T.commit = performance.now() - t1; T.total = T.extract + T.plan + T.commit; return out;
}
