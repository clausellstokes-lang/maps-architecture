// THE LADDER BESIDE THE SERVED READS (M0-a-09 hardening round S22, line 6): a read observer (kerb.ts `setReadShadow`, round S20's
// hook) that, beside every read the construction serves, makes on the SAME open transaction what round 2B-B would serve — the
// exact read, its lay, and so the read ladder's rung — each undone, the served outcome untouched. It writes nothing and serves
// nothing, and loads without vitest (the harness runner is a tsx process). Per read:
//   * the rung: 1 where the exact read and its lay succeed, else 2 where the construction served, else 0 (both refused);
//   * the lay against X: every difference piece judged by the thin measure (thin.ts);
//   * S-6 (i): the L2 (and finer) records standing within attractCm of the lay's outline and splits before it is laid;
//   * the lay's work units, its insertion calls (the outline's pieces and splits handed to the engine) and, with a clock, the
//     times of the exact read and of the lay; the laid rings' vertex count against X's.
// A read whose contacts flag is off is bandUnion's, which has no lay: its exact read alone is made.
import { isVertexLive, type FaceId, type Plat } from '../../../src/arena/index.js';
import { layOne, outlinePieces, setLayHook, type LayRecord } from '../../../src/arr/bandUnion.js';
import { bridgesOf, exactRead, ringCrosses, setReadShadow, type ReadShadow, type SpineWidths } from '../../../src/arr/kerb.js';
import type { Ring } from '../../../src/arr/winding.js';
import { query } from '../../../src/index/index.js';
import { withinSegment } from '../../../src/insert/stretch.js';
import { LATTICE } from '../../../src/num/index.js';
import type { OpenTx } from '../../../src/tx/state.js';
import type { LatticePoint } from '../../../src/types/index.js';
import { CAP_SAMPLES, clean, GRID_CM, judgeCapped, truthOfFace, type TruthChain, type XY } from './definition.js';
import { thinDifference } from './thin.js';

/** One read watched. */
export interface Watched {
  readonly face: FaceId;
  readonly level: number;
  readonly contacts: boolean;
  readonly served: boolean;
  /** 1, 2 or 0; null for a read with no lay (bandUnion's). */
  readonly rung: 0 | 1 | 2 | null;
  /** Why the first rung refused. */
  readonly why: string | null;
  readonly rings: Ring[] | null;
}

/** The vertices finer than L1 within attractCm of the read's outline pieces and splits (`but`: the lay's own, left out). */
function finerNear(p: Plat, read: LayRecord['read'], but: ReadonlySet<number> = new Set()): number {
  const A = LATTICE.attractCm;
  const near = new Set<number>();
  const lines: (readonly LatticePoint[])[] = [...outlinePieces(read).map((q) => (q.closed ? [...q.points, q.points[0]] : q.points)), ...read.splits];
  for (const l of lines) {
    for (let i = 0; i + 1 < l.length; i += 1) {
      const [a, b] = [l[i], l[i + 1]];
      const box = { minX: Math.min(a.x, b.x) - A, minY: Math.min(a.y, b.y) - A, maxX: Math.max(a.x, b.x) + A, maxY: Math.max(a.y, b.y) + A };
      for (const v of query(p, p.key, 4, box, { vertices: true }).vertices) {
        if (!but.has(v) && isVertexLive(p, v) && p.vertices.level[v] >= 2 && withinSegment(p.vertices.x[v], p.vertices.y[v], a.x, a.y, b.x, b.y, A)) near.add(v);
      }
    }
  }
  return near.size;
}

/** The watcher (see the module comment): `install`, then the reads; `onRead` is told of each. */
export class LadderWatch {
  reads = 0;
  rungs: [number, number, number] = [0, 0, 0];
  bandReads = 0;
  laid = 0;
  /** Lays that differ from X, their difference pieces, and those not thin (with the first of them). */
  offX = 0;
  offXPieces = 0;
  offXThick = 0;
  thick: string[] = [];
  /** Lays made in an L1 batch, those with a finer record near, and the records. */
  layL1 = 0;
  finerReads = 0;
  finerNear = 0;
  work = 0;
  insertions = 0;
  layVertices = 0;
  xVertices = 0;
  exactMs = 0;
  layMs = 0;
  servedMs = 0;
  whys: Record<string, number> = {};
  private at: { t: OpenTx; widths: SpineWidths } | null = null;
  private busy = false;
  private starts: number[] = [];

