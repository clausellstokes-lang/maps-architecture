// The hardening round S18 of insertChain (C-0215's fidelity bound; §3.6 steps 3 – 4, §3.10; N-43, N-58): THE GATE ROUTE
// (LINE 1), the fifth pass's last reading; E_LEVEL in place of the bound's refusal (LINE 2); the fidelity judge's merged
// groups (LINE 6, Q226); and the walk judge's own controls (walk.ts).
//
// Each pin of register/s18-gates.json is a chain the base refuses for the bound (`refusedOnBase`, its exact detail) that
// the gate route commits, judged by the fidelity bound against its input, the whole validator, the dissolvable-vertex
// judge and a walk of each run (a simple path or ring), its warnings and placed points pinned. By shape: the ladder (runs
// nearer than minEdge to one another crossed by seats placed together: mutants G-ALONE, G-ONE, G-NEAR), the landing (an
// end on a free spot of its own: G-NOFREE), seats and vertices (G-NOVERT), the frame, a path refused and searched past
// (G-UNJUDGED), the pass read again with the gate route first (G-FIRST, G-TWIST).
import { describe, expect, it } from 'vitest';
import type { Plat, VertexId } from '../../../src/arena/index.js';
import { fidelityProblems, routedRuns } from './fidelity.js';
import { insert, optsOf, REGISTER, standing, type Chain, type GateCase, type P2 } from './gateCases.js';
import { dissolvableProblems, ins } from './shapeOracle.js';
import { allProblems, contentPrint, framed, TIMEOUT, tx, vertexAtPoint } from './support.js';
import { walkProblems } from './walk.js';

/** Every judge of a commit (§3.6's bound against the input, §3.10 and the records, no dissolvable vertex, the walk). */
function judge(p: Plat, k: Chain, placed: readonly VertexId[]): void {
  expect(fidelityProblems(p, k.level, k.cls, k.points, optsOf(k), placed, k.entity)).toEqual([]);
  expect(allProblems(p)).toEqual([]);
  expect(dissolvableProblems(p)).toEqual([]);
  expect(walkProblems(p, k.level, k.cls, k.points, optsOf(k), placed, k.entity)).toEqual([]);
}

describe('LINE 1 (round S18): the gate route — a chain the base refuses for the bound commits through the gates of its band (register/s18-gates.json)', () => {
  for (const c of REGISTER.cases) {
    it(`${c.shape}: ${c.name}`, () => {
      const { p, last } = standing(c);
      const r = insert(p, last);
      expect(r.ok, r.ok ? '' : `${r.code} ${r.detail}`).toBe(true);
      if (!r.ok) return;
      judge(p, last, r.value.placed);
      expect(r.warnings).toEqual(c.warnings);
      expect(r.value.placed.map((v) => [p.vertices.x[v], p.vertices.y[v]])).toEqual(c.placed);
    }, TIMEOUT);
  }

  // Round S22, LINE 5: committed by round S18 with an end beside the standing vertex it was asked on, refused again.
  for (const c of REGISTER.refused) {
    it(`${c.name}: refused with the base's exact detail, writing nothing`, () => {
      const { p, last } = standing(c);
      const before = contentPrint(p);
      const t = tx(p, last.level);
      const r = ins(t, last.points, [{ role: last.role, entity: last.entity }], last.cls, optsOf(last));
      expect(r.ok ? 'ok' : `${r.code} ${r.detail}`).toBe(c.refusedOnBase);
      expect(contentPrint(p)).toBe(before);
      expect(t.warnings).toEqual([]);
    }, TIMEOUT);
  }

  it('past the work limit inside it the reading keeps nothing: the base\'s refusal stands, its code and detail, nothing written', () => {
    const c = REGISTER.cases.find((x) => x.name === 'q211-capture') as GateCase;
    const full = standing(c);
    const free = tx(full.p, 0);
    expect(ins(free, full.last.points, [{ role: full.last.role, entity: full.last.entity }]).ok).toBe(true);
    const { p, last } = standing(c);
    const before = contentPrint(p);
    const t = tx(p, 0, free.work.total - 1);
    const r = ins(t, last.points, [{ role: last.role, entity: last.entity }]);
    expect(r.ok ? 'ok' : `${r.code} ${r.detail}`).toBe(c.refusedOnBase);
    expect(contentPrint(p)).toBe(before);
    expect(t.warnings).toEqual([]);
  }, TIMEOUT);
});

