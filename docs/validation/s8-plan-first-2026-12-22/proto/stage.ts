// S8 planned first, written once: the stage the harness plants in place of runS8 (serial form: a district's plan reads the arena as the
// districts before it left it, today's order).
import { compareKeys, err, ok, STAGES, type Id, type KernelResult, type LineageHash, type StageId } from '@plat/kernel';
import { compareLineage, lineageHash, type Block, type Junction, type Seam, type Way } from '@plat/model';
import { rungProfile } from '@plat/tables';
import { granularityBands } from '../../../packages/layout/src/infill/granularityBands.js';
import { SEAM_PORTAL_ROW, seamPortalProblems } from '../../../packages/layout/src/infill/stage.js';
import type { S8District, S8Input, S8Output } from '@plat/layout';
import { extract, ownerMap, type World } from './world.js';
import { banKey, Planner, type Ctx, type DistrictPlan } from './plan1.js';
import { BASE_GEO, type Geo } from './geo1.js';
import { idsOf, recordsOf, writeChains, type WriteResult } from './write1.js';
import { GROUND } from './dump.js';

export interface Times { extract: number; plan: number; write: number; records: number; end: number; total: number; perPlan: number[]; refused: { district: Id; lane: number; code: string; detail: string }[]; replans: number; settled?: { read: number; moved: number; ms: number }; /** districts the loader's batch refused and insertChain wrote */ byChains?: number; guard?: number; /** the plan's time on perfect workers, group by group (largest first), and the sum of each group's longest district */ ideal?: { one: number; two: number; four: number; longest: number }; handled?: { district: Id; tries: number; ms: number; ok: boolean }[]; check?: number; largest?: number; row?: number; replanMs?: number; plans?: number[]; commit?: number; why?: Record<string, number>; transfer?: number; busyAll?: string[]; waves?: string }
export function ctxOf(input: S8Input, d: S8District): Ctx { let widest = 0; for (const v of input.widths.values()) if (v > widest) widest = v; return { key: input.key ?? GROUND, lineage: d.lineage, reroll: d.reroll ?? 0, seedKey: input.seedKey, epoch: input.epoch ?? 0, prosperity: d.prosperity, density: d.density, rung: input.rung, bands: d.bands ?? granularityBands(d.prosperity, rungProfile(input.rung)), ...(d.regime === undefined ? {} : { regime: d.regime }), walled: d.walled ?? false, ...(d.laneLengthM === undefined ? {} : { laneLengthM: d.laneLengthM }), ...(input.preset === undefined ? {} : { preset: input.preset }), district: d.district.id, widestCm: widest, ...(input.tables?.workLimits === undefined ? {} : { wl: input.tables.workLimits }) }; }
export function ordered(input: S8Input): S8District[] { return input.districts.slice().sort((a, b) => compareLineage(a.lineage, b.lineage) || compareKeys(a.district.id, b.district.id)); }
export interface Acc { lanes: Way[]; blocks: Block[]; junctions: Junction[]; blockFaces: unknown[]; reports: unknown[]; seams: Seam[]; cls: Map<Id, string>; widths: Map<Id, number>; refused: unknown[]; portalLane: [Id, Id][] }
export function accOf(input: S8Input): Acc { return { lanes: [], blocks: [], junctions: [], blockFaces: [], reports: [], seams: input.seams.map((s) => ({ ...s, portals: s.portals.slice() })), cls: new Map(input.ways.map((w) => [w.id, w.class as string])), widths: input.widths, refused: [], portalLane: [] }; }
export function cellsOf(c: Ctx, n: number): LineageHash[] { return Array.from({ length: n }, (_, i) => lineageHash({ arena: c.key, unit: c.lineage as LineageHash, stage: STAGES.S6 as StageId, epoch: c.epoch, index: i, reroll: c.reroll })); }
export function take(acc: Acc, w: World, plan: DistrictPlan, ids: ReturnType<typeof idsOf>, d: S8District, epoch: number): void {
  const r = recordsOf(w, plan, ids, d.district, epoch); acc.lanes.push(...r.ways); acc.blocks.push(...r.blocks); acc.junctions.push(...r.junctions); acc.blockFaces.push(...r.blockFaces); for (const x of r.ways) { acc.portalLane.push([x.id, d.district.id]); acc.widths.set(x.id, x.width as number); acc.cls.set(x.id, x.class); }
  for (const q of r.portals) acc.seams.find((s) => s.id === q.seam)?.portals.push(q.portal);
  acc.reports.push({ district: d.district.id, blocks: r.blocks.length, lanes: r.ways.length, work: plan.work, limits: {}, workCut: plan.workCut, residueShare: plan.built > 0 ? plan.residue / plan.built : 0, laneLengths: plan.lanes.map((l) => ({ lane: w.lines[l.line].id, lengthCm: l.lengthCm, cls: l.cls, widthCm: l.widthCm })), rungs: plan.rungs.map((x) => { const [rung, outcome, ...why] = x.split('/'); return { rung, outcome, ...(why.length > 0 ? { why: why.join('/') } : {}) }; }) });
}
export function outOf(acc: Acc): S8Output { return { lanes: acc.lanes, blocks: acc.blocks, infill: { junctions: acc.junctions, seams: acc.seams, blockFaces: acc.blockFaces as never, report: { districts: acc.reports as never, refused: acc.refused as never }, live: [] } }; }

