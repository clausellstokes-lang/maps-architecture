// M0-a-09 hardening round S22, LINE 9 (Q206; J801, J811): the tileRings judge's allowance for an ATTRACTED overlap refusal reads
// the attracted INPUT as well as the oracle's result (support.ts `attractedInput`, `judgeTileResult`).
//
// THE CASE (drawn by agreement-tilerings.test.ts's property at PLAT_FUZZ_SEED=279049297, its four rings verbatim in
// q206-rings.json): rings 0 and 1 stand inside ring 2 but for ring 1's corner (−1119, −8002), 21.46 cm OUTSIDE ring 2's edge
// (7904, −21384) – (−5526, −1523). Ring 2 less the two is one ring with a bay whose mouth on that edge is 46 cm wide: no hole,
// no two parts within attractCm. tileRings refuses 'overlap' at ring 2.
//
// THE SERIES decides whose the red is: ring 1 translated along the edge's normal. The refusal holds exactly while the corner
// stands within attractCm (26 cm, inclusive by the door's own test) of the edge; every such refusal carries W_ATTRACTED at
// the corner, and the hole it names holds the bay's own vertex (−7564, −16189) — ring 0's lower-left corner —; from 26.49 cm
// on the case commits, one piece a ring, no warning. So the kernel attracts the incoming edge onto the existing corner by
// design (§3.6: existing geometry wins), the mouth closes, and a piece with a hole is refused by design (§3.4): THE JUDGE'S.
import { readFileSync } from 'node:fs';
import type { Cm, KernelResult, LatticePoint, TileOverlap } from '@plat/kernel';
import { tileRings } from '@plat/kernel';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadOracles } from '../../../src/oracles/index.js';
import { attractedInput, judgeTileResult, newHarness, verdict, type Harness, type TileCase } from './support.js';

const pt = (x: number, y: number): LatticePoint => ({ x: x as Cm, y: y as Cm });
const DRAWN = (JSON.parse(readFileSync(new URL('./q206-rings.json', import.meta.url), 'utf8')) as [number, number][][]).map((r) => r.map(([x, y]) => pt(x, y)));

/** Ring 2's edge and ring 1's corner. */
const A = pt(7904, -21_384);
const B = pt(-5526, -1523);
const CORNER = pt(-1119, -8002);
const LEN = Math.hypot(B.x - A.x, B.y - A.y);
/** The corner's distance from the edge, positive outside ring 2 (counter-clockwise: its interior on the edge's left). */
const outside = (q: LatticePoint): number => -((B.x - A.x) * (q.y - A.y) - (B.y - A.y) * (q.x - A.x)) / LEN;

/** The case with ring 1 translated along the edge's normal so that its corner stands `cm` outside the edge (to the lattice). */
function at(cm: number): { rings: LatticePoint[][]; corner: LatticePoint } {
  const d = cm - outside(CORNER);
  const nx = (B.y - A.y) / LEN;
  const ny = -(B.x - A.x) / LEN;
  // the lattice translate nearest the asked distance, among the four round the exact one
  let best = [0, 0];
  let bd = Infinity;
  for (const dx of [Math.floor(nx * d), Math.ceil(nx * d)]) for (const dy of [Math.floor(ny * d), Math.ceil(ny * d)]) {
    const e = Math.abs(outside(pt(CORNER.x + dx, CORNER.y + dy)) - cm);
    if (e < bd) {
      bd = e;
      best = [dx, dy];
    }
  }
  return { rings: DRAWN.map((r, i) => (i === 1 ? r.map((q) => pt(q.x + best[0], q.y + best[1])) : r)), corner: pt(CORNER.x + best[0], CORNER.y + best[1]) };
}

/** A result judged alone. */
function judged(rings: LatticePoint[][], ours: KernelResult<LatticePoint[][][]>): Harness {
  const h = newHarness();
  const c: TileCase = { rings, source: 'Q206' };
  judgeTileResult(h, c, ours);
  return h;
}

