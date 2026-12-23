import { lengthAtKept } from './sides2.js';
// The district planned on plain outlines: bentCutFabric.ts's recursion, ladder and judge, statement for statement, on a World
// instead of the arena. Geometry services come in through `Geo`, so the plain port (the package's own functions) and the fast
// forms run the same ladder and are held equal.
import { area2, CONCERNS, compareKeys, createRng, entityKey, LATTICE, obb, STAGES, dmath, type Hash128, type LatticePoint, type LineageHash, type PlatKey, type Rng, type Id, type Stream, type StageId } from '@plat/kernel';
import { addressOf, lineageHash } from '@plat/model';
import { loadTable, loadWorkLimits, workLimitOf, type PresetId, type Row, type WorkLimitsTable } from '@plat/tables';
import { bandPlotDepth, blockDepthRange, minFrontage, type GranularityBands } from '../../../packages/layout/src/infill/granularityBands.js';
import { interiorRow, type InteriorRow } from '../../../packages/layout/src/infill/deepInterior.js';
import { continuationVerdict, div, hullOf, snapChain, type BlockFloor, type Candidate } from '../../../packages/layout/src/infill/ladder.js';
import { cornerScale, cutCells, M_TO_CM, RAD_PER_CDEG, type CutCells, type CutPlan, type KerbFace, type KerbPortal, type KerbSpine, type PlanContext, type XY } from '../../../packages/layout/src/infill/planner.js';
import { portalGap } from '../../../packages/layout/src/infill/portals.js';
import { canonicalRings, insideFace, lengthAt, lineLength } from '../../../packages/layout/src/infill/sides.js';
import { cutClass, drawWidthExponent, widthCells, widthOf, type CutClass, type WidthCells } from '../../../packages/layout/src/infill/width.js';
import { place } from './place.js';
import { thickness } from './fast2.js';
import { BASE_GEO, type Geo } from './geo1.js';
import type { Line, World, WPortal } from './world.js';

export interface Ctx {
  readonly key: PlatKey; readonly lineage: Readonly<LineageHash>; readonly reroll: number; readonly seedKey: Readonly<Hash128>; readonly epoch: number;
  readonly prosperity: number; readonly density: number; readonly rung: 'TOWN' | 'CITY' | 'METROPOLIS'; readonly bands: GranularityBands; readonly regime?: Row;
  readonly walled: boolean; readonly laneLengthM?: readonly [number, number]; readonly preset?: PresetId; readonly district: Id;
  /** the widest way width the caller's map holds (the needle pre-test's reach) */
  readonly widestCm: number;
  /** the block-depth range (m), where the caller has read it already */
  readonly wl?: WorkLimitsTable;
  readonly depth?: readonly [number, number];
  readonly limits?: { kernelCalls: number; recursionDepth: number; candidates: number };
}
export interface PlanLane { cell: number; index: number; pts: number[]; v: number[]; cls: CutClass; widthCm: number; lengthCm: number; slit: boolean; line: number; rows: { v: number; kind: 'junction' | 'portal'; index: number; spineLine: number; seam: number }[]; ends: [number, number]; jends: [number, number]; }
export interface PlanBlock { cell: number; index: number; kerb: readonly LatticePoint[]; how: 'stop' | 'court' | 'work' | 'empty' | 'unresolved'; depthClass: string; interior: string; reach: string; seeds: LatticePoint[]; depth: number; face: number; faces: number[]; }
export interface PlanJunction { cell: number; index: number; v: number; arms: number[]; kind: 'T' | 'X' | 'end' }
export interface DistrictPlan { /** per stopped block, its corners that stood before the plan and the streets at each in the finished plan */ stood: { b: number; vs: number[]; n: number[] }[]; lanes: PlanLane[]; blocks: PlanBlock[]; junctions: PlanJunction[]; rungs: string[]; work: { kernelCalls: number; recursionDepth: number; candidates: number }; workCut: string[]; p: number; lRef: number; portalN: number; faces: number; warnings: Record<string, number>; residue: number; built: number; reads: { kerb: number; place: number }; /** every end tried: x, y, its way (−1 none), the lane's width */ tried: number[] }

const S8 = STAGES.S8; const S6 = STAGES.S6;
/** L_ref: the district's long extent (the major side of its outlines' box), read once at the stage's entry. */
export function extentOf(w: World): number { const pts: LatticePoint[] = []; for (const f of w.faces) pts.push(...(canonicalRings([w.pts(w.walk(f.outer))])[0] ?? [])); const b = obb(pts.length >= 3 ? hullOf(pts) : pts); return Math.max(1, b.ok ? b.value.majorCm : 0); }
/** THE STEADIER CHOICE (trial; off unless a run asks). `path`: a face's draws are keyed by its place in the cutting tree (the parent's key and its side),
 *  not by the cell's running count of lanes, junctions and faces. `side`: which half is the first is read off the halves' places, not off the cut's direction. */
export interface Steady { path: boolean; side: boolean; axis: boolean; start: boolean }
export const steady = (): Steady => ((globalThis as any).__eySteady ??= { path: false, side: false, axis: false, start: false });
function sideOrder(w: World, c: readonly number[]): [number, number] { const m = c.map((f) => { let a = 0; let x = 0; let y = 0; const r = w.pts(w.walk(w.faces[f].outer)); const o = r[0]; for (let i = 1; i + 1 < r.length; i += 1) { const ux = r[i].x - o.x; const uy = r[i].y - o.y; const vx = r[i + 1].x - o.x; const vy = r[i + 1].y - o.y; const z = ux * vy - uy * vx; a += z; x += z * (ux + vx); y += z * (uy + vy); } return { x: o.x + x / (3 * a), y: o.y + y / (3 * a) }; }); /* along a fixed direction no street grid prefers */ const s = (m[1].x - m[0].x) * 0.8 + (m[1].y - m[0].y) * 0.6; return s >= 0 ? [0, 1] : [1, 0]; }
export const banKey = (q: readonly { x: number; y: number }[]): string => q.map((a) => `${a.x},${a.y}`).join(' ');
const ATT = LATTICE.attractCm; const ATT2 = ATT * ATT; const MIN2 = LATTICE.minEdgeCm * LATTICE.minEdgeCm;

interface Pending { face: number; hash: LineageHash; index: number; depth: number; cell: number }
interface View { face: number; kf: KerbFace; rings1: LatticePoint[][]; walks: number[][]; spineLines: number[]; empty: boolean }
type Land = { kind: 'v'; v: number; x: number; y: number; rings: number[] } | { kind: 's'; h: number; x: number; y: number; rings: number[] };

export function counts(area: number, eLo: number): { faces: number; vertices: number } { const f = Math.max(1, Math.ceil(area / (eLo * eLo))); return { faces: f, vertices: 16 * f }; }