describe('LINE 2 (round S18): a chain above L0 with a point farther than the bound outside every L0 face is refused E_LEVEL, not for the bound (§2.2 rule 2)', () => {
  for (const c of REGISTER.level) {
    it(`${c.name}: E_LEVEL with the re-walk's text, writing nothing (the base: ${c.refusedOnBase.slice(0, 11)})`, () => {
      const { p, last } = standing(c);
      const before = contentPrint(p);
      const t = tx(p, last.level);
      const r = ins(t, last.points, [{ role: last.role, entity: last.entity }], last.cls, optsOf(last));
      expect(r.ok ? 'ok' : `${r.code} ${r.detail}`).toBe(`E_LEVEL a new edge of an L${last.level} batch lies outside every L0 face: no parent holds its faces (§2.2 rule 2)`);
      expect(contentPrint(p)).toBe(before);
      expect(t.warnings).toEqual([]);
      expect(allProblems(p)).toEqual([]);
    }, TIMEOUT);
  }
  // The control (mutant LVL-NEAR: 'outside every record' alone): a point 71 cm (snapped) outside the frame is within the bound of
  // it, so the chain is not refused here — the gate route lands the point and commits it (the register's case above).
  it('the control: 20261013 mandatory 7785 way:b1, a point 71 cm outside every L0 face, is not refused by this test', () => {
    const { p, last } = standing(REGISTER.cases.find((x) => x.name === '20261013/mandatory/7785/way:b1') as GateCase);
    const outside = last.points.map(([x, y]) => Math.max(-x, -y, x - 4000, y - 4000));
    expect(Math.max(...outside)).toBe(70.5); // (4 070.5, …), snapped to 71
    expect(insert(p, last).ok).toBe(true);
  }, TIMEOUT);
});

// Q226: the committed arena of bfuzz's mandatory family at seed 1816164111, case 60 — three chains, the last a closed L2
// ring A (2 933, 2 422), B (2 951, 2 404), C (2 409, 3 950.25) twice. A is attracted onto B's vertex, so A and B are one
// group; the op routed B – C and C – A; the route vertex (2 947, 2 613) stands 65.4 cm from B – C, beyond the bound of A – C.
describe('LINE 6 (round S18; Q226): the fidelity judge reads a merged group by every member of it', () => {
  const CHAINS: readonly Omit<Chain, 'role'>[] = [
    { level: 0, cls: 'mandatory', closed: true, points: [[3941.25, 3239.499999], [1918.499999, 1966], [1699.5, 2166.5], [3663, 3245], [904, 812], [3977.5, 865], [981, 342]], entity: 'way:b0' },
    { level: 1, cls: 'mandatory', closed: false, points: [[1487, 3706], [1206, 1734]], entity: 'way:b1' },
    { level: 2, cls: 'mandatory', closed: true, points: [[2933, 2422], [2951, 2404], [2409, 3950.25], [2409, 3950.25]], entity: 'way:m' },
  ];
  const committed = (): { readonly p: Plat; readonly last: Chain; readonly placed: readonly VertexId[] } => {
    const p = framed(4000);
    let placed: readonly VertexId[] = [];
    for (const k of CHAINS) {
      const r = insert(p, { ...k, role: 'way' });
      expect(r.ok, r.ok ? '' : `${k.entity} ${r.code} ${r.detail}`).toBe(true);
      if (r.ok) placed = r.value.placed;
    }
    return { p, last: { ...CHAINS[CHAINS.length - 1], role: 'way' }, placed };
  };

  it('the case is in bound: A and B are one group, the steps between the two groups judged by every pair (mutant F-FIRST: A – C alone, red)', () => {
    const { p, last, placed } = committed();
    const [run] = routedRuns(p, last.level, last.cls, last.points, optsOf(last), placed);
    expect(run.steps.map((s) => s.segs)).toEqual([
      [[[2933, 2422], [2409, 3950]], [[2951, 2404], [2409, 3950]]],
      [[[2409, 3950], [2933, 2422]], [[2409, 3950], [2951, 2404]]],
    ]);
    expect(fidelityProblems(p, last.level, last.cls, last.points, optsOf(last), placed, last.entity)).toEqual([]);
  });

  it('a planted breach stays one: A and B moved 10 cm in −x against the same arena, (2 947, 2 613) beyond the bound of every pair (mutant F-WIDE: green)', () => {
    const { p, last, placed } = committed();
    const moved = last.points.map(([x, y], i) => (i < 2 ? [x - 10, y] : [x, y]) as P2);
    expect(fidelityProblems(p, last.level, last.cls, moved, optsOf(last), placed, last.entity)).toEqual(['(A) the route vertex (2947, 2613) stands beyond 73.54 cm of every segment of way:m']);
  });
});

