// THE B-FUZZ POPULATION UNDER THE LADDER (M0-a-09 hardening round S22, line 6 (A); lines 4 (i), (v); round S23, LINES 3, 4):
// bfuzz.test.ts's network property re-made on an arena `setServedMode` serves the ladder on, with every bar of its
// `checkNetwork`, and beside it
//   * per read whether the exact read served it (`kerb` answers with it, value for value, else with the construction's read),
//     and per operation the rung that served it (kerb.ts `ladderLog`) and why the first rung refused;
//   * THE SECOND RUNG IS THE CONSTRUCTION'S OPERATION (line 4 (i), U-2; `secondRungProblems`): on every operation rung 2 served
//     or refused, the operation is made again — the network built again, its arena copied (encode → decode, its bytes equal)
//     before the first rung —: the arena bit for bit before the second rung what it was before the first, and the result and
//     the encoded arena after it those of the same operation on the copy, unswitched;
//   * THE THIN MEASURE (rulings Q3, Q7): on every face corridorUnion committed, every piece of the two-way difference between
//     X(F) and its committed block (thin.ts); the MIXED faces (read and commit on different rungs) apart. Round S22 measured
//     the commit against the lone lay of the face, which made the commit's own mistakes; it is measured against X now;
//   * every refusal on both rungs classed by cause (`causeClass`; Q90's: a displaced run end, KEPT_DEEP).
// Test-side; every arena is written by `tx` alone.
import { expect } from 'vitest';
import { idOf, type FaceId, type Plat } from '../../../src/arena/index.js';
import { bandClosings, bandUnion, type BandResult } from '../../../src/arr/bandUnion.js';
import { corridorUnion } from '../../../src/arr/corridorUnion.js';
import { CENSUS_DEEP, exactRead, kerb, KEPT_DEEP, ladderLog, openLadderLog, readKerb, RING_CROSSES, setServedMode, UNLAID_DEEP, type LadderLog, type LadderPlant } from '../../../src/arr/kerb.js';
import type { Ring } from '../../../src/arr/winding.js';
import { decodeArena, encodeArena } from '../../../src/io/index.js';
import type { KernelResult } from '../../../src/num/index.js';
import { tx, type Committed, type Overlay } from '../../../src/tx/index.js';
import type { LatticePoint, Level } from '../../../src/types/index.js';
import { bits } from '../../tx/support.js';
import { causeOf, classify, replayCommit, replayKerb, type Refusal, type RefusalClass, type Replay } from './replay.js';
import { samples, segDist } from './relation.js';
import { area2, AT_S9, closingsBeyond, commit, firstBand, healthy, nestingProblems, normals, readIn, ringsOf, simpleRing, spec, splitsBeyondReach, spursOf, state, tilesExactly, widthsOf, type network } from './support.js';
import { isThin, thinDifference } from './thin.js';

type Net = ReturnType<typeof network>;
export type OpName = 'corridorUnion' | 'bandUnion';

/** The cause class of a refusal (line 6 (A)): the construction's post-conditions, the insertion's, the engine's; none unclassed. */
export function causeClass(r: Refusal, replay: Replay | null): string {
  const held = replay?.held?.reading ?? 'no hold';
  if (r.detail === KEPT_DEEP) return held === 'displaced' ? 'Q90: KEPT_DEEP, a displaced run end' : `KEPT_DEEP, ${held}`;
  if (r.detail === CENSUS_DEEP) return `CENSUS_DEEP, ${held}`;
  if (r.detail === UNLAID_DEEP) return `UNLAID_DEEP, ${held}`;
  if (r.detail === RING_CROSSES) return 'a ring crosses itself (N-45)';
  if (/no route .* keeps clearance/.test(r.detail)) return 'no route keeps clearance (N-43)';
  if (r.detail.includes('ends on a dangling tip')) return 'a dangling tip (N-57 (2))';
  if (r.detail.includes('cannot pin its contact')) return 'a contact that cannot be pinned (N-57 (2))';
  return `other: ${r.code} ${r.detail.slice(0, 100)}`;
}

/** Q90's class. */
export const Q90_CLASS = 'Q90: KEPT_DEEP, a displaced run end';

