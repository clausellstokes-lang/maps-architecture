// Round S22, LINES 1 and 2: insertChain reads the arena less often and writes, charges and refuses as before.
//
// LINE 2, the shortcut over clear ground (insertChain.ts `clearGround`): a chain point with nothing near its segment but the
// chain's own last edge is placed and joined without steps 2 – 4. LINE 1, the face records of up to 16 new edges asked of
// the index at once (rewalk.ts). The oracle of both is the old way itself, turned on by two setters no index exports: every
// case is inserted twice — as the kernel does, and as before the round, the shortcut off and one reading an edge — and the
// two must agree on everything an insertion leaves: its result, the arena and its index bit for bit (slots, free lists
// and capacities among them), the index's batch log, both journals, the transaction's warnings, the work counts in their
// order and the total. The cases: B-FUZZ's own families (families.ts, gen.ts), a family of chains over mostly empty
// ground with every threshold of the shortcut in its draws, the registers; each once more under work limits that fall
// anywhere inside the last chain. The gain is pinned by counts of `query`, never by a clock (C-0047).
import { readdirSync, readFileSync } from 'node:fs';
import fc from 'fast-check';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { addRole, type Plat } from '../../../src/arena/index.js';
import { beginIndexBatch, endIndexBatch, rebuildDirty } from '../../../src/index/index.js';
import { insertChain, setShortcut } from '../../../src/insert/insertChain.js';
import { setAskedTogether } from '../../../src/insert/rewalk.js';
import { chainJournal } from '../../../src/insert/stretch.js';
import type { Level } from '../../../src/types/index.js';
import { bits, firstDifference } from '../../tx/support.js';
import { FUZZ_PARAMS } from './caps.js';
import { anyLevel, chainCase, coarseLevel, SIDE, type Case } from './families.js';
import { genChain } from './gen.js';
import type { ArenaSpec } from '../step1-2/support.js';
import { framed, generator, indexed, intIn, pt, TIMEOUT, tx, wideArena } from './support.js';

/** The index readings asked since the last reset: all of them, and those for face records alone. */
const asked = vi.hoisted(() => ({ all: 0, faces: 0 }));
vi.mock('../../../src/index/query.js', async (original) => {
  const real = await original<typeof import('../../../src/index/query.js')>();
  const query: typeof real.query = (...a) => {
    asked.all += 1;
    if (a[4]?.faces === true) asked.faces += 1;
    return real.query(...a);
  };
  return { ...real, query };
});

type Way = 'the kernel' | 'as before' | 'a reading an edge';
function take(way: Way): void {
  setShortcut(way !== 'as before');
  setAskedTogether(way === 'the kernel' ? 16 : 1);
}
afterEach(() => take('the kernel'));

type Step = Case & { readonly role?: string; readonly entity?: string };
/** The arena a case starts from: B-FUZZ's framed square, an overlay's wide arena on this grid, or an arena given whole. */
type Start = 'framed' | number | ArenaSpec;
function start(s: Start): Plat {
  if (typeof s !== 'object') return s === 'framed' ? framed(SIDE) : wideArena(s);
  const b = indexed(s);
  s.edges.forEach((e, i) => addRole(b.plat, b.he[i], { role: 'invisible', entity: 's11' }, e[2]));
  return b.plat;
}

/** Inserts the step in a transaction of its own and says everything it left. */
function left(p: Plat, c: Step, i: number, workLimit?: number): { text: string; ok: boolean; total: number } {
  const t = tx(p, c.level, workLimit);
  t.warnings.push({ code: 'W_PLACED', count: 1 });
  beginIndexBatch(p, c.level);
  const r = insertChain(t, c.points.map(([x, y]) => pt(x, y)), [{ role: c.role ?? 'way', entity: c.entity ?? `way:${i}` }], c.cls, { closed: c.closed, ...(c.pinned === undefined ? {} : { pinned: c.pinned }) });
  const log = endIndexBatch(p);
  const text = [
    JSON.stringify(r), `work ${t.work.total} ${JSON.stringify([...t.work.counts])}`, `warnings ${JSON.stringify(t.warnings)}`,
    `journal ${JSON.stringify(t.journal)}`, `chain ${JSON.stringify(chainJournal(t))}`, `log ${JSON.stringify(log.writes)}`, bits(p),
  ].join('\n');
  return { text, ok: r.ok, total: t.work.total };
}

