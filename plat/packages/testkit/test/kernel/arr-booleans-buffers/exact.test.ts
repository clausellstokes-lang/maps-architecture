// M0-a-08's exact pass against both oracles (hardening round S6; arr/onePass.ts, reached through @plat/kernel as C-0122
// asks: `by: 'exact'`): the four booleans and `buffer` over the agreement families, at the agreement's own size and seeds
// (support.ts: `agreementParams`). The overlay answers first in every operation, so the agreement runs judge the exact
// pass on the few cases it refuses; here it answers every case. AT EVERY SEED: no refusal but `empty`, no warning, every
// ring set valid — simple, no two edges crossing or overlapping, every hole inside an outer ring; an edge under `minEdge`
// is lawful — and the area apart within the perimeter × 1 cm, §3.7's strict side. THE FACE COUNT goes by the shard rule
// (`largeFaceCount`): the faces that the rounding of both sides can close, of area ≤ √2 cm × their perimeter, left out on
// both. It is asserted on the family's own draw, and on another seed's reported: a neck under a centimetre, which the pass
// closes to a point, still parts one large face in two there, or takes the thin tail off a face near the rule's bound.
// Such cases are fixtures by name (fixtures/necks.json): two of twelve seeds by 1 000 of each boolean, and two of the own
// draws at 10 000, which alone are let through there, each for the one oracle it differs from.
//
// The line of a green run is read with `--reporter=verbose` (the default reporter prints no console line of a passing test),
// or from the file PLAT_FUZZ_COUNTS names (its `seed` field).
import { readFileSync } from 'node:fs';
import type fc from 'fast-check';
import { booleans, buffer, type KernelResult, type LatticePoint } from '@plat/kernel';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadOracles, ORACLE_ENGINES, oracleBoolean, oracleBuffer } from '../../../src/oracles/index.js';
import type { OracleEngine, OracleResult, Ring } from '../../../src/oracles/types.js';
import { booleanCaseArb, bufferCaseArb, judge, newHarness, ownDraw, runAgreement, TIMEOUT, warningsOf, type BooleanCase, type BufferCase, type Harness } from './support.js';

beforeAll(async () => {
  await loadOracles();
});

/** Twice a ring's signed area. */
const area2 = (r: readonly LatticePoint[]): number => r.reduce((s, p, i) => s + p.x * r[(i + 1) % r.length].y - r[(i + 1) % r.length].x * p.y, 0);

/** Is the doubled point (x2, y2) inside the ring, by the parity of the crossings of a ray (on none of its edges)? */
function inside(r: readonly LatticePoint[], x2: number, y2: number): boolean {
  let odd = false;
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    if (2 * a.y > y2 === 2 * b.y > y2) return;
    const side = (b.x - a.x) * (y2 - 2 * a.y) - (b.y - a.y) * (x2 - 2 * a.x);
    if (side > 0 === b.y > a.y) odd = !odd;
  });
  return odd;
}

/** The holes (clockwise rings) inside no outer ring: none in a valid set, whose edges meet at vertices only. */
export function strayHoles(rings: readonly Ring[]): number {
  const outer = rings.filter((r) => area2(r) > 0);
  return rings.filter((h) => area2(h) < 0 && !outer.some((r) => inside(r, h[0].x + h[1].x, h[0].y + h[1].y))).length;
}

/** One result of the exact pass judged: its form here, its region by the agreement's judge. */
function judgeExact(h: Harness, op: string, source: string, ours: KernelResult<Ring[]>, oracle: (e: OracleEngine) => OracleResult, input: unknown): void {
  const what = (): string => JSON.stringify(input);
  if (!ours.ok && !(ours.code === 'E_DEGENERATE' && ours.detail === 'empty')) h.failures.push(`${op}: refused ${ours.code} ${ours.detail} — ${what()}`);
  if (warningsOf(ours).length > 0) h.failures.push(`${op}: a warning where nothing is attracted — ${what()}`);
  if (ours.ok && strayHoles(ours.value) > 0) h.invalid.push(`${op}: a hole in no outer ring — ${what()}`);
  judge(h, op, source, ours, oracle, [], what, 'exact');
}

const booleanExact = (h: Harness, c: BooleanCase): void => {
  judgeExact(h, c.op, c.source, booleans(c.op, c.a, c.b, c.fill, { by: 'exact' }), (e) => oracleBoolean(c.op, c.a, c.b, c.fill, e), { op: c.op, fill: c.fill, a: c.a, b: c.b });
};
const bufferExact = (h: Harness, c: BufferCase): void => {
  judgeExact(h, 'buffer', c.source, buffer(c.chains, c.w, c.joins, c.ends, { by: 'exact' }), (e) => oracleBuffer(c.chains, c.w, c.joins, c.ends, e), c);
};