export class Planner {
  readonly w: World; readonly c: Ctx; readonly g: Geo;
  readonly rng: Rng = createRng();
  readonly cells: CutCells; readonly wc: WidthCells; readonly floor: BlockFloor; readonly base: PlanContext;
  readonly eLo: number; readonly eHi: number; readonly plotDepth: number; readonly interior: InteriorRow; readonly substMax: number; readonly contCos: number; readonly needleArm: number; readonly widestHalf: number;
  limits = { kernelCalls: 0, recursionDepth: 0, candidates: 0 };
  /** harness only: leave the two-points-within-the-attraction rule out, so that the writer refuses (the handling's test) */ static no26 = false;
  /** lanes the writer refused: never offered again in this district */ ban: Set<string> | null = null;
  readonly work = { kernelCalls: 0, recursionDepth: 0, candidates: 0 };
  stopped: string | null = null; workCut: string[] = [];
  counters: number[] = []; cellHash: LineageHash[] = []; portalIndex = 0; p = 1; lRef = 1;
  lanes: PlanLane[] = []; blocks: PlanBlock[] = []; junctions: PlanJunction[] = []; rungs: string[] = []; warnings: Record<string, number> = {};
  residue = 0; built = 0; reads = { kerb: 0, place: 0 };
  tried: number[] = [];
  ownPortals: { q: WPortal; line: number }[] = [];

  constructor(w: World, c: Ctx, g: Geo = BASE_GEO) {
    this.w = w; this.c = c; this.g = g;
    const cutT = loadTable('cut'); this.cells = cutCells(cutT, c.preset); this.wc = widthCells(c.rung, cutT, loadTable('ways'));
    const [lo, hi] = c.depth ?? blockDepthRange(c.bands, c.regime); this.eLo = lo * M_TO_CM; this.eHi = hi * M_TO_CM; this.plotDepth = bandPlotDepth(c.bands) * M_TO_CM;
    const faces = loadTable('faces'); this.floor = { minWidthCm: c.bands.depthM[0] * M_TO_CM, minAngleCdeg: faces.cell('plot', 'minInteriorAnglePlotCdeg').value as number };
    this.needleArm = (faces.cell('plot', 'minPlotWidthM').value as number) * M_TO_CM;
    this.base = { depthRangeM: [lo, hi], minFrontageM: minFrontage(c.bands), cutKind: 'way', table: cutT, ...(c.preset === undefined ? {} : { preset: c.preset }) };
    this.interior = interiorRow(c.prosperity, c.density, c.rung, this.plotDepth, {});
    this.substMax = (cutT.cell('ladder', 'substitutionAreaFactor').value as number) * this.eHi * this.eHi;
    this.contCos = dmath.cos((cutT.cell('settings', 'continuationCdeg').value as number) * RAD_PER_CDEG);
    let widest = this.wc.bands.secondary[1]; if (c.widestCm > widest) widest = c.widestCm; this.widestHalf = widest / 2;
  }
  /** a trial's second set of dice: the same keys, salted */
  salted(h: LineageHash): LineageHash { const z = ((globalThis as any).__eySalt ?? 0) as number; return z === 0 ? h : this.hashIn(h, 1000 + z); }
  hashIn(unit: LineageHash, index: number): LineageHash { const c = this.c; return lineageHash({ arena: c.key, unit, stage: S8 as StageId, epoch: c.epoch, index, reroll: c.reroll }); }
  stream(k: Readonly<Hash128>, concern: keyof typeof CONCERNS): Stream { return this.rng.stream(k, S8, CONCERNS[concern], { reroll: this.c.reroll, attempt: 0, epoch: this.c.epoch, salt: 0 }); }
  charge(k: 'kernelCalls' | 'candidates'): boolean { if (this.stopped !== null) return false; this.work[k] += 1; if (this.work[k] > this.limits[k]) { this.stopped = `cut.${k}`; this.workCut.push(this.stopped); return false; } return true; }
  warn(k: string, n = 1): void { this.warnings[k] = (this.warnings[k] ?? 0) + n; }