/** The steps one after another, the last under `workLimit`, on an index packed before each when `packed`: what each left. */
function walk(way: Way, from: Start, steps: readonly Step[], workLimit?: number, packed = false): ReturnType<typeof left>[] {
  take(way);
  const p = start(from);
  return steps.map((c, i) => {
    if (packed) rebuildDirty(p);
    return left(p, c, i, i === steps.length - 1 ? workLimit : undefined);
  });
}

const counts = { cases: 0, limited: 0, limitHit: 0, kernel: 0, before: 0 };
/**
 * The two ways leave the same, and again under each work limit given as a share of the last chain's work. `packed`: the
 * index is packed before every chain, as after a stage's end or a load, so the faces stand in static partitions.
 */
function agree(from: Start, steps: readonly Step[], shares: readonly number[] = [], packed = false): void {
  counts.cases += 1;
  asked.all = 0;
  const own = walk('the kernel', from, steps, undefined, packed);
  counts.kernel += asked.all;
  asked.all = 0;
  const before = walk('as before', from, steps, undefined, packed);
  counts.before += asked.all;
  own.forEach((o, i) => {
    if (o.text !== before[i].text) expect.fail(`chain ${i}, the kernel against the old way: ${firstDifference(o.text, before[i].text)}`);
  });
  const total = own[own.length - 1].total;
  for (const share of shares) {
    const limit = Math.floor(share * total);
    const a = walk('the kernel', from, steps, limit, packed)[steps.length - 1];
    const b = walk('as before', from, steps, limit, packed)[steps.length - 1];
    counts.limited += 1;
    if (!a.ok && a.text.includes('E_WORK_LIMIT')) counts.limitHit += 1;
    if (a.text !== b.text) expect.fail(`a work limit of ${limit} of ${total}, the kernel against the old way: ${firstDifference(a.text, b.text)}`);
  }
}

/** The steps of a generated sequence: drawn from the arena as it grows, so each is inserted as it is drawn. */
function drawn(draw: (p: Plat, i: number) => Step, n: number): Step[] {
  take('as before');
  const p = framed(SIDE);
  return Array.from({ length: n }, (_, i) => {
    const c = draw(p, i);
    insertChain(tx(p, c.level), c.points.map(([x, y]) => pt(x, y)), [{ role: 'way', entity: c.entity ?? `way:${i}` }], c.cls, { closed: c.closed, ...(c.pinned === undefined ? {} : { pinned: c.pinned }) });
    return c;
  });
}

/**
 * A chain over mostly empty ground: steps from 24 cm to 600 cm with 25 – 26 cm and 2 · attractCm (52 cm) often in them, turns of every
 * size with the right angle often and exactly, now and then a point laid 24 – 30 cm beside an earlier vertex of the
 * arena or of the chain itself.
 */
function open(p: Plat, rnd: () => number, level: Level): Step {
  const points: [number, number][] = [[intIn(rnd, 300, SIDE - 300), intIn(rnd, 300, SIDE - 300)]];
  const k = intIn(rnd, 3, 14);
  let dx = intIn(rnd, -400, 400);
  let dy = intIn(rnd, -400, 400);
  while (points.length < k) {
    const [x, y] = points[points.length - 1];
    const r = rnd();
    if (r < 0.12) {
      const near = rnd() < 0.5 ? points[intIn(rnd, 0, points.length - 1)] : ((v: number): [number, number] => [p.vertices.x[v], p.vertices.y[v]])(intIn(rnd, 0, p.slots.vertex.top - 1));
      const a = rnd() * 2 * Math.PI;
      const d = intIn(rnd, 24, 30);
      points.push([near[0] + Math.round(d * Math.cos(a)), near[1] + Math.round(d * Math.sin(a))]);
    } else {
      if (r < 0.3) [dx, dy] = rnd() < 0.5 ? [-dy, dx] : [dy, -dx];
      else {
        const turn = r < 0.8 ? (rnd() - 0.5) * 1.5 : (rnd() - 0.5) * 6;
        const s = Math.max(1, Math.hypot(dx, dy));
        const l = rnd();
        const len = l < 0.25 ? intIn(rnd, 49, 55) : l < 0.4 ? intIn(rnd, 24, 30) : intIn(rnd, 24, 600);
        const a = Math.atan2(dy, dx) + turn;
        [dx, dy] = s === 0 ? [len, 0] : [Math.round(len * Math.cos(a)), Math.round(len * Math.sin(a))];
      }
      points.push([x + dx, y + dy]);
    }
    const q = points[points.length - 1];
    if (q[0] < 30 || q[0] > SIDE - 30 || q[1] < 30 || q[1] > SIDE - 30) {
      points.pop();
      [dx, dy] = [-dy, dx];
      if (rnd() < 0.2) break;
    }
  }
  if (points.length < 2) points.push([points[0][0] + 200, points[0][1]]);
  return { level, cls: rnd() < 0.5 ? 'mandatory' : 'optional', closed: points.length >= 3 && rnd() < 0.2, points };
}