/** One refusal on both rungs (or, unswitched, on the one). */
export interface RefusedCase {
  readonly index: number;
  readonly op: 'kerb' | OpName;
  readonly cls: RefusalClass;
  readonly cause: string;
  readonly detail: string;
  readonly evidence: string;
  readonly first: string | null;
  readonly input: unknown;
}

/** One face measured: its read's and its commit's rung, their distance, the difference's pieces and those not thin. */
export interface FaceCase {
  readonly index: number;
  readonly face: number;
  readonly read: number;
  readonly commit: number;
  readonly cm: number;
  readonly pieces: number;
  readonly thick: number;
  /** The difference's pieces wider than S8 ≡ S9's bound (the thin measure at `BOUND_CM`). */
  readonly wide: number;
  readonly input: unknown;
}

/** One second-rung read or operation. */
export interface RungCase {
  readonly index: number;
  readonly op: 'kerb' | OpName;
  readonly face: number | null;
  readonly why: string;
  readonly input: unknown;
}

/** What a run over a family accumulates. */
export class Population {
  networks = 0;
  committed = 0;
  faces = 0;
  reads: [number, number, number] = [0, 0, 0];
  ops: [number, number, number] = [0, 0, 0];
  doomed = 0;
  /** corridorUnion faces compared: equal texts, within 1 cm, within the bound, beyond it; the difference pieces judged. */
  same = 0;
  within1 = 0;
  within = 0;
  beyond = 0;
  pieces = 0;
  refused: RefusedCase[] = [];
  second: RungCase[] = [];
  mixed: FaceCase[] = [];
  thick: FaceCase[] = [];
  wide: FaceCase[] = [];
  secondChecked = 0;
  /** The engine's operations and runs, and the most runs one operation took. */
  operations = 0;
  runs = 0;
  mostRuns = 0;
  problems: string[] = [];
  /** Unswitched: the reads the construction served and the exact read, made beside them, refused. */
  exactRefused = 0;
  closings: Record<string, number> = {};
  /** THE THIN BAR'S PLANT (its control): every block a second-rung corridorUnion committed read this many cm off, in x. */
  plantCm = 0;
}

/**
 * relation.ts's hausdorff distance (its samples at 0.25 cm, its segDist), each sample's nearest outline found through a
 * uniform grid of the other set's segments (the same figure, for the REPORTED distances read on many reads).
 */
export function hausdorffFast(a: readonly (readonly LatticePoint[])[], b: readonly (readonly LatticePoint[])[]): number {
  if (a.length === 0 || b.length === 0) return a.length === b.length ? 0 : Infinity;
  const C = 200;
  let h = 0;
  for (const [from, to] of [[a, b], [b, a]] as const) {
    const cells = new Map<number, (readonly [LatticePoint, LatticePoint])[]>();
    const key = (i: number, j: number): number => (i + 1_048_576) * 2_097_152 + (j + 1_048_576);
    for (const r of to) {
      for (let i = 0; i < r.length; i += 1) {
        const p = r[i];
        const q = r[(i + 1) % r.length];
        for (let x = Math.floor(Math.min(p.x, q.x) / C); x <= Math.floor(Math.max(p.x, q.x) / C); x += 1) {
          for (let y = Math.floor(Math.min(p.y, q.y) / C); y <= Math.floor(Math.max(p.y, q.y) / C); y += 1) {
            const k = key(x, y);
            const got = cells.get(k);
            if (got === undefined) cells.set(k, [[p, q]]);
            else got.push([p, q]);
          }
        }
      }
    }
    for (const q of samples(from)) {
      const i0 = Math.floor(q.x / C);
      const j0 = Math.floor(q.y / C);
      let best = Infinity;
      for (let r = 0; r < 100_000; r += 1) {
        for (let i = i0 - r; i <= i0 + r; i += 1) {
          for (let j = j0 - r; j <= j0 + r; j += 1) {
            if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue;
            for (const [p, w] of cells.get(key(i, j)) ?? []) best = Math.min(best, segDist(q, p, w));
          }
        }
        if (best <= r * C) break;
      }
      if (best > h) h = best;
    }
  }
  return h;
}