  constructor(private readonly opts: { readonly clock?: () => number; readonly onRead?: (r: Watched) => void; readonly plantRefuses?: (face: FaceId) => boolean; readonly thin?: boolean } = {}) {}

  install(): void {
    const s: ReadShadow = {
      on: (t, widths) => {
        if (!this.busy) this.at = { t, widths };
      },
      start: () => {
        if (!this.busy) this.starts.push(this.opts.clock?.() ?? 0);
      },
      done: (p, face, _f, contacts, _read, _restaged, sp) => {
        if (this.busy) return;
        const now = this.opts.clock?.() ?? 0;
        this.servedMs += now - (this.starts.pop() ?? now);
        const at = this.at;
        if (at === null || at.t.plat !== p || at.t.closed) return;
        this.busy = true;
        try {
          this.watch(p, at.t, at.widths, face, contacts, sp !== null && sp.ok);
        } finally {
          this.busy = false;
        }
      },
    };
    setReadShadow(s);
  }

  uninstall(): void {
    setReadShadow(null);
  }

  private watch(p: Plat, t: OpenTx, widths: SpineWidths, face: FaceId, contacts: boolean, served: boolean): void {
    const clock = this.opts.clock ?? ((): number => 0);
    this.reads += 1;
    const t0 = clock();
    const x = exactRead(t, face, widths, undefined, contacts);
    const t1 = clock();
    this.exactMs += t1 - t0;
    if (!contacts) {
      this.bandReads += 1;
      this.opts.onRead?.({ face, level: t.level, contacts, served, rung: null, why: x.ok ? null : `${x.code} ${x.detail}`, rings: null });
      return;
    }
    let why: string | null = x.ok ? null : `${x.code} ${x.detail}`;
    let rings: Ring[] | null = null;
    if (x.ok) {
      this.insertions += outlinePieces(x.value).length + x.value.splits.length;
      if (t.level === 1) {
        this.layL1 += 1;
        const n = finerNear(p, x.value);
        this.finerNear += n;
        if (n > 0) this.finerReads += 1;
      }
      setLayHook((r) => {
        this.work += r.view.work.total;
      });
      const t2 = clock();
      const l = layOne(t, face, x.value, widths, this.opts.plantRefuses?.(face) === true ? { refuse: 'planted: the lay refuses' } : {});
      this.layMs += clock() - t2;
      setLayHook(null);
      this.laid += 1;
      if (l.ok) {
        rings = l.value;
        this.layVertices += l.value.reduce((s, r) => s + r.length, 0);
        this.xVertices += x.value.region.reduce((s, r) => s + r.length, 0);
        if (this.opts.thin !== false) {
          const d = thinDifference(l.value, x.value.region);
          if (d.pieces > 0) this.offX += 1;
          this.offXPieces += d.pieces;
          this.offXThick += d.thick.length;
          for (const q of d.thick) if (this.thick.length < 20) this.thick.push(`face ${String(face)} (L${String(t.level)}): ${q.map((r) => r.map((v) => `${String(v.x)},${String(v.y)}`).join(' ')).join(' | ')}`);
        }
      } else why = `${l.code} ${l.detail}`;
    }
    const rung = rings !== null ? 1 : served ? 2 : 0;
    this.rungs[rung] += 1;
    if (why !== null) {
      const k = why.replace(/-?\d+(\.\d+)?/g, '#').slice(0, 90);
      this.whys[k] = (this.whys[k] ?? 0) + 1;
    }
    this.opts.onRead?.({ face, level: t.level, contacts, served, rung, why, rings });
  }

  /** The figures, one line. */
  line(): string {
    const per = (v: number, n: number): string => (n === 0 ? 'n/a' : (v / n).toFixed(2));
    return `reads ${String(this.reads)} (bandUnion's ${String(this.bandReads)}); rungs 1 / 2 / refused on both ${String(this.rungs[1])} / ${String(this.rungs[2])} / ${String(this.rungs[0])}; first rung refused ${JSON.stringify(this.whys)}; lays off X ${String(this.offX)} (${String(this.offXPieces)} pieces, ${String(this.offXThick)} not thin); L1 lays with a finer record within attractCm ${String(this.finerReads)} of ${String(this.layL1)} (${String(this.finerNear)} records); a lay: ${per(this.work, this.laid)} work units, ${per(this.insertions, this.laid)} insertions, ${per(this.layVertices, this.laid)} vertices against X's ${per(this.xVertices, this.laid)}; ms a read: exact ${per(this.exactMs, this.reads)}, lay ${per(this.layMs, this.laid)}, served ${per(this.servedMs, this.reads)}`;
  }
}