describe('the counts (round S22; C-0047: never a clock)', () => {
  /** A chain of `n` points on an arc round the middle of the framed square, in one face, its last point on clear ground. */
  const arc = (n: number): Step['points'] => Array.from({ length: n }, (_, i) => [Math.round(2000 + 1500 * Math.cos((5.6 * i) / n)), Math.round(2000 + 1500 * Math.sin((5.6 * i) / n))]);
  const count = (way: Way | null, points = arc(101)): { all: number; faces: number; total: number } => {
    if (way !== null) take(way);
    const p = framed(SIDE);
    asked.all = 0;
    asked.faces = 0;
    const r = left(p, { level: 1, cls: 'mandatory', closed: false, points }, 0);
    expect(r.ok).toBe(true);
    return { ...asked, total: r.total };
  };

  // First in the file: no setter has been called yet, so the numbers are the module's own.
  it('as the module stands: 135 readings, 12 of them for face records', () => {
    const { all, faces } = count(null);
    expect([all, faces]).toEqual([135, 12]);
  });

  it('LINE 1: a chain of 100 edges in one face asks the index for face records 7 times in the re-walk, not 100', () => {
    const own = count('the kernel');
    const one = count('a reading an edge');
    expect(one.faces - own.faces).toBe(100 - Math.ceil(100 / 16));
    expect([own.faces, one.faces]).toEqual([12, 105]);
  });

  // The record is the outer face, with the frame round it and the first triangle as its hole. The second chain splits the
  // frame twice; the second split enters the record in the index anew, its outer ring by then a mere corner of the frame,
  // while its stored hole edge still walks a ring far outside that box. A reading an edge misses the record there, though its
  // rings meet the edge's box (seed 465971183 of the random family, reduced).
  it('LINE 1: a record whose hole ring lies outside the box it is entered with is taken where a reading an edge finds it', () => {
    const triangle = (cls: Step['cls'], points: Step['points']): Step => ({ level: 1, cls, closed: true, points });
    const steps = [triangle('optional', [[2700, 1500], [900, 2000], [1900, 400]]), triangle('mandatory', [[2000, 1000], [0, 3900], [100, 0]])];
    for (const packed of [false, true]) agree('framed', steps, [0.3, 0.8], packed);
    expect(walk('the kernel', 'framed', steps).map((x) => x.ok)).toEqual([true, true]);
  });

  it('LINE 2: the same chain of 101 points over clear ground asks 135 readings, not 1 705, and charges the same work', () => {
    const own = count('the kernel');
    const before = count('as before');
    expect([own.all, before.all]).toEqual([135, 1705]);
    expect(own.total).toBe(before.total);
  });

  it('LINE 2: every work limit inside three clear segments and at the chain\'s end is refused as the old way refuses it, or passes as it does', () => {
    const points = arc(20);
    const c: Step = { level: 1, cls: 'mandatory', closed: false, points };
    const { total } = count('as before', points);
    const limits = [...Array.from({ length: 21 }, (_, i) => Math.floor(total / 2) + i), ...Array.from({ length: 30 }, (_, i) => total - 25 + i)];
    const codes = limits.map((limit) => {
      const own = walk('the kernel', 'framed', [c], limit)[0];
      expect(own.text).toBe(walk('as before', 'framed', [c], limit)[0].text);
      return own.ok;
    });
    expect(codes.indexOf(true)).toBe(limits.indexOf(total));
  });
});

const RUNS = fc.readConfigureGlobal().numRuns ?? 10_000;
const hard = Math.max(TIMEOUT, RUNS * 250);
const share = fc.double({ min: 0, max: 0.999, noNaN: true });