  // ---- the face as the planner reads it --------------------------------------------------------------------------
  readonly runsKept = new Map<Line, { ver: number; pts: (LatticePoint[] | undefined)[] }>();
  lineRun(l: Line, r: number): LatticePoint[] { let c = this.runsKept.get(l); if (c === undefined || c.ver !== l.ver) { c = { ver: l.ver, pts: [] }; this.runsKept.set(l, c); } return (c.pts[r] ??= this.lineRunNew(l, r)); }
  lineRunNew(l: Line, r: number): LatticePoint[] { const X = this.w.vx; const Y = this.w.vy; return l.runs[r].map((v) => ({ x: X[v], y: Y[v] }) as LatticePoint); }
  view(face: number): View {
    const w = this.w; const f = w.faces[face];
    const walks = [w.walk(f.outer), ...f.holes.map((h) => w.walk(h))];
    const rings1 = canonicalRings(walks.map((x) => w.pts(x)));
    this.reads.kerb += 1;
    const picked = component(this.g.kerb(w, walks));
    if (picked === null || rings1.length === 0) return { face, kf: { rings: [], spines: [] }, rings1, walks, spineLines: [], empty: true };
    const ls = new Set<number>(); for (const ring of walks) for (const h of ring) for (const c of w.pch[h >> 1]) if (w.chains[c].line >= 0) ls.add(w.chains[c].line);
    const order = [...ls].sort((a, b) => compareKeys(w.lines[a].id, w.lines[b].id));
    const spines: KerbSpine[] = []; const spineLines: number[] = [];
    for (const li of order) { const l = w.lines[li]; for (let r = 0; r < l.runs.length; r += 1) { const pts = this.lineRun(l, r); const sp = this.spinePortals(li, r, pts); spineLines.push(li); spines.push({ points: pts, halfWidthCm: l.widthCm / 2, bounding: sp.bounding, ...(sp.bounding ? { portals: sp.portals } : {}) }); } }
    return { face, kf: { rings: picked, spines }, rings1, walks, spineLines, empty: false };
  }
  // ---- portals (portals.ts) --------------------------------------------------------------------------------------
  onLine(l: Line, x: number, y: number): boolean { const X = this.w.vx; const Y = this.w.vy; for (const r of l.runs) for (const v of r) if (X[v] === x && Y[v] === y) return true; return false; }
  linePortals(li: number): KerbPortal[] {
    const w = this.w; const l = w.lines[li]; const out: KerbPortal[] = []; const seen = new Set<number>();
    for (const e of this.ownPortals) { if (e.line !== li) continue; seen.add(e.q.id); out.push({ at: e.q, laneWidthCm: e.q.w }); }
    for (const s of l.seams) for (const q of w.seams[s].portals) { if (seen.has(q.id)) continue; seen.add(q.id); if (!this.onLine(l, q.x, q.y)) continue; out.push({ at: q, laneWidthCm: q.w }); }
    return out;
  }
  linesAt(v: number, except: number): number[] { const w = this.w; const s = new Set<number>(); for (const h of w.vout[v]) for (const c of w.pch[h >> 1]) { const l = w.chains[c].line; if (l >= 0 && l !== except) s.add(l); } return s.size > 1 ? [...s].sort((a, b) => compareKeys(w.lines[a].id, w.lines[b].id)) : [...s]; }
  readonly wholes = new Map<Line, { ver: number; pts: LatticePoint[] }>();
  wholeLine(l: Line): LatticePoint[] { if (l.runs.length === 1) return this.lineRun(l, 0); const c = this.wholes.get(l); if (c !== undefined && c.ver === l.ver) return c.pts; const pts = l.runs.flatMap((_, r) => this.lineRun(l, r)); this.wholes.set(l, { ver: l.ver, pts }); return pts; }
  spinePortals(li: number, r: number, pts: readonly LatticePoint[]): { portals: KerbPortal[]; bounding: boolean } {
    const w = this.w; if (w.seams.length === 0) return { portals: [], bounding: false };
    const l = w.lines[li]; const own = l.seams.length > 0; const portals = own ? this.linePortals(li) : []; let across = 0;
    const run = l.runs[r]; const a = run[0]; const b = run[run.length - 1]; const newLane = this.wc.bands.lane[1];
    for (const v of a === b ? [a] : [a, b]) for (const o of this.linesAt(v, li)) { const ol = w.lines[o]; if (ol.seams.length === 0) continue; const line = this.wholeLine(ol); const q = { x: w.vx[v], y: w.vy[v] }; const sv = lengthAtKept(line, q); for (const kp of this.linePortals(o)) { if (!(Math.abs(lengthAtKept(line, kp.at) - sv) < portalGap(this.cells, kp.laneWidthCm, newLane))) continue; portals.push({ at: q, laneWidthCm: kp.laneWidthCm }); across += 1; } }
    void pts; return { portals, bounding: own || across > 0 };
  }
  boundsAt(v: number): boolean { return this.linesAt(v, -1).some((l) => this.w.lines[l].seams.some((s) => this.w.seams[s].mine)); }
  portalSeam(li: number, v: number): number {
    const w = this.w; const mine = w.lines[li].seams.filter((s) => w.seams[s].mine); if (mine.length <= 1) return mine.length === 0 ? -1 : mine[0];
    for (const s of mine) { const sd = w.seams[s].sides; const other = sd[0] === this.c.district ? sd[1] : sd[0]; if (other !== null && w.vout[v].some((h) => w.own[h] === other || w.own[h ^ 1] === other)) return s; }
    return mine[0];
  }
  gapBreach(si: number, v: number, widthCm: number, pending: readonly { seam: number; x: number; y: number; w: number }[]): 'two-portals' | 'gap' | null {
    const w = this.w; const x = w.vx[v]; const y = w.vy[v];
    if (pending.some((q) => q.x === x && q.y === y)) return 'two-portals';
    for (const s of w.seams) for (const q of s.portals) if (q.x === x && q.y === y) return 'two-portals';
    for (const li of w.seams[si].lines) { const l = w.lines[li]; if (!this.onLine(l, x, y)) continue; const line = this.wholeLine(l); const sv = lengthAtKept(line, { x, y }); const near = (q: { x: number; y: number; w: number }): boolean => Math.abs(lengthAtKept(line, q) - sv) < portalGap(this.cells, q.w, widthCm) - 2 * LATTICE.unitCm; const seen = new Set<number>();
      for (const s of l.seams) for (const q of w.seams[s].portals) { if (seen.has(q.id)) continue; seen.add(q.id); if (this.onLine(l, q.x, q.y) && near(q)) return 'gap'; }
      for (const q of pending) if (l.seams.includes(q.seam) && this.onLine(l, q.x, q.y) && near(q)) return 'gap'; }
    return null;
  }
  // ---- the landing and the contact decision (faces/common.ts planCut, on the face's own rings) ---------------------
  land(fv: View, q: { x: number; y: number }): Land | null {
    // the nearest vertex, else the nearest edge, of the whole district copy (the streets that leave its vertices included), as the insertion's
    // attraction reads the arena; where that is not on this face's rings the end lands on another face and the cut is refused (§3.6 (1))
    const w = this.w; const X = w.vx; const Y = w.vy; const O = w.org; let best = -1; let bd = Infinity;
    for (let v = 0; v < X.length; v += 1) { const dx = X[v] - q.x; if (dx > ATT || dx < -ATT) continue; const dy = Y[v] - q.y; const d = dx * dx + dy * dy; if (d <= ATT2 && (d < bd || (d === bd && (Y[v] < Y[best] || (Y[v] === Y[best] && X[v] < X[best]))))) { bd = d; best = v; } }
    const atV = (v: number): Land | null => { const rings = fv.walks.flatMap((ring, i) => (ring.some((h) => O[h] === v) ? [i] : [])); return rings.length === 0 ? null : { kind: 'v', v, x: X[v], y: Y[v], rings }; };
    if (best >= 0) return atV(best);
    let ep = -1; let ed = Infinity;
    for (let h = 0; h < O.length; h += 2) { const a = O[h]; const b = O[h + 1]; const ax = X[a]; const bx = X[b]; if ((ax < bx ? ax : bx) > q.x + ATT || (ax > bx ? ax : bx) < q.x - ATT) continue; const ay = Y[a]; const by = Y[b]; if ((ay < by ? ay : by) > q.y + ATT || (ay > by ? ay : by) < q.y - ATT) continue; const ux = bx - ax; const uy = by - ay; const l2 = ux * ux + uy * uy; const dt = (q.x - ax) * ux + (q.y - ay) * uy; if (!(dt > 0 && dt < l2)) continue; const o = ux * (q.y - ay) - uy * (q.x - ax); if (o * o > ATT2 * l2) continue; const d = o * o / l2; if (d < ed) { ed = d; ep = h >> 1; } }
    if (ep < 0) return null; let eh = -1; let er = -1; for (let i = 0; i < fv.walks.length && eh < 0; i += 1) for (const h of fv.walks[i]) if (h >> 1 === ep) { eh = h; er = i; break; } if (eh < 0) return null;
    // the canonical direction of the split: from the pair's even side, as its arena twin
    const s = O[eh]; const t = O[eh ^ 1]; const ux = X[t] - X[s]; const uy = Y[t] - Y[s]; const l2 = ux * ux + uy * uy; const k = ((q.x - X[s]) * ux + (q.y - Y[s]) * uy) / l2; const fx = X[s] + k * ux; const fy = Y[s] + k * uy;
    const da = (fx - X[s]) ** 2 + (fy - Y[s]) ** 2; const db = (fx - X[t]) ** 2 + (fy - Y[t]) ** 2;
    if (da <= ATT2 || db <= ATT2) return atV(da <= ATT2 && !(db <= ATT2 && db < da) ? s : t);
    const pl = place(w, s, t, { x: fx, y: fy }); if ('vertex' in pl) { this.reads.place += 1; return atV(pl.vertex); } const n = pl.at;
    const rings = [er]; fv.walks.forEach((ring, i) => { if (i !== er && ring.includes(eh ^ 1)) rings.push(i); });
    return { kind: 's', h: eh, x: n.x, y: n.y, rings };
  }
  contact(fv: View, chain: readonly LatticePoint[]): { from: Land; to: Land; pts: { x: number; y: number }[] } | null {
    const from = this.land(fv, chain[0]); if (from === null) return null; const to = this.land(fv, chain[chain.length - 1]); if (to === null) return null;
    if ((from.kind === 'v' && to.kind === 'v' && from.v === to.v) || (from.x === to.x && from.y === to.y)) return null;
    const q: { x: number; y: number }[] = [{ x: from.x, y: from.y }];
    for (let i = 1; i < chain.length - 1; i += 1) { const z = q[q.length - 1]; if ((chain[i].x - z.x) ** 2 + (chain[i].y - z.y) ** 2 >= MIN2) q.push({ x: chain[i].x, y: chain[i].y }); }
    while (q.length > 1) { const z = q[q.length - 1]; if ((to.x - z.x) ** 2 + (to.y - z.y) ** 2 >= MIN2) break; q.pop(); }
    if (q.length === 1 && (to.x - from.x) ** 2 + (to.y - from.y) ** 2 < MIN2) return null;
    q.push({ x: to.x, y: to.y });
    if (q.length === 2 && from.kind === 's' && to.kind === 's' && from.h >> 1 === to.h >> 1) return null;
    // two chain points within attractCm: the insertion draws the later onto the earlier and splitFace refuses the bent cut (C-0214)
    for (let i = 0; i + 1 < q.length; i += 1) if (!Planner.no26 && (q[i + 1].x - q[i].x) ** 2 + (q[i + 1].y - q[i].y) ** 2 <= ATT2) return null;
    if (this.ban !== null && this.ban.has(banKey(q))) return null;
    return this.g.contact(this.w, fv.walks, q, from, to) ? { from, to, pts: q } : null;
  }
  // ---- one lane into the world ------------------------------------------------------------------------------------
  splitEdge(h: number, x: number, y: number): number { return splitEdge(this.w, h, x, y); }
  unsplit(v: number): void { // the inverse, for a lane taken out again: v has two spokes left
    const w = this.w; w.splits.length -= 2; const n = w.org.length - 2; const g = w.vout[v].find((h) => h !== n)! & ~1; // v was the last vertex made, n the last pair
    const t = w.org[n + 1]; const after = w.nxt[n];
    if (w.nxt[g] >= 0) { if (after === n + 1) w.nxt[g] = g + 1; else { w.nxt[g] = after; w.prv[after] = g; } }
    if (w.nxt[g + 1] >= 0 || w.prv[n + 1] >= 0) { const before = w.prv[n + 1]; if (before === n) w.prv[g + 1] = g; else { w.prv[g + 1] = before; w.nxt[before] = g + 1; } }
    w.org[g + 1] = t; const ot = w.vout[t]; ot[ot.indexOf(n + 1)] = g + 1;
    for (const c of w.pch[g >> 1]) { const li = w.chains[c].line; if (li < 0) continue; const l = w.lines[li]; l.ver += 1; for (const run of l.runs) { const i = run.indexOf(v); if (i > 0) { run.splice(i, 1); break; } } }
    for (const f of w.faces) { if (f.outer === n) f.outer = g; if (f.outer === n + 1) f.outer = g + 1; f.holes = f.holes.map((h) => (h === n ? g : h === n + 1 ? g + 1 : h)); }
    this.dropPair(); w.vx.pop(); w.vy.pop(); w.vout.pop(); w.vfull.pop(); w.vj.pop(); w.vjId.pop(); w.av.pop();
  }
  dropPair(): void { const w = this.w; w.org.length -= 2; w.nxt.length -= 2; w.prv.length -= 2; w.pch.pop(); w.own.length -= 2; w.ah.pop(); }
  /** The half-edge of the face leaving v whose corner holds the direction (dx, dy). */
  cornerAt(v: number, walks: readonly number[][], dx: number, dy: number): number {
    const w = this.w; const X = w.vx; const Y = w.vy; const O = w.org; const cand: number[] = [];
    const inFace = new Set<number>(); for (const ring of walks) for (const h of ring) inFace.add(h);
    for (const h of w.vout[v]) if (w.nxt[h] >= 0 && (inFace.has(h) || (h >= this.mark && h < this.markEnd) || inFace.has(w.prv[h]))) cand.push(h);
    if (cand.length === 1) return cand[0];
    for (const h of cand) { const pr = w.prv[h]; const ox = X[O[h ^ 1]] - X[v]; const oy = Y[O[h ^ 1]] - Y[v]; const ix = X[O[pr]] - X[v]; const iy = Y[O[pr]] - Y[v];
      if (sweep(ox, oy, dx, dy, ix, iy)) return h; }
    return cand[0];
  }
  mark = 0; markEnd = 0;
  /** Writes the lane; returns its vertices and first half-edge, and the undo. */
  insert(fv: View, c: { from: Land; to: Land; pts: { x: number; y: number }[] }, chainIx: number): { vs: number[]; e0: number; undo: () => void } {
    const w = this.w; const pairs0 = w.org.length; const splits: number[] = [];
    this.mark = pairs0;
    const end = (l: Land): number => { if (l.kind === 'v') return l.v; const v = this.splitEdge(l.h, l.x, l.y); splits.push(v); return v; };
    const a = end(c.from);
    // both ends on one edge of the face: the second finds its sub-edge
    let to = c.to; if (to.kind === 's' && c.from.kind === 's' && to.h >> 1 === c.from.h >> 1) { const n = pairs0; const g = to.h & ~1; const s = w.org[g]; const past = (to.x - w.vx[s]) ** 2 + (to.y - w.vy[s]) ** 2 > (c.from.x - w.vx[s]) ** 2 + (c.from.y - w.vy[s]) ** 2; if (past) to = { ...to, h: n }; }
    const b = end(to); this.markEnd = w.org.length;
    const vs = [a]; for (let i = 1; i + 1 < c.pts.length; i += 1) vs.push(w.addVertex(c.pts[i].x, c.pts[i].y, true)); vs.push(b);
    const X = w.vx; const Y = w.vy;
    const oa = this.cornerAt(a, fv.walks, X[vs[1]] - X[a], Y[vs[1]] - Y[a]); const pa = w.prv[oa];
    const z = vs[vs.length - 2]; const ob = this.cornerAt(b, fv.walks, X[z] - X[b], Y[z] - Y[b]); const pb = w.prv[ob];
    const e0 = w.org.length; for (let i = 0; i + 1 < vs.length; i += 1) w.addPair(vs[i], vs[i + 1], [chainIx]);
    const m = vs.length - 1; for (let i = 0; i + 1 < m; i += 1) { w.nxt[e0 + 2 * i] = e0 + 2 * i + 2; w.prv[e0 + 2 * i + 2] = e0 + 2 * i; w.nxt[e0 + 2 * i + 3] = e0 + 2 * i + 1; w.prv[e0 + 2 * i + 1] = e0 + 2 * i + 3; }
    const eL = e0 + 2 * m - 2;
    w.nxt[pa] = e0; w.prv[e0] = pa; w.nxt[e0 + 1] = oa; w.prv[oa] = e0 + 1; w.nxt[pb] = eL + 1; w.prv[eL + 1] = pb; w.nxt[eL] = ob; w.prv[ob] = eL;
    const undo = (): void => {
      w.nxt[pa] = oa; w.prv[oa] = pa; w.nxt[pb] = ob; w.prv[ob] = pb;
      for (let i = m - 1; i >= 0; i -= 1) { const oo = w.vout[vs[i]]; oo.splice(oo.indexOf(e0 + 2 * i), 1); const od = w.vout[vs[i + 1]]; od.splice(od.indexOf(e0 + 2 * i + 1), 1); this.dropPair(); }
      for (let i = m - 1; i >= 1; i -= 1) { w.vx.pop(); w.vy.pop(); w.vout.pop(); w.vfull.pop(); w.vj.pop(); w.vjId.pop(); w.av.pop(); }
      for (let i = splits.length - 1; i >= 0; i -= 1) this.unsplit(splits[i]);
    };
    return { vs, e0, undo };
  }
  // ---- one candidate ------------------------------------------------------------------------------------------------
  tryOn(fv: View, cand: Candidate, cell: number, laneClass?: CutClass, slitAllowed = true): { ok: true; children: number[]; slit: boolean } | { ok: false; why: string } {
    if (!this.charge('candidates')) return { ok: false, why: 'work_cut' };
    if ((globalThis as any).__eyLog === true) console.log('TRY', cand.rung, JSON.stringify(cand.chain.map((q) => [q.x, q.y])), JSON.stringify(fv.kf.rings.map((q) => q.map((z) => [z.x, z.y]))), JSON.stringify(fv.rings1.map((q) => q.map((z) => [z.x, z.y]))));
    const w = this.w; for (let e = 0; e < 2; e += 1) { const z = cand.ends[e]; const q = cand.chain[e === 0 ? 0 : cand.chain.length - 1]; this.tried.push(q.x, q.y, z.kind === 'spine' && z.index >= 0 ? (fv.spineLines[z.index] ?? -1) : -1, 0); } const j = this.g.judge(fv.rings1, cand.chain, this.floor, 2);
    if (!j.ok) return { ok: false, why: j.why };
    if (j.kind === 'slit' && !slitAllowed) return { ok: false, why: 'slit' };
    if (!this.g.kerbEndsSquare(fv.rings1, cand.chain, cand.ends, this.cells)) return { ok: false, why: 'kerb-arrival' };
    const cont = this.continuation(fv, cand, laneClass ?? 'lane'); if (cont !== null) return { ok: false, why: cont };
    const L = lineLength(cand.kerbPoints); const cls: CutClass = laneClass ?? cutClass(L, this.c.walled, this.c.laneLengthM); const width = widthOf(L, this.lRef, this.p, this.wc.bands[cls]);
    if (!this.charge('kernelCalls')) return { ok: false, why: 'work_cut' };
    const c = this.contact(fv, cand.chain); if (c === null) return { ok: false, why: 'E_NOT_TWO_CROSSINGS' };
    const slit = j.kind === 'slit'; const same = c.from.rings.some((i) => c.to.rings.includes(i));
    if (slit === same) return { ok: false, why: 'E_HOLE_CONTACT' };
    const laneIndex = this.counters[cell]; const hash = this.hashIn(this.cellHash[cell], laneIndex); const id = addressOf('way', hash, this.c.key);
    const li = w.lines.length; const ci = w.chains.length; w.chains.push({ key: `way:${id}`, role: 'way', entity: id, line: li });
    const line: Line = { id, chain: ci, widthCm: width, cls, lane: true, runs: [], closed: [false], jstat: [[false, false]], seams: [], ver: 0 }; w.lines.push(line);
    const ins = this.insert(fv, c, ci); const vs = ins.vs;
    const up = w.vy[vs[vs.length - 1]] - w.vy[vs[0]] || w.vx[vs[vs.length - 1]] - w.vx[vs[0]]; line.runs = [up >= 0 ? vs.slice() : vs.slice().reverse()];
    const old = w.faces[fv.face]; const saved = { outer: old.outer, holes: old.holes.slice(), cell: old.cell };
    const refuse = (why: string): { ok: false; why: string } => { w.faces[fv.face] = saved; ins.undo(); w.lines.pop(); w.chains.pop(); return { ok: false, why }; };
    let children: number[];
    if (slit) {
      const hole = c.from.rings.includes(0) ? c.to.rings[0] : c.from.rings[0]; w.faces[fv.face] = { outer: ins.e0, holes: fv.walks.slice(1).filter((_, i) => i + 1 !== hole).map((r) => r[0]), cell: old.cell }; children = [fv.face];
    } else {
      const lw = w.walk(ins.e0); const rw = w.walk(ins.e0 ^ 1); const lr = w.pts(lw); const hl: number[] = []; const hr: number[] = [];
      for (const r of fv.walks.slice(1)) { const v = w.org[r[0]]; (insideFace([lr], { x: w.vx[v], y: w.vy[v] }) ? hl : hr).push(r[0]); }
      const rf = w.faces.length; w.faces[fv.face] = { outer: ins.e0, holes: hl, cell: old.cell }; w.faces.push({ outer: ins.e0 ^ 1, holes: hr, cell: old.cell }); children = [fv.face, rf];
      for (const q of [lr, w.pts(rw)]) { const m = this.g.minor(q); if (!(m >= this.floor.minWidthCm)) { this.charge('kernelCalls'); w.faces.pop(); return refuse('floor'); } }
    }
    this.counters[cell] = laneIndex + 1; const jn0 = this.junctions.length; const rows: PlanLane['rows'] = []; const jends: number[] = []; const armed: { j: PlanJunction; kind: PlanJunction['kind'] }[] = []; const touched: [number, number][] = [];
    const pend: { seam: number; x: number; y: number; w: number; line: number }[] = []; let fail: string | null = null;
    for (let e = 0; e < 2 && fail === null; e += 1) {
      const end = cand.ends[e]; const v = e === 0 ? vs[0] : vs[vs.length - 1];
      const spine = end.kind === 'spine' && end.index >= 0 ? (fv.spineLines[end.index] ?? -1) : cand.rung === 'antenna' && e === 0 ? this.antennaLine(v, li) : -1;
      const own = w.vj[v];
      if (own === -2) jends.push(-2 - v); else if (own >= 0) { const q = this.junctions[own]; armed.push({ j: q, kind: q.kind }); q.arms.push(li); q.kind = q.arms.length >= 4 ? 'X' : q.kind === 'end' ? 'T' : q.kind; jends.push(own); }
      else { const ix = this.counters[cell]; this.counters[cell] = ix + 1; const jx = this.junctions.length; this.junctions.push({ cell, index: ix, v, arms: spine < 0 ? [li] : [spine, li], kind: spine < 0 ? 'end' : 'T' }); touched.push([v, w.vj[v]]); w.vj[v] = jx; jends.push(jx); rows.push({ v, kind: 'junction', index: ix, spineLine: spine, seam: -1 }); }
      if (w.seams.length > 0) {
        const at = this.linesAt(v, li).filter((l) => l !== spine); let seam = -1; let sl = -1; for (const l of spine < 0 ? at : [spine, ...at]) { seam = this.portalSeam(l, v); if (seam >= 0) { sl = l; break; } }
        if (seam >= 0) { const br = this.gapBreach(seam, v, width, pend); if (br !== null) { fail = `portal-${br}`; break; } rows.push({ v, kind: 'portal', index: this.portalIndex, spineLine: sl, seam }); this.portalIndex += 1; pend.push({ seam, x: w.vx[v], y: w.vy[v], w: width, line: sl }); }
      }
    }
    if (fail === null && !slit) for (const ch of children) {
      const f = w.faces[ch]; const walks = [w.walk(f.outer), ...f.holes.map((h) => w.walk(h))];
      if (!this.g.needleSuspect(canonicalRings(walks.map((x) => w.pts(x))), cand.chain, width / 2 + this.widestHalf + 2 * ATT)) continue;
      this.reads.kerb += 1; if (this.g.needleTips(this.g.kerb(w, walks), cand.chain, width / 2 + 2 * ATT, this.floor.minAngleCdeg, this.needleArm).length === 0) continue; fail = 'needle'; break;
    }
    if (fail !== null) { for (const a of armed) { a.j.arms.pop(); a.j.kind = a.kind; } for (const [v, o] of touched) w.vj[v] = o; this.junctions.length = jn0; this.counters[cell] = laneIndex; if (!slit) w.faces.pop(); return refuse(fail); }
    for (const q of pend) { const wp: WPortal = { x: q.x, y: q.y, w: q.w, id: w.portalN }; w.portalN += 1; w.seams[q.seam].portals.push(wp); this.ownPortals.push({ q: wp, line: q.line }); }
    this.lanes.push({ cell, index: laneIndex, pts: c.pts.flatMap((q) => [q.x, q.y]), v: vs, cls, widthCm: width, lengthCm: L, slit, line: li, rows, ends: [vs[0], vs[vs.length - 1]], jends: [jends[0], jends[1]] });
    return { ok: true, children, slit };
  }
  antennaLine(v: number, li: number): number { const w = this.w; for (const h of w.vout[v]) for (const c of w.pch[h >> 1]) { const l = w.chains[c].line; if (l >= 0 && l !== li) return l; } return -1; }
  continuation(fv: View, cand: Candidate, cls: CutClass): string | null {
    const n = cand.chain.length; const w = this.w;
    for (let e = 0; e < 2; e += 1) {
      const end = cand.ends[e]; if (end.kind !== 'spine' || end.index < 0) continue; const v = this.junctionNear(fv, cand.chain[e === 0 ? 0 : n - 1]); if (v < 0) continue;
      const li = fv.spineLines[end.index] ?? -1; const leaving: XY[] = [];
      for (const h of w.vout[v]) { const d = w.org[h ^ 1]; const dx = w.vx[d] - w.vx[v]; const dy = w.vy[d] - w.vy[v]; const l = Math.sqrt(dx * dx + dy * dy); const x = div(dx, l); const y = div(dy, l); if (x !== null && y !== null) leaving.push({ x, y }); }
      const why = continuationVerdict({ bounding: (li >= 0 && w.lines[li].seams.length > 0) || (w.seams.length > 0 && this.boundsAt(v)), spineClass: li < 0 ? 'secondary' : w.lines[li].cls, cutClass: cls, arrival: end.arrival, leaving, cosTol: this.contCos }); if (why !== null) return why;
    }
    return null;
  }
  junctionNear(fv: View, q: LatticePoint): number {
    const w = this.w; const X = w.vx; const Y = w.vy; const O = w.org; let on = -1;
    for (const ring of fv.walks) for (const h of ring) { const v = O[h]; if (X[v] === q.x && Y[v] === q.y) return w.vout[v].length >= 3 ? v : -1; const t = O[h ^ 1]; if (on < 0 && (X[t] - X[v]) * (q.y - Y[v]) === (Y[t] - Y[v]) * (q.x - X[v]) && Math.min(X[v], X[t]) <= q.x && q.x <= Math.max(X[v], X[t]) && Math.min(Y[v], Y[t]) <= q.y && q.y <= Math.max(Y[v], Y[t])) on = h; }
    if (on < 0) return -1; for (const v of [O[on], O[on ^ 1]]) if ((X[v] - q.x) ** 2 + (Y[v] - q.y) ** 2 <= ATT2 && w.vout[v].length >= 3) return v; return -1;
  }
  // ---- the block ------------------------------------------------------------------------------------------------------
  makeBlock(fv: View | null, it: Pending, how: PlanBlock['how']): void {
    const rings = fv === null ? [] : (fv.kf.rings as LatticePoint[][]); const area = rings.length > 0 ? Math.abs(area2(rings[0])) / 2 : 0; this.built += area;
    let interior = 'plots'; let depthClass = 'standard'; let reach = 'open'; let centre: XY = { x: 0, y: 0 }; let seeds: LatticePoint[] = []; let faces = [it.face];
    if (how === 'empty' || how === 'court' || rings.length === 0) { if (how === 'court') this.residue += area; interior = how === 'court' ? 'court' : how === 'empty' ? 'empty' : 'plots'; const s = this.g.seed(rings); if (s !== null) seeds.push(s); }
    else { const k = entityKey(this.c.seedKey, this.salted(steady().path ? it.hash : this.hashIn(this.cellHash[it.cell], it.index)), this.c.key); const d = this.g.deep({ rings }, this.interior, this.stream(k, 'cut.interior')); interior = d.interior; depthClass = d.depthClass; reach = d.reach; centre = d.centre; if (d.thicknessCm > 0) seeds.push({ x: Math.round(d.centre.x), y: Math.round(d.centre.y) } as LatticePoint); }
    if ((interior === 'back_lane' || interior === 'through_alley') && fv !== null) {
      const treat = interior as 'back_lane' | 'through_alley'; const sp = this.g.interiorSpine(rings[0], centre, treat); let cut = false; let why = 'none'; const lines = sp === null ? [] : [sp]; const wd = treat === 'back_lane' ? this.wc.bands.lane[1] : this.wc.bands.alley[1];
      for (let i = 0; i < lines.length && !cut && this.stopped === null; i += 1) {
        const cand = this.spineCand(fv, lines[i], wd); if (cand === null) continue; const t = this.tryOn(fv, cand, it.cell, treat === 'back_lane' ? 'lane' : 'alley', false);
        if (!t.ok) { if (i === 0) why = t.why; if (i === 0 && t.why === 'slit') lines.push(...offsetSpines(rings, lines[0], wd / 2 + 2 * ATT)); continue; }
        cut = true; this.rungs.push('deep/cut'); seeds = []; faces = t.children; for (const ch of t.children) { const f = this.w.faces[ch]; this.reads.kerb += 1; const kr = this.g.kerb(this.w, [this.w.walk(f.outer), ...f.holes.map((h) => this.w.walk(h))]); for (const r of outers(kr)) { const part = withHoles(kr, r); if (thickness(part) < ATT) continue; const s = this.g.seed(part); if (s !== null && insidePart(rings, s)) seeds.push(s); } }
      }
      if (!cut) { this.warn('W_DEEP_SPINE_REFUSED'); interior = 'court'; this.rungs.push(`deep/refused/${why}`); }
    }
    if (how === 'stop' && faces.length === 1) { const vs: number[] = []; for (const f of [this.w.faces[it.face]]) for (const h of [f.outer, ...f.holes]) for (const g of this.w.walk(h)) vs.push(this.w.org[g]); this.stood.push({ b: this.blocks.length, vs, n: vs.map((v) => this.w.vout[v].length) }); }
    this.blocks.push({ cell: it.cell, index: it.index, kerb: rings[0] ?? [], how, depthClass, interior, reach: interior === 'court' || interior === 'rear_plots' ? reach : 'open', seeds, depth: it.depth, face: it.face, faces, ...(steady().path ? { tid: addressOf('block', it.hash, this.c.key) } : {}) } as PlanBlock);
    if (it.depth > this.work.recursionDepth) this.work.recursionDepth = it.depth;
  }
  /** The blocks that stopped, with the streets at each corner as they stood then. */
  readonly stood: { b: number; vs: number[]; n: number[] }[] = []; reread = 0; moved = 0;
  /** The district's net complete: a block at one of whose corners a street has ended since it stopped is read again (its road edge there may have changed: a cap gone, a wedge filled). */
  settle(): void {
    const w = this.w; for (const q of this.stood) { if (!q.vs.some((v, i) => w.vout[v].length !== q.n[i])) continue; this.reread += 1; const b = this.blocks[q.b]; const f = w.faces[b.face]; const now = component(this.g.kerb(w, [w.walk(f.outer), ...f.holes.map((h) => w.walk(h))])); if (now === null) continue;
      if (now[0].length === b.kerb.length && now[0].every((p, i) => p.x === b.kerb[i].x && p.y === b.kerb[i].y)) continue; this.moved += 1; const s = this.g.seed(now); (b as { kerb: readonly LatticePoint[] }).kerb = now[0]; if (s !== null) b.seeds = [s]; }
  }
  spineCand(fv: View, sp: { origin: XY; dir: XY }, wd: number): Candidate | null {
    const rings = fv.kf.rings; const f = this.g.rayHit(rings, sp.origin, sp.dir, 0.5); const b = this.g.rayHit(rings, sp.origin, { x: -sp.dir.x, y: -sp.dir.y }, 0.5); if (f === null || b === null) return null;
    return this.g.straightCandidate(fv.kf, rings, b.point, f.point, [b.ring, f.ring], this.cells, wd, 'deep');
  }
  // ---- the ladder on one face -------------------------------------------------------------------------------------------
  ladder(it: Pending): Pending[] {
    const g = this.g; const fv = this.view(it.face); if (fv.empty) { this.makeBlock(fv, it, 'empty'); return []; } const kf = fv.kf;
    if (this.stopped === null && it.depth >= this.limits.recursionDepth) { if (!this.workCut.includes('cut.recursionDepth')) this.workCut.push('cut.recursionDepth'); this.rungs.push('work/block/cut.recursionDepth'); this.makeBlock(fv, it, 'work'); return []; }
    if (this.stopped !== null) { this.rungs.push(`work/block/${this.stopped}`); this.makeBlock(fv, it, 'work'); return []; }
    const cells = this.cells; const newLane = this.wc.bands.lane[1];
    const kids = (t: { children: number[] }): Pending[] => { const Z = steady(); const side = Z.side && t.children.length === 2 ? sideOrder(this.w, t.children) : [0, 1]; const out = t.children.map((c, i) => { const index = this.counters[it.cell]; this.counters[it.cell] += 1; return { face: c, hash: Z.path ? this.hashIn(it.hash, 1 + (side[i] ?? 0)) : this.hashIn(this.cellHash[it.cell], index), index, depth: it.depth + 1, cell: it.cell }; }); return Z.side && side[0] === 1 ? out.reverse() : out; };
    let sides: ReturnType<Geo['faceSides']> | null = null; const S = (): ReturnType<Geo['faceSides']> => (sides ??= g.faceSides(kf.rings, cells.turnTolCdeg, cornerScale(kf), cells.tangentWindowCm));
    const go = (cand: Candidate, tag: string): Pending[] | null => { const t = this.tryOn(fv, cand, it.cell); (globalThis as any).__eyTry?.(this.c.district, it.index, cand, t.ok ? 'ok' : t.why, it.hash); if (t.ok) { this.rungs.push(`${tag}/${t.slit ? 'slit' : 'cut'}`); if (cand.slide > 0) this.warn('W_CUT_SLID', cand.slide); return kids(t); } this.why = t.why; this.rungs.push(`${tag}/refused/${t.why}`); return null; };
    const pre = g.reflexPreCut(kf, S, this.plotDepth, cells, newLane); if (pre !== null) { const r = go(pre, 'pre'); if (r !== null) return r; }
    if (g.hasAntenna(fv.rings1[0])) { const an = g.antennaCut(kf, S(), fv.rings1[0], cells, newLane); if (an !== null) { const r = go(an, 'antenna'); if (r !== null) return r; } else this.rungs.push('antenna/none'); }
    const st = { rng: this.rng, faceKey: entityKey(this.c.seedKey, this.salted(it.hash), this.c.key), entity: '', reroll: this.c.reroll, epoch: this.c.epoch };
    const p0 = g.planCut(kf, this.base, st, S); (globalThis as any).__eyCut?.(this.c.district, it.hash, it.index, 0, p0, kf); const plan0 = p0.ok ? p0.value : (p0.partial as CutPlan | undefined);
    if (plan0 === undefined) { this.rungs.push('unresolved/block'); this.makeBlock(fv, it, 'unresolved'); return []; }
    if (plan0.kind === 'block') { this.makeBlock(fv, it, 'stop'); return []; }
    for (let a = 0; a < cells.maxFrames && this.stopped === null; a += 1) {
      let plan: CutPlan | null = plan0; if (a > 0) { const pk = g.planCut(kf, { ...this.base, attempt: a, stop: plan0.stop }, st, S); (globalThis as any).__eyCut?.(this.c.district, it.hash, it.index, a, pk, kf); plan = pk.ok ? pk.value : ((pk.partial as CutPlan | undefined) ?? null); }
      if (plan !== null && plan.kind === 'cut') { for (const q of plan.alternate === null ? [plan.cut] : [plan.cut, plan.alternate]) { const chain = snapChain(q.chain); if (chain === null) continue; const r = go({ rung: 'a', chain, kerbPoints: q.points, ends: [q.ends[0], q.ends[1]], slide: 0 }, 'a'); if (r !== null) return r; } }
      else { if (!this.charge('candidates')) break; this.rungs.push(`a/none/${plan === null ? 'plan' : plan.kind}`); }
    }
    const start = plan0.kind === 'failed' ? plan0.start : plan0.start; const far = plan0.kind === 'failed' ? null : plan0.far;
    if (start !== null && this.stopped === null) { const b = g.meanNormalCut(kf, S(), start, far, cells, newLane); if (b !== null) { const r = go(b, 'b'); if (r !== null) return r; } else this.rungs.push('b/none'); }
    const area = Math.abs(area2(kf.rings[0])) / 2; const feet = this.stopped === null ? g.slideFeet(S(), Math.max(1, this.limits.candidates - this.work.candidates)) : []; let first = true; const sq: Candidate[] = [];
    for (const f of feet) {
      if (this.stopped !== null) break; const cand = f.clear && f.hit !== null ? g.straightCandidate(kf, S().rings, f.foot, f.hit, [0, f.hitRing], cells, newLane, 'c', f.k) : null;
      if (cand === null) { if (!this.charge('candidates')) break; continue; } const r = go(cand, 'c'); if (r !== null) return r; if (this.why === 'kerb-arrival') sq.push(cand); if (first && area <= this.substMax) break; first = false;
    }
    if (this.stopped === null && area > this.substMax) for (const cand of sq) { if (this.stopped !== null) break; const s = g.squaredFarEnd(cand, fv.rings1, cells, this.eLo / 2); if (s === null) continue; const r = go(s, 'c'); if (r !== null) return r; }
    if (this.stopped !== null) { this.rungs.push(`work/block/${this.stopped}`); this.makeBlock(fv, it, 'work'); return []; }
    if (area <= this.substMax) { this.rungs.push('d/block'); this.makeBlock(fv, it, 'court'); return []; }
    this.rungs.push('unresolved/block/ladder'); this.makeBlock(fv, it, 'unresolved'); return [];
  }
  why = '';
  /** the district's three work limits, from its area as the copy stands */
  readLimits(): { kernelCalls: number; recursionDepth: number; candidates: number } { const w = this.w; const c = this.c; let area = 0; for (const f of w.faces) { const r = canonicalRings([w.pts(w.walk(f.outer))])[0] ?? []; if (r.length > 0) area += Math.abs(area2(r)) / 2; } const cn = counts(area, this.eLo); const scope = { kind: 'district' as const, id: c.district }; const wl = c.wl ?? loadWorkLimits(); return { kernelCalls: workLimitOf(wl.law('cut.kernelCalls'), scope, cn), recursionDepth: workLimitOf(wl.law('cut.recursionDepth'), scope, cn), candidates: workLimitOf(wl.law('cut.candidates'), scope, cn) }; }
  run(): DistrictPlan {
    const w = this.w; const c = this.c; const n = w.faces.length; this.limits = c.limits ?? this.readLimits();
    this.p = drawWidthExponent(this.stream(entityKey(c.seedKey, c.lineage, c.key), 'cut.width'), this.wc).p; this.lRef = w.entryL ?? extentOf(w); w.entryL = this.lRef;
    for (let ci = 0; ci < n; ci += 1) {
      this.cellHash.push(lineageHash({ arena: c.key, unit: c.lineage as LineageHash, stage: S6 as StageId, epoch: c.epoch, index: ci, reroll: c.reroll })); this.counters.push(1);
      const stack: Pending[] = [{ face: ci, hash: this.hashIn(this.cellHash[ci], 0), index: 0, depth: 0, cell: ci }];
      while (stack.length > 0) { const next = this.ladder(stack.pop() as Pending); for (let i = next.length - 1; i >= 0; i -= 1) stack.push(next[i]); }
    }
    this.settle(); this.warnings['settle: read again'] = this.reread; this.warnings['settle: moved'] = this.moved;
    return { lanes: this.lanes, blocks: this.blocks, junctions: this.junctions, rungs: this.rungs, work: this.work, workCut: this.workCut, p: this.p, lRef: this.lRef, portalN: this.portalIndex, faces: w.faces.length, warnings: this.warnings, residue: this.residue, built: this.built, reads: this.reads, tried: this.tried, stood: this.stood.map((q) => { const vs = q.vs.filter((v) => w.av[v] >= 0); return { b: q.b, vs, n: vs.map((v) => w.vout[v].length) }; }).filter((q) => q.vs.length > 0) };
  }
}
export function splitEdge(w: World, h: number, x: number, y: number): number {
    const g = h & ~1; const v = w.addVertex(x, y, true); const a = w.org[g]; const t = w.org[g + 1];
    const ch = w.pch[g >> 1]; const n = w.addPair(v, t, ch); w.own[n] = w.own[g]; w.own[n + 1] = w.own[g + 1]; w.splits.push(g >> 1, n >> 1); // v -> t ; g keeps a -> v
    // t's spoke list: g+1 leaves, n+1 stands in its place (addPair pushed it at the end)
    const ot = w.vout[t]; ot.pop(); ot[ot.indexOf(g + 1)] = n + 1; w.org[g + 1] = v; w.vout[v].push(g + 1);
    if (w.nxt[g] >= 0) { const after = w.nxt[g]; w.nxt[g] = n; w.prv[n] = g; if (after === g + 1) { w.nxt[n] = n + 1; w.prv[n + 1] = n; } else { w.nxt[n] = after; w.prv[after] = n; } }
    if (w.nxt[g + 1] >= 0) { if (w.prv[n + 1] < 0) { const before = w.prv[g + 1]; w.nxt[before] = n + 1; w.prv[n + 1] = before; } w.nxt[n + 1] = g + 1; w.prv[g + 1] = n + 1; }
    for (const c of ch) { const li = w.chains[c].line; if (li < 0) continue; const l = w.lines[li]; l.ver += 1; outer: for (const run of l.runs) for (let i = 0; i + 1 < run.length; i += 1) if ((run[i] === a && run[i + 1] === t) || (run[i] === t && run[i + 1] === a)) { run.splice(i + 1, 0, v); break outer; } }
    return v;
  }