/** The bound of S8 ≡ S9 (N-52 (1)): 2 · √2 · attractCm. */
export const BOUND_CM = 2 * Math.SQRT2 * 26;

/** An L1 face's identity across copies of an arena: its rings' normal forms. */
const faceText = (p: Plat, f: FaceId): string => normals(ringsOf(p, 1, f)).sort().join(' | ');
/** A band result slot-free: each list's faces as their rings' normal forms, sorted. */
function resultText(p: Plat, level: Level, v: BandResult): string {
  const at = (l: Level, fs: readonly FaceId[]): string[] => fs.map((f) => normals(ringsOf(p, l, f)).sort().join(' | ')).sort();
  return JSON.stringify({ band: at(level, v.band), strips: at(level, v.strips), wedges: at(level, v.wedges), blocks: at(level, v.blocks), whole: at(1, v.whole), wholeBand: at(1, v.wholeBand) });
}
/** The arena's encoded bytes (every chunk's bytes, in encoding order). */
const bytesOf = (p: Plat): string => encodeArena(p).map((c) => Buffer.from(c.bytes).toString('base64')).join('\n');

/** A copy of the arena through its encoded bytes, its own bytes equal to the original's (asserted). */
export function copyArena(p: Plat): Plat {
  const d = decodeArena(encodeArena(p), p.key, { index: { gridCellCm: (p.index?.levels.map((l) => l.dynamic.cellCm) ?? []) as [number, number, number, number, number] } });
  if (!d.ok) throw new Error(`population: the copy refused ${d.code} ${d.detail}`);
  expect(bytesOf(d.value)).toBe(bytesOf(p));
  return d.value;
}

/** The operation of a network: corridorUnion over its faces at L2, or bandUnion along its first chain at L3. */
export function runOp(p: Plat, faces: readonly FaceId[], table: Net['table'], op: OpName, before?: (o: Overlay) => void): KernelResult<Committed<BandResult>> {
  return tx(p, spec(op === 'corridorUnion' ? 2 : 3, AT_S9), (o) => {
    before?.(o);
    return op === 'corridorUnion' ? corridorUnion(o, faces, widthsOf(table)) : bandUnion(o, firstBand(table), faces, 'band', 'band:1');
  }) as KernelResult<Committed<BandResult>>;
}

/** The network with the operations before `op` committed, under the ladder (or unswitched). */
export function builtUpTo(build: () => Net, op: OpName, mode: 'ladder' | null = 'ladder'): Net {
  const n = build();
  if (op === 'bandUnion') {
    setServedMode(n.p, mode);
    const r = runOp(n.p, n.faces, n.table, 'corridorUnion');
    if (!r.ok) throw new Error('population: the corridor union before the band refused');
    setServedMode(n.p, null);
  }
  return n;
}

/**
 * U-2: `op` of the network made again under the ladder with its first rung refusing (as it did, or by `plant`), against the
 * same operation on a copy of the arena taken before it, unswitched. The differences, none expected; and whether rung 2 ran.
 */
