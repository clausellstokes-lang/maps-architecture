// S8 ≡ S9's drift reading, piece by piece (M0-b-03, hardening round S13, LINE 6 (b)): a block that lists its land is compared with
// the edge recorded for each of its pieces. Two hand districts through `runS8`: one block split by a back lane, and one of two fields
// joined by a passage narrower than its streets, whose second field is a further part of the one block.
import type { LatticePoint } from '@plat/kernel';
import { runS8, type S8Output } from '@plat/layout';
import { loadTable, type Table } from '@plat/tables';
import { describe, expect, it } from 'vitest';
import { P, waysCase } from '../../../packages/testkit/src/ladders/support.js';
import { landPieces, s8s9 } from '../../src/fusion/measure.js';
import type { Derivation } from '../../src/fusion/runs.js';

type BlockFace = S8Output['infill']['blockFaces'][number];

/** interior.json with every deep block drawn one treatment. */
function drawing(treatment: 'backLane' | 'rearPlots'): Table {
  const shipped = loadTable('interior');
  const cell: Table['cell'] = (row, name) => {
    const c = shipped.cell(row, name);
    return name.startsWith('shares.') ? { ...c, value: name === `shares.${treatment}` ? 1 : 0 } : c;
  };
  return { id: 'interior', has: shipped.has.bind(shipped), cell } as unknown as Table;
}

/** A town of one district inside a street 6 m wide, S8 run on it, as the reading takes a derivation. */
function town(corners: readonly (readonly [number, number])[], at: readonly [number, number], seed: number, interior: Table) {
  const c = waysCase(60_000, [{ id: 'way:ring', cls: 'secondary', widthCm: 600, points: corners.map(([x, y]) => P(x, y)), closed: true }], [[P(at[0], at[1])]], seed);
  const r = runS8({ ...c.input, tables: { interior } }, { report: undefined } as never);
  if (!r.ok) throw new Error(`${r.code} ${r.detail}`);
  const out = r.value;
  /** The reading of the town with the recorded faces given. */
  const read = (blockFaces: readonly BlockFace[]) =>
    s8s9({
      kind: 'integrated',
      model: { kernel: c.k, data: new Map<string, unknown>([['infill', { ...out.infill, blockFaces }], ['lanes', out.lanes], ['districts', c.input.districts.map((d) => d.district)], ['s5.growth', { ways: c.input.ways }]]) },
    } as unknown as Derivation);
  return { faces: out.infill.blockFaces, read };
}

/** The ring moved 1 m to the east. */
const moved = (r: readonly LatticePoint[]): LatticePoint[] => r.map((q) => P(q.x + 100, q.y));

/** Each piece of the one block of a town: unmoved within the bound, and the piece's own edge moved 1 m beyond it, that piece alone. */
function heldByPiece(t: ReturnType<typeof town>, kinds: readonly string[]): void {
  expect(t.faces).toHaveLength(1);
  const [b] = t.faces;
  const land = b.land ?? [];
  expect(land.map((x) => x.kind)).toEqual(kinds);
  const pieces = landPieces(b) ?? [];
  const halves = land.filter((x) => x.kind === 'half').length;
  expect(pieces).toHaveLength((halves === 0 ? 1 : 0) + land.length);
  const plain = t.read(t.faces);
  expect([plain.compared, plain.driftBeyond, plain.s9Refused, plain.kerbReads]).toEqual([pieces.length, 0, 0, 0]);
  land.forEach((x, i) => {
    const one = t.read([{ ...b, land: land.map((y, j) => (j === i ? { ...y, kerb: moved(y.kerb) } : y)) }]);
    expect(one.driftBeyond, `${x.kind} ${String(i)}`).toBe(1);
    expect(one.misses.find((m) => m.beyond)?.why).toContain(`seed (${String(x.seed.x)}, ${String(x.seed.y)})`);
  });
  // The block's own edge is read where no half stands for it.
  expect(t.read([{ ...b, kerb: moved(b.kerb) }]).driftBeyond).toBe(halves === 0 ? 1 : 0);
}

describe('a block with a list of its land is compared piece by piece (LINE 6)', () => {
  it('a block split by a back lane: each half with its own edge', () => {
    heldByPiece(town([[0, 0], [9000, 0], [9000, 6500], [0, 6500]], [4500, 3250], 2, drawing('backLane')), ['half', 'half']);
  });

  it('a block with a further part: the block with its own edge, the part with its own', () => {
    heldByPiece(town([[0, 0], [20_000, 0], [20_000, 900], [20_800, 900], [20_800, 0], [26_400, 0], [26_400, 5600], [20_800, 5600], [20_800, 1400], [20_000, 1400], [20_000, 3600], [0, 3600]], [1000, 1000], 1, drawing('rearPlots')), ['further']);
  });
});
