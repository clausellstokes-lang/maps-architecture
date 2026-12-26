// M0-a-06, hardening round S14 (lane build/M0-a-06-fix-s14; checks/M0-a-06-notes.md 'Hardening round S14'; queue rows
// Q230, Q231): a removal that demotes edges past a level with records of its own leaves that level's records its view's
// faces (§2.2 rules 1 and 2). A chain runs under a finer one that shares its edges; the coarse one goes; its edges leave
// every level between, and each side needs a record at the new level, hung from the record whose face holds it. The hand
// cases, a drawn sequence, the charge of two large removals and a property over nested shapes; after every commit
// `sound` reads the arena three ways: the suite with its row `face-records`, the tests' own oracle, and the saved form.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { Plat } from '../../src/arena/index.js';
import { insertChain } from '../../src/insert/index.js';
import { checkCI } from '../../src/invariants/index.js';
import { decodeArena, encodeArena } from '../../src/io/index.js';
import { removeEdges, tx, type CommitRecord } from '../../src/tx/index.js';
import type { Level, StageId } from '../../src/types/index.js';
import { ALONG_MIX, randomBatch, rng, type Live } from './fuzzgen.js';
import { allProblems, commit, framed, pt, seeded, spec } from './support.js';

type XY = readonly [number, number];

/** A chain as a case states it: its level, its points, its entity, closed or not. */
interface Put {
  readonly level: Level;
  readonly points: readonly XY[];
  readonly entity: string;
  readonly closed?: boolean;
}

const chain = (level: Level, entity: string, ...points: XY[]): Put => ({ level, entity, points });
const square = (level: Level, entity: string, x: number, y: number, side: number): Put => ({
  level, entity, closed: true, points: [[x, y], [x + side, y], [x + side, y + side], [x, y + side]],
});

/** The chain with its points in the other order: a ring laid clockwise. */
const turned = (c: Put): Put => ({ ...c, points: c.points.slice().reverse() });
const same = (c: Put): Put => c;

const FROM = { rederivesFrom: 0 as StageId };

/** One batch, one chain; false where kept content or an own edge refuses it. */
function put(p: Plat, c: Put): boolean {
  return tx(p, spec(c.level, FROM), (o) => insertChain(o, c.points.map(([x, y]) => pt(x, y)), [{ role: 'invisible', entity: c.entity }], 'mandatory', { closed: c.closed === true })).ok;
}

/** The arena with the case's chains, each of them in. */
function built(puts: readonly Put[]): Plat {
  const p = framed();
  for (const c of puts) expect(put(p, c), `${c.entity} at L${c.level}`).toBe(true);
  return p;
}

/** One batch at `level` that takes every entity out, a call each; its record. */
function drop(p: Plat, level: Level, ...entities: string[]): CommitRecord {
  return commit(p, level, (o) => {
    const calls = entities.map((entity) => removeEdges(o, { role: 'invisible', entity }));
    return calls.find((r) => !r.ok) ?? calls[0];
  }, FROM).record as CommitRecord;
}

/** Every reading of a committed arena: the suite's hard rows, the tests' oracle, and the saved form loaded and saved again. */
function sound(p: Plat): void {
  expect(checkCI(p, { refs: [] }).filter((r) => r.class === 'hard').flatMap((r) => r.problems)).toEqual([]);
  expect(allProblems(p)).toEqual([]);
  const saved = encodeArena(p);
  const loaded = decodeArena(saved, p.key);
  if (!loaded.ok) throw new Error(`the saved arena does not load: ${loaded.detail}`);
  expect(encodeArena(loaded.value)).toEqual(saved);
}

