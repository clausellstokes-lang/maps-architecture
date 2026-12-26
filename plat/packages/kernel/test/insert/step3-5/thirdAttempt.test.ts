// Round S24, LINES 1 and 3 (queue rows Q216 and Q328): THE THIRD ATTEMPT of insertChain's fifth pass — the gate route
// first, as in the second, with THE FAN and THE PAIR behind it — and the retrace cut that ends at the state it has met.
//
// Each case of register/s24-chains.json is a chain round S22 refuses for the bound (`refusedOnBase`, its exact detail)
// although a route in bound exists: the three of Q216 (6301 the fan; −5203 the pair with the segment after; 5101 the
// pair with the segment before) and three more of the census. Each commits, judged by the fidelity bound against its
// input, the whole validator, the dissolvable-vertex judge and the walk of its runs (one left out: its run meets another,
// and walk.ts gives up on it), its warnings and placed points pinned. Mutants: no fan, and the fan's outer seats not
// read against one another (6301); no pair (−5203, 5101); no pair with the segment after, and no middle landing beside an
// edge (−5203); none with the segment before (5101).
//
// What an earlier attempt commits meets neither reading: a chain of the second attempt keeps its points, warnings and work
// to the unit. The searches of the third attempt test PORT_ARCS arcs together: with that lowered the dearest chain is
// refused with round S22's text, the arena as it was.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { roleInfo, rowsOn } from '../../../src/arena/index.js';
import type { Port } from '../../../src/insert/snapRound.js';
import { LATTICE } from '../../../src/num/index.js';
import { segmentCloserThan } from '../../../src/num/exact.js';
import { fidelityProblems } from './fidelity.js';
import { insert, optsOf, REGISTER, standing, type GateCase } from './gateCases.js';
import { dissolvableProblems, ins } from './shapeOracle.js';
import { allProblems, contentPrint, snapshot, TIMEOUT, tx } from './support.js';
import { walkProblems } from './walk.js';

/** Every route the router was asked for (`snapRound`): the work it charged, and its refusal's detail. */
const routes = vi.hoisted(() => [] as { work: number; detail: string }[]);
/** Every reading of the fans (`PortSearch.fans`), and every search for a pair. */
const seen = vi.hoisted(() => ({ fans: [] as (readonly (readonly Port[])[])[], pairs: 0 }));
vi.mock('../../../src/insert/snapRound.js', async (original) => {
  const real = await original<typeof import('../../../src/insert/snapRound.js')>();
  const snapRound: typeof real.snapRound = (ctx, a, b) => {
    const before = ctx.tx.work.total;
    const r = real.snapRound(ctx, a, b);
    routes.push({ work: ctx.tx.work.total - before, detail: r.ok ? '' : r.detail });
    return r;
  };
  const portSearch: typeof real.portSearch = (ctx, ends) => {
    if (ends.mid !== undefined) seen.pairs += 1;
    const r = real.portSearch(ctx, ends);
    if (!r.ok || r.value === null) return r;
    const search = r.value;
    const fans = (): readonly (readonly Port[])[] => {
      const out = search.fans();
      seen.fans.push(out);
      return out;
    };
    return { ...r, value: { ...search, fans } };
  };
  return { ...real, snapRound, portSearch };
});
const { PORT_ARCS, setPairArcs } = await import('../../../src/insert/snapRound.js');

const CHAINS = JSON.parse(readFileSync(new URL('./register/s24-chains.json', import.meta.url), 'utf8')) as { readonly cases: readonly (GateCase & { readonly noWalk?: boolean })[]; readonly dear: GateCase };
const named = (name: string): GateCase => CHAINS.cases.find((c) => c.name === name) as GateCase;

/** The case's last chain inserted: its answer as text, the transaction and the arena. */
function replay(c: GateCase, workLimit?: number): { answer: string; p: ReturnType<typeof standing>['p']; t: ReturnType<typeof tx>; before: string; r: ReturnType<typeof ins> } {
  const { p, last } = standing(c);
  const before = contentPrint(p);
  const t = tx(p, last.level, workLimit);
  routes.length = 0;
  seen.fans.length = 0;
  seen.pairs = 0;
  const r = ins(t, last.points, [{ role: last.role, entity: last.entity }], last.cls, optsOf(last));
  return { answer: r.ok ? 'ok' : `${r.code} ${r.detail}`, p, t, before, r };
}

