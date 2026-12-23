// THE B-FUZZ POPULATION UNDER THE LADDER (M0-a-09 hardening round S22, line 6 (A); lines 4 (i), (iii), (v)): bfuzz.test.ts's
// network property re-made on an arena `setServedMode` serves the ladder on, with every bar of its `checkNetwork`, and beside it
// what round 2B-B binds on —
//   * per read and per operation the rung that served it (kerb.ts `ladderLog`) and why the first rung refused;
//   * THE READ LADDER (line 4 (iii)): a read served by rung 1 is the lay, by rung 2 the construction's read, value for value;
//   * THE SECOND RUNG IS THE CONSTRUCTION'S OPERATION (line 4 (i), U-2; `secondRungProblems`): on every operation rung 2 served
//     or refused, the operation is made again — the network built again, its arena copied (encode → decode, its bytes equal)
//     before the first rung —: the arena bit for bit before the second rung what it was before the first, and the result and
//     the encoded arena after it those of the same operation on the copy, unswitched;
//   * THE THIN BAR (rulings Q3, Q7): on every face corridorUnion committed, every piece of the two-way difference between the
//     face's ladder read and its committed block thin (thin.ts); the MIXED faces (read and commit on different rungs) apart,
//     and bound-plus-cause on the faces of two first rungs (U-9, reported);
//   * every refusal on both rungs classed by cause (`causeClass`; Q90's: a displaced run end, KEPT_DEEP).
// Test-side; every arena is written by `tx` alone.
import { expect } from 'vitest';
import { idOf, type FaceId, type Plat } from '../../../src/arena/index.js';
import { bandClosings, bandUnion, layOne, type BandResult } from '../../../src/arr/bandUnion.js';
import { corridorUnion } from '../../../src/arr/corridorUnion.js';
import { CENSUS_DEEP, exactRead, kerb, KEPT_DEEP, ladderLog, openLadderLog, readKerb, RING_CROSSES, setServedMode, UNLAID_DEEP, type LadderLog, type LadderPlant } from '../../../src/arr/kerb.js';
import type { Ring } from '../../../src/arr/winding.js';
import { decodeArena, encodeArena } from '../../../src/io/index.js';
import type { KernelResult } from '../../../src/num/index.js';
import { tx, type Committed, type Overlay } from '../../../src/tx/index.js';
import type { LatticePoint, Level } from '../../../src/types/index.js';
import { bits } from '../../tx/support.js';
import { causesOf, laidEdges, type CommitContent } from './closedlist.js';
import { hausdorffFast } from './observer.js';
import { causeOf, classify, replayCommit, replayKerb, type Refusal, type RefusalClass, type Replay } from './replay.js';
import { area2, AT_S9, closingsBeyond, commit, firstBand, healthy, nestingProblems, normals, readIn, ringsOf, simpleRing, spec, splitsBeyondReach, spursOf, state, tilesExactly, widthsOf, type network } from './support.js';
import { thinDifference } from './thin.js';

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