describe('LINES 1 and 2 (round S22): fewer readings, the same insertion', () => {
  const report = (name: string): void => {
    console.log(`round S22, ${name}: ${counts.cases} cases, ${counts.limited} under a work limit (${counts.limitHit} hit it); index readings ${counts.before} before, ${counts.kernel} now`);
    Object.assign(counts, { cases: 0, limited: 0, limitHit: 0, kernel: 0, before: 0 });
  };

  it('B-FUZZ\'s random family: the two ways leave the same, under a work limit too', () => {
    fc.assert(fc.property(fc.array(chainCase(coarseLevel, 0), { maxLength: 3 }), chainCase(anyLevel, 0), share, (base, c, s) => {
      agree('framed', [...[...base].sort((a, b) => a.level - b.level), c], [s], s < 0.5);
    }), { ...FUZZ_PARAMS, numRuns: Math.ceil(RUNS / 5) });
    report('the random family');
  }, hard);

  it('gen.ts\'s constructive sequences: the two ways leave the same, under a work limit too', () => {
    fc.assert(fc.property(fc.integer({ min: 1, max: 0x7fffffff }), share, (seed, s) => {
      const rnd = generator(seed);
      const n = intIn(rnd, 1, 6);
      let level = intIn(rnd, 0, 2) as Level;
      agree('framed', drawn((p) => {
        if (rnd() < 0.3 && level < 4) level = (level + 1) as Level;
        return genChain(p, rnd, SIDE, rnd() < 0.1 ? (intIn(rnd, 0, 4) as Level) : level);
      }, n), [s], s < 0.5);
    }), { ...FUZZ_PARAMS, numRuns: Math.ceil(RUNS / 5) });
    report('the constructive family');
  }, hard);

  it('chains over mostly empty ground, every level: the two ways leave the same, under a work limit too; the shortcut is taken', () => {
    fc.assert(fc.property(fc.integer({ min: 1, max: 0x7fffffff }), share, share, (seed, s, u) => {
      const rnd = generator(seed);
      const n = intIn(rnd, 1, 4);
      let level = intIn(rnd, 0, 4) as Level;
      agree('framed', drawn((p, i) => {
        if (rnd() < 0.3 && level < 4) level = (level + 1) as Level;
        // now and then a coarser batch after a finer one, or a chain under the key of the first
        const c = open(p, rnd, rnd() < 0.2 ? (intIn(rnd, 0, 4) as Level) : level);
        return i > 0 && rnd() < 0.3 ? { ...c, entity: 'way:0' } : c;
      }, n), [s, u], s < 0.5);
    }), { ...FUZZ_PARAMS, numRuns: Math.ceil(RUNS / 5) });
    expect(counts.kernel).toBeLessThan(0.9 * counts.before);
    if (RUNS >= 1000) expect(counts.limitHit).toBeGreaterThan(0.9 * counts.limited);
    report('empty ground');
  }, hard);

  // The registers: every fixture that is a list of chains into the framed square (`log`; `case` with its `base`), a chain
  // into an arena given whole (`arena`), or an overlay's two-point chains (`segments`).
  interface Fixture extends Partial<Step> {
    readonly gridCellCm?: number;
    readonly frame?: Step['points'];
    readonly segments?: readonly Step['points'][];
    readonly log?: readonly Step[];
    /** pass2.json's; a number, the case's own, elsewhere. */
    readonly case?: number | (Step & { readonly base: readonly Step[] });
    readonly arena?: ArenaSpec;
  }
  const DIR = new URL('./register/', import.meta.url);
  const steps = (f: Fixture): readonly [Start, Step[]] | null => {
    if (f.log !== undefined) return ['framed', f.log.map((c) => ({ ...c, role: f.role }))];
    if (typeof f.case === 'object') return ['framed', [...f.case.base, f.case]];
    if (f.arena !== undefined) return [f.arena, [f as Step]];
    if (f.segments === undefined) return null;
    const overlay = (points: Step['points'], i: number): Step => ({ level: 0, cls: 'mandatory', closed: false, points, role: 'invisible', entity: `arr:s${i}` });
    const frame: Step[] = f.frame === undefined ? [] : [{ ...overlay(f.frame, -1), closed: true, entity: 'arr:frame' }];
    return [f.gridCellCm ?? 4096, [...frame, ...f.segments.map(overlay)]];
  };
  for (const name of readdirSync(DIR).filter((n) => n.endsWith('.json')).sort()) {
    const d = JSON.parse(readFileSync(new URL(name, DIR), 'utf8')) as Fixture & Record<string, unknown>;
    const lists = Array.isArray(d) ? [d as Fixture[]] : [[d], ...Object.values(d).filter((v): v is Fixture[] => Array.isArray(v))];
    const cases = lists.flat().map((f) => (typeof f === 'object' && f !== null && !Array.isArray(f) ? steps(f) : null)).filter((c) => c !== null);
    if (cases.length === 0) continue;
    it(`register/${name}, ${cases.length} ${cases.length === 1 ? 'case' : 'cases'}: the two ways leave the same`, () => {
      for (const [from, chains] of cases) agree(from, chains, typeof from === 'number' ? [] : [0.3, 0.8]);
    }, TIMEOUT);
  }
});