describe('LINE 1 (round S24): chains with a route in bound that round S22 refused commit in the fifth pass\'s third attempt (register/s24-chains.json)', () => {
  for (const c of CHAINS.cases) {
    it(`${c.name} (${c.shape})`, () => {
      const { answer, p, r } = replay(c);
      expect(answer).toBe('ok');
      if (!r.ok) return;
      const { last } = standing(c);
      expect(fidelityProblems(p, last.level, last.cls, last.points, optsOf(last), r.value.placed, last.entity)).toEqual([]);
      expect(allProblems(p)).toEqual([]);
      expect(dissolvableProblems(p)).toEqual([]);
      if (c.noWalk !== true) expect(walkProblems(p, last.level, last.cls, last.points, optsOf(last), r.value.placed, last.entity)).toEqual([]);
      expect(r.warnings).toEqual(c.warnings);
      expect(r.value.placed.map((v) => [p.vertices.x[v], p.vertices.y[v]])).toEqual(c.placed);
    }, TIMEOUT);
  }

  it('6301\'s fans: at most 8, one seat on each of three lines, the outer two clear of one another\'s pieces', () => {
    const { p } = replay(named('6301/constructive/9792/way:5'));
    const fans = seen.fans.find((f) => f.length > 0) ?? [];
    expect(fans.length).toBeGreaterThan(0);
    expect(fans.length).toBeLessThanOrEqual(8);
    const { x, y } = p.vertices;
    for (const [a, b, c] of fans) {
      expect(new Set([a, b, c].map((g) => String(g.host))).size).toBe(3);
      for (const [q, r] of [[a, c], [c, a]] as const) {
        for (const z of r.host as readonly number[]) if (!(q.host as readonly number[]).includes(z)) expect(segmentCloserThan(q.x, q.y, r.x, r.y, x[z], y[z], LATTICE.minEdgeCm)).toBe(false);
      }
    }
  }, TIMEOUT);

  // The pair moves the middle point as step 2 does: a knot of the chain follows its point onto the vertex it became.
  it('a knot on the pair\'s middle point (−5203\'s corner) stands on the vertex the point became', () => {
    const c = named('-5203/constructive/7689/way:6');
    const { p, last } = standing(c);
    const r = ins(tx(p, last.level), last.points, [{ role: last.role, entity: last.entity }], last.cls, { ...optsOf(last), knots: [{ index: 1, role: 'width_knot', ordinal: 0 }] });
    expect(r.ok, r.ok ? '' : `${r.code} ${r.detail}`).toBe(true);
    if (!r.ok) return;
    expect(r.value.placed.map((v) => [p.vertices.x[v], p.vertices.y[v]])).toEqual(c.placed);
    const at = r.value.placed[1];
    expect([p.vertices.x[at], p.vertices.y[at]]).not.toEqual(last.points[1]);
    expect(rowsOn(p, 'vertex', at).map((x) => roleInfo(p.roles.kind[x]).name)).toEqual(['width_knot']);
    expect(allProblems(p)).toEqual([]);
  }, TIMEOUT);

  it('neither reading is asked before the third attempt: −6203 mandatory 299 way:b0, a commit of the second, keeps its points, warnings and work', () => {
    const c = REGISTER.cases.find((x) => x.name === '-6203/mandatory/299/way:b0') as GateCase;
    const { answer, p, t, r } = replay(c);
    expect(answer).toBe('ok');
    expect([seen.fans.length, seen.pairs]).toEqual([0, 0]);
    expect(t.work.total).toBe(185_180);
    expect(r.ok && r.warnings).toEqual(c.warnings);
    expect(r.ok && r.value.placed.map((v) => [p.vertices.x[v], p.vertices.y[v]])).toEqual(c.placed);
  }, TIMEOUT);
});

describe('LINE 1 (round S24): the budget of the third attempt', () => {
  afterEach(() => {
    setPairArcs(PORT_ARCS);
  });
  it('its searches test 262 144 arcs together; with 1 000 the dearest chain of the register (−6607) is refused as by round S22, the arena as before', () => {
    expect(PORT_ARCS).toBe(262_144);
    const c = named('-6607/random/7516/way:x');
    const full = replay(c);
    expect(full.answer).toBe('ok');
    setPairArcs(1_000);
    const low = replay(c);
    expect(low.answer).toBe(c.refusedOnBase);
    expect(contentPrint(low.p)).toBe(low.before);
    expect(low.t.warnings).toEqual([]);
    expect(low.t.work.total).toBeLessThan(full.t.work.total);
  }, TIMEOUT);

  it('−5407 random 5143 way:x, the dearest refused chain of the census: refused by all three attempts for less than 300 000 units, its code and detail as before', () => {
    const { answer, p, t, before } = replay(CHAINS.dear);
    expect(answer).toBe(CHAINS.dear.refusedOnBase);
    expect(seen.fans.length).toBeGreaterThan(0); // the third attempt was made
    expect(contentPrint(p)).toBe(before);
    expect(t.warnings).toEqual([]);
    expect(t.work.total).toBeLessThan(300_000);
  }, TIMEOUT);

  it('past the work limit inside it the attempt keeps nothing: the refusal of the passes before stands, nothing written', () => {
    for (const name of ['6301/constructive/9792/way:5', '-5203/constructive/7689/way:6', '5101/constructive/528/way:6']) {
      const c = named(name);
      const all = replay(c).t.work.total;
      for (const short of [1, 400]) {
        const { answer, p, t, before } = replay(c, all - short);
        expect(answer).toBe(c.refusedOnBase);
        expect(contentPrint(p)).toBe(before);
        expect(t.warnings).toEqual([]);
      }
    }
  }, TIMEOUT);
});

// Q328: on the ring's closing segment each reading of 5101 constructive 528 way:6 placed a vertex, cut it off with the undo
// that kills it, and placed it again, 257 times, 88 408 units a reading.
describe('LINE 3 (round S24): a route that comes back to a state it has met is refused there, not at its 257th cut', () => {
  it('5101 constructive 528 way:6: every retraced reading ends at its second turn, for less than a hundredth of 88 408 units', () => {
    const { answer, t } = replay(named('5101/constructive/528/way:6'));
    expect(answer).toBe('ok');
    const round = routes.filter((r) => r.detail.startsWith('insert: the route re-enters its own path'));
    expect(round.length).toBeGreaterThan(0);
    for (const r of round) {
      expect(r.detail).toMatch(/^insert: the route re-enters its own path for ever, at \(-?\d+, -?\d+\)$/);
      expect(r.work).toBeLessThan(884);
    }
    expect(t.work.total).toBeLessThan(100_000);
  }, TIMEOUT);
});

describe('LINE 1 (round S24): the encoded arena of a commit', () => {
  it('the same chain on the same arena twice: one content print, one set of chunks and digests', () => {
    const c = named('5101/constructive/528/way:6');
    const [a, b] = [standing(c), standing(c)];
    expect(insert(a.p, a.last).ok && insert(b.p, b.last).ok).toBe(true);
    expect(snapshot(a.p)).toEqual(snapshot(b.p));
  }, TIMEOUT);
});