export function nearestLattice(x: number, y: number): { x: number; y: number } { const fx = Math.floor(x) + 0; const fy = Math.floor(y) + 0; let nx = fx; let ny = fy; let nd = Infinity; for (let k = 0; k < 4; k += 1) { const cx = fx + (k & 1); const cy = fy + (k >> 1); const d = (cx - x) * (cx - x) + (cy - y) * (cy - y); if (d < nd) { nd = d; nx = cx; ny = cy; } } return { x: nx, y: ny }; }
export function segD2(px: number, py: number, ax: number, ay: number, bx: number, by: number): number { const dx = bx - ax; const dy = by - ay; const l2 = dx * dx + dy * dy; const d = (px - ax) * dx + (py - ay) * dy; if (d <= 0 || l2 === 0) return (px - ax) ** 2 + (py - ay) ** 2; if (d >= l2) return (px - bx) ** 2 + (py - by) ** 2; const o = dx * (py - ay) - dy * (px - ax); return o * o / l2; }
/** d lies strictly inside the counter-clockwise sweep from o to i (a full turn where the two coincide). */
function sweep(ox: number, oy: number, dx: number, dy: number, ix: number, iy: number): boolean { const c = (ax: number, ay: number, bx: number, by: number): number => ax * by - ay * bx; const oi = c(ox, oy, ix, iy); const od = c(ox, oy, dx, dy); const di = c(dx, dy, ix, iy); if (oi === 0 && ox * ix + oy * iy > 0) return true; if (oi > 0) return od > 0 && di > 0; return od > 0 || di > 0; }
export function outers(rings: readonly (readonly LatticePoint[])[]): (readonly LatticePoint[])[] { const o = rings.filter((r) => area2(r) > 0).map((r, i) => ({ r, i, a: area2(r) })); o.sort((x, y) => (x.a !== y.a ? (x.a > y.a ? -1 : 1) : x.i - y.i)); return o.map((x) => x.r); }
export function withHoles(rings: readonly (readonly LatticePoint[])[], outer: readonly LatticePoint[]): LatticePoint[][] { return [outer.slice(), ...rings.filter((h) => area2(h) < 0 && insideFace([outer], h[0])).map((h) => h.slice())]; }
export function component(rings: readonly (readonly LatticePoint[])[]): LatticePoint[][] | null { if (rings.length === 1) return area2(rings[0]) > 0 ? [rings[0].slice()] : null; const o = outers(rings); return o.length === 0 ? null : withHoles(rings, o[0]); }
function insidePart(rings: readonly (readonly LatticePoint[])[], p: XY): boolean { if (rings.length === 0 || !insideFace([rings[0]], p)) return false; for (let i = 1; i < rings.length; i += 1) if (insideFace([rings[i]], p)) return false; return true; }
function offsetSpines(rings: readonly (readonly LatticePoint[])[], sp: { origin: XY; dir: XY }, clr: number): { origin: XY; dir: XY }[] {
  const n = { x: -sp.dir.y, y: sp.dir.x }; const spans: [number, number][] = [];
  for (let i = 1; i < rings.length; i += 1) { let lo = Infinity; let hi = -Infinity; for (const q of rings[i]) { const s = (q.x - sp.origin.x) * n.x + (q.y - sp.origin.y) * n.y; if (s < lo) lo = s; if (s > hi) hi = s; } if (lo <= hi) spans.push([lo - clr, hi + clr]); }
  let lo = 0; let hi = 0; let found = false; for (let grown = true; grown; ) { grown = false; for (const [a, b] of spans) if (a <= hi && b >= lo && (a < lo || b > hi || !found)) { if (a < lo) lo = a; if (b > hi) hi = b; found = true; grown = true; } }
  if (!found) return []; const out: { origin: XY; dir: XY }[] = []; for (const o of Math.abs(hi) <= Math.abs(lo) ? [hi, lo] : [lo, hi]) { const origin = { x: sp.origin.x + n.x * o, y: sp.origin.y + n.y * o }; if (insidePart(rings, origin)) out.push({ origin, dir: sp.dir }); } return out;
}
