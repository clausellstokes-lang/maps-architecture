// Write (i): a planned district into the arena in ONE batch with today's doors — insertChain per lane, splitThrough per end row —
// and the S8 records made of the plan.
import { err, insertChain, ok, outgoing, splitThrough, STAGES, type Id, type Kernel, type KernelResult, type KernelTx, type LatticePoint, type LineageHash, type Overlay, type PlatKey, type StageId } from '@plat/kernel';
import { addressOf, generatedLifecycle, lineageHash, type Block, type District, type Junction, type Portal, type Seam, type Way } from '@plat/model';
import { bearingCdeg } from '../../../packages/layout/src/siting/geom.js';
import { vertexAt } from '../../../packages/layout/src/infill/portals.js';
import { enterWriter } from '../../../packages/kernel/src/tx/state.js';
import type { DistrictPlan, PlanLane } from './plan1.js';
import type { World } from './world.js';

export interface Ids { lane(l: PlanLane): Id; junction(cell: number, index: number): Id; portal(index: number): Id; block(cell: number, index: number): Id }
export function idsOf(key: PlatKey, epoch: number, reroll: number, lineage: Readonly<LineageHash>, cells: readonly LineageHash[]): Ids {
  const id = (kind: string, unit: LineageHash, index: number): Id => addressOf(kind, lineageHash({ arena: key, unit, stage: STAGES.S8 as StageId, epoch, index, reroll }), key);
  return { lane: (l) => id('way', cells[l.cell], l.index), junction: (c, i) => id('junction', cells[c], i), portal: (i) => id('portal', lineage as LineageHash, i), block: (c, i) => id('block', cells[c], i) };
}
export function batchSpec(key: PlatKey, district: Id, workLimit: number): KernelTx { return { key, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'district', id: district } as never, stage: STAGES.S8 as StageId, rederivesFrom: STAGES.S8 as StageId, workLimit }; }

export interface WriteResult { ok: boolean; refused?: { lane: number; code: string; detail: string }; ms: number }
export function writeChains(k: Kernel, key: PlatKey, district: Id, w: World, plan: DistrictPlan, ids: Ids, limit = 1e12): WriteResult {
  const t0 = performance.now(); let bad: WriteResult['refused'];
  const r = k.tx(batchSpec(key, district, limit), (o: Overlay): KernelResult<number> => {
    const { t, refused } = enterWriter<number>(o); if (refused !== null) return refused;
    const p = o.plat; const no = (lane: number, code: string, detail: string): KernelResult<number> => { bad = { lane, code, detail }; return err('E_INVARIANT', 'plan refused at the write'); };
    for (let i = 0; i < plan.lanes.length; i += 1) {
      const l = plan.lanes[i]; const id = ids.lane(l); const pts: LatticePoint[] = []; for (let q = 0; q < l.pts.length; q += 2) pts.push({ x: l.pts[q], y: l.pts[q + 1] } as LatticePoint);
      const c = insertChain(t, pts, [{ role: 'way', entity: id }], 'mandatory'); if (!c.ok) return no(i, c.code, c.detail);
      if (c.value.placed.length !== pts.length || c.value.placed.some((v, q) => p.vertices.x[v] !== pts[q].x || p.vertices.y[v] !== pts[q].y)) return no(i, 'MOVED', `${JSON.stringify(pts)} -> ${JSON.stringify(c.value.placed.map((v) => [p.vertices.x[v], p.vertices.y[v]]))}`);
      for (const row of l.rows) { const v = vertexAt(p, key, { x: w.vx[row.v], y: w.vy[row.v] } as LatticePoint); if (v === null) return no(i, 'NOVERTEX', ''); const s = splitThrough(t, outgoing(p, v)[0], { x: w.vx[row.v], y: w.vy[row.v] } as LatticePoint, { role: row.kind, entity: row.kind === 'junction' ? ids.junction(l.cell, row.index) : ids.portal(row.index) }); if (!s.ok || s.value !== v) return no(i, 'ROW', ''); }
    }
    return ok(plan.lanes.length);
  });
  if (!r.ok) return { ok: false, refused: bad ?? { lane: -1, code: r.code, detail: r.detail }, ms: performance.now() - t0 };
  return { ok: true, ms: performance.now() - t0 };
}

export interface Records { ways: Way[]; blocks: Block[]; junctions: Junction[]; portals: { seam: Id; portal: Portal }[]; blockFaces: unknown[] }
export function recordsOf(w: World, plan: DistrictPlan, ids: Ids, district: District, epoch: number): Records {
  const lc = generatedLifecycle(epoch); const laneId = new Map<number, Id>(); for (const l of plan.lanes) laneId.set(l.line, w.lines[l.line].id);
  const jid = plan.junctions.map((j) => ids.junction(j.cell, j.index)); const jend = (e: number): Id => (e >= 0 ? jid[e] : (w.vjId[-2 - e] as Id));
  const ways: Way[] = plan.lanes.map((l) => ({ id: w.lines[l.line].id, class: l.cls, spine: { role: 'way', entity: w.lines[l.line].id }, width: l.widthCm as Way['width'], from: { kind: 'junction', id: jend(l.jends[0]) }, to: { kind: 'junction', id: jend(l.jends[1]) }, growthStage: 0, epoch, provisional: false, lifecycle: lc }) as Way);
  const junctions: Junction[] = plan.junctions.map((j, i) => ({ id: jid[i], vertex: { role: 'junction', entity: jid[i] }, arms: j.arms.map((a) => w.lines[a].id), kind: j.kind, lifecycle: lc }) as Junction);
  const portals: Records['portals'] = []; for (const l of plan.lanes) for (const r of l.rows) if (r.kind === 'portal') { const id = ids.portal(r.index); const first = r.v === l.ends[0]; const inner = first ? [l.pts[2], l.pts[3]] : [l.pts[l.pts.length - 4], l.pts[l.pts.length - 3]]; portals.push({ seam: w.seams[r.seam].id, portal: { id, wayId: w.lines[l.line].id, class: l.cls, widthCm: l.widthCm, at: { role: 'portal', entity: id }, bearing: bearingCdeg(inner[0] - w.vx[r.v], inner[1] - w.vy[r.v]), from: 'baseLane', by: district.id } as unknown as Portal }); }
  const blocks: Block[] = []; const blockFaces: unknown[] = [];
  for (const b of plan.blocks) { const id = ids.block(b.cell, b.index); blocks.push({ id, face: { owner: id, level: 2 }, district: district.id, depthClass: b.depthClass, interior: b.interior, reach: b.reach, content: 'ordinary', lifecycle: lc } as unknown as Block); blockFaces.push({ block: id, seeds: b.seeds, kerb: b.kerb, how: b.how, stop: null, tid: (b as any).tid } as never); }
  return { ways, blocks, junctions, portals, blockFaces };
}