/** One distinct (face, X) of a laddered run, its truth read from the arena at the read, its widths left to the run's own table. */
interface OracleCase {
  readonly at: string;
  readonly F: readonly (readonly XY[])[];
  readonly chains: readonly TruthChain[];
  readonly X: readonly Ring[];
  readonly step: number;
  /** The read's spines: the half-width each was read with (constant along a chain here). */
  readonly spines: ReadonlyMap<string, number>;
  /** F's own rings, by text: whether each stands (crosses itself nowhere but along F's bridges). */
  readonly own: ReadonlyMap<string, boolean>;
}

/**
 * THE LAYS OF A LADDERED RUN (the harness's, line 6 (B)): on an arena `setServedMode` serves the ladder on, no construction read
 * is made for a face the lay serves, so the lays are read through the lay's own hook (bandUnion.ts `setLayHook`), before they
 * are undone: each against its X (every difference piece judged by the thin measure), the finer records near it that are not its
 * own, its work, its insertions and its vertices; and every distinct (F, X) kept for the definition oracle, judged at the end by
 * `judgeAll` with the half-widths and ends of the RUN'S OWN WIDTH TABLE, never the read's.
 */
export class LayWatch {
  lays = 0;
  refused = 0;
  offX = 0;
  offXPieces = 0;
  thick: string[] = [];
  thickPieces = 0;
  l1 = 0;
  finerReads = 0;
  finerNear = 0;
  work = 0;
  insertions = 0;
  layVertices = 0;
  xVertices = 0;
  frameSideEnds: string[] = [];
  unjudged: Record<string, number> = {};
  /** The reads made while a lane stood that was taken out again; those lanes; how many of the reads are clean on its width. */
  takenOut: string[] = [];
  readonly takenOutLanes = new Set<string>();
  takenOutClean = 0;
  private readonly cases = new Map<string, OracleCase>();

  install(): void {
    setLayHook((r) => {
      this.take(r);
    });
  }

  uninstall(): void {
    setLayHook(null);
  }

  private take(r: LayRecord): void {
    const p = r.view.plat;
    this.lays += 1;
    this.work += r.view.work.total;
    this.insertions += outlinePieces(r.read).length + r.read.splits.length;
    // a lay's own vertices are those its insertions made
    const n = finerNear(p, r.read, new Set(r.view.journal.vertices));
    if (r.view.spec.level === 1) {
      this.l1 += 1;
      this.finerNear += n;
      if (n > 0) this.finerReads += 1;
    }
    if (r.rings === null) this.refused += 1;
    else {
      this.layVertices += r.rings.reduce((s, q) => s + q.length, 0);
      this.xVertices += r.read.region.reduce((s, q) => s + q.length, 0);
      const d = thinDifference(r.rings, r.read.region);
      if (d.pieces > 0) this.offX += 1;
      this.offXPieces += d.pieces;
      this.thickPieces += d.thick.length;
      for (const q of d.thick) if (this.thick.length < 50) this.thick.push(`face ${String(r.face)}: ${q.map(textOf).join(' | ')}`);
    }
    const key = `${r.read.rings.map(textOf).join('|')}#${r.read.region.map(textOf).join('|')}#${[...r.read.spines.keys()].sort().join(' ')}`;
    if (this.cases.has(key)) return;
    const truth = truthOfFace(p, r.face, () => ({ halfWidthCm: 1 }));
    if (!truth.ok) {
      this.unjudged[truth.unjudged] = (this.unjudged[truth.unjudged] ?? 0) + 1;
      return;
    }
    this.frameSideEnds.push(...truth.value.frameSideEnds);
    const along = bridgesOf(p, r.read.edges);
    this.cases.set(key, { at: `face ${String(r.face)}`, F: truth.value.F, chains: truth.value.chains, X: r.read.region, step: truth.value.step, spines: new Map([...r.read.spines].map(([k, q]) => [k, q.lines.flatMap((l) => l.hw)[0]])), own: new Map(r.read.rings.map((q) => [textOf(q), !ringCrosses(q, along)])) });
  }