/** The stage's end as runS8 has it: the index partitions rebuilt once, then the seam-portal row over the committed seams and lanes, reported. */
export function finish(input: S8Input, acc: Acc, ctx: unknown, T: Times): KernelResult<S8Output> {
  const key = input.key ?? GROUND; let t = performance.now(); input.kernel.index.rebuildAtStageEnd(key as never); T.end = performance.now() - t; t = performance.now();
  const ld = new Map<Id, Id>(); for (const j of acc.portalLane) ld.set(j[0], j[1]); const problems = seamPortalProblems(input, key, acc.seams, acc.lanes, ld); T.row = performance.now() - t;
  const sink = (ctx as { report?: { invariant?: (n: string, p: boolean) => void } } | undefined)?.report; sink?.invariant?.(SEAM_PORTAL_ROW.name, problems.length === 0);
  if (problems.length > 0) return err('E_INVARIANT', `seam-portals ${JSON.stringify(problems.slice(0, 5))}`); return ok(outOf(acc));
}
/** A lane the writer refuses: the district's batch is rolled back whole, the lane is banned, the district is planned again and written again. */
export function handle(k: S8Input['kernel'], c: Ctx, d: S8District, geo: Geo, acc: Acc, T: Times, w: World, plan: DistrictPlan, r: WriteResult, write: (w: World, p: DistrictPlan) => WriteResult): { w: World; plan: DistrictPlan; r: WriteResult } {
  const ban = new Set<string>(); const L0 = w.entryL; const t = performance.now(); let n = 0;
  // the loader names no lane: the same plan goes through insertChain, which writes it or names the lane it refuses
  if (!r.ok && !(r.refused !== undefined && r.refused.lane >= 0)) { const chains = (w2: World, p2: DistrictPlan): WriteResult => writeChains(k, c.key, d.district.id, w2, p2, idsOf(c.key, c.epoch, c.reroll, c.lineage, cellsOf(c, w2.cells.length))); const p = k.plat(c.key); w = extract(p, c.key, d.district.id, acc.widths, (id) => acc.cls.get(id) ?? 'secondary', acc.seams, ownerMap(p, acc.seams)); w.entryL = L0; plan = new Planner(w, c, geo).run(); write = chains; r = chains(w, plan); T.byChains = (T.byChains ?? 0) + 1; }
  while (!r.ok && r.refused !== undefined && r.refused.lane >= 0 && n < 8) { n += 1; const pts = plan.lanes[r.refused.lane].pts; const q: { x: number; y: number }[] = []; for (let i = 0; i < pts.length; i += 2) q.push({ x: pts[i], y: pts[i + 1] }); ban.add(banKey(q)); const p = k.plat(c.key); w = extract(p, c.key, d.district.id, acc.widths, (id) => acc.cls.get(id) ?? 'secondary', acc.seams, ownerMap(p, acc.seams)); w.entryL = L0; const P = new Planner(w, c, geo); P.ban = ban; plan = P.run(); r = write(w, plan); }
  if (n > 0) { (T.handled ??= []).push({ district: d.district.id, tries: n, ms: +(performance.now() - t).toFixed(1), ok: r.ok }); } return { w, plan, r };
}
export type Writer = (k: S8Input['kernel'], key: Ctx['key'], district: Id, w: World, plan: DistrictPlan, ids: ReturnType<typeof idsOf>) => WriteResult;
export function serial(input: S8Input, ctx: unknown, T: Times, geo: Geo = BASE_GEO, writer: Writer = writeChains, seen?: (w: World, plan: DistrictPlan, d: S8District) => void): KernelResult<S8Output> {
  const acc = accOf(input); const k = input.kernel; const t0 = performance.now();
  for (const d of ordered(input)) {
    const c = ctxOf(input, d); const p = k.plat(c.key); let t = performance.now(); let w = extract(p, c.key, d.district.id, acc.widths, (id) => acc.cls.get(id) ?? 'secondary', acc.seams, ownerMap(p, acc.seams)); T.extract += performance.now() - t;
    t = performance.now(); let plan = new Planner(w, c, geo).run(); const dt = performance.now() - t; T.plan += dt; T.perPlan.push(dt); seen?.(w, plan, d);
    const ids = idsOf(c.key, c.epoch, c.reroll, c.lineage, cellsOf(c, w.cells.length)); let r = writer(k, c.key, d.district.id, w, plan, ids); T.write += r.ms;
    const h = handle(k, c, d, geo, acc, T, w, plan, r, (w2, p2) => writer(k, c.key, d.district.id, w2, p2, ids)); r = h.r; w = h.w; plan = h.plan;
    if (!r.ok) { T.refused.push({ district: d.district.id, ...(r.refused as { lane: number; code: string; detail: string }) }); acc.refused.push({ district: d.district.id, code: r.refused?.code, detail: r.refused?.detail }); continue; }
    t = performance.now(); take(acc, w, plan, ids, d, c.epoch); T.records += performance.now() - t;
  }
  const out = finish(input, acc, ctx, T); T.total = performance.now() - t0; return out;
}
export const newTimes = (): Times => ({ extract: 0, plan: 0, write: 0, records: 0, end: 0, total: 0, perPlan: [], refused: [], replans: 0 });