// The walk judge's own controls (review-2 S3: a count of odd degrees passes both). Each arena is built from chains of one
// entity, and judged against the one chain whose run they would be.
describe('walk.ts (round S18): a run that meets a vertex of its own path twice, or ends on it, is a problem', () => {
  const build = (pieces: readonly (readonly P2[])[]): Plat => {
    const p = framed(4000);
    for (const points of pieces) expect(ins(tx(p, 0), points, [{ role: 'way', entity: 'way:k' }]).ok).toBe(true);
    return p;
  };
  const vertices = (p: Plat, pts: readonly P2[]): VertexId[] => pts.map(([x, y]) => vertexAtPoint(p, x, y));

  it('a run ending on its own path (degree 3 at its end)', () => {
    const p = build([[[1000, 1000], [2000, 1000]], [[2000, 1000], [3000, 1000]], [[3000, 1000], [3000, 1500]], [[3000, 1500], [2000, 1000]]]);
    const input: P2[] = [[1000, 1000], [3000, 1000], [3000, 1500], [2000, 1040]];
    expect(walkProblems(p, 0, 'mandatory', input, {}, vertices(p, [[1000, 1000], [3000, 1000], [3000, 1500], [2000, 1000]]), 'way:k')).toHaveLength(1);
  });

  it('a run meeting a vertex of its path twice (degree 4: every degree even but the two ends\')', () => {
    const p = build([[[1000, 1000], [2000, 1000]], [[2000, 1000], [3000, 1000]], [[3000, 1000], [3000, 1500]], [[3000, 1500], [2000, 1000]], [[2000, 1000], [1000, 1500]]]);
    const input: P2[] = [[1000, 1000], [3000, 1000], [3000, 1500], [2000, 1040], [1000, 1500]];
    expect(walkProblems(p, 0, 'mandatory', input, {}, vertices(p, [[1000, 1000], [3000, 1000], [3000, 1500], [2000, 1000], [1000, 1500]]), 'way:k')).toHaveLength(1);
  });

  it('the control: the same path without the return is simple; a spur left on it is not', () => {
    const p = build([[[1000, 1000], [3000, 1000], [3000, 1500]]]);
    const input: P2[] = [[1000, 1000], [3000, 1000], [3000, 1500]];
    expect(walkProblems(p, 0, 'mandatory', input, {}, vertices(p, input), 'way:k')).toEqual([]);
    expect(ins(tx(p, 0), [[3000, 1000], [3500, 1000]], [{ role: 'way', entity: 'way:k' }]).ok).toBe(true);
    expect(walkProblems(p, 0, 'mandatory', input, {}, vertices(p, input), 'way:k')).toHaveLength(1);
  });
});