describe('Q230: a chain removed under a finer one that shares its edges, past a level with records of its own', () => {
  const A = [[1900, 400], [3200, 500]] as const;
  const A2 = [[1900, 2400], [3200, 2500]] as const;
  const APART = chain(2, 'm', [1100, 1000], [903, 1223]);
  const SHORT = [[1200, 1100], [1300, 1100]] as const;
  const big = (level: Level, entity: string): Put => square(level, entity, 1000, 1000, 1500);
  const small = (level: Level, entity: string): Put => square(level, entity, 1500, 1500, 400);
  const CASES: readonly { name: string; puts: readonly Put[]; level: Level; gone: readonly string[]; demoted: number }[] = [
    { name: 'the four steps: an L1 chain, an L2 chain apart, an L3 chain along the first', puts: [chain(1, 'a', ...A), APART, chain(3, 'b', ...A)], level: 1, gone: ['a'], demoted: 1 },
    { name: 'the four steps with a closed chain', puts: [square(1, 'a', 1900, 400, 500), APART, square(3, 'b', 1900, 400, 500)], level: 1, gone: ['a'], demoted: 4 },
    { name: 'H1: an L1 island inside the L2 ring removed, an L3 chain between the two: the island is no hole of the face round the ring', puts: [small(1, 'c'), big(2, 'big'), big(3, 'b'), chain(3, 'b1', ...SHORT)], level: 2, gone: ['big'], demoted: 4 },
    { name: 'H2: both rings at L1, both removed in one batch, L3 riders: one lies in the other', puts: [big(1, 'big'), small(1, 'small'), big(3, 'b'), small(3, 'b2'), chain(3, 'b1', ...SHORT)], level: 1, gone: ['big', 'small'], demoted: 8 },
    { name: 'H2 with the riders at L2', puts: [big(1, 'big'), small(1, 'small'), big(2, 'b'), small(2, 'b2'), chain(2, 'b1', ...SHORT)], level: 1, gone: ['big', 'small'], demoted: 8 },
    { name: 'two chains of one entity: both are holes of the one record', puts: [chain(1, 'a', ...A), chain(1, 'a', ...A2), APART, chain(3, 'b', ...A), chain(3, 'b1', ...A2)], level: 1, gone: ['a'], demoted: 2 },
    { name: 'two entities by two calls of one batch', puts: [chain(1, 'a', ...A), chain(1, 'a1', ...A2), APART, chain(3, 'b', ...A), chain(3, 'b1', ...A2)], level: 1, gone: ['a', 'a1'], demoted: 2 },
    { name: 'riders at two levels: the L4 side hangs from the record the L3 side brought', puts: [chain(1, 'a', ...A), chain(1, 'a', ...A2), APART, chain(3, 'b', ...A), chain(4, 'b1', ...A2)], level: 1, gone: ['a'], demoted: 2 },
    { name: 'riders at two levels, the L4 one first by position: the coarser side is served first', puts: [chain(1, 'a', ...A), chain(1, 'a', ...A2), APART, chain(4, 'b', ...A), chain(3, 'b1', ...A2)], level: 1, gone: ['a'], demoted: 2 },
    { name: 'one ring in the other, no L3 record before: the inner outline is a hole of the ring round it, not of the face outside', puts: [big(1, 'big'), small(1, 'small'), chain(2, 'm', [300, 300], [600, 300]), big(3, 'b'), small(3, 'b2')], level: 1, gone: ['big', 'small'], demoted: 8 },
    { name: 'the same, the outer ring and its rider laid clockwise: a ring comes before the outline of its own component, however it was laid', puts: [turned(big(1, 'big')), small(1, 'small'), chain(2, 'm', [300, 300], [600, 300]), turned(big(3, 'b')), small(3, 'b2')], level: 1, gone: ['big', 'small'], demoted: 8 },
    { name: 'no record at L2, an L1 island beside the chain: the own child made on the way lists the island', puts: [small(1, 'c'), chain(1, 'a', ...A), chain(3, 'b', ...A)], level: 1, gone: ['a'], demoted: 1 },
    { name: 'an L4 ring of the entity goes with its L2 ring: the own child at L3 that held the L4 records has an L3 edge now, and stays', puts: [square(2, 'x', 3270, 2525, 230), square(3, 'b', 3270, 2525, 230), square(4, 'x', 1680, 1040, 1280)], level: 2, gone: ['x'], demoted: 4 },
    { name: 'R1: a ring alone under an L3 rider: the sides inside it go to its own child', puts: [small(1, 'a'), small(3, 'b')], level: 1, gone: ['a'], demoted: 4 },
    { name: 'R2: an L3 chain through an L3 ring, an L4 rider: the pieces outside are not the ring\'s', puts: [small(3, 'q'), chain(3, 'a', [1000, 1400], [2400, 1900]), chain(4, 'b', [1000, 1400], [2400, 1900])], level: 3, gone: ['a'], demoted: 3 },
  ];
  for (const c of CASES) {
    it(c.name, () => {
      const p = built(c.puts);
      sound(p);
      expect(drop(p, c.level, ...c.gone).demoted.edges).toHaveLength(c.demoted);
      sound(p);
    });
  }

  it('the two entities by two batches', () => {
    const p = built([chain(1, 'a', ...A), chain(1, 'a1', ...A2), APART, chain(3, 'b', ...A), chain(3, 'b1', ...A2)]);
    for (const entity of ['a', 'a1']) {
      expect(drop(p, 1, entity).demoted.edges).toHaveLength(1);
      sound(p);
    }
  });

  it('the drawn sequence rng(1401663) of the along mix, 24 steps: step 17 removes a way and demotes one edge', () => {
    const p = framed();
    const r = rng(1_401_663);
    const live: Live = { ways: [], kerbs: [], next: 0 };
    for (let step = 0; step < 24; step++) {
      const was = { ways: live.ways.slice(), kerbs: live.kerbs.slice() };
      const b = randomBatch(p, live, r, ALONG_MIX);
      const res = tx(p, spec(b.level), b.fn);
      if (step === 17) expect([b.kind, res.ok && res.value.record?.demoted.edges.length]).toEqual(['remove way', 1]);
      if (res.ok) sound(p);
      else [live.ways, live.kerbs] = [was.ways, was.kerbs];
    }
  });
});