/** One face whose read and commit took different rungs (or, `far`, of any rungs, whose difference is beyond the bound). */
export interface FaceCase {
  readonly index: number;
  readonly face: number;
  readonly read: number;
  readonly commit: number;
  readonly cm: number;
  readonly pieces: number;
  readonly thick: number;
  /** The closed list's causes, where both rungs are the first and the face is not exact. */
  readonly causes: readonly string[];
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
  far: FaceCase[] = [];
  secondChecked = 0;
  /** The engine's operations and runs, and the most runs one operation took. */
  operations = 0;
  runs = 0;
  mostRuns = 0;
  problems: string[] = [];
  /** First-rung faces inexact (both rungs 1): how many carry each cause (U-9; reported). */
  causes: Record<string, number> = {};
  closings: Record<string, number> = {};
  /** THE THIN BAR'S PLANT (its control): every block a second-rung corridorUnion committed read this many cm off, in x. */
  plantCm = 0;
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
 * One network of the population (bfuzz.test.ts's `checkNetwork`, its bars kept): on the ladder, or (`mode` null) unswitched —
 * every read and operation then the construction's, one rung, one run of the engine each (line 4 (v)); its rungs are counted
 * as 2, and a refusal's `first` is null.
 */
export function ladderNetwork(build: () => Net, input: unknown, index: number, acc: Population, mode: 'ladder' | null = 'ladder'): void {
  const { p, faces, table } = build();
  const ws = widthsOf(table);
  if (mode === null) openLadderLog(p);
  else setServedMode(p, mode);
  const log = ladderLog(p) as LadderLog;
  acc.networks += 1;
  const at = `network ${String(index)} ${JSON.stringify(input)}`;
  const read = new Map<FaceId, { rings: Ring[]; rung: 1 | 2 }>();
  const b0 = state(p);
  commit(p, 1, (o) => {
    for (const f of faces) {
      const before = { work: o.work.total, warnings: JSON.stringify(o.warnings), journal: JSON.stringify(o.journal) };
      const k = kerb(o, f, ws);
      const last = mode === null ? { face: f, rung: k.ok ? (2 as const) : (0 as const), why: null } : log.lastRead;
      if (last === null || last.face !== f) throw new Error(`${at}: the read left no record`);
      expect({ work: o.work.total, warnings: JSON.stringify(o.warnings), journal: JSON.stringify(o.journal) }, at).toEqual(before);
      acc.reads[last.rung] += 1;
      if (mode !== null && last.rung !== 1) {
        acc.second.push({ index, op: 'kerb', face: f, why: last.why ?? '', input });
        // the second rung is the construction's read, its refusal verbatim
        const c = readKerb(o, f, ws);
        expect(k, at).toEqual(c.ok ? { ok: true, value: c.value.kerb, warnings: c.value.warnings } : { ok: false, code: c.code, detail: c.detail });
      }
      if (!k.ok) {
        const rp = replayKerb(o, f, ws);
        acc.refused.push({ index, op: 'kerb', cls: classify(k, rp), cause: causeClass(k, rp), detail: `${k.code} ${k.detail}`, evidence: causeOf(rp), first: last.why, input });
        continue;
      }
      if (last.rung === 1) {
        const x = exactRead(o, f, ws);
        if (!x.ok) throw new Error(`${at}: the exact read refused after it served`);
        const l = layOne(o, f, x.value, ws);
        expect(k, at).toEqual(l);
        expect(splitsBeyondReach(o.plat, x.value), at).toEqual([]);
      }
      read.set(f, { rings: k.value, rung: last.rung as 1 | 2 });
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
      const s = secondRungProblems(build, name);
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
  // THE THIN BAR, face by face
  let content: CommitContent | null = null;
  for (const f of faces) {
    const got = read.get(f);
    if (got === undefined) continue;
    acc.faces += 1;
    let committed = v.whole.includes(f) ? ringsOf(p, 1, f) : v.blocks.filter((c) => p.faces[2].parent[c] === f).flatMap((c) => ringsOf(p, 2, c));
    if (acc.plantCm !== 0 && commitRung === 2) committed = committed.map((r) => r.map((q) => ({ x: q.x + acc.plantCm, y: q.y }) as LatticePoint));
    const mixed = got.rung !== commitRung;
    const equal = JSON.stringify(normals(got.rings).sort()) === JSON.stringify(normals(committed).sort());
    let cm = 0;
    let pieces = 0;
    let thick = 0;
    if (!equal) {
      const d = thinDifference(got.rings, committed as Ring[]);
      pieces = d.pieces;
      thick = d.thick.length;
      cm = d.pieces === 0 ? 0 : got.rings.length === 0 || committed.length === 0 ? Infinity : hausdorffFast(got.rings, committed);
    }
    acc.pieces += pieces;
    // the closed list's causes (closedlist.ts), for a face of two first rungs that is not exact (U-9: reported, no bar)
    const causes = cm === 0 || mixed || commitRung !== 1 ? [] : causesOf({ face: f, planned: got.rings, committed: committed as Ring[] }, (content ??= { laid: laidEdges(p), mine: new Set(faces), closings: bandClosings(p) }));
    const row: FaceCase = { index, face: f, read: got.rung, commit: commitRung, cm: Math.round(cm * 100) / 100, pieces, thick, causes, input };
    if (cm === 0) acc.same += 1;
    else if (cm <= 1) acc.within1 += 1;
    else if (cm <= BOUND_CM) acc.within += 1;
    else acc.beyond += 1;
    if (mixed) acc.mixed.push(row);
    if (thick > 0) acc.thick.push(row);
    if (cm > BOUND_CM) acc.far.push(row);
    if (cm > 0 && !mixed && commitRung === 1) {
      const cause = `${cm > BOUND_CM ? 'beyond' : 'within'} the bound; ${causes.length === 0 ? 'UNCLASSED' : causes.map((c) => c.slice(0, c.indexOf(')') + 1)).join(' ')}`;
      acc.causes[cause] = (acc.causes[cause] ?? 0) + 1;
    }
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