export function secondRungProblems(build: () => Net, op: OpName, plant: LadderPlant = {}): { problems: string[]; rung: number | null; closings: string[]; text: string; bytes: string } {
  const n = builtUpTo(build, op);
  const p = n.p;
  const q = copyArena(p);
  const byText = new Map<string, FaceId>();
  for (let f = 0; f < q.slots.face[1].top; f += 1) if (q.faces[1].kind[f] !== 0xffff) byText.set(faceText(q, f), f);
  const onCopy = n.faces.map((f) => byText.get(faceText(p, f)));
  if (onCopy.some((f) => f === undefined)) throw new Error('population: a face is not on the copy');
  const out: string[] = [];
  let before: string | null = null;
  let between: string | null = null;
  setServedMode(p, 'ladder', {
    ...plant,
    betweenRungs: () => {
      between = `${bits(p)}\n${state(p)}`;
    },
  });
  const log = ladderLog(p) as LadderLog;
  const a = runOp(p, n.faces, n.table, op, () => {
    before = `${bits(p)}\n${state(p)}`;
  });
  const b = runOp(q, onCopy as FaceId[], n.table, op);
  if (before === null || between === null) out.push('the second rung did not run');
  else if (before !== between) out.push('the arena before the second rung is not the arena before the first');
  const level = op === 'corridorUnion' ? 2 : 3;
  // a refusal's detail names a face by its slot: the copy may number it otherwise
  const text = (r: typeof a, pl: Plat): string => (r.ok ? `ok ${resultText(pl, level, r.value.value)} ${JSON.stringify(r.warnings)}` : `${r.code} ${r.detail.replace(/the face \d+/g, 'the face #')}`);
  const [ta, tb] = [text(a, p), text(b, q)];
  if (ta !== tb) out.push(`the second rung's result is not the construction's operation: ${ta.slice(0, 300)} / ${tb.slice(0, 300)}`);
  const [ea, eb] = [bytesOf(p), bytesOf(q)];
  if (ea !== eb) out.push('the arena after the second rung is not the copy\'s');
  const closing = (pl: Plat): string[] => bandClosings(pl).map((c) => JSON.stringify({ ...c, face: faceText(pl, c.face) }));
  if (JSON.stringify(closing(p)) !== JSON.stringify(closing(q))) out.push('the closings differ');
  return { problems: out, rung: log.lastOp?.rung ?? null, closings: bandClosings(p).map((c) => c.kind), text: ta, bytes: ea };
}

/**
 * THE THIN MEASURE of a commit. For every L1 face with a reading: its committed blocks (its own rings where it is whole)
 * against the reading's rings — how far they stand apart both ways (∞ where one of them is empty), in how many pieces they
 * differ, how many of those are not thin (thin.ts) and how many are wider than the bound. `plantCm`: the measure's control, a
 * second-rung commit read that many centimetres off, in x.
 */
export function measured(p: Plat, level: 2 | 3, faces: readonly FaceId[], v: BandResult, readOf: (f: FaceId) => { readonly rings: Ring[]; readonly rung: 1 | 2 } | undefined, commitRung: 1 | 2, plantCm = 0): Omit<FaceCase, 'index' | 'input'>[] {
  const ancestor = (c: FaceId): FaceId => (level === 2 ? p.faces[2].parent[c] : p.faces[2].parent[p.faces[3].parent[c]]);
  const out: Omit<FaceCase, 'index' | 'input'>[] = [];
  for (const f of faces) {
    const got = readOf(f);
    if (got === undefined) continue;
    let committed = v.whole.includes(f) ? ringsOf(p, 1, f) : v.blocks.filter((c) => ancestor(c) === f).flatMap((c) => ringsOf(p, level, c));
    if (plantCm !== 0 && commitRung === 2) committed = committed.map((r) => r.map((q) => ({ x: q.x + plantCm, y: q.y }) as LatticePoint));
    let cm = 0;
    let pieces = 0;
    let thick = 0;
    let wide = 0;
    if (JSON.stringify(normals(got.rings).sort()) !== JSON.stringify(normals(committed).sort())) {
      const d = thinDifference(got.rings, committed as Ring[]);
      pieces = d.pieces;
      thick = d.thick.length;
      wide = d.thick.filter((q) => !isThin(q, BOUND_CM / 2)).length;
      cm = d.pieces === 0 ? 0 : got.rings.length === 0 || committed.length === 0 ? Infinity : hausdorffFast(got.rings, committed);
    }
    out.push({ face: f, read: got.rung, commit: commitRung, cm: Math.round(cm * 100) / 100, pieces, thick, wide });
  }
  return out;
}

/** bandUnion of a network on the ladder, measured against the exact read it began with (the control's, on a second-rung commit). */
export function bandMeasured(build: () => Net, plantCm = 0): { rung: number | null; rows: Omit<FaceCase, 'index' | 'input'>[] } {
  const { p, faces, table } = builtUpTo(build, 'bandUnion');
  const bw = bandWidths(table);
  const read = new Map(readIn(p, 3, (o) => faces.map((f) => {
    const x = exactRead(o, f, bw, undefined, false);
    return [f, x.ok ? { rings: x.value.kerb, rung: 1 as const } : undefined] as const;
  })));
  setServedMode(p, 'ladder');
  const r = runOp(p, faces, table, 'bandUnion');
  if (!r.ok) throw new Error(`population: ${r.code} ${r.detail}`);
  const rung = (ladderLog(p) as LadderLog).lastOp?.rung ?? null;
  return { rung, rows: measured(p, 3, faces, r.value.value, (f) => read.get(f), rung as 1 | 2, plantCm) };
}