describe('Q230: the charge of a large removal grows with its sides, no faster', () => {
  /** n squares of L2, an L1 chain of one entity inside each under an L3 rider: every demoted side has a record of its own. */
  const cells = (n: number): Plat => {
    const at = Array.from({ length: n }, (_, i): XY => [200 + (i % 12) * 300, 300 + Math.floor(i / 12) * 300]);
    const inside = (level: Level, entity: string, [x, y]: XY): Put => chain(level, entity, [x + 60, y + 100], [x + 160, y + 110]);
    return built([
      ...at.map((q) => inside(1, 'a', q)),
      ...at.map(([x, y], i) => square(2, `sq:${i}`, x, y, 220)),
      ...at.map((q, i) => inside(3, `b:${i}`, q)),
    ]);
  };
  /** n closed squares of one L1 entity in one face, an L3 rider on each, one short L2 chain apart from them. */
  const quads = (n: number): Plat => {
    const at = Array.from({ length: n }, (_, i): XY => [100 + (i % 40) * 95, 300 + Math.floor(i / 40) * 95]);
    return built([
      ...at.map(([x, y]) => square(1, 'a', x, y, 40)),
      chain(2, 'mark', [60, 60], [60, 200]),
      ...at.map(([x, y], i) => square(3, `b:${i}`, x, y, 40)),
    ]);
  };
  for (const [name, make, n, demoted, work] of [
    ['each side in a record of its own', cells, 8, 8, 122],
    ['each side in a record of its own', cells, 120, 120, 1_802],
    ['closed squares in one face', quads, 8, 32, 370],
    ['closed squares in one face', quads, 120, 480, 5_410],
  ] as const) {
    it(`${name}, ${n} squares: committed at ${work}`, () => {
      const p = make(n);
      const record = drop(p, 1, 'a');
      expect([record.demoted.edges.length, record.work]).toEqual([demoted, work]);
      sound(p);
    }, 120_000);
  }
});

/** PLAT_FUZZ_RUNS (10⁴ in the PR tier, C-0057): a hundredth of it in sequences, at least forty. */
const SEQUENCES = Math.max(40, Math.floor((fc.readConfigureGlobal().numRuns ?? 10_000) / 100));

describe('Q230: nested shapes of a few entities, riders on them, whole entities removed', () => {
  it(`${SEQUENCES} drawn sequences: every commit sound; batches that demote, one of them eight edges or more`, () => {
    const r = rng(seeded('demotion: nested shapes').seed);
    const int = (a: number, b: number): number => a + Math.floor(r() * (b - a + 1));
    const winding = rng(seeded('demotion: windings').seed ^ 0x5bd1e995); // a draw of its own: which way round each ring is laid
    let demoting = 0;
    let most = 0;
    for (let s = 0; s < SEQUENCES; s++) {
      const p = framed();
      // Two to four spots, at each up to four shapes one inside the other: rings, and open chains a third of the time.
      const shapes: Pick<Put, 'points' | 'closed'>[] = [];
      for (let spot = int(2, 4); spot > 0; spot--) {
        const cx = 700 + (spot % 2) * 1900 + int(-60, 60);
        const cy = 700 + (spot >> 1) % 2 * 1900 + int(-60, 60);
        for (let depth = int(1, 4), h = int(420, 600); depth > 0 && h >= 120; depth--, h -= int(110, 160)) {
          shapes.push(r() < 0.7
            ? { points: (winding() < 0.5 ? turned : same)(square(1, '', cx - h, cy - h, 2 * h)).points, closed: true }
            : { points: [[cx - h, cy - h + int(0, 20)], [cx + h - 40, cy - h + int(30, 60)]], closed: false });
        }
      }
      // Laid in a drawn order, each to one of three entities at L1 to L3, three of four under a rider on a finer level.
      const laid = new Map<string, Level>();
      for (const i of shapes.map((_, k) => [r(), k]).sort((a, b) => a[0] - b[0]).map(([, k]) => k)) {
        const level = int(1, 3) as Level;
        const entity = `x:${int(0, 2)}`;
        if (put(p, { ...shapes[i], level, entity })) laid.set(entity, Math.min(level, laid.get(entity) ?? 4) as Level);
        sound(p);
        if (r() < 0.75) put(p, { ...shapes[i], level: int(level + 1, 4) as Level, entity: `r:${i}` });
        sound(p);
      }
      for (const [entity, level] of laid) {
        const edges = drop(p, level, entity).demoted.edges.length;
        if (edges > 0) demoting++;
        most = Math.max(most, edges);
        sound(p);
      }
    }
    expect(demoting).toBeGreaterThan(0);
    expect(most).toBeGreaterThanOrEqual(8);
  }, 60_000 + 3_000 * SEQUENCES);
});