  /**
   * The oracle on every distinct X with the table's widths: at the capped step on all, and at the UNCAPPED 20 cm grid
   * (`judgeCapped` at GRID_CM is `judge`, S21's pin) on `uncapped` of those whose face holds at most 125 000 such samples,
   * spread evenly over the run. `plant` translates X by that many cm first (the control). A read made while a lane stood
   * that the stage took out again (S8's needle rule: cut, its children read, undone — and, tried again, laid under the same
   * id at another width, or not at all) has no truth in the table the run ends with: counted UNJUDGED there ('a lane taken
   * out again') and listed; it is judged apart (`takenOutClean`) on the width that lane had, the caller owing the bar that
   * such lanes are no more than the stage's needle refusals.
   */
  judgeAll(table: SpineWidths, uncapped: number, plant = 0): { keys: number; clean: number; faults: string[]; uncapped: number } {
    const widthOf = (key: string): ReturnType<SpineWidths> => {
      const sep = key.indexOf(':');
      return table({ role: key.slice(0, sep), entity: key.slice(sep + 1) } as Parameters<SpineWidths>[0]);
    };
    const goneOf = (c: OracleCase): string[] => [...c.spines].filter(([k, hw]) => (widthOf(k)?.halfWidthCm ?? null) !== hw).map(([k, hw]) => `${k} (half-width ${String(hw)})`);
    const all: OracleCase[] = [];
    const apart: OracleCase[] = [];
    for (const c of this.cases.values()) {
      const gone = goneOf(c);
      (gone.length === 0 ? all : apart).push(c);
      if (gone.length === 0) continue;
      this.takenOut.push(`${c.at}: ${gone.join(' ')}`);
      for (const g of gone) this.takenOutLanes.add(g);
    }
    if (apart.length > 0) this.unjudged['a lane taken out again'] = apart.length;
    const small = [...all.keys()].filter((i) => all[i].step <= Math.sqrt((125_000 * GRID_CM * GRID_CM) / CAP_SAMPLES));
    const full = new Set(small.filter((_, k) => Math.floor((k * uncapped) / small.length) !== Math.floor(((k - 1) * uncapped) / small.length)));
    const out = { keys: all.length, clean: 0, faults: [] as string[], uncapped: 0 };
    const judge = (c: OracleCase, step: number, was: ReadonlyMap<string, number>): boolean => {
      const chains = c.chains.map((q) => {
        const w = widthOf(q.key);
        if (w !== null && w !== undefined && typeof w.halfWidthCm !== 'number') throw new Error(`watch: ${q.key} has a width profile`);
        const hw = was.get(q.key) ?? (w === null || w === undefined || w.halfWidthCm === 0 ? null : (w.halfWidthCm as number));
        return { ...q, hw, ends: w?.ends ?? ('round' as const) };
      });
      const X = plant === 0 ? c.X : c.X.map((r) => r.map((v) => ({ x: v.x + plant, y: v.y }) as LatticePoint));
      const exempt = (q: readonly LatticePoint[]): boolean | null => c.own.get(textOf(q)) ?? null;
      const v = judgeCapped(c.F, chains, X, step, exempt);
      if (clean(v)) return true;
      if (out.faults.length < 50) out.faults.push(`${c.at}: ${JSON.stringify({ misses: v.misses.slice(0, 2), vertices: v.vertexFaults.slice(0, 2), simplicity: v.simplicity.slice(0, 1) })} F ${c.F.map(textOf).join(' | ')} X ${c.X.map(textOf).join(' | ')}`);
      return false;
    };
    for (const [i, c] of all.entries()) {
      if (full.has(i)) out.uncapped += 1;
      if (judge(c, full.has(i) ? GRID_CM : c.step, new Map())) out.clean += 1;
    }
    for (const c of apart) if (judge(c, c.step, c.spines)) this.takenOutClean += 1;
    return out;
  }
}

/** A ring's text. */
const textOf = (r: readonly { readonly x: number; readonly y: number }[]): string => r.map((v) => `${String(v.x)},${String(v.y)}`).join(' ');