/**
 * One network of the population (bfuzz.test.ts's `checkNetwork`, its bars kept): on the ladder, or (`mode` null) unswitched —
 * every read and operation then the construction's, one rung, one run of the engine each (line 4 (v)); its rungs are counted
 * as 2, and a refusal's `first` is null; the exact read is made beside every read it serves. `plant`: a test's.
 */
export function ladderNetwork(build: () => Net, input: unknown, index: number, acc: Population, mode: 'ladder' | null = 'ladder', plant: LadderPlant = {}): void {
  const { p, faces, table } = build();
  const ws = widthsOf(table);
  if (mode === null) openLadderLog(p);
  else setServedMode(p, mode, plant);
  const log = ladderLog(p) as LadderLog;
  acc.networks += 1;
  const at = `network ${String(index)} ${JSON.stringify(input)}`;
  const read = new Map<FaceId, { rings: Ring[]; rung: 1 | 2 }>();
  const b0 = state(p);
  commit(p, 1, (o) => {
    for (const f of faces) {
      const before = { work: o.work.total, warnings: JSON.stringify(o.warnings), journal: JSON.stringify(o.journal) };
      const k = kerb(o, f, ws);
      expect({ work: o.work.total, warnings: JSON.stringify(o.warnings), journal: JSON.stringify(o.journal) }, at).toEqual(before);
      const x = exactRead(o, f, ws);
      const rung = !k.ok ? 0 : mode !== null && x.ok ? 1 : 2;
      acc.reads[rung] += 1;
      if (x.ok) {
        if (mode !== null) expect(k, at).toEqual({ ok: true, value: x.value.kerb, warnings: x.value.warnings });
        expect(splitsBeyondReach(o.plat, x.value), at).toEqual([]);
      } else if (mode === null) acc.exactRefused += k.ok ? 1 : 0;
      else {
        acc.second.push({ index, op: 'kerb', face: f, why: `${x.code} ${x.detail}`, input });
        // the fallback is the construction's read, its refusal verbatim
        const c = readKerb(o, f, ws);
        expect(k, at).toEqual(c.ok ? { ok: true, value: c.value.kerb, warnings: c.value.warnings } : { ok: false, code: c.code, detail: c.detail });
      }
      if (!k.ok) {
        const rp = replayKerb(o, f, ws);
        acc.refused.push({ index, op: 'kerb', cls: classify(k, rp), cause: causeClass(k, rp), detail: `${k.code} ${k.detail}`, evidence: causeOf(rp), first: x.ok ? null : `${x.code} ${x.detail}`, input });
        continue;
      }
      read.set(f, { rings: k.value, rung: rung as 1 | 2 });
      for (const r of k.value) expect(simpleRing(r), at).toBe(true);
      expect(nestingProblems(k.value), at).toEqual([]);
      expect(k.value.some((r) => area2(r) > 0n) || k.value.length === 0, at).toBe(true);
    }
    return { ok: true, value: null, warnings: [] };
  });
  expect(state(p), at).toBe(b0);
  let lastRung = 0;
  // the engine's runs per operation (line 4 (v)): one, unswitched; at most two on the ladder
  const runsOf = (): void => {
    acc.operations += log.operations;
    acc.runs += log.runs;
    acc.mostRuns = Math.max(acc.mostRuns, log.mostRuns);
  };
  const op = (name: OpName): KernelResult<Committed<BandResult>> => {
    const before = state(p);
    const doomed = log.doomed;
    const r = runOp(p, faces, table, name);
    if (log.doomed > doomed) acc.doomed += 1;
    const last = mode === null ? { rung: r.ok ? (2 as const) : (0 as const), why: null } : (log.lastOp as NonNullable<LadderLog['lastOp']>);
    lastRung = last.rung;
    acc.ops[last.rung] += 1;
    if (mode !== null && last.rung !== 1) {
      acc.second.push({ index, op: name, face: null, why: last.why ?? '', input });
      const s = secondRungProblems(build, name, plant);
      acc.secondChecked += 1;
      acc.problems.push(...s.problems.map((x) => `${name} of ${at}: ${x}`));
      if (s.rung !== last.rung) acc.problems.push(`${name} of ${at}: the re-made operation took rung ${String(s.rung)}, not ${String(last.rung)}`);
    }
    if (!r.ok) {
      expect(state(p), at).toBe(before);
      const rp = replayCommit({
        build: () => builtUpTo(build, name, mode), level: name === 'corridorUnion' ? 2 : 3, over: AT_S9, widths: name === 'corridorUnion' ? ws : bandWidths(table), edgeRole: name === 'corridorUnion' ? 'kerb' : 'band',
        vertexContacts: name === 'corridorUnion', entityOf: name === 'corridorUnion' ? (q, f) => idOf(q, q.faces[1].owner[f]) : () => 'band:1',
      });
      acc.refused.push({ index, op: name, cls: classify(r, rp), cause: causeClass(r, rp), detail: `${r.code} ${r.detail}`, evidence: causeOf(rp), first: last.why, input });
    }
    return r;
  };
  const r = op('corridorUnion');
  if (!r.ok) return runsOf();
  acc.committed += 1;
  const commitRung = lastRung as 1 | 2;
  valid(p, 2, faces, at);
  const count = (): void => {
    for (const c of bandClosings(p)) acc.closings[c.kind] = (acc.closings[c.kind] ?? 0) + 1;
  };
  count();
  const readBy = commitRung === 1 ? exactRead : readKerb;
  expect(closingsBeyond(bandClosings(p), (f) => {
    const k = readIn(p, 1, (o) => readBy(o, f, ws));
    return k.ok ? k.value.kerb : null;
  }), at).toEqual([]);
  const v = r.value.value;
  expect(new Set([...v.band, ...v.blocks]).size, at).toBe(v.band.length + v.blocks.length);
  // THE THIN MEASURE, face by face
  for (const row of measured(p, 2, faces, v, (f) => read.get(f), commitRung, acc.plantCm)) {
    const { cm } = row;
    acc.faces += 1;
    acc.pieces += row.pieces;
    if (cm === 0) acc.same += 1;
    else if (cm <= 1) acc.within1 += 1;
    else if (cm <= BOUND_CM) acc.within += 1;
    else acc.beyond += 1;
    if (row.read !== row.commit) acc.mixed.push({ ...row, index, input });
    if (row.thick > 0) acc.thick.push({ ...row, index, input });
    if (row.wide > 0) acc.wide.push({ ...row, index, input });
  }
  if (firstBand(table).length === 0) return runsOf();
  // bandUnion's closings are judged against its own reading, taken in an L3 batch before it commits (bfuzz.test.ts)
  const bw = bandWidths(table);
  const reading = (by: typeof readKerb): Map<number, Ring[] | null> => new Map(readIn(p, 3, (o) => faces.map((f) => {
    const k = by(o, f, bw, undefined, false);
    return [f, k.ok ? k.value.kerb : null] as const;
  })));
  const own = { 1: reading(exactRead), 2: reading(readKerb) };
  const b = op('bandUnion');
  if (!b.ok) return runsOf();
  valid(p, 3, faces, at);
  const by = own[lastRung as 1 | 2];
  expect(closingsBeyond(bandClosings(p), (f) => by.get(f) ?? null), at).toEqual([]);
  count();
  runsOf();
}

/** bandUnion's widths: the first chain's alone. */
function bandWidths(table: Net['table']): ReturnType<typeof widthsOf> {
  const c = firstBand(table)[0];
  return widthsOf({ [c.ref.entity]: { halfWidthCm: c.halfWidthCm, ends: c.ends } });
}

/** An operation's committed arena: every oracle, the faces tiled, no spur. */
function valid(p: Plat, level: 2 | 3, faces: readonly FaceId[], at: string): void {
  healthy(p);
  expect(tilesExactly(p, level, faces), at).toEqual([]);
  expect(spursOf(p, level, faces), at).toEqual([]);
}