/** The series: the corner's asked distance outside the edge, and what tileRings makes of it. */
const SERIES = [
  { cm: -30, refused: true, attracted: false, clause: null },
  { cm: 0, refused: true, attracted: true, clause: 'the piece' },
  { cm: 17.5, refused: true, attracted: true, clause: 'the attracted input' },
  { cm: 21.46, refused: true, attracted: true, clause: 'the attracted input' },
  { cm: 25.5, refused: true, attracted: true, clause: 'the attracted input' },
  { cm: 26.5, refused: false, attracted: false, clause: null },
  { cm: 31.5, refused: false, attracted: false, clause: null },
  { cm: 51.5, refused: false, attracted: false, clause: null },
] as const;

beforeAll(async () => {
  await loadOracles();
});

describe('LINE 9 (Q206): an attracted overlap refusal read on the attracted input', () => {
  it('the drawn case: refused overlap at ring 2, W_ATTRACTED at the corner; judged with no kept line, allowed by the attracted input', () => {
    const r = tileRings(DRAWN);
    expect(r).toMatchObject({ ok: false, code: 'E_DEGENERATE', detail: 'overlap', ring: 2, at: { x: -7564, y: -16_189 }, warnings: [{ code: 'W_ATTRACTED', count: 1, at: CORNER }] });
    const h = judged(DRAWN, r);
    expect(h.failures).toEqual([]);
    expect([h.settled, h.notes]).toEqual([{ 'overlap-attracted': 1 }, { 'overlap allowed by the attracted input': 1 }]);
    // the attracted input: the corner put into the edge, nothing else
    expect(attractedInput(DRAWN, 2)).toEqual([A, CORNER, ...DRAWN[2].slice(1)]);
  });

  for (const s of SERIES) {
    it(`the series: the corner ${String(s.cm)} cm outside the edge — ${s.refused ? `refused${s.attracted ? ', attracted at the corner' : ', unattracted'}` : 'committed'}`, () => {
      const { rings, corner } = at(s.cm);
      expect(Math.abs(outside(corner) - s.cm)).toBeLessThan(0.75);
      expect(outside(corner) <= 26).toBe(s.cm <= 26);
      const r = tileRings(rings);
      const h = judged(rings, r);
      console.info(`Q206 series ${String(s.cm)}: corner (${String(corner.x)}, ${String(corner.y)}) ${outside(corner).toFixed(2)} cm outside; ${r.ok ? `committed, pieces ${JSON.stringify(r.value.map((p) => p.length))}` : `${r.code} ${r.detail} at ring ${String((r as TileOverlap).ring)}`}; warnings ${JSON.stringify(r.ok ? r.warnings : (r as TileOverlap).warnings)}; notes ${JSON.stringify(h.notes)}`);
      expect(h.failures).toEqual([]);
      if (s.refused) {
        expect(r).toMatchObject({ ok: false, detail: 'overlap', ring: 2, at: { x: -7564, y: -16_189 } });
        expect((r as TileOverlap).warnings).toMatchObject(s.attracted ? [{ code: 'W_ATTRACTED', count: 1, at: corner }] : []);
        expect((r as TileOverlap).warnings.length).toBe(s.attracted ? 1 : 0);
        expect(h.settled).toEqual({ [s.attracted ? 'overlap-attracted' : 'overlap-unattracted']: 1 });
        expect(h.notes).toEqual(s.clause === null ? {} : { [`overlap allowed by ${s.clause}`]: 1 });
      } else {
        expect(r.ok && r.value.map((p) => p.length)).toEqual([1, 1, 1, 1]);
        expect(r.ok && r.warnings).toEqual([]);
        // compared with both oracles as ever: four draws, each passed
        expect(h.report.line('tileRings')).toMatchObject({ draws: 4, unattracted: 4, unattractedPass: 4 });
        verdict(h, 'tileRings', 1);
      }
    });
  }

  it('the allowance licenses no other attracted refusal: one planted where the corner stands 51.5 or 26.5 cm off is KEPT', () => {
    for (const cm of [26.5, 51.5]) {
      const { rings } = at(cm);
      const planted: TileOverlap = { ok: false, code: 'E_DEGENERATE', detail: 'overlap', ring: 2, at: pt(0, 0), warnings: [{ code: 'W_ATTRACTED', count: 1 }] };
      const h = judged(rings, planted);
      expect(h.failures, String(cm)).toHaveLength(1);
      expect(h.failures[0]).toMatch(/^tileRings Q206: overlap refused at ring 2 on an attracted case with neither a hole nor two boundary parts within attractCm/);
      expect(h.notes).toEqual({});
    }
  });
});