const NECKS = (JSON.parse(readFileSync(new URL('./fixtures/necks.json', import.meta.url), 'utf8')) as { necks: { name: string; ours: number; oracle: number; engines: OracleEngine[]; input: BooleanCase }[] }).necks;

/** The count differences no named neck accounts for: a neck answers for its own input and its own oracles, nothing else. */
const unnamed = (misses: Harness['shardMisses']): Harness['shardMisses'] =>
  misses.filter((m) => !NECKS.some((n) => n.engines.includes(m.engine) && JSON.stringify(n.input) === m.input));

/** One family through the exact pass: the verdict at any seed, the face count on the family's own draw alone. */
function run<C>(op: string, cases: fc.Arbitrary<C>, judgeCase: (h: Harness, c: C) => void): void {
  const h = runAgreement(op, cases, judgeCase);
  if (ownDraw(op, h.seed)) expect(unnamed(h.shardMisses), `${op}: face counts apart after the shard rule`).toEqual([]);
  else console.info(`arr/${op}, the exact pass: ${String(h.shardMisses.length)} face counts apart after the shard rule (not asserted: a replay seed) ${JSON.stringify(h.shardMisses).slice(0, 2_000)}`);
}

describe('the exact pass agrees with both oracles (§3.7, §13.1; hardening round S6)', () => {
  for (const op of ['union', 'intersection', 'difference', 'xor'] as const) {
    it(`${op}: nonzero and evenodd over the agreement's cases`, { timeout: TIMEOUT }, () => {
      run(op, booleanCaseArb(op), booleanExact);
    });
  }

  it('buffer: every join and end over the agreement’s cases', { timeout: TIMEOUT }, () => {
    run('buffer', bufferCaseArb, bufferExact);
  });

  it('the necks: valid, the area strict, and one large face more than the oracles they name', () => {
    expect(NECKS).toHaveLength(4);
    for (const c of NECKS) {
      const h = newHarness();
      booleanExact(h, { ...c.input, source: 'fixture' });
      expect([h.failures, h.invalid], c.name).toEqual([[], []]);
      expect(h.shardMisses.map((m) => [m.engine, m.ours, m.oracle]), c.name).toEqual(c.engines.map((e) => [e, c.ours, c.oracle]));
      expect(c.ours, c.name).toBe(c.oracle + 1);
      // the own draw lets this case through, for these oracles only; another input's difference stays
      expect(unnamed(h.shardMisses), c.name).toEqual([]);
      const other = ORACLE_ENGINES.filter((e) => !c.engines.includes(e)).map((engine) => ({ ...h.shardMisses[0], engine }));
      const planted = [...other, { ...h.shardMisses[0], input: JSON.stringify({ ...c.input, fill: 'planted' }) }];
      expect(unnamed([...h.shardMisses, ...planted]), c.name).toEqual(planted);
    }
  });

  it('a hole outside every outer ring is seen, and a planted one fails the case', () => {
    const P = (x: number, y: number): LatticePoint => ({ x, y }) as LatticePoint;
    const sq = (x: number, y: number, s: number): Ring => [P(x, y), P(x + s, y), P(x + s, y + s), P(x, y + s)];
    expect(strayHoles([sq(0, 0, 100), sq(20, 20, 50).reverse()])).toBe(0);
    expect(strayHoles([sq(0, 0, 100), sq(200, 20, 50).reverse()])).toBe(1);
    const h = newHarness();
    const oracle = (e: OracleEngine): OracleResult => ({ ok: true, engine: e, rings: [sq(0, 0, 100)], perimeterCm: 800 });
    judgeExact(h, 'op', 'fam', { ok: true, value: [sq(0, 0, 100), sq(200, 20, 50).reverse()], warnings: [] }, oracle, 'case');
    expect(h.invalid).toContain('op: a hole in no outer ring — "case"');
    judgeExact(h, 'op', 'fam', { ok: true, value: [sq(0, 0, 100)], warnings: [{ code: 'W_ATTRACTED', count: 1 }] }, oracle, 'case');
    judgeExact(h, 'op', 'fam', { ok: false, code: 'E_INVARIANT', detail: 'x' }, oracle, 'case');
    expect(h.failures.some((f) => f.startsWith('op: a warning where nothing is attracted'))).toBe(true);
    expect(h.failures.some((f) => f.startsWith('op: refused E_INVARIANT x'))).toBe(true);
  });
});
